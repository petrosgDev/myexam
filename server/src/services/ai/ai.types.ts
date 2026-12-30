import { z } from 'zod';

export const questionTypeSchema = z.enum([
  'MCQ',
  'TRUE_FALSE',
  'SHORT_ANSWER',
  'FILL_BLANK',
  'MATCHING',
  'NUMERICAL',
  'ESSAY',
]);

export const difficultySchema = z.enum(['EASY', 'MEDIUM', 'HARD']);

export const provenanceSchema = z.enum([
  'VERIFIED_SOURCE',
  'MANUAL',
  'AI_GENERATED_UNVERIFIED',
  'AI_GENERATED_VERIFIED',
]);

export const calculationBreakdownSchema = z.object({
  given: z.string(),
  required: z.string(),
  formula: z.string(),
  substitution: z.string(),
  steps: z.array(z.string()),
  finalAnswer: z.string(),
});

export const explanationMetaSchema = z.object({
  whyCorrect: z.string(),
  whyOthersIncorrect: z.array(z.object({ option: z.string(), reason: z.string() })).optional().default([]),
  conceptExplanation: z.string(),
  practicalExample: z.string().optional().default(''),
  commonMistakes: z.array(z.string()).optional().default([]),
  relatedConcepts: z.array(z.string()).optional().default([]),
  recommendedRevisionTopic: z.string().optional().default(''),
  calculation: calculationBreakdownSchema.optional(),
  sourceGrounded: z.boolean().optional().default(false),
  provenanceNote: z.string().optional(),
});

export type ExplanationMeta = z.infer<typeof explanationMetaSchema>;

export const hintSchema = z.object({
  level: z.number().int().min(1).max(3),
  content: z.string().min(1),
});

export const extractedOptionSchema = z.object({
  label: z.string().min(1),
  text: z.string().min(1),
  isCorrect: z.boolean().default(false),
  explanation: z.string().optional(),
});

export const matchingPairSchema = z.object({
  left: z.string().min(1),
  right: z.string().min(1),
});

export const hintsArraySchema = z.preprocess((val) => {
  if (!Array.isArray(val)) return [];
  return val.slice(0, 3).map((item, idx) => {
    if (typeof item === 'string') return { level: idx + 1, content: item };
    if (item && typeof item === 'object') {
      const o = item as { level?: unknown; content?: unknown; text?: unknown };
      const content = typeof o.content === 'string' ? o.content : typeof o.text === 'string' ? o.text : '';
      const lvl = typeof o.level === 'number' && o.level >= 1 && o.level <= 3 ? Math.round(o.level) : idx + 1;
      return { level: lvl, content };
    }
    return null;
  }).filter((x): x is { level: number; content: string } => Boolean(x && x.content.trim().length > 0));
}, z.array(hintSchema));

export const extractedQuestionSchema = z.object({
  questionText: z.string().min(5),
  questionType: questionTypeSchema,
  suggestedChapter: z.string().nullable().optional(),
  suggestedTopic: z.string().nullable().optional(),
  difficulty: difficultySchema.default('MEDIUM'),
  marks: z.number().positive().max(100).default(1),
  options: z.array(extractedOptionSchema).optional().default([]),
  correctAnswer: z.string().nullable().optional(),
  answerTolerance: z.number().nonnegative().nullable().optional(),
  unit: z.string().nullable().optional(),
  matchingPairs: z.array(matchingPairSchema).optional().default([]),
  rubricKeywords: z.array(z.string()).optional().default([]),
  explanation: z.string().nullable().optional(),
  explanationMeta: explanationMetaSchema.nullable().optional(),
  hints: hintsArraySchema.optional().default([]),
  tags: z.array(z.string()).optional().default([]),
  sourceExcerpt: z.string().nullable().optional(),
  answerProvenance: provenanceSchema.default('AI_GENERATED_UNVERIFIED'),
  confidenceScore: z.number().min(0).max(1).default(0.6),
  needsVerification: z.boolean().default(true),
});

export type ExtractedQuestion = z.infer<typeof extractedQuestionSchema>;

export const extractionResponseSchema = z.object({
  questions: z.array(extractedQuestionSchema),
  summaryNotes: z.string().optional(),
});

export const tutorOutputSchema = z.object({
  hints: z.array(hintSchema).min(1).max(3),
  explanation: z.string().min(1),
  explanationMeta: explanationMetaSchema,
});

export type TutorOutput = z.infer<typeof tutorOutputSchema>;

export const subjectiveGradeSchema = z.object({
  isCorrect: z.boolean(),
  scoreRatio: z.number().min(0).max(1),
  feedback: z.string().min(1),
  strengths: z.array(z.string()).optional().default([]),
  missingConcepts: z.array(z.string()).optional().default([]),
});

export type SubjectiveGradeResult = z.infer<typeof subjectiveGradeSchema>;

export interface AIJsonProvider {
  readonly name: string;
  completeJson<T>(params: {
    systemPrompt: string;
    userPrompt: string;
    schema: z.ZodType<T, z.ZodTypeDef, unknown>;
    maxTokens?: number;
  }): Promise<T>;
}

export function extractJsonFromText(raw: string): unknown {
  const trimmed = raw.trim();
  // Try direct parse first
  try {
    return JSON.parse(trimmed);
  } catch {
    // Strip markdown fences if present
  }

  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch?.[1]) {
    try {
      return JSON.parse(fenceMatch[1].trim());
    } catch {
      // continue to bracket scan
    }
  }

  const firstObj = trimmed.indexOf('{');
  const firstArr = trimmed.indexOf('[');
  let start = -1;
  let end = -1;
  if (firstObj !== -1 && (firstArr === -1 || firstObj < firstArr)) {
    start = firstObj;
    end = trimmed.lastIndexOf('}');
  } else if (firstArr !== -1) {
    start = firstArr;
    end = trimmed.lastIndexOf(']');
  }
  if (start !== -1 && end > start) {
    return JSON.parse(trimmed.slice(start, end + 1));
  }
  throw new Error('Could not extract valid JSON from AI response.');
}
