import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { documentUpload } from '../middleware/upload.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { BadRequest } from '../lib/errors.js';
import { documentService } from '../services/document.service.js';
import { validateBody } from '../middleware/validate.js';
import { difficultySchema, provenanceSchema, questionTypeSchema } from '../services/ai/ai.types.js';

const router = Router();
router.use(requireAuth);

const draftPatchSchema = z.object({
  questionText: z.string().min(5).optional(),
  questionType: questionTypeSchema.optional(),
  suggestedChapter: z.string().nullable().optional(),
  suggestedTopic: z.string().nullable().optional(),
  difficulty: difficultySchema.optional(),
  marks: z.coerce.number().positive().max(100).optional(),
  optionsJson: z.array(z.record(z.unknown())).optional(),
  correctAnswer: z.string().nullable().optional(),
  answerTolerance: z.coerce.number().nonnegative().nullable().optional(),
  unit: z.string().nullable().optional(),
  matchingPairsJson: z.array(z.object({ left: z.string(), right: z.string() })).optional(),
  rubricKeywordsJson: z.array(z.string()).optional(),
  explanation: z.string().nullable().optional(),
  hintsJson: z.array(z.object({ level: z.number(), content: z.string() })).optional(),
  tags: z.array(z.string()).optional(),
  needsVerification: z.boolean().optional(),
  answerProvenance: provenanceSchema.optional(),
  reviewNotes: z.string().nullable().optional(),
});

const approveSchema = z.object({
  courseId: z.string().optional(),
  chapterId: z.string().optional(),
  topicId: z.string().optional(),
  markVerified: z.boolean().optional(),
});

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const courseId =
      typeof req.query.courseId === 'string' && req.query.courseId
        ? req.query.courseId
        : undefined;
    const chapterId =
      typeof req.query.chapterId === 'string' && req.query.chapterId
        ? req.query.chapterId
        : undefined;
    const documents = await documentService.list(req.user!.id, courseId, chapterId);
    res.json({ documents });
  })
);

router.post(
  '/library-upload',
  documentUpload.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      throw BadRequest('Please select a PDF, PPTX, DOCX, or TXT file.');
    }
    const courseId =
      typeof req.body?.courseId === 'string' && req.body.courseId.trim()
        ? req.body.courseId.trim()
        : undefined;
    const chapterId =
      typeof req.body?.chapterId === 'string' && req.body.chapterId.trim()
        ? req.body.chapterId.trim()
        : undefined;
    const document = await documentService.uploadLibraryFile({
      userId: req.user!.id,
      courseId,
      chapterId,
      file: req.file,
    });
    res.status(201).json({ document });
  })
);

router.patch(
  '/:id',
  validateBody(z.object({ chapterId: z.string().nullable().optional() })),
  asyncHandler(async (req, res) => {
    const document = await documentService.assignChapter(
      req.user!.id,
      String(req.params.id),
      req.body.chapterId ?? null
    );
    res.json({ document });
  })
);

router.get(
  '/:id/file',
  asyncHandler(async (req, res) => {
    const file = await documentService.getFileForStream(req.user!.id, String(req.params.id));
    const download = req.query.download === '1';
    res.setHeader('Content-Type', file.mimeType);
    res.setHeader(
      'Content-Disposition',
      `${download ? 'attachment' : 'inline'}; filename="${encodeURIComponent(file.originalName)}"`
    );
    res.sendFile(file.filePath);
  })
);

router.get(
  '/:id/preview',
  asyncHandler(async (req, res) => {
    const preview = await documentService.getInAppPreview(req.user!.id, String(req.params.id));
    res.json(preview);
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const document = await documentService.getById(req.user!.id, String(req.params.id));
    res.json({ document });
  })
);

router.post(
  '/upload',
  documentUpload.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      throw BadRequest('Please attach a PDF, DOCX, PPTX, or TXT file.');
    }
    const courseId =
      typeof req.body?.courseId === 'string' && req.body.courseId.trim()
        ? req.body.courseId.trim()
        : undefined;
    const document = await documentService.processUploadedFile({
      userId: req.user!.id,
      courseId,
      file: req.file,
    });
    res.status(201).json({ document });
  })
);

router.post(
  '/:id/reparse',
  asyncHandler(async (req, res) => {
    const document = await documentService.reparseText(req.user!.id, String(req.params.id));
    res.json({ document });
  })
);

router.patch(
  '/:id/drafts/:draftId',
  validateBody(draftPatchSchema),
  asyncHandler(async (req, res) => {
    const draft = await documentService.updateDraft(
      req.user!.id,
      String(req.params.id),
      String(req.params.draftId),
      req.body
    );
    res.json({ draft });
  })
);

router.post(
  '/:id/drafts/:draftId/approve',
  validateBody(approveSchema),
  asyncHandler(async (req, res) => {
    const question = await documentService.approveDraft(
      req.user!.id,
      String(req.params.id),
      String(req.params.draftId),
      req.body
    );
    res.status(201).json({ question });
  })
);

router.post(
  '/:id/drafts/:draftId/reject',
  asyncHandler(async (req, res) => {
    const result = await documentService.rejectDraft(
      req.user!.id,
      String(req.params.id),
      String(req.params.draftId)
    );
    res.json(result);
  })
);

router.post(
  '/:id/approve-all',
  validateBody(z.object({ courseId: z.string().optional() })),
  asyncHandler(async (req, res) => {
    const result = await documentService.approveAllPending(
      req.user!.id,
      String(req.params.id),
      req.body.courseId
    );
    res.json(result);
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const result = await documentService.delete(req.user!.id, String(req.params.id));
    res.json(result);
  })
);

export default router;
