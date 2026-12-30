import type { Difficulty, ExamMode, Prisma, QuestionType } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { BadRequest, NotFound } from '../lib/errors.js';

export interface CreateExamInput {
  title: string;
  description?: string;
  courseId?: string | null;
  mode: ExamMode;
  selectedChapterIds?: string[];
  questionTypes?: QuestionType[];
  numberOfQuestions: number;
  difficultyDistribution?: { easy?: number; medium?: number; hard?: number };
  durationMinutes: number;
  randomizeQuestions?: boolean;
  randomizeOptions?: boolean;
  negativeMarkingEnabled?: boolean;
  negativeMarkPenalty?: number;
  passingScorePercent?: number;
  specificQuestionIds?: string[];
  prioritizeWeakTopics?: boolean;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const examService = {
  async list(userId: string) {
    return prisma.exam.findMany({
      where: { userId },
      include: {
        course: { select: { id: true, title: true, color: true, code: true } },
        _count: { select: { examQuestions: true, attempts: true } },
        attempts: {
          where: { userId },
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: {
            result: {
              select: { percentage: true, finalScore: true, maxScore: true, passed: true, createdAt: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  },

  async getById(userId: string, examId: string) {
    const exam = await prisma.exam.findFirst({
      where: { id: examId, userId },
      include: {
        course: { select: { id: true, title: true, color: true, code: true } },
        examQuestions: {
          orderBy: { orderIndex: 'asc' },
          include: {
            question: {
              select: {
                id: true,
                questionText: true,
                questionType: true,
                difficulty: true,
                marks: true,
                chapter: { select: { id: true, title: true } },
                topic: { select: { id: true, title: true } },
              },
            },
          },
        },
        attempts: {
          where: { userId },
          orderBy: { createdAt: 'desc' },
          include: { result: true },
        },
      },
    });
    if (!exam) throw NotFound('Examination not found');
    return exam;
  },

  async create(userId: string, input: CreateExamInput) {
    let selectedQuestions;

    if (input.specificQuestionIds && input.specificQuestionIds.length > 0) {
      selectedQuestions = await prisma.question.findMany({
        where: { userId, id: { in: input.specificQuestionIds } },
        include: { options: { orderBy: { orderIndex: 'asc' } } },
      });
    } else {
      const where: Prisma.QuestionWhereInput = {
        userId,
        ...(input.courseId ? { courseId: input.courseId } : {}),
        ...(input.selectedChapterIds && input.selectedChapterIds.length > 0
          ? { chapterId: { in: input.selectedChapterIds } }
          : {}),
        ...(input.questionTypes && input.questionTypes.length > 0
          ? { questionType: { in: input.questionTypes } }
          : {}),
      };

      const pool = await prisma.question.findMany({
        where,
        include: { options: { orderBy: { orderIndex: 'asc' } } },
      });

      if (pool.length === 0) {
        throw BadRequest('No questions match your selected filters. Add questions or relax the filters.');
      }

      const targetCount = Math.min(input.numberOfQuestions, pool.length);

      // Weakness mode: compute failure rate per question and topic from StudentAnswer
      if (input.mode === 'WEAKNESS' || input.prioritizeWeakTopics) {
        const answers = await prisma.studentAnswer.findMany({
          where: {
            attempt: { userId, status: { in: ['SUBMITTED', 'AUTO_SUBMITTED'] } },
            questionId: { in: pool.map((p) => p.id) },
          },
          select: { questionId: true, isCorrect: true },
        });
        const qStats = new Map<string, { attempts: number; wrong: number }>();
        for (const a of answers) {
          const s = qStats.get(a.questionId) ?? { attempts: 0, wrong: 0 };
          s.attempts += 1;
          if (a.isCorrect === false) s.wrong += 1;
          qStats.set(a.questionId, s);
        }

        selectedQuestions = [...pool]
          .sort((a, b) => {
            const sa = qStats.get(a.id);
            const sb = qStats.get(b.id);
            const ra = sa ? sa.wrong / sa.attempts : 0.4; // unseen questions slightly prioritized
            const rb = sb ? sb.wrong / sb.attempts : 0.4;
            if (rb !== ra) return rb - ra;
            return (b.isSavedDifficult ? 1 : 0) - (a.isSavedDifficult ? 1 : 0);
          })
          .slice(0, targetCount);
      } else if (
        input.difficultyDistribution &&
        ((input.difficultyDistribution.easy ?? 0) > 0 ||
          (input.difficultyDistribution.medium ?? 0) > 0 ||
          (input.difficultyDistribution.hard ?? 0) > 0)
      ) {
        const d = input.difficultyDistribution;
        const totalPct = (d.easy ?? 0) + (d.medium ?? 0) + (d.hard ?? 0);
        const wantEasy = Math.round(((d.easy ?? 0) / Math.max(1, totalPct)) * targetCount);
        const wantHard = Math.round(((d.hard ?? 0) / Math.max(1, totalPct)) * targetCount);
        const wantMed = Math.max(0, targetCount - wantEasy - wantHard);

        const byDiff = (diff: Difficulty) => shuffle(pool.filter((q) => q.difficulty === diff));
        const chosen: typeof pool = [];
        const pickedIds = new Set<string>();

        const take = (arr: typeof pool, n: number) => {
          for (const q of arr) {
            if (chosen.length >= targetCount || n <= 0) break;
            if (!pickedIds.has(q.id)) {
              chosen.push(q);
              pickedIds.add(q.id);
              n -= 1;
            }
          }
        };

        take(byDiff('EASY'), wantEasy);
        take(byDiff('MEDIUM'), wantMed);
        take(byDiff('HARD'), wantHard);
        take(shuffle(pool), targetCount - chosen.length);
        selectedQuestions = chosen;
      } else {
        selectedQuestions = input.randomizeQuestions === false ? pool.slice(0, targetCount) : shuffle(pool).slice(0, targetCount);
      }
    }

    if (selectedQuestions.length === 0) {
      throw BadRequest('No questions could be selected for this examination.');
    }

    const ordered =
      input.randomizeQuestions === false ? selectedQuestions : shuffle(selectedQuestions);
    const totalMarks =
      Math.round(ordered.reduce((sum, q) => sum + Number(q.marks || 1), 0) * 100) / 100;

    return prisma.$transaction(async (tx) => {
      const exam = await tx.exam.create({
        data: {
          userId,
          courseId: input.courseId || null,
          title: input.title.trim(),
          description: input.description?.trim() || null,
          mode: input.mode,
          selectedChapterIds: input.selectedChapterIds ?? [],
          questionTypes: input.questionTypes ?? [...new Set(ordered.map((q) => q.questionType))],
          difficultyDistributionJson: input.difficultyDistribution
            ? (input.difficultyDistribution as unknown as Prisma.InputJsonValue)
            : undefined,
          totalMarks,
          durationMinutes: input.durationMinutes,
          randomizeQuestions: input.randomizeQuestions ?? true,
          randomizeOptions: input.randomizeOptions ?? false,
          negativeMarkingEnabled: input.negativeMarkingEnabled ?? false,
          negativeMarkPenalty: input.negativeMarkPenalty ?? 0.25,
          passingScorePercent: input.passingScorePercent ?? 60,
        },
      });

      await tx.examQuestion.createMany({
        data: ordered.map((q, idx) => ({
          examId: exam.id,
          questionId: q.id,
          orderIndex: idx,
          marks: q.marks,
          optionOrderJson:
            input.randomizeOptions && q.questionType === 'MCQ'
              ? (shuffle(q.options.map((o) => o.id)) as unknown as Prisma.InputJsonValue)
              : undefined,
        })),
      });

      await tx.question.updateMany({
        where: { id: { in: ordered.map((q) => q.id) } },
        data: { usageCount: { increment: 1 } },
      });

      return tx.exam.findUnique({
        where: { id: exam.id },
        include: {
          course: { select: { id: true, title: true, color: true } },
          _count: { select: { examQuestions: true } },
        },
      });
    });
  },

  async createRetryIncorrect(userId: string, attemptId: string) {
    const attempt = await prisma.examAttempt.findFirst({
      where: { id: attemptId, userId },
      include: {
        exam: true,
        answers: { where: { isCorrect: false } },
      },
    });
    if (!attempt) throw NotFound('Attempt not found');
    const wrongIds = attempt.answers.map((a) => a.questionId);
    if (wrongIds.length === 0) {
      throw BadRequest('You had no incorrect answers in that attempt!');
    }

    return this.create(userId, {
      title: `Retry Missed: ${attempt.exam.title}`,
      description: `Focused retry of ${wrongIds.length} incorrect question(s).`,
      courseId: attempt.exam.courseId,
      mode: 'LEARNING',
      numberOfQuestions: wrongIds.length,
      durationMinutes: Math.max(10, wrongIds.length * 2),
      randomizeQuestions: true,
      passingScorePercent: attempt.exam.passingScorePercent,
      specificQuestionIds: wrongIds,
    });
  },

  async createSimilar(userId: string, examId: string) {
    const source = await prisma.exam.findFirst({
      where: { id: examId, userId },
      include: { _count: { select: { examQuestions: true } } },
    });
    if (!source) throw NotFound('Examination not found');

    return this.create(userId, {
      title: `${source.title} (Similar Set)`,
      description: `Fresh randomized exam matching the configuration of "${source.title}".`,
      courseId: source.courseId,
      mode: source.mode,
      selectedChapterIds: source.selectedChapterIds,
      questionTypes: source.questionTypes,
      numberOfQuestions: Math.max(1, source._count.examQuestions),
      difficultyDistribution: (source.difficultyDistributionJson as { easy?: number; medium?: number; hard?: number }) || undefined,
      durationMinutes: source.durationMinutes,
      randomizeQuestions: true,
      randomizeOptions: source.randomizeOptions,
      negativeMarkingEnabled: source.negativeMarkingEnabled,
      negativeMarkPenalty: source.negativeMarkPenalty,
      passingScorePercent: source.passingScorePercent,
    });
  },

  async remove(userId: string, examId: string) {
    const existing = await prisma.exam.findFirst({ where: { id: examId, userId } });
    if (!existing) throw NotFound('Examination not found');
    await prisma.exam.delete({ where: { id: examId } });
    return { deleted: true };
  },
};
