import { env, resolveActiveAIProvider, type ResolvedAIProvider } from '../../config/env.js';
import { logger } from '../../lib/logger.js';
import {
  extractionResponseSchema,
  subjectiveGradeSchema,
  tutorOutputSchema,
  type AIJsonProvider,
  type ExtractedQuestion,
  type SubjectiveGradeResult,
  type TutorOutput,
} from './ai.types.js';
import { OpenAICompatibleProvider } from './providers/openai-compatible.provider.js';
import { GeminiProvider } from './providers/gemini.provider.js';
import { AnthropicProvider } from './providers/anthropic.provider.js';
import {
  localExtractQuestions,
  localGenerateTutor,
  localGradeSubjective,
} from './providers/local-fallback.provider.js';

function buildProvider(kind: ResolvedAIProvider): AIJsonProvider | null {
  switch (kind) {
    case 'openai':
      return new OpenAICompatibleProvider({
        name: 'openai',
        baseUrl: env.AI_BASE_URL || 'https://api.openai.com/v1',
        apiKey: env.OPENAI_API_KEY,
        model: env.OPENAI_MODEL,
      });
    case 'gemini':
      return new GeminiProvider(env.GEMINI_API_KEY, env.GEMINI_MODEL);
    case 'anthropic':
      return new AnthropicProvider(env.ANTHROPIC_API_KEY, env.ANTHROPIC_MODEL);
    case 'ollama':
      return new OpenAICompatibleProvider({
        name: 'ollama',
        baseUrl: `${(env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434').replace(/\/+$/, '')}/v1`,
        model: env.OLLAMA_MODEL,
      });
    default:
      return null;
  }
}

