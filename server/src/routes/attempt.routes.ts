import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { attemptService } from '../services/attempt.service.js';
import { tutorService } from '../services/tutor.service.js';
import { examService } from '../services/exam.service.js';

const router = Router();
router.use(requireAuth);

const saveAnswerSchema = z.object({
  questionId: z.string().min(1),
  selectedOptionId: z.string().nullable().optional(),
  answerText: z.string().nullable().optional(),
  matchingResponseJson: z.record(z.string()).nullable().optional(),
  isMarkedForReview: z.boolean().optional(),
  currentQuestionIndex: z.coerce.number().int().min(0).optional(),
  clearAnswer: z.boolean().optional(),
});

const hintSchema = z.object({
  questionId: z.string().min(1),
  level: z.coerce.number().int().min(1).max(3),
});

const checkSchema = z.object({
  questionId: z.string().min(1),
});

router.get(
  '/in-progress',
  asyncHandler(async (req, res) => {
    const attempts = await attemptService.listInProgress(req.user!.id);
    res.json({ attempts });
  })
);

router.get(
  '/:attemptId',
  asyncHandler(async (req, res) => {
    const workspace = await attemptService.getWorkspaceState(req.user!.id, String(req.params.attemptId));
    res.json(workspace);
  })
);

router.put(
  '/:attemptId/answer',
  validateBody(saveAnswerSchema),
  asyncHandler(async (req, res) => {
    const result = await attemptService.saveAnswer(req.user!.id, String(req.params.attemptId), req.body);
    res.json(result);
  })
);

router.post(
  '/:attemptId/hint',
  validateBody(hintSchema),
  asyncHandler(async (req, res) => {
    const result = await tutorService.revealHintForAttempt(
      req.user!.id,
      String(req.params.attemptId),
      req.body.questionId,
      req.body.level
    );
    res.json(result);
  })
);

router.post(
  '/:attemptId/check',
  validateBody(checkSchema),
  asyncHandler(async (req, res) => {
    const result = await attemptService.checkAnswerInLearningMode(
      req.user!.id,
      String(req.params.attemptId),
      req.body.questionId
    );
    res.json(result);
  })
);

router.post(
  '/:attemptId/submit',
  asyncHandler(async (req, res) => {
    const isAuto = Boolean(req.body?.autoSubmit);
    const result = await attemptService.submit(req.user!.id, String(req.params.attemptId), isAuto);
    res.json({ result });
  })
);

router.get(
  '/:attemptId/results',
  asyncHandler(async (req, res) => {
    const details = await attemptService.getResultDetails(req.user!.id, String(req.params.attemptId));
    res.json(details);
  })
);

router.post(
  '/:attemptId/retry-incorrect',
  asyncHandler(async (req, res) => {
    const exam = await examService.createRetryIncorrect(req.user!.id, String(req.params.attemptId));
    res.status(201).json({ exam });
  })
);

export default router;
