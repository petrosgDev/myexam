import type {
  ExtractedQuestion,
  SubjectiveGradeResult,
  TutorOutput,
} from '../ai.types.js';

function cleanLine(s: string): string {
  return s.replace(/\s+/g, ' ').trim();
}

function inferDifficulty(text: string): 'EASY' | 'MEDIUM' | 'HARD' {
  const lower = text.toLowerCase();
  if (/(derive|prove|analyze|design|optimize|calculate|compute|complexity|deadlock|trade-?off|compare and contrast|evaluate)/.test(lower) || text.length > 260) {
    return 'HARD';
  }
  if (/(define|state|what is|which of the following|true or false|list|name)/.test(lower) && text.length < 150) {
    return 'EASY';
  }
  return 'MEDIUM';
}

function inferMarks(block: string, type: ExtractedQuestion['questionType']): number {
  const markMatch = block.match(/[\[(]\s*(\d+(?:\.\d+)?)\s*(?:marks?|pts?|points?)\s*[\])]/i);
  if (markMatch?.[1]) {
    const val = Number(markMatch[1]);
    if (Number.isFinite(val) && val > 0 && val <= 100) return val;
  }
  switch (type) {
    case 'ESSAY':
      return 10;
    case 'NUMERICAL':
      return 4;
    case 'MATCHING':
      return 4;
    case 'SHORT_ANSWER':
      return 3;
    default:
      return 1;
  }
}

function extractTopicKeywords(text: string): string[] {
  const stop = new Set([
    'which', 'following', 'about', 'there', 'their', 'where', 'would', 'could', 'should',
    'these', 'those', 'between', 'using', 'under', 'after', 'before', 'explain', 'define',
    'describe', 'state', 'false', 'correct', 'answer', 'question', 'given', 'calculate',
    'compute', 'marks', 'points', 'write', 'select', 'below', 'above', 'what', 'when',
    'that', 'with', 'from', 'into', 'have', 'does', 'will', 'each', 'both', 'most', 'more',
    'than', 'then', 'only', 'such', 'also', 'used', 'form', 'case',
  ]);
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !stop.has(w));
  const counts = new Map<string, number>();
  for (const t of tokens) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([w]) => w);
}

