import type { Question, QuestionOption } from '@prisma/client';
import { aiService } from './ai/ai.service.js';

export type QuestionWithOptions = Question & { options: QuestionOption[] };

export interface StudentResponseInput {
  selectedOptionId?: string | null;
  answerText?: string | null;
  matchingResponseJson?: Record<string, string> | null;
}

export interface GradedOutcome {
  isAnswered: boolean;
  isCorrect: boolean | null;
  isPartial: boolean;
  scoreAwarded: number;
  negativeDeduction: number;
  feedback: string;
  aiGraded: boolean;
}

function normalizeText(value: string): string {
  return value.toLowerCase().trim().replace(/\s+/g, ' ').replace(/[.,;:!?]+$/g, '');
}

export async function gradeSingleAnswer(params: {
  question: QuestionWithOptions;
  maxMarks: number;
  response: StudentResponseInput;
  negativeMarkingEnabled: boolean;
  negativeMarkPenalty: number;
  allowAiGrading?: boolean;
}): Promise<GradedOutcome> {
  const { question, maxMarks, response, negativeMarkingEnabled, negativeMarkPenalty } = params;

  const hasText = Boolean(response.answerText && response.answerText.trim().length > 0);
  const hasOption = Boolean(response.selectedOptionId);
  const hasMatching = Boolean(
    response.matchingResponseJson &&
      Object.values(response.matchingResponseJson).some((v) => String(v || '').trim().length > 0)
  );

  const isAnswered = hasOption || hasText || hasMatching;
  if (!isAnswered) {
    return {
      isAnswered: false,
      isCorrect: null,
      isPartial: false,
      scoreAwarded: 0,
      negativeDeduction: 0,
      feedback: 'No answer provided.',
      aiGraded: false,
    };
  }

  const applyWrongPenalty = () =>
    negativeMarkingEnabled ? Math.round(maxMarks * negativeMarkPenalty * 100) / 100 : 0;

  // 1. MCQ
  if (question.questionType === 'MCQ') {
    const selected = question.options.find((o) => o.id === response.selectedOptionId);
    const selectedByLabel =
      !selected && response.answerText
        ? question.options.find((o) => o.label.toUpperCase() === response.answerText!.trim().toUpperCase())
        : undefined;
    const chosen = selected ?? selectedByLabel;
    const correctOpt =
      question.options.find((o) => o.isCorrect) ??
      (question.correctAnswer
        ? question.options.find((o) => o.label.toUpperCase() === question.correctAnswer!.trim().toUpperCase())
        : undefined);

    if (chosen && (chosen.isCorrect || (correctOpt && chosen.id === correctOpt.id))) {
      return {
        isAnswered: true,
        isCorrect: true,
        isPartial: false,
        scoreAwarded: maxMarks,
        negativeDeduction: 0,
        feedback: `Correct! Option ${chosen.label} is the expected answer.`,
        aiGraded: false,
      };
    }

    return {
      isAnswered: true,
      isCorrect: false,
      isPartial: false,
      scoreAwarded: 0,
      negativeDeduction: applyWrongPenalty(),
      feedback: correctOpt
        ? `Incorrect. You chose ${chosen?.label || 'an invalid option'}; the expected answer is ${correctOpt.label}: ${correctOpt.text}.`
        : 'Incorrect.',
      aiGraded: false,
    };
  }

  // 2. TRUE_FALSE
  if (question.questionType === 'TRUE_FALSE') {
    const expected = normalizeText(question.correctAnswer || '');
    const given = normalizeText(response.answerText || '');
    const normalizedExpected = expected.startsWith('t') ? 'true' : expected.startsWith('f') ? 'false' : expected;
    const normalizedGiven = given.startsWith('t') ? 'true' : given.startsWith('f') ? 'false' : given;
    const isCorrect = Boolean(normalizedExpected) && normalizedGiven === normalizedExpected;
    return {
      isAnswered: true,
      isCorrect,
      isPartial: false,
      scoreAwarded: isCorrect ? maxMarks : 0,
      negativeDeduction: isCorrect ? 0 : applyWrongPenalty(),
      feedback: isCorrect
        ? 'Correct!'
        : `Incorrect. The expected answer is ${question.correctAnswer || 'N/A'}.`,
      aiGraded: false,
    };
  }

  // 3. FILL_BLANK
  if (question.questionType === 'FILL_BLANK') {
    const accepted = (question.correctAnswer || '')
      .split('|')
      .map((a) => normalizeText(a))
      .filter(Boolean);
    const given = normalizeText(response.answerText || '');
    const isCorrect = accepted.some((acc) => given === acc);
    return {
      isAnswered: true,
      isCorrect,
      isPartial: false,
      scoreAwarded: isCorrect ? maxMarks : 0,
      negativeDeduction: isCorrect ? 0 : applyWrongPenalty(),
      feedback: isCorrect
        ? 'Correct!'
        : `Incorrect. Expected: ${(question.correctAnswer || '').split('|').join(' / ')}.`,
      aiGraded: false,
    };
  }

  // 4. NUMERICAL
  if (question.questionType === 'NUMERICAL') {
    const expectedRaw = String(question.correctAnswer || '').replace(/[^0-9eE.+-]/g, '');
    const givenRaw = String(response.answerText || '').replace(/[^0-9eE.+-]/g, '');
    const expected = Number(expectedRaw);
    const given = Number(givenRaw);
    const tolerance = question.answerTolerance ?? 0.01;

    if (!Number.isFinite(given) || !Number.isFinite(expected)) {
      return {
        isAnswered: true,
        isCorrect: false,
        isPartial: false,
        scoreAwarded: 0,
        negativeDeduction: applyWrongPenalty(),
        feedback: `Invalid numerical response. Expected ${question.correctAnswer}${question.unit ? ` ${question.unit}` : ''}.`,
        aiGraded: false,
      };
    }

    const diff = Math.abs(given - expected);
    const isCorrect = diff <= tolerance;
    return {
      isAnswered: true,
      isCorrect,
      isPartial: false,
      scoreAwarded: isCorrect ? maxMarks : 0,
      negativeDeduction: isCorrect ? 0 : applyWrongPenalty(),
      feedback: isCorrect
        ? `Correct! Your value (${given}${question.unit ? ` ${question.unit}` : ''}) is within tolerance (±${tolerance}).`
        : `Incorrect. Expected ${expected}${question.unit ? ` ${question.unit}` : ''} (±${tolerance}), but received ${given}.`,
      aiGraded: false,
    };
  }

  // 5. MATCHING
  if (question.questionType === 'MATCHING') {
    const pairs = Array.isArray(question.matchingPairsJson)
      ? (question.matchingPairsJson as Array<{ left: string; right: string }>)
      : [];
    const responseMap = response.matchingResponseJson || {};
    if (pairs.length === 0) {
      return {
        isAnswered: true,
        isCorrect: false,
        isPartial: false,
        scoreAwarded: 0,
        negativeDeduction: 0,
        feedback: 'No answer key configured for matching pairs.',
        aiGraded: false,
      };
    }

    let correctMatches = 0;
    for (const pair of pairs) {
      const studentRight = normalizeText(String(responseMap[pair.left] || ''));
      if (studentRight && studentRight === normalizeText(pair.right)) {
        correctMatches += 1;
      }
    }
    const ratio = correctMatches / pairs.length;
    const scoreAwarded = Math.round(maxMarks * ratio * 100) / 100;
    const allRight = correctMatches === pairs.length;
    return {
      isAnswered: true,
      isCorrect: allRight,
      isPartial: !allRight && correctMatches > 0,
      scoreAwarded,
      negativeDeduction: allRight ? 0 : correctMatches === 0 ? applyWrongPenalty() : 0,
      feedback: allRight
        ? `All ${pairs.length} pairs matched correctly!`
        : `Matched ${correctMatches} out of ${pairs.length} pairs correctly.`,
      aiGraded: false,
    };
  }

  // 6. SHORT_ANSWER & 7. ESSAY
  const rubricKeywords = Array.isArray(question.rubricKeywordsJson)
    ? (question.rubricKeywordsJson as string[])
    : [];

  // Fast exact check for SHORT_ANSWER before invoking AI
  if (question.questionType === 'SHORT_ANSWER' && question.correctAnswer) {
    const normGiven = normalizeText(response.answerText || '');
    const accepted = question.correctAnswer.split('|').map((v) => normalizeText(v));
    if (accepted.includes(normGiven)) {
      return {
        isAnswered: true,
        isCorrect: true,
        isPartial: false,
        scoreAwarded: maxMarks,
        negativeDeduction: 0,
        feedback: 'Exact match with reference answer.',
        aiGraded: false,
      };
    }
  }

  if (params.allowAiGrading === false) {
    return {
      isAnswered: true,
      isCorrect: false,
      isPartial: false,
      scoreAwarded: 0,
      negativeDeduction: 0,
      feedback: 'Saved for grading on submission.',
      aiGraded: false,
    };
  }

  const graded = await aiService.gradeSubjective({
    questionText: question.questionText,
    questionType: question.questionType,
    correctAnswer: question.correctAnswer,
    rubricKeywords,
    studentAnswer: response.answerText || '',
    maxMarks,
  });

  const scoreAwarded = Math.round(maxMarks * graded.result.scoreRatio * 100) / 100;
  const isPartial = !graded.result.isCorrect && graded.result.scoreRatio >= 0.25;
  return {
    isAnswered: true,
    isCorrect: graded.result.isCorrect,
    isPartial,
    scoreAwarded,
    negativeDeduction: !graded.result.isCorrect && !isPartial ? applyWrongPenalty() : 0,
    feedback: `${graded.result.feedback} (${graded.providerUsed === 'local-fallback' ? 'Rubric engine' : `AI: ${graded.providerUsed}`})`,
    aiGraded: graded.aiGraded,
  };
}
