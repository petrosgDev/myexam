import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { questionService } from '../services/question.service.js';
import { tutorService } from '../services/tutor.service.js';
import {
  difficultySchema,
  provenanceSchema,
  questionTypeSchema,
} from '../services/ai/ai.types.js';

const router = Router();
router.use(requireAuth);

const questionSchema = z.object({
  courseId: z.string().min(1),
  chapterId: z.string().nullable().optional(),
  topicId: z.string().nullable().optional(),
  questionText: z.string().min(5),
  questionType: questionTypeSchema,
  difficulty: difficultySchema.default('MEDIUM'),
  marks: z.coerce.number().positive().max(100).default(1),
  correctAnswer: z.string().nullable().optional(),
  answerTolerance: z.coerce.number().nonnegative().nullable().optional(),
  unit: z.string().nullable().optional(),
  matchingPairsJson: z
    .array(z.object({ left: z.string().min(1), right: z.string().min(1) }))
    .nullable()
    .optional(),
  rubricKeywordsJson: z.array(z.string()).nullable().optional(),
  explanation: z.string().nullable().optional(),
  explanationMetaJson: z.record(z.unknown()).nullable().optional(),
  answerProvenance: provenanceSchema.optional(),
  sourceExcerpt: z.string().nullable().optional(),
  tags: z.array(z.string()).optional(),
  isSavedDifficult: z.boolean().optional(),
  options: z
    .array(
      z.object({
        label: z.string().min(1),
        text: z.string().min(1),
        isCorrect: z.boolean(),
        explanation: z.string().optional(),
      })
    )
    .optional(),
  hints: z
    .array(
      z.object({
        level: z.number().int().min(1).max(3),
        content: z.string(),
        isAiGenerated: z.boolean().optional(),
      })
    )
    .optional(),
});

const bulkImportSchema = z.object({
  courseId: z.string().min(1),
  questions: z.array(questionSchema.omit({ courseId: true })).min(1).max(200),
});

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const q = req.query;
    const result = await questionService.list(req.user!.id, {
      courseId: typeof q.courseId === 'string' && q.courseId ? q.courseId : undefined,
      chapterId: typeof q.chapterId === 'string' && q.chapterId ? q.chapterId : undefined,
      topicId: typeof q.topicId === 'string' && q.topicId ? q.topicId : undefined,
      questionType:
        typeof q.questionType === 'string' && q.questionType ? (q.questionType as never) : undefined,
      difficulty:
        typeof q.difficulty === 'string' && q.difficulty ? (q.difficulty as never) : undefined,
      tag: typeof q.tag === 'string' && q.tag ? q.tag : undefined,
      search: typeof q.search === 'string' && q.search ? q.search : undefined,
      savedDifficult:
        q.savedDifficult === 'true' ? true : q.savedDifficult === 'false' ? false : undefined,
      provenance:
        typeof q.provenance === 'string' && q.provenance ? (q.provenance as never) : undefined,
      page: q.page ? Number(q.page) : 1,
      limit: q.limit ? Number(q.limit) : 25,
    });
    res.json(result);
  })
);

router.get(
  '/random',
  asyncHandler(async (req, res) => {
    const q = req.query;
    const items = await questionService.randomSelect(req.user!.id, {
      courseId: typeof q.courseId === 'string' && q.courseId ? q.courseId : undefined,
      chapterId: typeof q.chapterId === 'string' && q.chapterId ? q.chapterId : undefined,
      difficulty:
        typeof q.difficulty === 'string' && q.difficulty ? (q.difficulty as never) : undefined,
      count: q.count ? Number(q.count) : 5,
    });
    res.json({ items });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const question = await questionService.getById(req.user!.id, String(req.params.id));
    res.json({ question });
  })
);

router.post(
  '/',
  validateBody(questionSchema),
  asyncHandler(async (req, res) => {
    const question = await questionService.create(req.user!.id, req.body);
    res.status(201).json({ question });
  })
);

router.post(
  '/bulk',
  validateBody(bulkImportSchema),
  asyncHandler(async (req, res) => {
    const result = await questionService.bulkImport(
      req.user!.id,
      req.body.courseId,
      req.body.questions
    );
    res.status(201).json(result);
  })
);

router.patch(
  '/:id',
  validateBody(questionSchema.partial()),
  asyncHandler(async (req, res) => {
    const question = await questionService.update(req.user!.id, String(req.params.id), req.body);
    res.json({ question });
  })
);

router.post(
  '/:id/toggle-difficult',
  asyncHandler(async (req, res) => {
    const result = await questionService.toggleSavedDifficult(req.user!.id, String(req.params.id));
    res.json(result);
  })
);

router.post(
  '/:id/what-if',
  validateBody(z.object({ selectedOption: z.string().min(1).max(200) })),
  asyncHandler(async (req, res) => {
    const q = await prisma.question.findFirst({
      where: { id: String(req.params.id), userId: req.user!.id },
      include: { options: true },
    });
    if (!q) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Question not found.' } });
      return;
    }

    const selected = String(req.body.selectedOption).trim();
    const meta = (q.explanationMetaJson ?? {}) as Record<string, unknown>;
    const whatIfMap =
      meta.whatIf && typeof meta.whatIf === 'object'
        ? (meta.whatIf as Record<string, string>)
        : {};

    const curated = whatIfMap[selected] || whatIfMap[selected.toUpperCase()];
    if (curated) {
      res.json({ whatIf: curated, source: 'curated', selectedOption: selected });
      return;
    }

    const chosenOpt = q.options.find(
      (o) => o.label.toLowerCase() === selected.toLowerCase()
    );
    const chosenText = chosenOpt ? `${chosenOpt.label} (${chosenOpt.text})` : selected;
    const correctOpt = q.options.find((o) => o.isCorrect);
    const correctText = correctOpt
      ? `${correctOpt.label} (${correctOpt.text})`
      : q.correctAnswer || 'the correct answer';

    const fallback =
      q.questionType === 'TRUE_FALSE'
        ? `"${selected}" would be correct if the statement were reversed to describe the opposite condition instead of what makes "${correctText}" accurate.${q.explanation ? ` Key fact: ${q.explanation}` : ''}`
        : `"${chosenText}" would be the correct answer if the question specifically asked for the concept/role associated with "${chosenOpt?.text || selected}" rather than what defines "${correctText}".${q.explanation ? ` Remember: ${q.explanation}` : ''}`;

    res.json({ whatIf: fallback, source: 'fallback', selectedOption: selected });
  })
);

router.post(
  '/:id/generate-tutor',
  asyncHandler(async (req, res) => {
    const question = await tutorService.ensureHintsAndExplanation(String(req.params.id), req.user!.id);
    res.json({ question });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const result = await questionService.remove(req.user!.id, String(req.params.id));
    res.json(result);
  })
);

export default router;
