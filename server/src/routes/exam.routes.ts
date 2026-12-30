import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { examService } from '../services/exam.service.js';
import { attemptService } from '../services/attempt.service.js';
import { questionTypeSchema } from '../services/ai/ai.types.js';

const router = Router();
router.use(requireAuth);

const createExamSchema = z.object({
  title: z.string().min(2).max(160),
  description: z.string().max(600).optional(),
  courseId: z.string().nullable().optional(),
  mode: z.enum(['EXAM_SIMULATION', 'LEARNING', 'PRACTICE', 'WEAKNESS']).default('EXAM_SIMULATION'),
  selectedChapterIds: z.array(z.string()).optional(),
  questionTypes: z.array(questionTypeSchema).optional(),
  numberOfQuestions: z.coerce.number().int().min(1).max(200).default(10),
  difficultyDistribution: z
    .object({
      easy: z.number().min(0).max(100).optional(),
      medium: z.number().min(0).max(100).optional(),
      hard: z.number().min(0).max(100).optional(),
    })
    .optional(),
  durationMinutes: z.coerce.number().int().min(1).max(360).default(30),
  randomizeQuestions: z.boolean().optional(),
  randomizeOptions: z.boolean().optional(),
  negativeMarkingEnabled: z.boolean().optional(),
  negativeMarkPenalty: z.coerce.number().min(0).max(2).optional(),
  passingScorePercent: z.coerce.number().min(1).max(100).optional(),
  specificQuestionIds: z.array(z.string()).optional(),
  prioritizeWeakTopics: z.boolean().optional(),
});

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const exams = await examService.list(req.user!.id);
    res.json({ exams });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const exam = await examService.getById(req.user!.id, String(req.params.id));
    res.json({ exam });
  })
);

router.post(
  '/',
  validateBody(createExamSchema),
  asyncHandler(async (req, res) => {
    const exam = await examService.create(req.user!.id, req.body);
    res.status(201).json({ exam });
  })
);

router.post(
  '/:id/start',
  asyncHandler(async (req, res) => {
    const workspace = await attemptService.start(req.user!.id, String(req.params.id));
    res.status(201).json(workspace);
  })
);

router.post(
  '/:id/similar',
  asyncHandler(async (req, res) => {
    const exam = await examService.createSimilar(req.user!.id, String(req.params.id));
    res.status(201).json({ exam });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const result = await examService.remove(req.user!.id, String(req.params.id));
    res.json(result);
  })
);

export default router;