export function localExtractQuestions(
  rawText: string,
  opts: { courseTitle?: string; availableChapters?: string[] }
): { questions: ExtractedQuestion[]; summaryNotes: string } {
  const normalized = rawText.replace(/\r\n/g, '\n').replace(/\t/g, '  ').trim();
  if (!normalized) {
    return { questions: [], summaryNotes: 'No readable text was found in the uploaded document.' };
  }

  // Split by numbered question markers (e.g., "1.", "Q1.", "Question 1:", "1)")
  const blocks = normalized
    .split(/\n(?=(?:Q(?:uestion)?\s*\d+[.):\-]|\d{1,3}[.)]\s+))/i)
    .map((b) => b.trim())
    .filter((b) => b.length >= 15);

  const candidates = blocks.length > 0 ? blocks : [normalized];
  const questions: ExtractedQuestion[] = [];

  let activeChapter: string | null = opts.availableChapters?.[0] ?? null;

  for (const rawBlock of candidates) {
    // Detect chapter headings inside the document
    const chapterHeader = rawBlock.match(/^(?:chapter|unit|module|section)\s*[:\d.\-]*\s*(.+)$/im);
    if (chapterHeader?.[1] && rawBlock.length < 120 && !rawBlock.includes('?')) {
      activeChapter = cleanLine(chapterHeader[1]).slice(0, 80);
      continue;
    }

    // Strip leading question number while keeping wording verbatim
    const stripped = rawBlock.replace(/^(?:Q(?:uestion)?\s*\d+[.):\-]\s*|\d{1,3}[.)]\s*)/i, '').trim();
    if (stripped.length < 10) continue;

    // Detect explicit answer line in source text
    let explicitAnswer: string | null = null;
    const ansMatch = stripped.match(/(?:^|\n)\s*(?:Answer|Ans|Correct\s*Answer|Solution)\s*[:\-]\s*(.+?)(?=\n(?:Explanation|Hint|Topic|Chapter|$)|$)/i);
    if (ansMatch?.[1]) {
      explicitAnswer = cleanLine(ansMatch[1]);
    }

    let explicitExplanation: string | null = null;
    const expMatch = stripped.match(/(?:^|\n)\s*(?:Explanation|Rationale|Reason)\s*[:\-]\s*([\s\S]+?)(?=\n(?:Hint|Topic|Chapter|$)|$)/i);
    if (expMatch?.[1]) {
      explicitExplanation = cleanLine(expMatch[1]);
    }

    const lines = stripped
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    // Filter out Answer / Explanation metadata lines when separating question stem and options
    const bodyLines = lines.filter(
      (l) => !/^(?:Answer|Ans|Correct\s*Answer|Solution|Explanation|Rationale|Reason|Hint)\s*[:\-]/i.test(l)
    );

    // Detect MCQ options (A) ... B) ... or a. ... b. ... or (A) ...)
    const optionRegex = /^(?:\(([A-Fa-f])\)|([A-Fa-f])[.):])\s+(.+)$/;
    const parsedOptions: Array<{ label: string; text: string; isCorrect: boolean }> = [];
    const stemLines: string[] = [];

    for (const line of bodyLines) {
      const m = line.match(optionRegex);
      if (m) {
        const label = (m[1] || m[2]).toUpperCase();
        let text = cleanLine(m[3]);
        let isCorrect = false;
        if (/\*\s*$|\[correct\]|\(correct\)/i.test(text)) {
          isCorrect = true;
          text = cleanLine(text.replace(/\*\s*$|\[correct\]|\(correct\)/gi, ''));
        }
        parsedOptions.push({ label, text, isCorrect });
      } else {
        stemLines.push(line);
      }
    }

    const stem = cleanLine(stemLines.join(' ')).replace(/[\[(]\s*\d+(?:\.\d+)?\s*(?:marks?|pts?|points?)\s*[\])]\s*$/i, '').trim();
    if (stem.length < 8) continue;

    // Detect question type
    let questionType: ExtractedQuestion['questionType'] = 'SHORT_ANSWER';
    let correctAnswer: string | null = explicitAnswer;
    let answerProvenance: ExtractedQuestion['answerProvenance'] = explicitAnswer
      ? 'VERIFIED_SOURCE'
      : 'AI_GENERATED_UNVERIFIED';
    let needsVerification = !explicitAnswer;
    let unit: string | null = null;
    let answerTolerance: number | null = null;
    const matchingPairs: Array<{ left: string; right: string }> = [];

    if (parsedOptions.length >= 2) {
      questionType = 'MCQ';
      const starOpt = parsedOptions.find((o) => o.isCorrect);
      if (starOpt) {
        correctAnswer = starOpt.label;
        answerProvenance = 'VERIFIED_SOURCE';
        needsVerification = false;
      } else if (explicitAnswer) {
        const letter = explicitAnswer.match(/^([A-Fa-f])\b/)?.[1]?.toUpperCase();
        const byLetter = letter ? parsedOptions.find((o) => o.label === letter) : undefined;
        const byText = parsedOptions.find((o) => o.text.toLowerCase() === explicitAnswer!.toLowerCase());
        const matched = byLetter ?? byText;
        if (matched) {
          matched.isCorrect = true;
          correctAnswer = matched.label;
          answerProvenance = 'VERIFIED_SOURCE';
          needsVerification = false;
        }
      }
    } else if (/^true\s*(?:\/|or)\s*false\b|\(?\s*true\s*\/\s*false\s*\)?/i.test(stripped)) {
      questionType = 'TRUE_FALSE';
      if (explicitAnswer) {
        const norm = explicitAnswer.toLowerCase().startsWith('t') ? 'True' : explicitAnswer.toLowerCase().startsWith('f') ? 'False' : explicitAnswer;
        correctAnswer = norm;
      }
    } else if (/_{3,}|\[\s*blank\s*\]|\(\s*blank\s*\)/i.test(stem)) {
      questionType = 'FILL_BLANK';
    } else if (/\bmatch\b/i.test(stem) && bodyLines.some((l) => l.includes('->') || l.includes('–') || l.includes(' - '))) {
      questionType = 'MATCHING';
      for (const l of bodyLines.slice(1)) {
        const parts = l.split(/\s*(?:->|→|–| - |:)\s*/);
        if (parts.length >= 2 && parts[0].trim() && parts[1].trim()) {
          matchingPairs.push({ left: cleanLine(parts[0].replace(/^\d+[.)]\s*/, '')), right: cleanLine(parts[1]) });
        }
      }
      if (matchingPairs.length >= 2 && !explicitAnswer) {
        correctAnswer = JSON.stringify(matchingPairs);
      }
    } else if (
      /(calculate|compute|find the value|how many|determine the|what is the .*(?:time|rate|size|throughput|latency|utilization|complexity|probability|speedup|bandwidth|average))/i.test(stem)
    ) {
      questionType = 'NUMERICAL';
      if (explicitAnswer) {
        const numMatch = explicitAnswer.match(/(-?\d+(?:\.\d+)?)\s*([a-zA-Z%\/^0-9]+)?/);
        if (numMatch) {
          correctAnswer = numMatch[1];
          unit = numMatch[2] ?? null;
          answerTolerance = Math.abs(Number(numMatch[1])) >= 10 ? 0.5 : 0.05;
        }
      }
    } else if (
      /(discuss|essay|evaluate critically|compare and contrast|design a|justify in detail|analyze the architecture|prove that)/i.test(stem) ||
      inferMarks(rawBlock, 'ESSAY') >= 8
    ) {
      questionType = 'ESSAY';
    }

    const keywords = extractTopicKeywords(stem);
    const difficulty = inferDifficulty(stem);
    const marks = inferMarks(rawBlock, questionType);
    const suggestedTopic = keywords.length > 0 ? keywords[0].charAt(0).toUpperCase() + keywords[0].slice(1) : null;

    // Match chapter title against available chapters if possible
    let suggestedChapter = activeChapter;
    if (opts.availableChapters?.length) {
      const lowerStem = stem.toLowerCase();
      const matchedChap = opts.availableChapters.find((c) => lowerStem.includes(c.toLowerCase().split(' ')[0]));
      if (matchedChap) suggestedChapter = matchedChap;
    }

    const rubricKeywords = questionType === 'ESSAY' || questionType === 'SHORT_ANSWER' ? keywords : [];
    const hints = [
      {
        level: 1,
        content: `Focus on the core terminology in the prompt (${keywords.slice(0, 2).join(', ') || 'the main concept'}). Identify what is being asked before recalling definitions.`,
      },
      {
        level: 2,
        content:
          questionType === 'NUMERICAL'
            ? 'List all given quantities and their units first, then identify the standard formula linking them to the required value.'
            : questionType === 'MCQ'
              ? 'Eliminate options that contradict fundamental properties of the concept or confuse closely related terms.'
              : `Structure your response around: ${keywords.slice(0, 3).join(', ') || 'definition, mechanism, and example'}.`,
      },
      {
        level: 3,
        content: needsVerification
          ? 'Verify your reasoning against your lecture notes — no official answer key was found in the uploaded file for this item.'
          : 'Double-check edge cases, units, or qualifiers (such as "NOT", "ALWAYS", or "EXCEPT") before finalizing your answer.',
      },
    ];

    const explanation =
      explicitExplanation ||
      (needsVerification
        ? 'No official answer or explanation was present in the source document. Parsed using the local deterministic engine — please verify the answer and add a course-grounded rationale before approving.'
        : `Source document indicated "${correctAnswer}" as the answer. Review the underlying ${suggestedTopic || 'topic'} concept to confirm reasoning.`);

    questions.push({
      questionText: stem,
      questionType,
      suggestedChapter,
      suggestedTopic,
      difficulty,
      marks,
      options: parsedOptions,
      correctAnswer,
      answerTolerance,
      unit,
      matchingPairs,
      rubricKeywords,
      explanation,
      explanationMeta: {
        whyCorrect: explicitExplanation || (correctAnswer ? `Marked answer: ${correctAnswer} (${needsVerification ? 'unverified' : 'extracted from source document'}).` : 'Pending instructor/student verification.'),
        whyOthersIncorrect: parsedOptions
          .filter((o) => !o.isCorrect)
          .slice(0, 4)
          .map((o) => ({ option: `${o.label}: ${o.text.slice(0, 60)}`, reason: 'Does not match the indicated answer; verify against lecture notes.' })),
        conceptExplanation: `Core terms detected: ${keywords.join(', ') || opts.courseTitle || 'course fundamentals'}.`,
        practicalExample: '',
        commonMistakes: ['Overlooking qualifiers or boundary conditions in the question statement.'],
        relatedConcepts: keywords.slice(0, 3),
        recommendedRevisionTopic: suggestedTopic || opts.courseTitle || 'General Review',
        sourceGrounded: Boolean(explicitExplanation || !needsVerification),
        provenanceNote: needsVerification
          ? 'Local parser fallback — no API key configured and no answer key detected in source. Verification required.'
          : 'Answer marker extracted directly from uploaded source document.',
      },
      hints,
      tags: keywords.slice(0, 3),
      sourceExcerpt: rawBlock.slice(0, 600),
      answerProvenance,
      confidenceScore: !needsVerification ? 0.88 : questionType === 'MCQ' ? 0.62 : 0.48,
      needsVerification,
    });
  }

  return {
    questions,
    summaryNotes: `Extracted ${questions.length} question draft(s) using the local deterministic parser (no external AI API key configured). ${questions.filter((q) => q.needsVerification).length} item(s) require manual answer verification.`,
  };
}

