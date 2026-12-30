import type { z } from 'zod';
import { extractJsonFromText, type AIJsonProvider } from '../ai.types.js';

export class AnthropicProvider implements AIJsonProvider {
  public readonly name = 'anthropic';
  private readonly apiKey: string;
  private readonly model: string;

  constructor(apiKey: string, model: string) {
    this.apiKey = apiKey;
    this.model = model;
  }

  async completeJson<T>(params: {
    systemPrompt: string;
    userPrompt: string;
    schema: z.ZodType<T, z.ZodTypeDef, unknown>;
    maxTokens?: number;
  }): Promise<T> {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: params.maxTokens ?? 4096,
        temperature: 0.2,
        system: `${params.systemPrompt}\nRespond ONLY with valid JSON.`,
        messages: [{ role: 'user', content: params.userPrompt }],
      }),
      signal: AbortSignal.timeout(45_000),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      throw new Error(`Anthropic request failed (${res.status}): ${errBody.slice(0, 300)}`);
    }

    const data = (await res.json()) as {
      content?: Array<{ type: string; text?: string }>;
    };
    const text = data.content?.find((c) => c.type === 'text')?.text;
    if (!text) {
      throw new Error('Anthropic returned an empty response.');
    }

    const parsedJson = extractJsonFromText(text);
    return params.schema.parse(parsedJson);
  }
}
