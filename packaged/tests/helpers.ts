import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { resetDbForTests } from '../src/lib/db';
import { resetAiCallCount, setAiClientForTests, type AiClient } from '../src/lib/ai';
import { setStripeGatewayForTests, type CheckoutSessionLike, type StripeGateway } from '../src/lib/stripe';
import type { Intake } from '../src/lib/types';

export const sampleIntake: Intake = {
  companyName: 'Harbor Lunch',
  founderName: 'Alex Founder',
  industry: 'Neighborhood meal prep',
  problem: 'Office workers skip lunch because nearby options are slow and expensive.',
  customerSegments: 'Downtown office workers who buy lunch four days a week.',
  solution: 'A prepaid weekday lunch box picked up in five minutes.',
  uniqueValueProposition: 'A reliable lunch that is faster than the cafe line.',
  channels: 'Office Slack groups and a lobby pickup shelf.',
  revenueStreams: 'Founder assumption: prepaid weekly boxes.',
  costStructure: 'Founder assumption: ingredients, packaging, and a shared kitchen slot.',
  keyMetrics: 'Weekly prepaid boxes sold.',
  unfairAdvantage: 'The founder already runs the lobby coffee cart.',
  competitorNotes: 'The founder knows of two nearby cafes.',
  startupCapitalNotes: 'The founder has a small personal budget already set aside.',
  email: 'alex@example.com',
};

export const sampleCanvasJson = {
  problem: sampleIntake.problem,
  solution: sampleIntake.solution,
  keyMetrics: "Founder's working assumption to validate: weekly prepaid boxes sold.",
  uniqueValueProposition: sampleIntake.uniqueValueProposition,
  unfairAdvantage: sampleIntake.unfairAdvantage,
  channels: sampleIntake.channels,
  customerSegments: sampleIntake.customerSegments,
  costStructure: "Founder's working assumption to validate: ingredients, packaging, and a shared kitchen slot.",
  revenueStreams: "Founder's working assumption to validate: prepaid weekly boxes.",
  nextActions: [
    'Ask ten downtown office workers whether lunch speed is the real problem.',
    'Sell five prepaid boxes and record pickup time.',
    'Compare repeat purchase after one week.',
  ],
};

export async function setupTestEnv() {
  const dir = mkdtempSync(join(tmpdir(), 'll-test-'));
  process.env.SQLITE_PATH = join(dir, 'test.sqlite');
  process.env.DOWNLOAD_TOKEN_SECRET = 'test-download-secret';
  process.env.STRIPE_PRICE_ID = 'price_1UsH3qJX7P4FcFtYw15yEJ04';
  delete process.env.TURSO_DATABASE_URL;
  delete process.env.DATABASE_URL;
  delete process.env.GEMINI_API_KEY;
  delete process.env.AI_API_KEY;
  delete process.env.AI_BASE_URL;
  delete process.env.AI_MODEL;
  delete process.env.STRIPE_SECRET_KEY;
  delete process.env.STRIPE_WEBHOOK_SECRET;
  delete process.env.RESEND_API_KEY;
  delete process.env.CURSOR_APP_ID;
  await resetDbForTests();
  resetAiCallCount();
  setAiClientForTests(null);
  setStripeGatewayForTests(null);
}

export function stubAi(options?: { failOnce?: boolean; onCall?: (prompt: string) => void }): AiClient {
  let calls = 0;
  const client: AiClient = {
    async complete(prompt: string) {
      calls += 1;
      options?.onCall?.(prompt);
      if (options?.failOnce && calls === 1) {
        throw new Error('stubbed AI failure');
      }
      return JSON.stringify(sampleCanvasJson);
    },
  };
  setAiClientForTests(client);
  return client;
}

export function stubStripe(session: Partial<CheckoutSessionLike> & { id: string }): StripeGateway & {
  created: Array<Record<string, unknown>>;
} {
  const created: Array<Record<string, unknown>> = [];
  const gateway: StripeGateway & { created: Array<Record<string, unknown>> } = {
    created,
    async createCheckoutSession(input) {
      created.push(input);
      return { id: session.id, url: 'https://checkout.stripe.test/pay' };
    },
    async retrieveCheckoutSession() {
      return {
        id: session.id,
        payment_status: session.payment_status ?? 'paid',
        amount_total: session.amount_total ?? 900,
        currency: session.currency ?? 'usd',
        metadata: session.metadata ?? null,
        customer_details: session.customer_details,
      };
    },
    constructEvent(payload, signature, secret) {
      if (signature !== 'valid' || secret !== 'whsec_test') {
        throw new Error('bad signature');
      }
      return JSON.parse(payload);
    },
  };
  setStripeGatewayForTests(gateway);
  return gateway;
}
