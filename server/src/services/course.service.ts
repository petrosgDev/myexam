import { prisma } from '../lib/prisma.js';
import { NotFound } from '../lib/errors.js';

export const courseService = {
  async list(userId: string) {
    const courses = await prisma.course.findMany({
      where: { userId },
      include: {
        chapters: {
          orderBy: { orderIndex: 'asc' },
          include: {
            topics: {
              orderBy: { orderIndex: 'asc' },
              include: { _count: { select: { questions: true } } },
            },
            notes: {
              select: { id: true, title: true, subtitle: true, estimatedMin: true, sectionsJson: true, updatedAt: true },
            },
            _count: { select: { questions: true, notes: true, documents: true } },
          },
        },
        exams: {
          select: {
            id: true,
            title: true,
            mode: true,
            createdAt: true,
            results: {
              where: { userId },
              select: { percentage: true, finalScore: true, maxScore: true, createdAt: true },
              orderBy: { createdAt: 'desc' },
              take: 5,
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        _count: { select: { questions: true, exams: true, chapters: true, flashcards: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    // Compute real per-course average score from ExamResult & StudentAnswer
    const results = await prisma.examResult.findMany({
      where: { userId },
      include: { exam: { select: { courseId: true, title: true, mode: true } } },
      orderBy: { createdAt: 'desc' },
    });

    return courses.map((course) => {
      const courseResults = results.filter((r) => r.exam.courseId === course.id);
      const avgScore =
        courseResults.length > 0
          ? Math.round(
              (courseResults.reduce((acc, r) => acc + r.percentage, 0) / courseResults.length) * 10
            ) / 10
          : null;
      return {
        ...course,
        stats: {
          totalQuestions: course._count.questions,
          totalChapters: course._count.chapters,
          totalExams: course._count.exams,
          totalAttemptsCompleted: courseResults.length,
          averageScore: avgScore,
          lastAttemptAt: courseResults[0]?.createdAt ?? null,
        },
        recentHistory: courseResults.slice(0, 6).map((r) => ({
          id: r.id,
          attemptId: r.attemptId,
          examId: r.examId,
          examTitle: r.exam.title,
          mode: r.exam.mode,
          percentage: r.percentage,
          finalScore: r.finalScore,
          maxScore: r.maxScore,
          passed: r.passed,
          createdAt: r.createdAt,
        })),
      };
    });
  },

  async getById(userId: string, courseId: string) {
    const courses = await this.list(userId);
    const course = courses.find((c) => c.id === courseId);
    if (!course) throw NotFound('Course not found');
    return course;
  },

  async create(
    userId: string,
    data: { title: string; year?: number; semester?: number; code?: string; description?: string; color?: string; icon?: string; targetScore?: number }
  ) {
    return prisma.course.create({
      data: {
        userId,
        year: data.year ?? 3,
        semester: data.semester ?? 1,
        title: data.title.trim(),
        code: data.code?.trim() || null,
        description: data.description?.trim() || null,
        color: data.color || '#2563eb',
        icon: data.icon || 'BookOpen',
        targetScore: data.targetScore ?? 80,
      },
      include: {
        chapters: { include: { topics: true } },
        _count: { select: { questions: true, exams: true, chapters: true } },
      },
    });
  },

  async update(
    userId: string,
    courseId: string,
    data: { title?: string; year?: number; semester?: number; code?: string; description?: string; color?: string; icon?: string; targetScore?: number }
  ) {
    const existing = await prisma.course.findFirst({ where: { id: courseId, userId } });
    if (!existing) throw NotFound('Course not found');

    return prisma.course.update({
      where: { id: courseId },
      data: {
        ...(data.title !== undefined ? { title: data.title.trim() } : {}),
        ...(data.year !== undefined ? { year: data.year } : {}),
        ...(data.semester !== undefined ? { semester: data.semester } : {}),
        ...(data.code !== undefined ? { code: data.code.trim() || null } : {}),
        ...(data.description !== undefined ? { description: data.description.trim() || null } : {}),
        ...(data.color !== undefined ? { color: data.color } : {}),
        ...(data.icon !== undefined ? { icon: data.icon } : {}),
        ...(data.targetScore !== undefined ? { targetScore: data.targetScore } : {}),
      },
    });
  },

  async remove(userId: string, courseId: string) {
    const existing = await prisma.course.findFirst({ where: { id: courseId, userId } });
    if (!existing) throw NotFound('Course not found');
    await prisma.course.delete({ where: { id: courseId } });
    return { deleted: true };
  },

  async addChapter(userId: string, courseId: string, data: { title: string; description?: string }) {
    const course = await prisma.course.findFirst({ where: { id: courseId, userId } });
    if (!course) throw NotFound('Course not found');

    const count = await prisma.chapter.count({ where: { courseId } });
    return prisma.chapter.create({
      data: {
        courseId,
        title: data.title.trim(),
        description: data.description?.trim() || null,
        orderIndex: count,
      },
      include: { topics: true, _count: { select: { questions: true } } },
    });
  },

  async updateChapter(userId: string, chapterId: string, data: { title?: string; description?: string }) {
    const chapter = await prisma.chapter.findFirst({
      where: { id: chapterId, course: { userId } },
    });
    if (!chapter) throw NotFound('Chapter not found');

    return prisma.chapter.update({
      where: { id: chapterId },
      data: {
        ...(data.title !== undefined ? { title: data.title.trim() } : {}),
        ...(data.description !== undefined ? { description: data.description.trim() || null } : {}),
      },
    });
  },

  async removeChapter(userId: string, chapterId: string) {
    const chapter = await prisma.chapter.findFirst({
      where: { id: chapterId, course: { userId } },
    });
    if (!chapter) throw NotFound('Chapter not found');
    await prisma.chapter.delete({ where: { id: chapterId } });
    return { deleted: true };
  },

  async addTopic(userId: string, chapterId: string, data: { title: string; description?: string }) {
    const chapter = await prisma.chapter.findFirst({
      where: { id: chapterId, course: { userId } },
    });
    if (!chapter) throw NotFound('Chapter not found');

    const count = await prisma.topic.count({ where: { chapterId } });
    return prisma.topic.create({
      data: {
        chapterId,
        title: data.title.trim(),
        description: data.description?.trim() || null,
        orderIndex: count,
      },
      include: { _count: { select: { questions: true } } },
    });
  },

  async getChapterPracticeQuestions(
    userId: string,
    courseId: string,
    opts: { chapterId?: string; questionType?: string }
  ) {
    const course = await prisma.course.findFirst({ where: { id: courseId, userId } });
    if (!course) throw NotFound('Course not found');

    const questions = await prisma.question.findMany({
      where: {
        userId,
        courseId,
        ...(opts.chapterId ? { chapterId: opts.chapterId } : {}),
        ...(opts.questionType ? { questionType: opts.questionType as never } : {}),
      },
      include: {
        chapter: { select: { id: true, title: true } },
        topic: { select: { id: true, title: true } },
        options: { orderBy: { orderIndex: 'asc' } },
        hints: { orderBy: { level: 'asc' } },
      },
      orderBy: [{ chapter: { orderIndex: 'asc' } }, { createdAt: 'asc' }],
    });

    return { course: { id: course.id, title: course.title, code: course.code, color: course.color }, questions };
  },

  async saveNote(
    userId: string,
    chapterId: string,
    data: { title: string; subtitle?: string; estimatedMin?: number; sectionsJson: unknown }
  ) {
    const chapter = await prisma.chapter.findFirst({
      where: { id: chapterId, course: { userId } },
    });
    if (!chapter) throw NotFound('Chapter not found');
    return prisma.studyNote.upsert({
      where: { chapterId },
      create: {
        chapterId,
        title: data.title,
        subtitle: data.subtitle ?? null,
        estimatedMin: data.estimatedMin ?? 15,
        sectionsJson: data.sectionsJson as never,
      },
      update: {
        title: data.title,
        subtitle: data.subtitle ?? null,
        estimatedMin: data.estimatedMin ?? 15,
        sectionsJson: data.sectionsJson as never,
      },
    });
  },

  async removeTopic(userId: string, topicId: string) {
    const topic = await prisma.topic.findFirst({
      where: { id: topicId, chapter: { course: { userId } } },
    });
    if (!topic) throw NotFound('Topic not found');
    await prisma.topic.delete({ where: { id: topicId } });
    return { deleted: true };
  },
};