export function localGenerateTutor(input: {
  questionText: string;
  questionType: string;
  correctAnswer?: string | null;
  options?: Array<{ label: string; text: string; isCorrect: boolean }>;
  topicTitle?: string | null;
  sourceExcerpt?: string | null;
  answerProvenance: string;
}): TutorOutput {
  const keywords = extractTopicKeywords(input.questionText);
  const topic = input.topicTitle || keywords[0] || 'this concept';
  const isVerified = input.answerProvenance === 'VERIFIED_SOURCE' || input.answerProvenance === 'MANUAL' || input.answerProvenance === 'AI_GENERATED_VERIFIED';

  const hints = [
    {
      level: 1,
      content: `Identify the key requirement of the question and connect it to ${topic}.`,
    },
    {
      level: 2,
      content:
        input.questionType === 'NUMERICAL'
          ? 'Write down every given parameter with its unit, isolate the required variable, and apply the governing equation before substituting.'
          : input.questionType === 'MCQ'
            ? `Compare the options on the defining constraint of ${keywords.slice(0, 2).join(' and ') || topic}; eliminate extreme or unrelated statements.`
            : `Break your answer into definition, mechanism, and at least one concrete property related to ${keywords.slice(0, 3).join(', ') || topic}.`,
    },
    {
      level: 3,
      content:
        input.sourceExcerpt
          ? `Re-read the key clue from the source material: "${input.sourceExcerpt.slice(0, 140)}..."`
          : `Check how ${keywords.slice(0, 2).join(' interacts with ') || topic} under edge cases and verify your conclusion carefully.`,
    },
  ];

  const correctOption = input.options?.find((o) => o.isCorrect);
  const answerSummary = correctOption
    ? `${correctOption.label}: ${correctOption.text}`
    : input.correctAnswer || 'Review course notes';

  const isNumerical = input.questionType === 'NUMERICAL';

  return {
    hints,
    explanation: `Correct answer: ${answerSummary}. ${isVerified ? 'Grounded in stored verified question data.' : 'Generated locally without an external LLM — verify against your lecture materials.'}`,
    explanationMeta: {
      whyCorrect: `The expected response aligns with "${answerSummary}" based on the defining rules of ${topic}.`,
      whyOthersIncorrect:
        input.options
          ?.filter((o) => !o.isCorrect)
          .map((o) => ({
            option: `${o.label}: ${o.text}`,
            reason: `This option does not satisfy the exact condition asked about ${topic}.`,
          })) ?? [],
      conceptExplanation: input.sourceExcerpt
        ? `Source excerpt: ${input.sourceExcerpt}`
        : `Review the core principles, assumptions, and trade-offs associated with ${topic}.`,
      practicalExample: `Apply ${topic} to a small textbook instance by tracing input → rule/mechanism → output step by step.`,
      commonMistakes: [
        `Confusing ${topic} with closely related terms from the same chapter.`,
        'Stopping at a partial definition without stating the exact condition or unit.',
      ],
      relatedConcepts: keywords.slice(0, 4),
      recommendedRevisionTopic: topic,
      ...(isNumerical
        ? {
            calculation: {
              given: 'Extract numeric parameters and units stated directly in the question prompt.',
              required: 'Identify the target metric asked for by the prompt.',
              formula: 'Apply the chapter formula connecting the given inputs to the target metric.',
              substitution: 'Substitute the values in consistent base units (e.g., bits vs bytes, ms vs s).',
              steps: ['1. Convert all values to compatible units.', '2. Substitute into the formula.', '3. Simplify and verify order of magnitude.'],
              finalAnswer: input.correctAnswer || 'See verified answer key',
            },
          }
        : {}),
      sourceGrounded: isVerified,
      provenanceNote: isVerified
        ? 'Explanation assembled from verified question data (local tutor engine).'
        : 'AI-generated locally (no external API key configured). Please cross-check with your course slides.',
    },
  };
}

