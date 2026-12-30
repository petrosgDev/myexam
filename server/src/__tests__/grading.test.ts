import { describe, expect, it } from 'vitest';
import { gradeSingleAnswer } from '../services/grading.service.js';
import { extractJsonFromText } from '../services/ai/ai.types.js';
import {
  localExtractQuestions,
  localGradeSubjective,
} from '../services/ai/providers/local-fallback.provider.js';
import type { Question, QuestionOption } from '@prisma/client';

function mockQuestion(overrides: Partial<Question> & { options?: QuestionOption[] }) {
  return {
    id: 'q1',
    userId: 'u1',
    courseId: 'c1',
    chapterId: null,
    topicId: null,
    sourceDocumentId: null,
    questionText: 'Sample question',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    marks: 2,
    correctAnswer: null,
    answerTolerance: null,
    unit: null,
    matchingPairsJson: null,
    rubricKeywordsJson: null,
    explanation: null,
    explanationMetaJson: null,
    answerProvenance: 'VERIFIED_SOURCE',
    sourceExcerpt: null,
    tags: [],
    isSavedDifficult: false,
    usageCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    options: [],
    ...overrides,
  } as Question & { options: QuestionOption[] };
}

describe('Server Grading Engine', () => {
  it('grades MCQ correctly and applies negative marking on wrong selection', async () => {
    const q = mockQuestion({
      questionType: 'MCQ',
      correctAnswer: 'B',
      options: [
        { id: 'o1', questionId: 'q1', label: 'A', text: 'Wrong', isCorrect: false, explanation: null, orderIndex: 0 },
        { id: 'o2', questionId: 'q1', label: 'B', text: 'Right', isCorrect: true, explanation: null, orderIndex: 1 },
      ],
    });

    const correctRes = await gradeSingleAnswer({
      question: q,
      maxMarks: 2,
      response: { selectedOptionId: 'o2' },
      negativeMarkingEnabled: true,
      negativeMarkPenalty: 0.25,
    });
    expect(correctRes.isCorrect).toBe(true);
    expect(correctRes.scoreAwarded).toBe(2);
    expect(correctRes.negativeDeduction).toBe(0);

    const wrongRes = await gradeSingleAnswer({
      question: q,
      maxMarks: 2,
      response: { selectedOptionId: 'o1' },
      negativeMarkingEnabled: true,
      negativeMarkPenalty: 0.25,
    });
    expect(wrongRes.isCorrect).toBe(false);
    expect(wrongRes.scoreAwarded).toBe(0);
    expect(wrongRes.negativeDeduction).toBe(0.5);
  });

  it('grades NUMERICAL answers within tolerance', async () => {
    const q = mockQuestion({
      questionType: 'NUMERICAL',
      correctAnswer: '120',
      answerTolerance: 0.5,
      unit: 'ns',
    });

    const ok = await gradeSingleAnswer({
      question: q,
      maxMarks: 4,
      response: { answerText: '120.4 ns' },
      negativeMarkingEnabled: false,
      negativeMarkPenalty: 0,
    });
    expect(ok.isCorrect).toBe(true);
    expect(ok.scoreAwarded).toBe(4);

    const bad = await gradeSingleAnswer({
      question: q,
      maxMarks: 4,
      response: { answerText: '125' },
      negativeMarkingEnabled: false,
      negativeMarkPenalty: 0,
    });
    expect(bad.isCorrect).toBe(false);
  });

  it('grades MATCHING questions with partial credit', async () => {
    const q = mockQuestion({
      questionType: 'MATCHING',
      matchingPairsJson: [
        { left: 'SRP', right: 'Single reason to change' },
        { left: 'OCP', right: 'Open for extension' },
      ] as never,
    });

    const partial = await gradeSingleAnswer({
      question: q,
      maxMarks: 4,
      response: { matchingResponseJson: { SRP: 'Single reason to change', OCP: 'Wrong' } },
      negativeMarkingEnabled: false,
      negativeMarkPenalty: 0,
    });
    expect(partial.isCorrect).toBe(false);
    expect(partial.isPartial).toBe(true);
    expect(partial.scoreAwarded).toBe(2);
  });

  it('grades FILL_BLANK with pipe-delimited alternatives', async () => {
    const q = mockQuestion({
      questionType: 'FILL_BLANK',
      correctAnswer: 'turnaround|turnaround time',
    });

    const res = await gradeSingleAnswer({
      question: q,
      maxMarks: 1,
      response: { answerText: 'Turnaround Time.' },
      negativeMarkingEnabled: false,
      negativeMarkPenalty: 0,
    });
    expect(res.isCorrect).toBe(true);
  });
});

describe('AI JSON & Local Fallback Parsing', () => {
  it('extracts JSON from fenced markdown', () => {
    const raw = 'Here is the result:\n```json\n{"ok": true, "count": 3}\n```';
    expect(extractJsonFromText(raw)).toEqual({ ok: true, count: 3 });
  });

  it('flags missing answers as needing verification during local document extraction', () => {
    const sample = `
1. Which protocol provides reliable byte-stream delivery? [2 marks]
A) UDP
B) TCP
C) ICMP
Answer: B

2. Explain why thrashing happens in virtual memory systems.
`;
    const res = localExtractQuestions(sample, { courseTitle: 'Operating Systems' });
    expect(res.questions.length).toBe(2);
    expect(res.questions[0].questionType).toBe('MCQ');
    expect(res.questions[0].correctAnswer).toBe('B');
    expect(res.questions[0].answerProvenance).toBe('VERIFIED_SOURCE');
    expect(res.questions[0].needsVerification).toBe(false);

    expect(res.questions[1].answerProvenance).toBe('AI_GENERATED_UNVERIFIED');
    expect(res.questions[1].needsVerification).toBe(true);
  });

  it('grades subjective responses using rubric keywords', () => {
    const res = localGradeSubjective({
      questionText: 'Compare mutex and semaphore.',
      questionType: 'SHORT_ANSWER',
      rubricKeywords: ['ownership', 'signaling', 'priority'],
      studentAnswer: 'A mutex enforces thread ownership whereas a semaphore is mainly for signaling.',
    });
    expect(res.scoreRatio).toBeCloseTo(0.67, 1);
    expect(res.missingConcepts).toContain('priority');
  });
});
