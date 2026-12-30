import fs from 'node:fs/promises';
import path from 'node:path';
import JSZip from 'jszip';
import mammoth from 'mammoth';
import pdfParse from 'pdf-parse';
import { prisma } from '../lib/prisma.js';
import { BadRequest, NotFound } from '../lib/errors.js';
import { aiService } from './ai/ai.service.js';
import { resolveSafeUploadPath } from '../middleware/upload.js';
import type { Prisma } from '@prisma/client';

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(parseInt(num, 10)));
}

async function extractPptxText(buffer: Buffer): Promise<{ text: string; pageCount: number }> {
  const zip = await JSZip.loadAsync(buffer);
  const slideFiles = Object.keys(zip.files)
    .filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f))
    .sort((a, b) => {
      const na = Number(a.match(/slide(\d+)\.xml$/)?.[1] || 0);
      const nb = Number(b.match(/slide(\d+)\.xml$/)?.[1] || 0);
      return na - nb;
    });

  const slideTexts: string[] = [];
  for (const fileName of slideFiles) {
    const xml = await zip.file(fileName)?.async('string');
    if (!xml) continue;
    // Split paragraphs on <a:p> to preserve line boundaries
    const paragraphs = xml
      .split(/<\/a:p>/)
      .map((p) => {
        const runs = [...p.matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g)].map((m) => decodeXmlEntities(m[1]));
        return runs.join('').trim();
      })
      .filter(Boolean);
    if (paragraphs.length > 0) {
      const slideNum = fileName.match(/slide(\d+)\.xml$/)?.[1] ?? '';
      slideTexts.push(`--- Slide ${slideNum} ---\n${paragraphs.join('\n')}`);
    }
  }

  return {
    text: slideTexts.join('\n\n'),
    pageCount: slideFiles.length,
  };
}

export async function extractTextFromFile(
  filePath: string,
  originalName: string
): Promise<{ text: string; pageCount: number }> {
  const ext = path.extname(originalName).toLowerCase();
  const buffer = await fs.readFile(filePath);

  if (ext === '.txt') {
    const text = buffer.toString('utf8');
    return { text, pageCount: Math.max(1, Math.ceil(text.split('\n').length / 45)) };
  }

  if (ext === '.pdf') {
    const parsed = await pdfParse(buffer);
    return { text: parsed.text || '', pageCount: parsed.numpages || 1 };
  }

  if (ext === '.docx') {
    const result = await mammoth.extractRawText({ buffer });
    const text = result.value || '';
    return { text, pageCount: Math.max(1, Math.ceil(text.length / 2200)) };
  }

  if (ext === '.pptx') {
    return extractPptxText(buffer);
  }

  throw BadRequest(`Unsupported file extension: ${ext}`);
}

async function extractPptxSlides(buffer: Buffer): Promise<Array<{ number: number; title: string; points: string[] }>> {
  const zip = await JSZip.loadAsync(buffer);
  const slideFiles = Object.keys(zip.files)
    .filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f))
    .sort((a, b) => {
      const na = Number(a.match(/slide(\d+)\.xml$/)?.[1] || 0);
      const nb = Number(b.match(/slide(\d+)\.xml$/)?.[1] || 0);
      return na - nb;
    });

  const slides: Array<{ number: number; title: string; points: string[] }> = [];
  for (let i = 0; i < slideFiles.length; i += 1) {
    const fileName = slideFiles[i];
    const xml = await zip.file(fileName)?.async('string');
    if (!xml) continue;
    const paragraphs = xml
      .split(/<\/a:p>/)
      .map((p) =>
        [...p.matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g)]
          .map((m) => decodeXmlEntities(m[1]))
          .join('')
          .replace(/\s+/g, ' ')
          .trim()
      )
      .filter(Boolean);
    const slideNum = Number(fileName.match(/slide(\d+)\.xml$/)?.[1] || i + 1);
    const title = paragraphs[0] || `Slide ${slideNum}`;
    const points = paragraphs.slice(1);
    slides.push({ number: slideNum, title, points });
  }
  return slides;
}

