import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { courseService } from '../services/course.service.js';
import { aiService } from '../services/ai/ai.service.js';
import { prisma } from '../lib/prisma.js';
import { NotFound } from '../lib/errors.js';
import { questionTypeSchema } from '../services/ai/ai.types.js';

const router = Router();
router.use(requireAuth);

const courseSchema = z.object({
  title: z.string().min(2).max(120),
  year: z.coerce.number().int().min(1).max(6).optional(),
  semester: z.coerce.number().int().min(1).max(2).optional(),
  code: z.string().max(24).optional(),
  description: z.string().max(600).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  icon: z.string().max(40).optional(),
  targetScore: z.number().min(0).max(100).optional(),
});

const nameDescSchema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().max(500).optional(),
});

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const courses = await courseService.list(req.user!.id);
    res.json({ courses });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const course = await courseService.getById(req.user!.id, String(req.params.id));
    res.json({ course });
  })
);

router.post(
  '/',
  validateBody(courseSchema),
  asyncHandler(async (req, res) => {
    const course = await courseService.create(req.user!.id, req.body);
    res.status(201).json({ course });
  })
);

router.patch(
  '/:id',
  validateBody(courseSchema.partial()),
  asyncHandler(async (req, res) => {
    const course = await courseService.update(req.user!.id, String(req.params.id), req.body);
    res.json({ course });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const result = await courseService.remove(req.user!.id, String(req.params.id));
    res.json(result);
  })
);

router.post(
  '/:id/chapters',
  validateBody(nameDescSchema),
  asyncHandler(async (req, res) => {
    const chapter = await courseService.addChapter(req.user!.id, String(req.params.id), req.body);
    res.status(201).json({ chapter });
  })
);

router.patch(
  '/chapters/:chapterId',
  validateBody(nameDescSchema.partial()),
  asyncHandler(async (req, res) => {
    const chapter = await courseService.updateChapter(req.user!.id, String(req.params.chapterId), req.body);
    res.json({ chapter });
  })
);

router.delete(
  '/chapters/:chapterId',
  asyncHandler(async (req, res) => {
    const result = await courseService.removeChapter(req.user!.id, String(req.params.chapterId));
    res.json(result);
  })
);

router.post(
  '/chapters/:chapterId/topics',
  validateBody(nameDescSchema),
  asyncHandler(async (req, res) => {
    const topic = await courseService.addTopic(req.user!.id, String(req.params.chapterId), req.body);
    res.status(201).json({ topic });
  })
);

router.get(
  '/:id/real-exams',
  asyncHandler(async (req, res) => {
    const courseId = String(req.params.id);
    const course = await prisma.course.findFirst({
      where: { id: courseId, userId: req.user!.id },
      select: { id: true, title: true },
    });
    if (!course) throw NotFound('Course not found');

    const questions = await prisma.question.findMany({
      where: {
        userId: req.user!.id,
        courseId,
        tags: { has: 'real-exam' },
      },
      include: {
        options: { orderBy: { orderIndex: 'asc' } },
        hints: { orderBy: { level: 'asc' } },
      },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });

    const paperMap = new Map<
      string,
      {
        slug: string;
        title: string;
        shortLabel: string;
        subtitle?: string;
        sourceImages: string[];
        order: number;
        questions: typeof questions;
      }
    >();

    for (const q of questions) {
      const meta = (q.explanationMetaJson ?? {}) as Record<string, unknown>;
      const slug = typeof meta.examPaper === 'string' ? meta.examPaper : 'general';
      const title = typeof meta.paperTitle === 'string' ? meta.paperTitle : 'Real Exam Paper';
      const shortLabel = typeof meta.shortLabel === 'string' ? meta.shortLabel : title;
      const subtitle = typeof meta.subtitle === 'string' ? meta.subtitle : undefined;
      const order = typeof meta.paperOrder === 'number' ? meta.paperOrder : 99;
      const sourceImages = Array.isArray(meta.sourceImages)
        ? (meta.sourceImages.filter((x) => typeof x === 'string') as string[])
        : [];

      if (!paperMap.has(slug)) {
        paperMap.set(slug, {
          slug,
          title,
          shortLabel,
          subtitle,
          sourceImages,
          order,
          questions: [],
        });
      }
      paperMap.get(slug)!.questions.push(q);
    }

    const papers = [...paperMap.values()].sort((a, b) => a.order - b.order);
    res.json({ papers, totalQuestions: questions.length });
  })
);

