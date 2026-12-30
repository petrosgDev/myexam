import type { Difficulty, Prisma, QuestionType, AnswerProvenance } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { BadRequest, NotFound } from '../lib/errors.js';

export interface QuestionInput {
  courseId: string;
  chapterId?: string | null;
  topicId?: string | null;
  questionText: string;
  questionType: QuestionType;
  difficulty: Difficulty;
  marks: number;
  correctAnswer?: string | null;
  answerTolerance?: number | null;
  unit?: string | null;
  matchingPairsJson?: Array<{ left: string; right: string }> | null;
  rubricKeywordsJson?: string[] | null;
  explanation?: string | null;
  explanationMetaJson?: Record<string, unknown> | null;
  answerProvenance?: AnswerProvenance;
  sourceExcerpt?: string | null;
  tags?: string[];
  isSavedDifficult?: boolean;
  options?: Array<{ label: string; text: string; isCorrect: boolean; explanation?: string }>;
  hints?: Array<{ level: number; content: string; isAiGenerated?: boolean }>;
}

const fullQuestionInclude = {
  course: { select: { id: true, title: true, color: true, code: true } },
  chapter: { select: { id: true, title: true } },
  topic: { select: { id: true, title: true } },
  sourceDocument: { select: { id: true, originalName: true } },
  options: { orderBy: { orderIndex: 'asc' as const } },
  hints: { orderBy: { level: 'asc' as const } },
};