export const documentService = {
  async list(userId: string, courseId?: string, chapterId?: string) {
    return prisma.uploadedDocument.findMany({
      where: {
        userId,
        ...(courseId ? { courseId } : {}),
        ...(chapterId ? { chapterId } : {}),
      },
      include: {
        course: { select: { id: true, title: true, color: true } },
        chapter: { select: { id: true, title: true } },
        _count: { select: { drafts: true, questions: true } },
        drafts: {
          select: { id: true, status: true, needsVerification: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  },

  async assignChapter(userId: string, documentId: string, chapterId: string | null) {
    const doc = await prisma.uploadedDocument.findFirst({ where: { id: documentId, userId } });
    if (!doc) throw NotFound('File not found');
    let resolvedCourseId = doc.courseId;
    if (chapterId) {
      const ch = await prisma.chapter.findFirst({
        where: { id: chapterId, course: { userId } },
        select: { id: true, courseId: true },
      });
      if (!ch) throw NotFound('Chapter not found');
      resolvedCourseId = ch.courseId;
    }
    return prisma.uploadedDocument.update({
      where: { id: documentId },
      data: { chapterId: chapterId || null, courseId: resolvedCourseId },
      select: {
        id: true,
        courseId: true,
        chapterId: true,
        chapter: { select: { id: true, title: true } },
        originalName: true,
        mimeType: true,
        sizeBytes: true,
        pageCount: true,
        status: true,
        createdAt: true,
      },
    });
  },

  async uploadLibraryFile(params: {
    userId: string;
    courseId?: string;
    chapterId?: string;
    file: Express.Multer.File;
  }) {
    const ext = path.extname(params.file.originalname).toLowerCase();
    let pageCount = 1;
    let extractedText: string | null = null;
    try {
      const parsed = await extractTextFromFile(params.file.path, params.file.originalname);
      pageCount = parsed.pageCount || 1;
      extractedText = parsed.text?.slice(0, 100_000) || null;
    } catch {
      // Keep file stored safely even if text extraction fails (e.g. image-heavy PDF)
    }

    const mimeMap: Record<string, string> = {
      '.pdf': 'application/pdf',
      '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.txt': 'text/plain',
    };

    return prisma.uploadedDocument.create({
      data: {
        userId: params.userId,
        courseId: params.courseId || null,
        chapterId: params.chapterId || null,
        originalName: params.file.originalname,
        storedName: params.file.filename,
        mimeType: mimeMap[ext] || params.file.mimetype,
        sizeBytes: params.file.size,
        filePath: params.file.path,
        status: 'COMPLETED',
        pageCount,
        extractedText,
        aiProviderUsed: 'library',
      },
      select: {
        id: true,
        courseId: true,
        chapterId: true,
        chapter: { select: { id: true, title: true } },
        originalName: true,
        mimeType: true,
        sizeBytes: true,
        pageCount: true,
        status: true,
        createdAt: true,
      },
    });
  },

  async getFileForStream(userId: string, documentId: string) {
    const doc = await prisma.uploadedDocument.findFirst({
      where: { id: documentId, userId },
    });
    if (!doc) throw NotFound('File not found');
    const safePath = resolveSafeUploadPath(doc.storedName);
    const ext = path.extname(doc.originalName).toLowerCase();
    const mimeMap: Record<string, string> = {
      '.pdf': 'application/pdf',
      '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.txt': 'text/plain; charset=utf-8',
    };
    return {
      filePath: safePath,
      mimeType: mimeMap[ext] || doc.mimeType,
      originalName: doc.originalName,
    };
  },

  async getInAppPreview(userId: string, documentId: string) {
    const doc = await prisma.uploadedDocument.findFirst({
      where: { id: documentId, userId },
    });
    if (!doc) throw NotFound('File not found');
    const ext = path.extname(doc.originalName).toLowerCase();
    const safePath = resolveSafeUploadPath(doc.storedName);

    if (ext === '.pdf') {
      return {
        kind: 'pdf' as const,
        id: doc.id,
        originalName: doc.originalName,
        pageCount: doc.pageCount || 1,
        fileUrl: `/api/documents/${doc.id}/file`,
      };
    }

    const buffer = await fs.readFile(safePath);

    if (ext === '.pptx') {
      const slides = await extractPptxSlides(buffer);
      return {
        kind: 'slides' as const,
        id: doc.id,
        originalName: doc.originalName,
        pageCount: slides.length,
        slides,
        fileUrl: `/api/documents/${doc.id}/file`,
      };
    }

    if (ext === '.docx') {
      const result = await mammoth.extractRawText({ buffer });
      const paragraphs = (result.value || '')
        .split(/\n+/)
        .map((p) => p.trim())
        .filter(Boolean);
      return {
        kind: 'paragraphs' as const,
        id: doc.id,
        originalName: doc.originalName,
        pageCount: Math.max(1, Math.ceil(paragraphs.length / 25)),
        paragraphs,
        fileUrl: `/api/documents/${doc.id}/file`,
      };
    }

    return {
      kind: 'text' as const,
      id: doc.id,
      originalName: doc.originalName,
      pageCount: doc.pageCount || 1,
      text: buffer.toString('utf8'),
      fileUrl: `/api/documents/${doc.id}/file`,
    };
  },

  async getById(userId: string, documentId: string) {
    const doc = await prisma.uploadedDocument.findFirst({
      where: { id: documentId, userId },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            color: true,
            chapters: { include: { topics: true }, orderBy: { orderIndex: 'asc' } },
          },
        },
        drafts: { orderBy: { createdAt: 'asc' } },
      },
    });
    if (!doc) throw NotFound('Document not found');
    return doc;
  },

  async processUploadedFile(params: {
    userId: string;
    courseId?: string;
    file: Express.Multer.File;
  }) {
    if (params.courseId) {
      const course = await prisma.course.findFirst({
        where: { id: params.courseId, userId: params.userId },
      });
      if (!course) throw NotFound('Selected course not found');
    }

    const doc = await prisma.uploadedDocument.create({
      data: {
        userId: params.userId,
        courseId: params.courseId || null,
        originalName: params.file.originalname,
        storedName: params.file.filename,
        mimeType: params.file.mimetype,
        sizeBytes: params.file.size,
        filePath: params.file.path,
        status: 'PROCESSING',
      },
    });

    try {
      const { text, pageCount } = await extractTextFromFile(params.file.path, params.file.originalname);
      const trimmedText = text.trim();
      if (!trimmedText) {
        await prisma.uploadedDocument.update({
          where: { id: doc.id },
          data: {
            status: 'FAILED',
            pageCount,
            errorMessage: 'No selectable text found in document. Scanned image-only PDFs require OCR before upload.',
          },
        });
        return this.getById(params.userId, doc.id);
      }

      let courseTitle: string | undefined;
      let availableChapters: string[] = [];
      if (params.courseId) {
        const course = await prisma.course.findFirst({
          where: { id: params.courseId, userId: params.userId },
          include: { chapters: { orderBy: { orderIndex: 'asc' } } },
        });
        courseTitle = course?.title;
        availableChapters = course?.chapters.map((c) => c.title) ?? [];
      }

      const extraction = await aiService.extractQuestionsFromDocument({
        text: trimmedText,
        courseTitle,
        availableChapters,
      });

      await prisma.$transaction(async (tx) => {
        if (extraction.questions.length > 0) {
          await tx.documentQuestionDraft.createMany({
            data: extraction.questions.map((q) => ({
              documentId: doc.id,
              questionText: q.questionText,
              questionType: q.questionType,
              suggestedChapter: q.suggestedChapter ?? null,
              suggestedTopic: q.suggestedTopic ?? null,
              difficulty: q.difficulty,
              marks: q.marks,
              optionsJson: (q.options ?? []) as unknown as Prisma.InputJsonValue,
              correctAnswer: q.correctAnswer ?? null,
              answerTolerance: q.answerTolerance ?? null,
              unit: q.unit ?? null,
              matchingPairsJson: (q.matchingPairs ?? []) as unknown as Prisma.InputJsonValue,
              rubricKeywordsJson: (q.rubricKeywords ?? []) as unknown as Prisma.InputJsonValue,
              explanation: q.explanation ?? null,
              explanationMetaJson: q.explanationMeta
                ? (q.explanationMeta as unknown as Prisma.InputJsonValue)
                : undefined,
              hintsJson: (q.hints ?? []) as unknown as Prisma.InputJsonValue,
              tags: q.tags ?? [],
              sourceExcerpt: q.sourceExcerpt ?? null,
              answerProvenance: q.answerProvenance,
              confidenceScore: q.confidenceScore,
              needsVerification: q.needsVerification,
              status: 'PENDING',
            })),
          });
        }

        await tx.uploadedDocument.update({
          where: { id: doc.id },
          data: {
            extractedText: trimmedText.slice(0, 100_000),
            pageCount,
            aiProviderUsed: extraction.providerUsed,
            summaryNotes: extraction.summaryNotes,
            status: 'READY_FOR_REVIEW',
          },
        });
      });

      return this.getById(params.userId, doc.id);
    } catch (err) {
      await prisma.uploadedDocument.update({
        where: { id: doc.id },
        data: {
          status: 'FAILED',
          errorMessage: err instanceof Error ? err.message : 'Failed to parse document.',
        },
      });
      throw err;
    }
  },

  async reparseText(userId: string, documentId: string) {
    const doc = await this.getById(userId, documentId);
    if (!doc.extractedText) throw BadRequest('No extracted text available to re-process.');

    const extraction = await aiService.extractQuestionsFromDocument({
      text: doc.extractedText,
      courseTitle: doc.course?.title,
      availableChapters: doc.course?.chapters.map((c) => c.title) ?? [],
    });

    await prisma.$transaction(async (tx) => {
      await tx.documentQuestionDraft.deleteMany({
        where: { documentId: doc.id, status: 'PENDING' },
      });
      if (extraction.questions.length > 0) {
        await tx.documentQuestionDraft.createMany({
          data: extraction.questions.map((q) => ({
            documentId: doc.id,
            questionText: q.questionText,
            questionType: q.questionType,
            suggestedChapter: q.suggestedChapter ?? null,
            suggestedTopic: q.suggestedTopic ?? null,
            difficulty: q.difficulty,
            marks: q.marks,
            optionsJson: (q.options ?? []) as unknown as Prisma.InputJsonValue,
            correctAnswer: q.correctAnswer ?? null,
            answerTolerance: q.answerTolerance ?? null,
            unit: q.unit ?? null,
            matchingPairsJson: (q.matchingPairs ?? []) as unknown as Prisma.InputJsonValue,
            rubricKeywordsJson: (q.rubricKeywords ?? []) as unknown as Prisma.InputJsonValue,
            explanation: q.explanation ?? null,
            explanationMetaJson: q.explanationMeta
              ? (q.explanationMeta as unknown as Prisma.InputJsonValue)
              : undefined,
            hintsJson: (q.hints ?? []) as unknown as Prisma.InputJsonValue,
            tags: q.tags ?? [],
            sourceExcerpt: q.sourceExcerpt ?? null,
            answerProvenance: q.answerProvenance,
            confidenceScore: q.confidenceScore,
            needsVerification: q.needsVerification,
            status: 'PENDING',
          })),
        });
      }
      await tx.uploadedDocument.update({
        where: { id: doc.id },
        data: {
          aiProviderUsed: extraction.providerUsed,
          summaryNotes: extraction.summaryNotes,
          status: 'READY_FOR_REVIEW',
        },
      });
    });

    return this.getById(userId, doc.id);
  },

  async updateDraft(userId: string, documentId: string, draftId: string, data: Record<string, unknown>) {
    const doc = await prisma.uploadedDocument.findFirst({ where: { id: documentId, userId } });
    if (!doc) throw NotFound('Document not found');

    const draft = await prisma.documentQuestionDraft.findFirst({
      where: { id: draftId, documentId },
    });
    if (!draft) throw NotFound('Draft not found');

    return prisma.documentQuestionDraft.update({
      where: { id: draftId },
      data: {
        ...(data.questionText !== undefined ? { questionText: String(data.questionText) } : {}),
        ...(data.questionType !== undefined ? { questionType: data.questionType as never } : {}),
        ...(data.suggestedChapter !== undefined ? { suggestedChapter: (data.suggestedChapter as string) || null } : {}),
        ...(data.suggestedTopic !== undefined ? { suggestedTopic: (data.suggestedTopic as string) || null } : {}),
        ...(data.difficulty !== undefined ? { difficulty: data.difficulty as never } : {}),
        ...(data.marks !== undefined ? { marks: Number(data.marks) } : {}),
        ...(data.optionsJson !== undefined ? { optionsJson: data.optionsJson as Prisma.InputJsonValue } : {}),
        ...(data.correctAnswer !== undefined ? { correctAnswer: (data.correctAnswer as string) || null } : {}),
        ...(data.answerTolerance !== undefined ? { answerTolerance: data.answerTolerance === null ? null : Number(data.answerTolerance) } : {}),
        ...(data.unit !== undefined ? { unit: (data.unit as string) || null } : {}),
        ...(data.matchingPairsJson !== undefined ? { matchingPairsJson: data.matchingPairsJson as Prisma.InputJsonValue } : {}),
        ...(data.rubricKeywordsJson !== undefined ? { rubricKeywordsJson: data.rubricKeywordsJson as Prisma.InputJsonValue } : {}),
        ...(data.explanation !== undefined ? { explanation: (data.explanation as string) || null } : {}),
        ...(data.hintsJson !== undefined ? { hintsJson: data.hintsJson as Prisma.InputJsonValue } : {}),
        ...(data.tags !== undefined ? { tags: data.tags as string[] } : {}),
        ...(data.needsVerification !== undefined ? { needsVerification: Boolean(data.needsVerification) } : {}),
        ...(data.answerProvenance !== undefined ? { answerProvenance: data.answerProvenance as never } : {}),
        ...(data.reviewNotes !== undefined ? { reviewNotes: (data.reviewNotes as string) || null } : {}),
      },
    });
  },

  async approveDraft(
    userId: string,
    documentId: string,
    draftId: string,
    override: { courseId?: string; chapterId?: string; topicId?: string; markVerified?: boolean }
  ) {
    const doc = await prisma.uploadedDocument.findFirst({ where: { id: documentId, userId } });
    if (!doc) throw NotFound('Document not found');

    const draft = await prisma.documentQuestionDraft.findFirst({
      where: { id: draftId, documentId },
    });
    if (!draft) throw NotFound('Draft not found');
    if (draft.status === 'APPROVED' && draft.importedQuestionId) {
      throw BadRequest('This draft has already been approved and saved to the Question Bank.');
    }

    const courseId = override.courseId || doc.courseId;
    if (!courseId) {
      throw BadRequest('Please select a target course before approving this question.');
    }

    const course = await prisma.course.findFirst({ where: { id: courseId, userId } });
    if (!course) throw NotFound('Target course not found');

    return prisma.$transaction(async (tx) => {
      let chapterId = override.chapterId || null;
      if (!chapterId && draft.suggestedChapter) {
        const existingChap = await tx.chapter.findFirst({
          where: { courseId, title: { equals: draft.suggestedChapter, mode: 'insensitive' } },
        });
        if (existingChap) {
          chapterId = existingChap.id;
        } else {
          const count = await tx.chapter.count({ where: { courseId } });
          const createdChap = await tx.chapter.create({
            data: { courseId, title: draft.suggestedChapter.slice(0, 120), orderIndex: count },
          });
          chapterId = createdChap.id;
        }
      }

      let topicId = override.topicId || null;
      if (!topicId && chapterId && draft.suggestedTopic) {
        const existingTopic = await tx.topic.findFirst({
          where: { chapterId, title: { equals: draft.suggestedTopic, mode: 'insensitive' } },
        });
        if (existingTopic) {
          topicId = existingTopic.id;
        } else {
          const count = await tx.topic.count({ where: { chapterId } });
          const createdTopic = await tx.topic.create({
            data: { chapterId, title: draft.suggestedTopic.slice(0, 120), orderIndex: count },
          });
          topicId = createdTopic.id;
        }
      }

      const rawOptions = Array.isArray(draft.optionsJson)
        ? (draft.optionsJson as Array<{ label: string; text: string; isCorrect?: boolean; explanation?: string }>)
        : [];
      const rawHints = Array.isArray(draft.hintsJson)
        ? (draft.hintsJson as Array<{ level: number; content: string }>)
        : [];

      const provenance = override.markVerified
        ? draft.answerProvenance === 'VERIFIED_SOURCE'
          ? 'VERIFIED_SOURCE'
          : 'AI_GENERATED_VERIFIED'
        : draft.answerProvenance;

      const createdQuestion = await tx.question.create({
        data: {
          userId,
          courseId,
          chapterId,
          topicId,
          sourceDocumentId: doc.id,
          questionText: draft.questionText,
          questionType: draft.questionType,
          difficulty: draft.difficulty,
          marks: draft.marks,
          correctAnswer: draft.correctAnswer,
          answerTolerance: draft.answerTolerance,
          unit: draft.unit,
          matchingPairsJson: draft.matchingPairsJson ?? undefined,
          rubricKeywordsJson: draft.rubricKeywordsJson ?? undefined,
          explanation: draft.explanation,
          explanationMetaJson: draft.explanationMetaJson ?? undefined,
          answerProvenance: provenance,
          sourceExcerpt: draft.sourceExcerpt,
          tags: draft.tags,
          options:
            draft.questionType === 'MCQ' && rawOptions.length > 0
              ? {
                  create: rawOptions.map((o, idx) => ({
                    label: o.label || String.fromCharCode(65 + idx),
                    text: o.text,
                    isCorrect: Boolean(o.isCorrect) || (Boolean(draft.correctAnswer) && o.label === draft.correctAnswer),
                    explanation: o.explanation ?? null,
                    orderIndex: idx,
                  })),
                }
              : undefined,
          hints:
            rawHints.length > 0
              ? {
                  create: rawHints.slice(0, 3).map((h, idx) => ({
                    level: Math.min(3, Math.max(1, h.level || idx + 1)),
                    content: h.content,
                    isAiGenerated: provenance !== 'VERIFIED_SOURCE',
                  })),
                }
              : undefined,
        },
        include: { options: true, hints: true },
      });

      await tx.documentQuestionDraft.update({
        where: { id: draft.id },
        data: {
          status: 'APPROVED',
          needsVerification: false,
          answerProvenance: provenance,
          importedQuestionId: createdQuestion.id,
        },
      });

      // Mark document completed if no pending drafts remain
      const remaining = await tx.documentQuestionDraft.count({
        where: { documentId: doc.id, status: 'PENDING' },
      });
      if (remaining === 0) {
        await tx.uploadedDocument.update({
          where: { id: doc.id },
          data: { status: 'COMPLETED', courseId },
        });
      } else if (!doc.courseId) {
        await tx.uploadedDocument.update({
          where: { id: doc.id },
          data: { courseId },
        });
      }

      return createdQuestion;
    });
  },

  async rejectDraft(userId: string, documentId: string, draftId: string) {
    const doc = await prisma.uploadedDocument.findFirst({ where: { id: documentId, userId } });
    if (!doc) throw NotFound('Document not found');

    const updated = await prisma.documentQuestionDraft.updateMany({
      where: { id: draftId, documentId },
      data: { status: 'REJECTED' },
    });
    if (updated.count === 0) throw NotFound('Draft not found');

    const remaining = await prisma.documentQuestionDraft.count({
      where: { documentId, status: 'PENDING' },
    });
    if (remaining === 0) {
      await prisma.uploadedDocument.update({
        where: { id: documentId },
        data: { status: 'COMPLETED' },
      });
    }
    return { rejected: true };
  },

  async approveAllPending(userId: string, documentId: string, courseId?: string) {
    const doc = await this.getById(userId, documentId);
    const pending = doc.drafts.filter((d) => d.status === 'PENDING');
    const created = [];
    for (const draft of pending) {
      const q = await this.approveDraft(userId, documentId, draft.id, {
        courseId: courseId || doc.courseId || undefined,
        markVerified: false,
      });
      created.push(q);
    }
    return { approvedCount: created.length };
  },

  async delete(userId: string, documentId: string) {
    const doc = await prisma.uploadedDocument.findFirst({ where: { id: documentId, userId } });
    if (!doc) throw NotFound('Document not found');

    await prisma.uploadedDocument.delete({ where: { id: documentId } });
    try {
      await fs.unlink(resolveSafeUploadPath(doc.storedName));
    } catch {
      // File may already be gone
    }
    return { deleted: true };
  },
};
