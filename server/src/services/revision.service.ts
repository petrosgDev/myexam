import { prisma } from '../lib/prisma.js';
import { BadRequest, NotFound } from '../lib/errors.js';

/**
 * SM-2 Spaced Repetition Algorithm
 * quality: 0-5 (0=Again, 3=Hard, 4=Good, 5=Easy)
 */
function calculateSM2(params: {
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
  quality: number;
}) {
  let { easeFactor, intervalDays, repetitions, lapses } = params;
  const q = Math.min(5, Math.max(0, Math.round(params.quality)));

  if (q < 3) {
    repetitions = 0;
    intervalDays = 1;
    lapses += 1;
  } else {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 6;
    else intervalDays = Math.round(intervalDays * easeFactor);
    repetitions += 1;
  }

  easeFactor = Math.max(1.3, easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  easeFactor = Math.round(easeFactor * 100) / 100;

  const nextReviewAt = new Date();
  nextReviewAt.setUTCDate(nextReviewAt.getUTCDate() + intervalDays);

  return { easeFactor, intervalDays, repetitions, lapses, nextReviewAt };
}

export const revisionService = {
  async getWrongAnswers(userId: string, courseId?: string) {
    const answers = await prisma.studentAnswer.findMany({
      where: {
        isCorrect: false,
        attempt: { userId, status: { in: ['SUBMITTED', 'AUTO_SUBMITTED'] } },
        question: courseId ? { courseId } : undefined,
      },
      include: {
        question: {
          include: {
            course: { select: { id: true, title: true, color: true } },
            chapter: { select: { id: true, title: true } },
            topic: { select: { id: true, title: true } },
            options: { orderBy: { orderIndex: 'asc' } },
            flashcards: { where: { userId }, select: { id: true } },
          },
        },
        attempt: { select: { id: true, submittedAt: true, exam: { select: { title: true } } } },
      },
      orderBy: { updatedAt: 'desc' },
    });

    // Deduplicate by questionId, keeping miss count & latest miss
    const byQuestion = new Map<
      string,
      {
        question: (typeof answers)[number]['question'];
        missCount: number;
        lastMissedAt: Date | null;
        lastExamTitle: string;
        lastFeedback: string | null;
        lastAttemptId: string;
        hasFlashcard: boolean;
      }
    >();

    for (const a of answers) {
      const existing = byQuestion.get(a.questionId);
      if (existing) {
        existing.missCount += 1;
      } else {
        byQuestion.set(a.questionId, {
          question: a.question,
          missCount: 1,
          lastMissedAt: a.attempt.submittedAt,
          lastExamTitle: a.attempt.exam.title,
          lastFeedback: a.gradingFeedback,
          lastAttemptId: a.attempt.id,
          hasFlashcard: a.question.flashcards.length > 0,
        });
      }
    }

    return [...byQuestion.values()];
  },

  async getSavedDifficult(userId: string, courseId?: string) {
    return prisma.question.findMany({
      where: {
        userId,
        isSavedDifficult: true,
        ...(courseId ? { courseId } : {}),
      },
      include: {
        course: { select: { id: true, title: true, color: true } },
        chapter: { select: { id: true, title: true } },
        topic: { select: { id: true, title: true } },
        options: { orderBy: { orderIndex: 'asc' } },
        hints: { orderBy: { level: 'asc' } },
        flashcards: { where: { userId }, select: { id: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
  },

  async listFlashcards(userId: string, opts?: { courseId?: string; dueOnly?: boolean }) {
    return prisma.flashcard.findMany({
      where: {
        userId,
        ...(opts?.courseId ? { courseId: opts.courseId } : {}),
        ...(opts?.dueOnly ? { nextReviewAt: { lte: new Date() } } : {}),
      },
      include: {
        course: { select: { id: true, title: true, color: true } },
        chapter: { select: { id: true, title: true } },
        topic: { select: { id: true, title: true } },
      },
      orderBy: { nextReviewAt: 'asc' },
    });
  },

  async createFlashcard(
    userId: string,
    data: {
      courseId?: string | null;
      chapterId?: string | null;
      topicId?: string | null;
      questionId?: string | null;
      front: string;
      back: string;
      hint?: string | null;
      tags?: string[];
    }
  ) {
    return prisma.flashcard.create({
      data: {
        userId,
        courseId: data.courseId || null,
        chapterId: data.chapterId || null,
        topicId: data.topicId || null,
        questionId: data.questionId || null,
        front: data.front.trim(),
        back: data.back.trim(),
        hint: data.hint?.trim() || null,
        tags: data.tags ?? [],
      },
      include: {
        course: { select: { id: true, title: true, color: true } },
        chapter: { select: { id: true, title: true } },
        topic: { select: { id: true, title: true } },
      },
    });
  },

  async convertQuestionToFlashcard(userId: string, questionId: string) {
    const q = await prisma.question.findFirst({
      where: { id: questionId, userId },
      include: {
        options: { orderBy: { orderIndex: 'asc' } },
        hints: { orderBy: { level: 'asc' }, take: 1 },
      },
    });
    if (!q) throw NotFound('Question not found');

    const existing = await prisma.flashcard.findFirst({
      where: { userId, questionId },
    });
    if (existing) {
      throw BadRequest('A flashcard already exists for this question.');
    }

    const correctOpt = q.options.find((o) => o.isCorrect);
    const answerText = correctOpt
      ? `${correctOpt.label}: ${correctOpt.text}`
      : q.correctAnswer || 'See course notes';
    const back = [answerText, q.explanation ? `\n\n${q.explanation}` : ''].join('');

    return this.createFlashcard(userId, {
      courseId: q.courseId,
      chapterId: q.chapterId,
      topicId: q.topicId,
      questionId: q.id,
      front: q.questionText,
      back,
      hint: q.hints[0]?.content ?? null,
      tags: q.tags,
    });
  },

  async reviewFlashcard(userId: string, flashcardId: string, quality: number) {
    const card = await prisma.flashcard.findFirst({ where: { id: flashcardId, userId } });
    if (!card) throw NotFound('Flashcard not found');

    const next = calculateSM2({
      easeFactor: card.easeFactor,
      intervalDays: card.intervalDays,
      repetitions: card.repetitions,
      lapses: card.lapses,
      quality,
    });

    const now = new Date();
    const updated = await prisma.flashcard.update({
      where: { id: flashcardId },
      data: {
        easeFactor: next.easeFactor,
        intervalDays: next.intervalDays,
        repetitions: next.repetitions,
        lapses: next.lapses,
        nextReviewAt: next.nextReviewAt,
        lastReviewedAt: now,
      },
    });

    // Record study activity for streak
    const dayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const dayKey = dayStart.toISOString().slice(0, 10);
    const bucketKey = `${card.courseId ?? 'none'}:flashcards:${dayKey}`;
    await prisma.studyProgress.upsert({
      where: { userId_bucketKey: { userId, bucketKey } },
      create: {
        userId,
        courseId: card.courseId,
        chapterId: card.chapterId,
        topicId: card.topicId,
        date: dayStart,
        bucketKey,
        attemptsCount: 1,
        questionsAnswered: 1,
        correctAnswers: quality >= 3 ? 1 : 0,
        studySeconds: 20,
        masteryScore: quality >= 3 ? 100 : 0,
        lastStudiedAt: now,
      },
      update: {
        questionsAnswered: { increment: 1 },
        correctAnswers: { increment: quality >= 3 ? 1 : 0 },
        studySeconds: { increment: 20 },
        lastStudiedAt: now,
      },
    });

    return updated;
  },

  async deleteFlashcard(userId: string, flashcardId: string) {
    const card = await prisma.flashcard.findFirst({ where: { id: flashcardId, userId } });
    if (!card) throw NotFound('Flashcard not found');
    await prisma.flashcard.delete({ where: { id: flashcardId } });
    return { deleted: true };
  },

  async getTopicRevisionGroups(userId: string) {
    const questions = await prisma.question.findMany({
      where: { userId },
      select: {
        id: true,
        courseId: true,
        chapterId: true,
        topicId: true,
        isSavedDifficult: true,
        course: { select: { title: true, color: true } },
        chapter: { select: { title: true } },
        topic: { select: { title: true } },
        studentAnswers: {
          where: { attempt: { userId, status: { in: ['SUBMITTED', 'AUTO_SUBMITTED'] } } },
          select: { isCorrect: true },
        },
      },
    });

    const groups = new Map<
      string,
      {
        courseId: string;
        courseTitle: string;
        color: string;
        chapterTitle: string;
        topicTitle: string;
        questionCount: number;
        savedDifficultCount: number;
        answeredCount: number;
        correctCount: number;
        questionIds: string[];
      }
    >();

    for (const q of questions) {
      const topicTitle = q.topic?.title || q.chapter?.title || 'General';
      const chapterTitle = q.chapter?.title || 'Uncategorized';
      const key = `${q.courseId}:${chapterTitle}:${topicTitle}`;
      const g = groups.get(key) ?? {
        courseId: q.courseId,
        courseTitle: q.course.title,
        color: q.course.color,
        chapterTitle,
        topicTitle,
        questionCount: 0,
        savedDifficultCount: 0,
        answeredCount: 0,
        correctCount: 0,
        questionIds: [],
      };
      g.questionCount += 1;
      if (q.isSavedDifficult) g.savedDifficultCount += 1;
      g.questionIds.push(q.id);
      for (const a of q.studentAnswers) {
        if (a.isCorrect !== null) {
          g.answeredCount += 1;
          if (a.isCorrect) g.correctCount += 1;
        }
      }
      groups.set(key, g);
    }

    return [...groups.values()].map((g) => ({
      ...g,
      mastery: g.answeredCount > 0 ? Math.round((g.correctCount / g.answeredCount) * 100) : null,
    }));
  },
};
