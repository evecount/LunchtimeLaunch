import type { Intake, Preview } from './types';

function line(label: string, value: string): string {
  return value.trim() ? `${label}: ${value.trim()}` : '';
}

export function buildPreview(intake: Intake): Preview {
  const problem = intake.problem.trim();
  const customerSegments = intake.customerSegments.trim();
  const parts = [
    line('Company', intake.companyName),
    line('Industry', intake.industry),
    `Problem: ${problem}`,
    `Customer segments: ${customerSegments}`,
  ].filter(Boolean);

  return {
    companyName: intake.companyName.trim(),
    problem,
    customerSegments,
    summary: parts.join('\n'),
  };
}
