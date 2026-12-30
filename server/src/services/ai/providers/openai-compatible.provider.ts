import type { z } from 'zod';
import { extractJsonFromText, type AIJsonProvider } from '../ai.types.js';

interface OpenAICompatOptions {
  name: string;
  baseUrl: string;
  apiKey?: string;
  model: string;
}

export class OpenAICompatibleProvider implements AIJsonProvider {
  public readonly name: string;
  private readonly baseUrl: string;
  private readonly apiKey?: string;
  private readonly model: string;

  constructor(opts: OpenAICompatOptions) {
    this.name = opts.name;
    this.baseUrl = opts.baseUrl.replace(/\/+$/, '');
    this.apiKey = opts.apiKey;
    this.model = opts.model;
  }

  async completeJson<T>(params: {
    systemPrompt: string;
    userPrompt: string;
    schema: z.ZodType<T, z.ZodTypeDef, unknown>;
    maxTokens?: number;
  }): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.apiKey) {
      headers.Authorization = `Bearer ${this.apiKey}`;
    }

    const body: Record<string, unknown> = {
      model: this.model,
      temperature: 0.2,
      max_tokens: params.maxTokens ?? 4096,
      messages: [
        { role: 'system', content: `${params.systemPrompt}\nRespond ONLY with valid JSON matching the requested schema.` },
        { role: 'user', content: params.userPrompt },
      ],
    };

    // OpenAI and compatible endpoints support json_object response format
    if (this.name === 'openai' || this.baseUrl.includes('openai.com')) {
      body.response_format = { type: 'json_object' };
    }

    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(45_000),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      throw new Error(`${this.name} request failed (${res.status}): ${errBody.slice(0, 300)}`);
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error(`${this.name} returned an empty completion.`);
    }

    const parsedJson = extractJsonFromText(content);
    return params.schema.parse(parsedJson);
  }
}
