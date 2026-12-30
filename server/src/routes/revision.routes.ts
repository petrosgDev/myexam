import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { revisionService } from '../services/revision.service.js';

const router = Router();
router.use(requireAuth);

const createFlashcardSchema = z.object({
  courseId: z.string().nullable().optional(),
  chapterId: z.string().nullable().optional(),
  topicId: z.string().nullable().optional(),
  questionId: z.string().nullable().optional(),
  front: z.string().min(2),
  back: z.string().min(1),
  hint: z.string().nullable().optional(),
  tags: z.array(z.string()).optional(),
});

const reviewSchema = z.object({
  quality: z.coerce.number().int().min(0).max(5),
});

router.get(
  '/wrong-answers',
  asyncHandler(async (req, res) => {
    const courseId =
      typeof req.query.courseId === 'string' && req.query.courseId ? req.query.courseId : undefined;
    const items = await revisionService.getWrongAnswers(req.user!.id, courseId);
    res.json({ items });
  })
);

router.get(
  '/difficult',
  asyncHandler(async (req, res) => {
    const courseId =
      typeof req.query.courseId === 'string' && req.query.courseId ? req.query.courseId : undefined;
    const items = await revisionService.getSavedDifficult(req.user!.id, courseId);
    res.json({ items });
  })
);

router.get(
  '/topics',
  asyncHandler(async (req, res) => {
    const groups = await revisionService.getTopicRevisionGroups(req.user!.id);
    res.json({ groups });
  })
);

router.get(
  '/flashcards',
  asyncHandler(async (req, res) => {
    const courseId =
      typeof req.query.courseId === 'string' && req.query.courseId ? req.query.courseId : undefined;
    const dueOnly = req.query.dueOnly === 'true';
    const flashcards = await revisionService.listFlashcards(req.user!.id, { courseId, dueOnly });
    res.json({ flashcards });
  })
);

router.post(
  '/flashcards',
  validateBody(createFlashcardSchema),
  asyncHandler(async (req, res) => {
    const flashcard = await revisionService.createFlashcard(req.user!.id, req.body);
    res.status(201).json({ flashcard });
  })
);

router.post(
  '/flashcards/from-question/:questionId',
  asyncHandler(async (req, res) => {
    const flashcard = await revisionService.convertQuestionToFlashcard(
      req.user!.id,
      String(req.params.questionId)
    );
    res.status(201).json({ flashcard });
  })
);

router.post(
  '/flashcards/:id/review',
  validateBody(reviewSchema),
  asyncHandler(async (req, res) => {
    const flashcard = await revisionService.reviewFlashcard(
      req.user!.id,
      String(req.params.id),
      req.body.quality
    );
    res.json({ flashcard });
  })
);

router.delete(
  '/flashcards/:id',
  asyncHandler(async (req, res) => {
    const result = await revisionService.deleteFlashcard(req.user!.id, String(req.params.id));
    res.json(result);
  })
);

export default router;
