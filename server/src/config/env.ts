import dotenv from 'dotenv';
import path from 'node:path';
import { z } from 'zod';

dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  PORT: z.coerce.number().int().positive().default(4000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  CLIENT_URL: z.string().default('http://localhost:5173'),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  UPLOAD_DIR: z.string().default('./uploads'),
  MAX_UPLOAD_SIZE_MB: z.coerce.number().positive().max(50).default(15),

  AI_PROVIDER: z
    .enum(['auto', 'openai', 'gemini', 'anthropic', 'ollama', 'local-fallback'])
    .default('auto'),
  OPENAI_API_KEY: z.string().optional().default(''),
  OPENAI_MODEL: z.string().optional().default('gpt-4o-mini'),
  AI_BASE_URL: z.string().optional().default('https://api.openai.com/v1'),
  GEMINI_API_KEY: z.string().optional().default(''),
  GEMINI_MODEL: z.string().optional().default('gemini-3.1-flash-lite'),
  ANTHROPIC_API_KEY: z.string().optional().default(''),
  ANTHROPIC_MODEL: z.string().optional().default('claude-3-5-sonnet-latest'),
  OLLAMA_BASE_URL: z.string().optional().default('http://127.0.0.1:11434'),
  OLLAMA_MODEL: z.string().optional().default('llama3.2'),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;

export type ResolvedAIProvider = 'openai' | 'gemini' | 'anthropic' | 'ollama' | 'local-fallback';

export function resolveActiveAIProvider(): ResolvedAIProvider {
  if (env.AI_PROVIDER === 'openai' && env.OPENAI_API_KEY) return 'openai';
  if (env.AI_PROVIDER === 'gemini' && env.GEMINI_API_KEY) return 'gemini';
  if (env.AI_PROVIDER === 'anthropic' && env.ANTHROPIC_API_KEY) return 'anthropic';
  if (env.AI_PROVIDER === 'ollama') return 'ollama';
  if (env.AI_PROVIDER === 'local-fallback') return 'local-fallback';

  if (env.AI_PROVIDER === 'auto') {
    if (env.OPENAI_API_KEY) return 'openai';
    if (env.GEMINI_API_KEY) return 'gemini';
    if (env.ANTHROPIC_API_KEY) return 'anthropic';
  }
  return 'local-fallback';
}

export function getAIProviderPublicStatus() {
  const active = resolveActiveAIProvider();
  return {
    configuredMode: env.AI_PROVIDER,
    activeProvider: active,
    activeModel:
      active === 'openai'
        ? env.OPENAI_MODEL
        : active === 'gemini'
          ? env.GEMINI_MODEL
          : active === 'anthropic'
            ? env.ANTHROPIC_MODEL
            : active === 'ollama'
              ? env.OLLAMA_MODEL
              : 'deterministic-local-engine-v1',
    providers: {
      openai: { configured: Boolean(env.OPENAI_API_KEY), model: env.OPENAI_MODEL },
      gemini: { configured: Boolean(env.GEMINI_API_KEY), model: env.GEMINI_MODEL },
      anthropic: { configured: Boolean(env.ANTHROPIC_API_KEY), model: env.ANTHROPIC_MODEL },
      ollama: { configured: env.AI_PROVIDER === 'ollama', model: env.OLLAMA_MODEL },
      localFallback: { configured: true, model: 'deterministic-local-engine-v1' },
    },
    isUsingFallback: active === 'local-fallback',
  };
}