export const questionService = {
  async list(
    userId: string,
    filters: {
      courseId?: string;
      chapterId?: string;
      topicId?: string;
      questionType?: QuestionType;
      difficulty?: Difficulty;
      tag?: string;
      search?: string;
      savedDifficult?: boolean;
      provenance?: AnswerProvenance;
      page?: number;
      limit?: number;
    }
  ) {
    const page = Math.max(1, filters.page ?? 1);
    const limit = Math.min(100, Math.max(1, filters.limit ?? 25));
    const where: Prisma.QuestionWhereInput = {
      userId,
      ...(filters.courseId ? { courseId: filters.courseId } : {}),
      ...(filters.chapterId ? { chapterId: filters.chapterId } : {}),
      ...(filters.topicId ? { topicId: filters.topicId } : {}),
      ...(filters.questionType ? { questionType: filters.questionType } : {}),
      ...(filters.difficulty ? { difficulty: filters.difficulty } : {}),
      ...(filters.savedDifficult !== undefined ? { isSavedDifficult: filters.savedDifficult } : {}),
      ...(filters.provenance ? { answerProvenance: filters.provenance } : {}),
      ...(filters.tag ? { tags: { has: filters.tag } } : {}),
      ...(filters.search
        ? {
            OR: [
              { questionText: { contains: filters.search, mode: 'insensitive' } },
              { explanation: { contains: filters.search, mode: 'insensitive' } },
              { tags: { has: filters.search.toLowerCase() } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.question.findMany({
        where,
        include: fullQuestionInclude,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.question.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  },

  async getById(userId: string, id: string) {
    const q = await prisma.question.findFirst({
      where: { id, userId },
      include: fullQuestionInclude,
    });
    if (!q) throw NotFound('Question not found');
    return q;
  },

  async create(userId: string, data: QuestionInput) {
    const course = await prisma.course.findFirst({ where: { id: data.courseId, userId } });
    if (!course) throw NotFound('Course not found');

    if (data.questionType === 'MCQ' && (!data.options || data.options.length < 2)) {
      throw BadRequest('Multiple choice questions require at least 2 options.');
    }

    let derivedCorrectAnswer = data.correctAnswer ?? null;
    if (data.questionType === 'MCQ' && data.options?.length && !derivedCorrectAnswer) {
      const correctOpt = data.options.find((o) => o.isCorrect);
      derivedCorrectAnswer = correctOpt?.label ?? null;
    }

    return prisma.question.create({
      data: {
        userId,
        courseId: data.courseId,
        chapterId: data.chapterId || null,
        topicId: data.topicId || null,
        questionText: data.questionText.trim(),
        questionType: data.questionType,
        difficulty: data.difficulty,
        marks: data.marks,
        correctAnswer: derivedCorrectAnswer,
        answerTolerance: data.answerTolerance ?? null,
        unit: data.unit?.trim() || null,
        matchingPairsJson: data.matchingPairsJson
          ? (data.matchingPairsJson as unknown as Prisma.InputJsonValue)
          : undefined,
        rubricKeywordsJson: data.rubricKeywordsJson
          ? (data.rubricKeywordsJson as unknown as Prisma.InputJsonValue)
          : undefined,
        explanation: data.explanation?.trim() || null,
        explanationMetaJson: data.explanationMetaJson
          ? (data.explanationMetaJson as unknown as Prisma.InputJsonValue)
          : undefined,
        answerProvenance: data.answerProvenance ?? 'MANUAL',
        sourceExcerpt: data.sourceExcerpt?.trim() || null,
        tags: (data.tags ?? []).map((t) => t.trim().toLowerCase()).filter(Boolean),
        isSavedDifficult: data.isSavedDifficult ?? false,
        options:
          data.questionType === 'MCQ' && data.options?.length
            ? {
                create: data.options.map((o, idx) => ({
                  label: o.label.trim().toUpperCase() || String.fromCharCode(65 + idx),
                  text: o.text.trim(),
                  isCorrect: Boolean(o.isCorrect),
                  explanation: o.explanation?.trim() || null,
                  orderIndex: idx,
                })),
              }
            : undefined,
        hints: data.hints?.length
          ? {
              create: data.hints
                .filter((h) => h.content.trim())
                .slice(0, 3)
                .map((h) => ({
                  level: h.level,
                  content: h.content.trim(),
                  isAiGenerated: Boolean(h.isAiGenerated),
                })),
            }
          : undefined,
      },
      include: fullQuestionInclude,
    });
  },

  async update(userId: string, id: string, data: Partial<QuestionInput>) {
    const existing = await prisma.question.findFirst({ where: { id, userId } });
    if (!existing) throw NotFound('Question not found');

    return prisma.$transaction(async (tx) => {
      if (data.options !== undefined) {
        await tx.questionOption.deleteMany({ where: { questionId: id } });
        if (data.options.length > 0) {
          await tx.questionOption.createMany({
            data: data.options.map((o, idx) => ({
              questionId: id,
              label: o.label.trim().toUpperCase() || String.fromCharCode(65 + idx),
              text: o.text.trim(),
              isCorrect: Boolean(o.isCorrect),
              explanation: o.explanation?.trim() || null,
              orderIndex: idx,
            })),
          });
        }
      }

      if (data.hints !== undefined) {
        await tx.questionHint.deleteMany({ where: { questionId: id } });
        const cleanHints = data.hints.filter((h) => h.content.trim()).slice(0, 3);
        if (cleanHints.length > 0) {
          await tx.questionHint.createMany({
            data: cleanHints.map((h) => ({
              questionId: id,
              level: h.level,
              content: h.content.trim(),
              isAiGenerated: Boolean(h.isAiGenerated),
            })),
          });
        }
      }

      return tx.question.update({
        where: { id },
        data: {
          ...(data.courseId !== undefined ? { courseId: data.courseId } : {}),
          ...(data.chapterId !== undefined ? { chapterId: data.chapterId || null } : {}),
          ...(data.topicId !== undefined ? { topicId: data.topicId || null } : {}),
          ...(data.questionText !== undefined ? { questionText: data.questionText.trim() } : {}),
          ...(data.questionType !== undefined ? { questionType: data.questionType } : {}),
          ...(data.difficulty !== undefined ? { difficulty: data.difficulty } : {}),
          ...(data.marks !== undefined ? { marks: data.marks } : {}),
          ...(data.correctAnswer !== undefined ? { correctAnswer: data.correctAnswer } : {}),
          ...(data.answerTolerance !== undefined ? { answerTolerance: data.answerTolerance } : {}),
          ...(data.unit !== undefined ? { unit: data.unit || null } : {}),
          ...(data.matchingPairsJson !== undefined
            ? {
                matchingPairsJson: data.matchingPairsJson
                  ? (data.matchingPairsJson as unknown as Prisma.InputJsonValue)
                  : undefined,
              }
            : {}),
          ...(data.rubricKeywordsJson !== undefined
            ? {
                rubricKeywordsJson: data.rubricKeywordsJson
                  ? (data.rubricKeywordsJson as unknown as Prisma.InputJsonValue)
                  : undefined,
              }
            : {}),
          ...(data.explanation !== undefined ? { explanation: data.explanation?.trim() || null } : {}),
          ...(data.explanationMetaJson !== undefined
            ? {
                explanationMetaJson: data.explanationMetaJson
                  ? (data.explanationMetaJson as unknown as Prisma.InputJsonValue)
                  : undefined,
              }
            : {}),
          ...(data.answerProvenance !== undefined ? { answerProvenance: data.answerProvenance } : {}),
          ...(data.tags !== undefined
            ? { tags: data.tags.map((t) => t.trim().toLowerCase()).filter(Boolean) }
            : {}),
          ...(data.isSavedDifficult !== undefined ? { isSavedDifficult: data.isSavedDifficult } : {}),
        },
        include: fullQuestionInclude,
      });
    });
  },

  async toggleSavedDifficult(userId: string, id: string) {
    const q = await prisma.question.findFirst({ where: { id, userId } });
    if (!q) throw NotFound('Question not found');
    return prisma.question.update({
      where: { id },
      data: { isSavedDifficult: !q.isSavedDifficult },
      select: { id: true, isSavedDifficult: true },
    });
  },

  async remove(userId: string, id: string) {
    const existing = await prisma.question.findFirst({ where: { id, userId } });
    if (!existing) throw NotFound('Question not found');
    await prisma.question.delete({ where: { id } });
    return { deleted: true };
  },

  async bulkImport(userId: string, courseId: string, items: QuestionInput[]) {
    const course = await prisma.course.findFirst({ where: { id: courseId, userId } });
    if (!course) throw NotFound('Course not found');

    const created = [];
    for (const item of items) {
      const q = await this.create(userId, { ...item, courseId });
      created.push(q);
    }
    return { importedCount: created.length, questions: created };
  },

  async randomSelect(
    userId: string,
    opts: { courseId?: string; chapterId?: string; difficulty?: Difficulty; count: number }
  ) {
    const allIds = await prisma.question.findMany({
      where: {
        userId,
        ...(opts.courseId ? { courseId: opts.courseId } : {}),
        ...(opts.chapterId ? { chapterId: opts.chapterId } : {}),
        ...(opts.difficulty ? { difficulty: opts.difficulty } : {}),
      },
      select: { id: true },
    });
    const shuffled = [...allIds].sort(() => Math.random() - 0.5).slice(0, Math.max(1, opts.count));
    if (shuffled.length === 0) return [];
    return prisma.question.findMany({
      where: { id: { in: shuffled.map((s) => s.id) } },
      include: fullQuestionInclude,
    });
  },
};
