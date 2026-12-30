import { z } from 'zod';
import {
  ASSUMPTION_LABEL,
  DEFAULT_AI_BASE_URL,
  DEFAULT_AI_MODEL,
  DEFAULT_GEMINI_BASE_URL,
  DEFAULT_GEMINI_MODEL,
  MAX_AI_INPUT_CHARS,
  MAX_AI_OUTPUT_TOKENS,
  MAX_AI_RESPONSE_CHARS,
  MAX_FIELD_CHARS,
  AI_TIMEOUT_MS,
} from './limits';
import { clip } from './intake';
import type { Intake, LeanCanvas } from './types';

const canvasSchema = z.object({
  problem: z.string(),
  solution: z.string(),
  keyMetrics: z.string(),
  uniqueValueProposition: z.string(),
  unfairAdvantage: z.string(),
  channels: z.string(),
  customerSegments: z.string(),
  costStructure: z.string(),
  revenueStreams: z.string(),
  nextActions: z.array(z.string()).min(3),
});

export type AiClient = {
  complete: (prompt: string) => Promise<string>;
};

let aiCalls = 0;

export function getAiCallCount(): number {
  return aiCalls;
}

export function resetAiCallCount(): void {
  aiCalls = 0;
}

function labelled(text: string): string {
  const trimmed = clip(text);
  if (!trimmed) return `${ASSUMPTION_LABEL}: not yet stated by the founder.`;
  if (trimmed.toLowerCase().includes('working assumption')) return trimmed;
  return `${ASSUMPTION_LABEL}: ${trimmed}`;
}

export function buildCanvasPrompt(intake: Intake): string {
  const payload = JSON.stringify(intake, null, 2).slice(0, MAX_AI_INPUT_CHARS);
  return `You are a Lean Canvas editor. Turn the founder's intake into a structured one-page Lean Canvas.

Truthfulness rules:
- Use only facts the founder wrote. Do not invent market sizes, TAM/SAM/SOM, competitor names, competitor reviews, advertising platforms, financial rates, prices, or startup-cost figures.
- If a number, rate, or competitor detail is missing, say it is unknown and must be validated.
- Any estimate, hypothesis, or suggested metric is the founder's own working assumption to validate. Label those lines with "${ASSUMPTION_LABEL}".
- Do not claim research was performed.
- Keep each block concise.

Return JSON only with keys:
problem, solution, keyMetrics, uniqueValueProposition, unfairAdvantage, channels, customerSegments, costStructure, revenueStreams, nextActions.
nextActions must be an array of exactly 3 concrete validation actions the founder can do next. Each action should test an assumption, not invent market data.

Founder intake:
${payload}`;
}

export function normalizeCanvas(intake: Intake, raw: unknown): LeanCanvas {
  const parsed = canvasSchema.parse(raw);
  const actions = parsed.nextActions.map((item) => clip(item, 400)).filter(Boolean);
  while (actions.length < 3) {
    actions.push('Interview five people in the stated customer segment and record whether the problem is real for them.');
  }
  return {
    companyName: clip(intake.companyName, 120),
    problem: clip(parsed.problem) || clip(intake.problem),
    solution: clip(parsed.solution) || clip(intake.solution) || `${ASSUMPTION_LABEL}: solution not yet stated.`,
    keyMetrics: labelled(parsed.keyMetrics || intake.keyMetrics),
    uniqueValueProposition:
      clip(parsed.uniqueValueProposition) ||
      clip(intake.uniqueValueProposition) ||
      `${ASSUMPTION_LABEL}: value proposition not yet stated.`,
    unfairAdvantage:
      clip(parsed.unfairAdvantage) ||
      clip(intake.unfairAdvantage) ||
      `${ASSUMPTION_LABEL}: unfair advantage not yet stated.`,
    channels: clip(parsed.channels) || clip(intake.channels) || `${ASSUMPTION_LABEL}: channels not yet stated.`,
    customerSegments: clip(parsed.customerSegments) || clip(intake.customerSegments),
    costStructure: labelled(parsed.costStructure || intake.costStructure),
    revenueStreams: labelled(parsed.revenueStreams || intake.revenueStreams),
    nextActions: [actions[0], actions[1], actions[2]],
    disclaimer:
      'This canvas restates the founder intake. It is not market research. Estimates and hypotheses are the founder\'s own working assumptions to validate. No market sizes, competitor reviews, or financial rates were researched.',
  };
}

export type AiConfig = {
  apiKey: string;
  baseUrl: string;
  model: string;
  provider: 'gemini' | 'openai-compatible';
};

export function resolveAiConfig(): AiConfig {
  const geminiKey = process.env.GEMINI_API_KEY?.trim() ?? '';
  const fallbackKey = process.env.AI_API_KEY?.trim() ?? '';
  const overrideBase = process.env.AI_BASE_URL?.trim() ?? '';
  const overrideModel = process.env.AI_MODEL?.trim() ?? '';

  if (geminiKey) {
    return {
      apiKey: geminiKey,
      baseUrl: (overrideBase || DEFAULT_GEMINI_BASE_URL).replace(/\/$/, ''),
      model: overrideModel || DEFAULT_GEMINI_MODEL,
      provider: 'gemini',
    };
  }

  if (fallbackKey) {
    return {
      apiKey: fallbackKey,
      baseUrl: (overrideBase || DEFAULT_AI_BASE_URL).replace(/\/$/, ''),
      model: overrideModel || DEFAULT_AI_MODEL,
      provider: 'openai-compatible',
    };
  }

  throw new Error('GEMINI_API_KEY is not set.');
}

let fetchImpl: typeof fetch = fetch;

export function setFetchForTests(nextFetch: typeof fetch | null): void {
  fetchImpl = nextFetch ?? fetch;
}

export function createHttpAiClient(): AiClient {
  return {
    async complete(prompt: string) {
      const { apiKey, baseUrl, model } = resolveAiConfig();
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);
      try {
        const response = await fetchImpl(`${baseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model,
            temperature: 0.2,
            max_tokens: MAX_AI_OUTPUT_TOKENS,
            response_format: { type: 'json_object' },
            messages: [
              {
                role: 'system',
                content:
                  'You write truthful Lean Canvases from founder intake only. Never invent market research.',
              },
              { role: 'user', content: prompt.slice(0, MAX_AI_INPUT_CHARS + 2000) },
            ],
          }),
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`AI request failed with status ${response.status}.`);
        }
        const text = await response.text();
        if (text.length > MAX_AI_RESPONSE_CHARS) {
          throw new Error('AI response exceeded the output cap.');
        }
        const json = JSON.parse(text) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const content = json.choices?.[0]?.message?.content;
        if (!content) throw new Error('AI response was empty.');
        return content.slice(0, MAX_AI_RESPONSE_CHARS);
      } finally {
        clearTimeout(timer);
      }
    },
  };
}

let injectedClient: AiClient | null = null;

export function setAiClientForTests(client: AiClient | null): void {
  injectedClient = client;
}

export async function generateLeanCanvas(intake: Intake): Promise<LeanCanvas> {
  aiCalls += 1;
  const client = injectedClient ?? createHttpAiClient();
  const prompt = buildCanvasPrompt(intake);
  const content = await client.complete(prompt);
  const jsonStart = content.indexOf('{');
  const jsonEnd = content.lastIndexOf('}');
  if (jsonStart < 0 || jsonEnd < jsonStart) {
    throw new Error('AI response was not JSON.');
  }
  const parsed = JSON.parse(content.slice(jsonStart, jsonEnd + 1)) as unknown;
  return normalizeCanvas(intake, parsed);
}
