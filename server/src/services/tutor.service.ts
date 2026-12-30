import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { Forbidden, NotFound } from '../lib/errors.js';
import { aiService } from './ai/ai.service.js';

export const tutorService = {
  async ensureHintsAndExplanation(questionId: string, userId: string) {
    const question = await prisma.question.findFirst({
      where: { id: questionId, userId },
      include: {
        course: { select: { title: true } },
        chapter: { select: { title: true } },
        topic: { select: { title: true } },
        options: { orderBy: { orderIndex: 'asc' } },
        hints: { orderBy: { level: 'asc' } },
      },
    });
    if (!question) throw NotFound('Question not found');

    const hasAllHints = question.hints.length >= 3;
    const hasMeta = Boolean(question.explanation && question.explanationMetaJson);
    if (hasAllHints && hasMeta) {
      return question;
    }

    const generated = await aiService.generateHintsAndExplanation({
      questionText: question.questionText,
      questionType: question.questionType,
      correctAnswer: question.correctAnswer,
      options: question.options.map((o) => ({
        label: o.label,
        text: o.text,
        isCorrect: o.isCorrect,
      })),
      courseTitle: question.course.title,
      chapterTitle: question.chapter?.title ?? null,
      topicTitle: question.topic?.title ?? null,
      sourceExcerpt: question.sourceExcerpt,
      answerProvenance: question.answerProvenance,
    });

    await prisma.$transaction(async (tx) => {
      for (const h of generated.output.hints) {
        const exists = question.hints.some((existing) => existing.level === h.level);
        if (!exists) {
          await tx.questionHint.create({
            data: {
              questionId: question.id,
              level: h.level,
              content: h.content,
              isAiGenerated: true,
            },
          });
        }
      }
      if (!question.explanation || !question.explanationMetaJson) {
        await tx.question.update({
          where: { id: question.id },
          data: {
            explanation: question.explanation || generated.output.explanation,
            explanationMetaJson: (question.explanationMetaJson ??
              generated.output.explanationMeta) as unknown as Prisma.InputJsonValue,
          },
        });
      }
    });

    return prisma.question.findUniqueOrThrow({
      where: { id: question.id },
      include: {
        course: { select: { title: true } },
        chapter: { select: { title: true } },
        topic: { select: { title: true } },
        options: { orderBy: { orderIndex: 'asc' } },
        hints: { orderBy: { level: 'asc' } },
      },
    });
  },

  async revealHintForAttempt(userId: string, attemptId: string, questionId: string, level: number) {
    const attempt = await prisma.examAttempt.findFirst({
      where: { id: attemptId, userId },
    });
    if (!attempt) throw NotFound('Attempt not found');
    if (attempt.mode === 'EXAM_SIMULATION' && attempt.status === 'IN_PROGRESS') {
      throw Forbidden('Hints are disabled in Exam Simulation mode.');
    }

    const boundedLevel = Math.min(3, Math.max(1, Math.round(level)));
    const q = await this.ensureHintsAndExplanation(questionId, userId);

    const existingAns = await prisma.studentAnswer.findUnique({
      where: { attemptId_questionId: { attemptId, questionId } },
    });
    const nextHintLevel = Math.max(existingAns?.hintsUsedLevel ?? 0, boundedLevel);

    await prisma.studentAnswer.upsert({
      where: { attemptId_questionId: { attemptId, questionId } },
      create: {
        attemptId,
        questionId,
        hintsUsedLevel: nextHintLevel,
      },
      update: {
        hintsUsedLevel: nextHintLevel,
      },
    });

    return {
      hintsUsedLevel: nextHintLevel,
      hints: q.hints.filter((h) => h.level <= nextHintLevel),
      totalHintsAvailable: 3,
    };
  },
};