router.get(
  '/:id/practice-questions',
  asyncHandler(async (req, res) => {
    const chapterId =
      typeof req.query.chapterId === 'string' && req.query.chapterId
        ? req.query.chapterId
        : undefined;
    const questionType =
      typeof req.query.questionType === 'string' && req.query.questionType
        ? req.query.questionType
        : undefined;
    const data = await courseService.getChapterPracticeQuestions(
      req.user!.id,
      String(req.params.id),
      { chapterId, questionType }
    );
    res.json(data);
  })
);

router.put(
  '/chapters/:chapterId/note',
  validateBody(
    z.object({
      title: z.string().min(1).max(200),
      subtitle: z.string().max(400).optional(),
      estimatedMin: z.coerce.number().int().positive().max(240).optional(),
      sectionsJson: z.any(),
    })
  ),
  asyncHandler(async (req, res) => {
    const note = await courseService.saveNote(
      req.user!.id,
      String(req.params.chapterId),
      req.body
    );
    res.json({ note });
  })
);

router.post(
  '/:id/chapters/:chapterId/generate-questions',
  validateBody(
    z.object({
      prompt: z.string().min(3).max(2000),
      count: z.coerce.number().int().min(1).max(25).default(5),
      questionTypes: z.array(questionTypeSchema).min(1).default(['MCQ']),
      difficulty: z.enum(['EASY', 'MEDIUM', 'HARD', 'MIXED']).default('MIXED'),
      useChapterNotes: z.boolean().default(true),
    })
  ),
  asyncHandler(async (req, res) => {
    const courseId = String(req.params.id);
    const chapterId = String(req.params.chapterId);
    const chapter = await prisma.chapter.findFirst({
      where: { id: chapterId, courseId, course: { userId: req.user!.id } },
      include: { course: { select: { title: true } }, notes: true },
    });
    if (!chapter) throw NotFound('Chapter not found');

    let chapterNotesText = '';
    if (req.body.useChapterNotes && chapter.notes[0]?.sectionsJson) {
      const sections = Array.isArray(chapter.notes[0].sectionsJson)
        ? (chapter.notes[0].sectionsJson as Array<Record<string, unknown>>)
        : [];
      chapterNotesText = sections
        .map((s) => {
          const parts: string[] = [];
          if (typeof s.title === 'string') parts.push(`## ${s.title}`);
          if (typeof s.summary === 'string') parts.push(s.summary);
          if (Array.isArray(s.keyPoints)) parts.push(s.keyPoints.map((p) => `- ${String(p)}`).join('\n'));
          if (Array.isArray(s.tables)) {
            for (const tbl of s.tables as Array<{ headers?: string[]; rows?: string[][] }>) {
              if (tbl.headers) parts.push(tbl.headers.join(' | '));
              if (tbl.rows) parts.push(tbl.rows.map((r) => r.join(' | ')).join('\n'));
            }
          }
          if (s.callout && typeof s.callout === 'object') {
            const c = s.callout as { title?: string; content?: string };
            parts.push(`${c.title || ''}: ${c.content || ''}`);
          }
          return parts.join('\n');
        })
        .join('\n\n');
    }

    const result = await aiService.generateQuestionsFromPrompt({
      prompt: req.body.prompt,
      courseTitle: chapter.course.title,
      chapterTitle: chapter.title,
      count: req.body.count,
      questionTypes: req.body.questionTypes,
      difficulty: req.body.difficulty,
      chapterNotesText,
    });

    res.json(result);
  })
);

router.delete(
  '/topics/:topicId',
  asyncHandler(async (req, res) => {
    const result = await courseService.removeTopic(req.user!.id, String(req.params.topicId));
    res.json(result);
  })
);

export default router;