export function localGradeSubjective(input: {
  questionText: string;
  questionType: string;
  correctAnswer?: string | null;
  rubricKeywords?: string[];
  studentAnswer: string;
}): SubjectiveGradeResult {
  const answer = input.studentAnswer.trim();
  if (!answer) {
    return {
      isCorrect: false,
      scoreRatio: 0,
      feedback: 'No answer was submitted.',
      strengths: [],
      missingConcepts: input.rubricKeywords ?? [],
    };
  }

  const normalizedStudent = answer.toLowerCase();
  const refText = (input.correctAnswer || '').toLowerCase();
  const rubric =
    input.rubricKeywords && input.rubricKeywords.length > 0
      ? input.rubricKeywords.map((k) => k.toLowerCase().trim()).filter(Boolean)
      : extractTopicKeywords(refText || input.questionText);

  if (rubric.length === 0) {
    const exactMatch = refText && normalizedStudent === refText.trim();
    return {
      isCorrect: Boolean(exactMatch),
      scoreRatio: exactMatch ? 1 : normalizedStudent.length > 20 ? 0.5 : 0.25,
      feedback: exactMatch
        ? 'Matches the reference answer exactly.'
        : 'Graded heuristically (no rubric keywords configured). Review against the reference explanation.',
      strengths: exactMatch ? ['Exact match with reference answer'] : [],
      missingConcepts: [],
    };
  }

  const matched = rubric.filter((kw) => normalizedStudent.includes(kw));
  const missing = rubric.filter((kw) => !normalizedStudent.includes(kw));
  let ratio = matched.length / rubric.length;

  // Reward concise exact answers for short-answer questions
  if (refText && normalizedStudent === refText.trim()) {
    ratio = 1;
  } else if (refText && refText.length < 80 && normalizedStudent.includes(refText.trim())) {
    ratio = Math.max(ratio, 0.9);
  }

  // Slight length sanity check for essays
  if (input.questionType === 'ESSAY' && answer.split(/\s+/).length < 15) {
    ratio = Math.min(ratio, 0.45);
  }

  ratio = Math.round(ratio * 100) / 100;
  const isCorrect = ratio >= 0.7;

  return {
    isCorrect,
    scoreRatio: ratio,
    feedback:
      ratio >= 0.85
        ? `Strong response covering ${matched.length}/${rubric.length} key rubric concepts.`
        : ratio >= 0.5
          ? `Partial credit: covered ${matched.length}/${rubric.length} rubric concepts (${matched.join(', ')}). Expand on: ${missing.join(', ')}.`
          : `Needs improvement: only ${matched.length}/${rubric.length} expected concepts found. Key missing terms: ${missing.join(', ')}.`,
    strengths: matched.map((m) => `Addressed "${m}"`),
    missingConcepts: missing,
  };
}
