import { Router } from 'express';
import { z } from 'zod';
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