export const aiService = {
  getActiveProviderName(): ResolvedAIProvider {
    return resolveActiveAIProvider();
  },

  async extractQuestionsFromDocument(params: {
    text: string;
    courseTitle?: string;
    availableChapters?: string[];
  }): Promise<{ questions: ExtractedQuestion[]; summaryNotes: string; providerUsed: string }> {
    const providerKind = resolveActiveAIProvider();
    const provider = buildProvider(providerKind);

    if (!provider) {
      const local = localExtractQuestions(params.text, {
        courseTitle: params.courseTitle,
        availableChapters: params.availableChapters,
      });
      return { ...local, providerUsed: 'local-fallback' };
    }

    const truncatedText = params.text.slice(0, 28_000);
    const systemPrompt = `You are ExamForge AI, an academic examination parser.
Your job is to extract structured examination questions from university lecture materials or past papers.
STRICT RULES:
1. Preserve the original question wording faithfully.
2. Identify question boundaries, question types (MCQ, TRUE_FALSE, SHORT_ANSWER, FILL_BLANK, MATCHING, NUMERICAL, ESSAY), and options.
3. If the source explicitly provides a correct answer, set answerProvenance="VERIFIED_SOURCE" and needsVerification=false.
4. If the source does NOT provide an answer, you may suggest one, BUT you MUST set answerProvenance="AI_GENERATED_UNVERIFIED" and needsVerification=true.
5. Never invent fake citations. Ground explanations in the source excerpt whenever available.
6. Provide 3 progressive hints (level 1 subtle clue, level 2 conceptual direction, level 3 strong clue without giving away the exact answer).
7. Assign reasonable difficulty (EASY, MEDIUM, HARD), marks, suggestedChapter, suggestedTopic, tags, and sourceExcerpt.
Return JSON: { "summaryNotes": string, "questions": [...] }.`;

    const userPrompt = `Course: ${params.courseTitle || 'General'}
Existing chapters: ${(params.availableChapters || []).join(', ') || 'None yet'}

Source Document Text:
"""
${truncatedText}
"""`;

    try {
      const res = await provider.completeJson({
        systemPrompt,
        userPrompt,
        schema: extractionResponseSchema,
        maxTokens: 4096,
      });
      return {
        questions: res.questions,
        summaryNotes: res.summaryNotes || `Extracted ${res.questions.length} question(s) with ${provider.name}.`,
        providerUsed: provider.name,
      };
    } catch (err) {
      logger.warn(`AI extraction failed with ${provider.name}, falling back to local parser:`, err);
      const local = localExtractQuestions(params.text, {
        courseTitle: params.courseTitle,
        availableChapters: params.availableChapters,
      });
      return {
        ...local,
        summaryNotes: `${provider.name} unavailable (${err instanceof Error ? err.message : 'error'}). ${local.summaryNotes}`,
        providerUsed: 'local-fallback',
      };
    }
  },

  async generateHintsAndExplanation(input: {
    questionText: string;
    questionType: string;
    correctAnswer?: string | null;
    options?: Array<{ label: string; text: string; isCorrect: boolean }>;
    courseTitle?: string | null;
    chapterTitle?: string | null;
    topicTitle?: string | null;
    sourceExcerpt?: string | null;
    answerProvenance: string;
  }): Promise<{ output: TutorOutput; providerUsed: string }> {
    const providerKind = resolveActiveAIProvider();
    const provider = buildProvider(providerKind);

    if (!provider) {
      return {
        output: localGenerateTutor(input),
        providerUsed: 'local-fallback',
      };
    }

    const systemPrompt = `You are ExamForge AI Tutor. Generate progressive hints (levels 1, 2, 3) and a deep post-answer explanation.
Never fabricate facts outside the provided context; clearly mark if an item is AI-generated rather than verified source material.
For NUMERICAL questions, populate explanationMeta.calculation with given, required, formula, substitution, steps, finalAnswer.
Return JSON matching:
{
  "hints": [{"level":1,"content":""},{"level":2,"content":""},{"level":3,"content":""}],
  "explanation": "",
  "explanationMeta": {
    "whyCorrect": "",
    "whyOthersIncorrect": [{"option":"","reason":""}],
    "conceptExplanation": "",
    "practicalExample": "",
    "commonMistakes": [""],
    "relatedConcepts": [""],
    "recommendedRevisionTopic": "",
    "calculation": {"given":"","required":"","formula":"","substitution":"","steps":[""],"finalAnswer":""},
    "sourceGrounded": false,
    "provenanceNote": ""
  }
}`;

    const userPrompt = JSON.stringify(input, null, 2);

    try {
      const output = await provider.completeJson({
        systemPrompt,
        userPrompt,
        schema: tutorOutputSchema,
        maxTokens: 2048,
      });
      return { output, providerUsed: provider.name };
    } catch (err) {
      logger.warn(`AI tutor failed with ${provider.name}, using local tutor:`, err);
      return { output: localGenerateTutor(input), providerUsed: 'local-fallback' };
    }
  },

  async gradeSubjective(input: {
    questionText: string;
    questionType: string;
    correctAnswer?: string | null;
    rubricKeywords?: string[];
    studentAnswer: string;
    maxMarks: number;
  }): Promise<{ result: SubjectiveGradeResult; aiGraded: boolean; providerUsed: string }> {
    const providerKind = resolveActiveAIProvider();
    const provider = buildProvider(providerKind);

    if (!provider) {
      return {
        result: localGradeSubjective(input),
        aiGraded: true,
        providerUsed: 'local-fallback',
      };
    }

    const systemPrompt = `You are a fair, rigorous university examiner grading a ${input.questionType} answer.
Score strictly against the reference answer and rubric keywords.
Return JSON: { "isCorrect": boolean, "scoreRatio": number (0..1), "feedback": string, "strengths": string[], "missingConcepts": string[] }.`;

    try {
      const result = await provider.completeJson({
        systemPrompt,
        userPrompt: JSON.stringify(input),
        schema: subjectiveGradeSchema,
        maxTokens: 800,
      });
      return { result, aiGraded: true, providerUsed: provider.name };
    } catch (err) {
      logger.warn(`AI grading failed with ${provider.name}, using local rubric grader:`, err);
      return {
        result: localGradeSubjective(input),
        aiGraded: true,
        providerUsed: 'local-fallback',
      };
    }
  },

  async generateQuestionsFromPrompt(input: {
    prompt: string;
    courseTitle: string;
    chapterTitle?: string;
    count: number;
    questionTypes: string[];
    difficulty: 'EASY' | 'MEDIUM' | 'HARD' | 'MIXED';
    chapterNotesText?: string;
  }): Promise<{ questions: ExtractedQuestion[]; summaryNotes: string; providerUsed: string; model: string }> {
    const providerKind = resolveActiveAIProvider();
    const provider = buildProvider(providerKind);

    if (!provider) {
      throw new Error('No AI provider API key is configured. Add GEMINI_API_KEY in .env.');
    }

    const activeModel =
      providerKind === 'gemini'
        ? env.GEMINI_MODEL
        : providerKind === 'openai'
          ? env.OPENAI_MODEL
          : providerKind === 'anthropic'
            ? env.ANTHROPIC_MODEL
            : env.OLLAMA_MODEL;

    const systemPrompt = `You are SE-file AI, an expert university examination author.
Generate EXACTLY ${input.count} high-quality, exam-oriented questions matching the user's prompt.

STRICT OUTPUT & QUALITY RULES:
1. Only use these questionType values: ${input.questionTypes.join(', ')}.
2. Difficulty target: ${input.difficulty === 'MIXED' ? 'mix of EASY, MEDIUM, and HARD' : input.difficulty}.
3. For MCQ: include EXACTLY 4 options with labels "A", "B", "C", "D", EXACTLY ONE option with isCorrect=true, and set correctAnswer to that option's label ("A", "B", "C", or "D").
4. For TRUE_FALSE: set correctAnswer to "True" or "False", and options=[].
5. For FILL_BLANK: write a clear blank using "__________" in questionText, concise correctAnswer (exact technical term), options=[].
6. For SHORT_ANSWER: write a clear exam prompt and a structured, thorough correctAnswer, options=[].
7. For NUMERICAL: include full step-by-step calculation in explanation AND explanationMeta.calculation.
8. Include a clear, accurate "explanation" for EVERY question.
9. Include EXACTLY 3 progressive hints in "hints" for EVERY question:
   - level 1: subtle clue directing thinking
   - level 2: stronger conceptual direction
   - level 3: strong clue without revealing the exact answer
10. Set answerProvenance="AI_GENERATED_UNVERIFIED", needsVerification=true, confidenceScore=0.85.
11. Match the exact terminology and concepts from the provided chapter notes whenever supplied.
12. Return ONLY valid JSON matching this EXACT shape:
{
  "summaryNotes": "short summary",
  "questions": [
    {
      "questionText": "...",
      "questionType": "MCQ",
      "difficulty": "HARD",
      "marks": 1,
      "options": [{"label":"A","text":"...","isCorrect":false},{"label":"B","text":"...","isCorrect":true},{"label":"C","text":"...","isCorrect":false},{"label":"D","text":"...","isCorrect":false}],
      "correctAnswer": "B",
      "explanation": "...",
      "hints": [{"level":1,"content":"..."},{"level":2,"content":"..."},{"level":3,"content":"..."}],
      "tags": ["topic"],
      "answerProvenance": "AI_GENERATED_UNVERIFIED",
      "needsVerification": true
    }
  ]
}.`;

    const contextBlock = input.chapterNotesText?.trim()
      ? `\n\nReference Chapter Notes (match this terminology & content):\n"""\n${input.chapterNotesText.slice(0, 18_000)}\n"""`
      : '';

    const userPrompt = `Course: ${input.courseTitle}
Chapter: ${input.chapterTitle || 'General'}
User Prompt: ${input.prompt}
Requested Count: ${input.count}
Allowed Types: ${input.questionTypes.join(', ')}
Difficulty: ${input.difficulty}${contextBlock}`;

    const res = await provider.completeJson({
      systemPrompt,
      userPrompt,
      schema: extractionResponseSchema,
      maxTokens: 8192,
    });

    const sanitized = res.questions.slice(0, input.count).map((q) => {
      const normalized = { ...q, answerProvenance: 'AI_GENERATED_UNVERIFIED' as const, needsVerification: true };
      if (q.questionType === 'MCQ' && q.options?.length) {
        const rightOpt = q.options.find((o) => o.isCorrect);
        if (rightOpt && !normalized.correctAnswer) normalized.correctAnswer = rightOpt.label;
      }
      return normalized;
    });

    return {
      questions: sanitized,
      summaryNotes: res.summaryNotes || `Generated ${sanitized.length} question(s) with ${provider.name}.`,
      providerUsed: provider.name,
      model: activeModel,
    };
  },
};
