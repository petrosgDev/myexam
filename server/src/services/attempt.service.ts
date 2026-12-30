import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { BadRequest, Forbidden, NotFound } from '../lib/errors.js';
import { gradeSingleAnswer } from './grading.service.js';
import { tutorService } from './tutor.service.js';

function stableShuffle<T>(arr: T[], seedStr: string): T[] {
  let seed = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function dayBucket(date: Date): { dayStart: Date; dayKey: string } {
  const dayStart = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayKey = dayStart.toISOString().slice(0, 10);
  return { dayStart, dayKey };
}

export const attemptService = {
  async start(userId: string, examId: string) {
    const exam = await prisma.exam.findFirst({
      where: { id: examId, userId },
      include: { _count: { select: { examQuestions: true } } },
    });
    if (!exam) throw NotFound('Examination not found');
    if (exam._count.examQuestions === 0) {
      throw BadRequest('This examination has no questions.');
    }

    // Resume existing in-progress attempt if not expired
    const existing = await prisma.examAttempt.findFirst({
      where: { examId, userId, status: 'IN_PROGRESS' },
      orderBy: { startedAt: 'desc' },
    });
    if (existing) {
      if (existing.expiresAt.getTime() > Date.now()) {
        return this.getWorkspaceState(userId, existing.id);
      }
      // Auto-submit expired attempt before starting fresh? Better return it after auto-submit.
      await this.submit(userId, existing.id, true);
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + exam.durationMinutes * 60 * 1000);
    const attempt = await prisma.examAttempt.create({
      data: {
        examId: exam.id,
        userId,
        mode: exam.mode,
        status: 'IN_PROGRESS',
        startedAt: now,
        expiresAt,
        lastHeartbeatAt: now,
      },
    });

    return this.getWorkspaceState(userId, attempt.id);
  },

  async listInProgress(userId: string) {
    return prisma.examAttempt.findMany({
      where: { userId, status: 'IN_PROGRESS' },
      include: {
        exam: {
          select: {
            id: true,
            title: true,
            mode: true,
            durationMinutes: true,
            totalMarks: true,
            course: { select: { id: true, title: true, color: true } },
            _count: { select: { examQuestions: true } },
          },
        },
        _count: { select: { answers: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
  },

  async getWorkspaceState(userId: string, attemptId: string): Promise<Record<string, unknown>> {
    const attempt = await prisma.examAttempt.findFirst({
      where: { id: attemptId, userId },
      include: {
        exam: {
          include: {
            course: { select: { id: true, title: true, color: true, code: true } },
            examQuestions: {
              orderBy: { orderIndex: 'asc' },
              include: {
                question: {
                  include: {
                    chapter: { select: { id: true, title: true } },
                    topic: { select: { id: true, title: true } },
                    sourceDocument: { select: { id: true, originalName: true } },
                    options: { orderBy: { orderIndex: 'asc' } },
                    hints: { orderBy: { level: 'asc' } },
                  },
                },
              },
            },
          },
        },
        answers: true,
        result: true,
      },
    });

    if (!attempt) throw NotFound('Attempt not found');

    // Enforce timer expiration server-side
    if (attempt.status === 'IN_PROGRESS' && Date.now() >= attempt.expiresAt.getTime()) {
      await this.submit(userId, attempt.id, true);
      return this.getWorkspaceState(userId, attempt.id);
    }

    const isSimulationActive =
      attempt.mode === 'EXAM_SIMULATION' && attempt.status === 'IN_PROGRESS';
    const isSubmitted = attempt.status === 'SUBMITTED' || attempt.status === 'AUTO_SUBMITTED';
    const answerMap = new Map(attempt.answers.map((a) => [a.questionId, a]));

    const questions = attempt.exam.examQuestions.map((eq, idx) => {
      const q = eq.question;
      const ans = answerMap.get(q.id);
      const revealAnswer =
        isSubmitted || (!isSimulationActive && Boolean(ans?.isCheckedInLearning));

      // Apply deterministic option randomization order if configured
      let orderedOptions = q.options;
      if (Array.isArray(eq.optionOrderJson) && eq.optionOrderJson.length > 0) {
        const order = eq.optionOrderJson as string[];
        orderedOptions = [...q.options].sort((a, b) => {
          const ia = order.indexOf(a.id);
          const ib = order.indexOf(b.id);
          return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
        });
      }

      // For MATCHING questions, send left prompts and shuffled right choices separately
      const rawPairs = Array.isArray(q.matchingPairsJson)
        ? (q.matchingPairsJson as Array<{ left: string; right: string }>)
        : [];
      const matchingPrompts = rawPairs.map((p) => p.left);
      const matchingChoices = stableShuffle(
        rawPairs.map((p) => p.right),
        `${attempt.id}:${q.id}`
      );

      const hintsAllowed = !isSimulationActive;
      const unlockedHints =
        hintsAllowed && ans && ans.hintsUsedLevel > 0
          ? q.hints.filter((h) => h.level <= ans.hintsUsedLevel)
          : [];

      return {
        orderIndex: idx,
        examQuestionId: eq.id,
        questionId: q.id,
        marks: eq.marks,
        questionText: q.questionText,
        questionType: q.questionType,
        difficulty: q.difficulty,
        unit: q.unit,
        chapter: q.chapter,
        topic: q.topic,
        tags: q.tags,
        isSavedDifficult: q.isSavedDifficult,
        answerProvenance: q.answerProvenance,
        sourceDocument: q.sourceDocument,
        options: orderedOptions.map((o) => ({
          id: o.id,
          label: o.label,
          text: o.text,
          ...(revealAnswer ? { isCorrect: o.isCorrect, explanation: o.explanation } : {}),
        })),
        matchingPrompts,
        matchingChoices,
        hintsAllowed,
        hintsUsedLevel: ans?.hintsUsedLevel ?? 0,
        unlockedHints,
        totalHintsAvailable: 3,
        // Never leak answers or explanations during an active simulation attempt
        ...(revealAnswer
          ? {
              correctAnswer: q.correctAnswer,
              answerTolerance: q.answerTolerance,
              matchingPairs: rawPairs,
              explanation: q.explanation,
              explanationMeta: q.explanationMetaJson,
              sourceExcerpt: q.sourceExcerpt,
            }
          : {}),
        answer: ans
          ? {
              selectedOptionId: ans.selectedOptionId,
              answerText: ans.answerText,
              matchingResponseJson: ans.matchingResponseJson,
              isMarkedForReview: ans.isMarkedForReview,
              isCheckedInLearning: ans.isCheckedInLearning,
              answeredAt: ans.answeredAt,
              ...(revealAnswer
                ? {
                    isCorrect: ans.isCorrect,
                    scoreAwarded: ans.scoreAwarded,
                    gradingFeedback: ans.gradingFeedback,
                    aiGraded: ans.aiGraded,
                  }
                : {}),
            }
          : null,
      };
    });

    const remainingSeconds = Math.max(
      0,
      Math.floor((attempt.expiresAt.getTime() - Date.now()) / 1000)
    );

    return {
      attempt: {
        id: attempt.id,
        examId: attempt.examId,
        mode: attempt.mode,
        status: attempt.status,
        startedAt: attempt.startedAt,
        expiresAt: attempt.expiresAt,
        submittedAt: attempt.submittedAt,
        timeSpentSeconds: attempt.timeSpentSeconds,
        currentQuestionIndex: attempt.currentQuestionIndex,
        remainingSeconds: attempt.status === 'IN_PROGRESS' ? remainingSeconds : 0,
      },
      exam: {
        id: attempt.exam.id,
        title: attempt.exam.title,
        description: attempt.exam.description,
        mode: attempt.exam.mode,
        course: attempt.exam.course,
        durationMinutes: attempt.exam.durationMinutes,
        totalMarks: attempt.exam.totalMarks,
        negativeMarkingEnabled: attempt.exam.negativeMarkingEnabled,
        negativeMarkPenalty: attempt.exam.negativeMarkPenalty,
        passingScorePercent: attempt.exam.passingScorePercent,
      },
      questions,
      result: attempt.result,
    };
  },

  async saveAnswer(
    userId: string,
    attemptId: string,
    data: {
      questionId: string;
      selectedOptionId?: string | null;
      answerText?: string | null;
      matchingResponseJson?: Record<string, string> | null;
      isMarkedForReview?: boolean;
      currentQuestionIndex?: number;
      clearAnswer?: boolean;
    }
  ) {
    const attempt = await prisma.examAttempt.findFirst({
      where: { id: attemptId, userId },
      include: { exam: { include: { examQuestions: { select: { questionId: true } } } } },
    });
    if (!attempt) throw NotFound('Attempt not found');
    if (attempt.status !== 'IN_PROGRESS') {
      throw BadRequest('Cannot modify answers after submission.');
    }

    if (Date.now() >= attempt.expiresAt.getTime()) {
      await this.submit(userId, attemptId, true);
      throw BadRequest('Time expired. Your examination has been auto-submitted.');
    }

    const belongs = attempt.exam.examQuestions.some((eq) => eq.questionId === data.questionId);
    if (!belongs) throw BadRequest('Question does not belong to this examination.');

    const now = new Date();
    const hasValue =
      !data.clearAnswer &&
      (Boolean(data.selectedOptionId) ||
        Boolean(data.answerText && data.answerText.trim().length > 0) ||
        Boolean(
          data.matchingResponseJson &&
            Object.values(data.matchingResponseJson).some((v) => String(v || '').trim().length > 0)
        ));

    const updatedAnswer = await prisma.studentAnswer.upsert({
      where: { attemptId_questionId: { attemptId, questionId: data.questionId } },
      create: {
        attemptId,
        questionId: data.questionId,
        selectedOptionId: data.clearAnswer ? null : (data.selectedOptionId ?? null),
        answerText: data.clearAnswer ? null : (data.answerText ?? null),
        matchingResponseJson: data.clearAnswer
          ? undefined
          : (data.matchingResponseJson as unknown as Prisma.InputJsonValue),
        isMarkedForReview: data.isMarkedForReview ?? false,
        answeredAt: hasValue ? now : null,
      },
      update: {
        ...(data.clearAnswer
          ? {
              selectedOptionId: null,
              answerText: null,
              matchingResponseJson: undefined,
              answeredAt: null,
              isCheckedInLearning: false,
            }
          : {
              ...(data.selectedOptionId !== undefined ? { selectedOptionId: data.selectedOptionId } : {}),
              ...(data.answerText !== undefined ? { answerText: data.answerText } : {}),
              ...(data.matchingResponseJson !== undefined
                ? {
                    matchingResponseJson: data.matchingResponseJson as unknown as Prisma.InputJsonValue,
                  }
                : {}),
              ...(hasValue ? { answeredAt: now } : {}),
            }),
        ...(data.isMarkedForReview !== undefined ? { isMarkedForReview: data.isMarkedForReview } : {}),
      },
    });

    const elapsedSeconds = Math.max(
      0,
      Math.floor((now.getTime() - attempt.startedAt.getTime()) / 1000)
    );
    await prisma.examAttempt.update({
      where: { id: attemptId },
      data: {
        lastHeartbeatAt: now,
        timeSpentSeconds: Math.min(elapsedSeconds, attempt.exam.durationMinutes * 60),
        ...(data.currentQuestionIndex !== undefined
          ? { currentQuestionIndex: data.currentQuestionIndex }
          : {}),
      },
    });

    return {
      saved: true,
      updatedAt: updatedAnswer.updatedAt,
      answer: {
        selectedOptionId: updatedAnswer.selectedOptionId,
        answerText: updatedAnswer.answerText,
        matchingResponseJson: updatedAnswer.matchingResponseJson,
        isMarkedForReview: updatedAnswer.isMarkedForReview,
        answeredAt: updatedAnswer.answeredAt,
      },
    };
  },

  async checkAnswerInLearningMode(userId: string, attemptId: string, questionId: string) {
    const attempt = await prisma.examAttempt.findFirst({
      where: { id: attemptId, userId },
      include: { exam: { include: { examQuestions: true } } },
    });
    if (!attempt) throw NotFound('Attempt not found');
    if (attempt.mode === 'EXAM_SIMULATION' && attempt.status === 'IN_PROGRESS') {
      throw Forbidden('Immediate feedback is disabled in Exam Simulation mode.');
    }

    const eq = attempt.exam.examQuestions.find((item) => item.questionId === questionId);
    if (!eq) throw NotFound('Question not in this examination.');

    const fullQuestion = await tutorService.ensureHintsAndExplanation(questionId, userId);
    const ans = await prisma.studentAnswer.findUnique({
      where: { attemptId_questionId: { attemptId, questionId } },
    });

    const graded = await gradeSingleAnswer({
      question: fullQuestion,
      maxMarks: eq.marks,
      response: {
        selectedOptionId: ans?.selectedOptionId,
        answerText: ans?.answerText,
        matchingResponseJson: (ans?.matchingResponseJson as Record<string, string>) ?? null,
      },
      negativeMarkingEnabled: attempt.exam.negativeMarkingEnabled,
      negativeMarkPenalty: attempt.exam.negativeMarkPenalty,
      allowAiGrading: true,
    });

    await prisma.studentAnswer.upsert({
      where: { attemptId_questionId: { attemptId, questionId } },
      create: {
        attemptId,
        questionId,
        isCheckedInLearning: true,
        isCorrect: graded.isCorrect,
        scoreAwarded: graded.scoreAwarded,
        gradingFeedback: graded.feedback,
        aiGraded: graded.aiGraded,
      },
      update: {
        isCheckedInLearning: true,
        isCorrect: graded.isCorrect,
        scoreAwarded: graded.scoreAwarded,
        gradingFeedback: graded.feedback,
        aiGraded: graded.aiGraded,
      },
    });

    return {
      questionId,
      graded,
      correctAnswer: fullQuestion.correctAnswer,
      answerTolerance: fullQuestion.answerTolerance,
      unit: fullQuestion.unit,
      matchingPairs: fullQuestion.matchingPairsJson,
      options: fullQuestion.options.map((o) => ({
        id: o.id,
        label: o.label,
        text: o.text,
        isCorrect: o.isCorrect,
        explanation: o.explanation,
      })),
      explanation: fullQuestion.explanation,
      explanationMeta: fullQuestion.explanationMetaJson,
      sourceExcerpt: fullQuestion.sourceExcerpt,
      answerProvenance: fullQuestion.answerProvenance,
    };
  },

  async submit(userId: string, attemptId: string, isAutoSubmit = false) {
    const attempt = await prisma.examAttempt.findFirst({
      where: { id: attemptId, userId },
      include: {
        exam: {
          include: {
            examQuestions: {
              orderBy: { orderIndex: 'asc' },
              include: {
                question: {
                  include: {
                    chapter: { select: { id: true, title: true } },
                    topic: { select: { id: true, title: true } },
                    options: { orderBy: { orderIndex: 'asc' } },
                  },
                },
              },
            },
          },
        },
        answers: true,
        result: true,
      },
    });

    if (!attempt) throw NotFound('Attempt not found');
    if (attempt.result) {
      return attempt.result;
    }

    const answerMap = new Map(attempt.answers.map((a) => [a.questionId, a]));

    let answeredCount = 0;
    let correctCount = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;
    let partialCount = 0;
    let rawScore = 0;
    let negativeDeductions = 0;
    let maxScore = 0;

    type Bucket = { label: string; id?: string; total: number; correct: number; earned: number; max: number };
    const chapterBuckets = new Map<string, Bucket>();
    const topicBuckets = new Map<string, Bucket>();
    const diffBuckets = new Map<string, Bucket>();
    const typeBuckets = new Map<string, Bucket>();
    const topicProgressDeltas = new Map<
      string,
      { courseId: string | null; chapterId: string | null; topicId: string | null; answered: number; correct: number }
    >();

    const gradedWrites: Array<{
      questionId: string;
      isCorrect: boolean | null;
      scoreAwarded: number;
      feedback: string;
      aiGraded: boolean;
    }> = [];

    for (const eq of attempt.exam.examQuestions) {
      const q = eq.question;
      maxScore += eq.marks;
      const ans = answerMap.get(q.id);

      const graded = await gradeSingleAnswer({
        question: q,
        maxMarks: eq.marks,
        response: {
          selectedOptionId: ans?.selectedOptionId,
          answerText: ans?.answerText,
          matchingResponseJson: (ans?.matchingResponseJson as Record<string, string>) ?? null,
        },
        negativeMarkingEnabled: attempt.exam.negativeMarkingEnabled,
        negativeMarkPenalty: attempt.exam.negativeMarkPenalty,
        allowAiGrading: true,
      });

      if (!graded.isAnswered) {
        unansweredCount += 1;
      } else {
        answeredCount += 1;
        if (graded.isCorrect === true) correctCount += 1;
        else if (graded.isPartial) partialCount += 1;
        else incorrectCount += 1;
      }

      rawScore += graded.scoreAwarded;
      negativeDeductions += graded.negativeDeduction;

      gradedWrites.push({
        questionId: q.id,
        isCorrect: graded.isCorrect,
        scoreAwarded: graded.scoreAwarded,
        feedback: graded.feedback,
        aiGraded: graded.aiGraded,
      });

      const addBucket = (map: Map<string, Bucket>, key: string, label: string, id?: string) => {
        const b = map.get(key) ?? { label, id, total: 0, correct: 0, earned: 0, max: 0 };
        b.total += 1;
        if (graded.isCorrect === true) b.correct += 1;
        b.earned += graded.scoreAwarded;
        b.max += eq.marks;
        map.set(key, b);
      };

      addBucket(chapterBuckets, q.chapterId || 'uncategorized', q.chapter?.title || 'Uncategorized', q.chapterId ?? undefined);
      addBucket(topicBuckets, q.topicId || 'general', q.topic?.title || 'General', q.topicId ?? undefined);
      addBucket(diffBuckets, q.difficulty, q.difficulty);
      addBucket(typeBuckets, q.questionType, q.questionType);

      if (graded.isAnswered) {
        const tpKey = `${q.courseId}:${q.topicId || 'none'}`;
        const prev = topicProgressDeltas.get(tpKey) ?? {
          courseId: q.courseId,
          chapterId: q.chapterId,
          topicId: q.topicId,
          answered: 0,
          correct: 0,
        };
        prev.answered += 1;
        if (graded.isCorrect === true) prev.correct += 1;
        topicProgressDeltas.set(tpKey, prev);
      }
    }

    const round2 = (n: number) => Math.round(n * 100) / 100;
    const finalScore = round2(Math.max(0, rawScore - negativeDeductions));
    const percentage = maxScore > 0 ? round2((finalScore / maxScore) * 100) : 0;
    const passed = percentage >= attempt.exam.passingScorePercent;

    const now = new Date();
    const elapsed = Math.min(
      attempt.exam.durationMinutes * 60,
      Math.max(1, Math.floor((now.getTime() - attempt.startedAt.getTime()) / 1000))
    );

    const finalizeBuckets = (map: Map<string, Bucket>) =>
      [...map.values()].map((b) => ({
        ...b,
        earned: round2(b.earned),
        max: round2(b.max),
        accuracy: b.total > 0 ? round2((b.correct / b.total) * 100) : 0,
        scorePercent: b.max > 0 ? round2((b.earned / b.max) * 100) : 0,
      }));

    const topicBreakdown = finalizeBuckets(topicBuckets);
    const weakTopics = topicBreakdown
      .filter((t) => t.scorePercent < 70)
      .sort((a, b) => a.scorePercent - b.scorePercent);

    const { dayStart, dayKey } = dayBucket(now);

    const result = await prisma.$transaction(async (tx) => {
      for (const gw of gradedWrites) {
        await tx.studentAnswer.upsert({
          where: { attemptId_questionId: { attemptId, questionId: gw.questionId } },
          create: {
            attemptId,
            questionId: gw.questionId,
            isCorrect: gw.isCorrect,
            scoreAwarded: gw.scoreAwarded,
            gradingFeedback: gw.feedback,
            aiGraded: gw.aiGraded,
          },
          update: {
            isCorrect: gw.isCorrect,
            scoreAwarded: gw.scoreAwarded,
            gradingFeedback: gw.feedback,
            aiGraded: gw.aiGraded,
          },
        });
      }

      await tx.examAttempt.update({
        where: { id: attemptId },
        data: {
          status: isAutoSubmit ? 'AUTO_SUBMITTED' : 'SUBMITTED',
          submittedAt: now,
          timeSpentSeconds: elapsed,
        },
      });

      const createdResult = await tx.examResult.create({
        data: {
          attemptId,
          examId: attempt.examId,
          userId,
          totalQuestions: attempt.exam.examQuestions.length,
          answeredCount,
          correctCount,
          incorrectCount,
          unansweredCount,
          partialCount,
          rawScore: round2(rawScore),
          negativeDeductions: round2(negativeDeductions),
          finalScore,
          maxScore: round2(maxScore),
          percentage,
          passed,
          timeSpentSeconds: elapsed,
          chapterBreakdownJson: finalizeBuckets(chapterBuckets) as unknown as Prisma.InputJsonValue,
          difficultyBreakdownJson: finalizeBuckets(diffBuckets) as unknown as Prisma.InputJsonValue,
          topicBreakdownJson: topicBreakdown as unknown as Prisma.InputJsonValue,
          questionTypeBreakdownJson: finalizeBuckets(typeBuckets) as unknown as Prisma.InputJsonValue,
          weakTopicsJson: weakTopics as unknown as Prisma.InputJsonValue,
        },
      });

      // Update StudyProgress rows for real streak & topic mastery
      for (const delta of topicProgressDeltas.values()) {
        const bucketKey = `${delta.courseId ?? 'none'}:${delta.topicId ?? 'none'}:${dayKey}`;
        const existing = await tx.studyProgress.findUnique({
          where: { userId_bucketKey: { userId, bucketKey } },
        });
        const totalAns = (existing?.questionsAnswered ?? 0) + delta.answered;
        const totalCor = (existing?.correctAnswers ?? 0) + delta.correct;
        const mastery = totalAns > 0 ? round2((totalCor / totalAns) * 100) : 0;

        await tx.studyProgress.upsert({
          where: { userId_bucketKey: { userId, bucketKey } },
          create: {
            userId,
            courseId: delta.courseId,
            chapterId: delta.chapterId,
            topicId: delta.topicId,
            date: dayStart,
            bucketKey,
            attemptsCount: 1,
            questionsAnswered: delta.answered,
            correctAnswers: delta.correct,
            studySeconds: Math.round(elapsed / Math.max(1, topicProgressDeltas.size)),
            masteryScore: mastery,
            lastStudiedAt: now,
          },
          update: {
            attemptsCount: { increment: 1 },
            questionsAnswered: { increment: delta.answered },
            correctAnswers: { increment: delta.correct },
            studySeconds: { increment: Math.round(elapsed / Math.max(1, topicProgressDeltas.size)) },
            masteryScore: mastery,
            lastStudiedAt: now,
          },
        });
      }

      return createdResult;
    });

    return result;
  },

  async getResultDetails(userId: string, attemptId: string) {
    const attempt = await prisma.examAttempt.findFirst({
      where: { id: attemptId, userId },
      include: {
        result: true,
        exam: {
          include: {
            course: { select: { id: true, title: true, color: true, code: true } },
            examQuestions: {
              orderBy: { orderIndex: 'asc' },
              include: {
                question: {
                  include: {
                    chapter: { select: { id: true, title: true } },
                    topic: { select: { id: true, title: true } },
                    sourceDocument: { select: { id: true, originalName: true } },
                    options: { orderBy: { orderIndex: 'asc' } },
                    hints: { orderBy: { level: 'asc' } },
                  },
                },
              },
            },
          },
        },
        answers: true,
      },
    });
    if (!attempt) throw NotFound('Attempt not found');
    if (!attempt.result) {
      throw BadRequest('This examination has not been submitted yet.');
    }

    const answerMap = new Map(attempt.answers.map((a) => [a.questionId, a]));

    const reviewItems = attempt.exam.examQuestions.map((eq, idx) => {
      const q = eq.question;
      const ans = answerMap.get(q.id);
      return {
        orderIndex: idx,
        questionId: q.id,
        questionText: q.questionText,
        questionType: q.questionType,
        difficulty: q.difficulty,
        marks: eq.marks,
        unit: q.unit,
        chapter: q.chapter,
        topic: q.topic,
        tags: q.tags,
        isSavedDifficult: q.isSavedDifficult,
        answerProvenance: q.answerProvenance,
        sourceDocument: q.sourceDocument,
        sourceExcerpt: q.sourceExcerpt,
        correctAnswer: q.correctAnswer,
        answerTolerance: q.answerTolerance,
        matchingPairs: q.matchingPairsJson,
        options: q.options,
        explanation: q.explanation,
        explanationMeta: q.explanationMetaJson,
        hints: q.hints,
        studentAnswer: ans
          ? {
              selectedOptionId: ans.selectedOptionId,
              answerText: ans.answerText,
              matchingResponseJson: ans.matchingResponseJson,
              isCorrect: ans.isCorrect,
              scoreAwarded: ans.scoreAwarded,
              gradingFeedback: ans.gradingFeedback,
              aiGraded: ans.aiGraded,
              hintsUsedLevel: ans.hintsUsedLevel,
            }
          : null,
      };
    });

    return {
      result: attempt.result,
      attempt: {
        id: attempt.id,
        examId: attempt.examId,
        mode: attempt.mode,
        status: attempt.status,
        startedAt: attempt.startedAt,
        submittedAt: attempt.submittedAt,
        timeSpentSeconds: attempt.timeSpentSeconds,
      },
      exam: {
        id: attempt.exam.id,
        title: attempt.exam.title,
        course: attempt.exam.course,
        mode: attempt.exam.mode,
        passingScorePercent: attempt.exam.passingScorePercent,
        negativeMarkingEnabled: attempt.exam.negativeMarkingEnabled,
        negativeMarkPenalty: attempt.exam.negativeMarkPenalty,
        durationMinutes: attempt.exam.durationMinutes,
      },
      reviewItems,
    };
  },
};
