import { z } from 'zod';
import {
  MAX_EMAIL_CHARS,
  MAX_FIELD_CHARS,
  MAX_INTAKE_CHARS,
} from './limits';
import type { Intake } from './types';

const field = z
  .string()
  .trim()
  .max(MAX_FIELD_CHARS, `Each answer must be ${MAX_FIELD_CHARS} characters or fewer.`);

export const intakeSchema = z.object({
  companyName: field.min(1, 'Company name is required.'),
  founderName: field,
  industry: field,
  problem: field.min(1, 'Describe the problem you are solving.'),
  customerSegments: field.min(1, 'Describe who the customer is.'),
  solution: field,
  uniqueValueProposition: field,
  channels: field,
  revenueStreams: field,
  costStructure: field,
  keyMetrics: field,
  unfairAdvantage: field,
  competitorNotes: field,
  startupCapitalNotes: field,
  email: z
    .string()
    .trim()
    .max(MAX_EMAIL_CHARS)
    .refine((value) => value === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), {
      message: 'Enter a valid email or leave it blank.',
    }),
});

export const EMPTY_INTAKE: Intake = {
  companyName: '',
  founderName: '',
  industry: '',
  problem: '',
  customerSegments: '',
  solution: '',
  uniqueValueProposition: '',
  channels: '',
  revenueStreams: '',
  costStructure: '',
  keyMetrics: '',
  unfairAdvantage: '',
  competitorNotes: '',
  startupCapitalNotes: '',
  email: '',
};

export function parseIntake(input: unknown): Intake {
  const parsed = intakeSchema.parse(input);
  const total = Object.values(parsed).reduce((sum, value) => sum + value.length, 0);
  if (total > MAX_INTAKE_CHARS) {
    throw new Error(`Intake is too long. Keep the whole form under ${MAX_INTAKE_CHARS} characters.`);
  }
  return parsed;
}

export function clip(value: string, max = MAX_FIELD_CHARS): string {
  return value.trim().slice(0, max);
}
