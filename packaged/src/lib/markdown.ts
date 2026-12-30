import { ASSUMPTION_LABEL } from './limits';
import { CANVAS_BLOCKS, type LeanCanvas } from './types';

export function generateMarkdown(canvas: LeanCanvas): string {
  const lines: string[] = [
    `# ${canvas.companyName || 'Lean Canvas'}`,
    '',
    '*LunchtimeLaunch one-page Lean Canvas*',
    '',
    `> ${canvas.disclaimer}`,
    '',
  ];

  for (const block of CANVAS_BLOCKS) {
    lines.push(`## ${block.title}`, '', canvas[block.id] || '_(Not provided)_', '');
  }

  lines.push('## Next validation actions', '');
  canvas.nextActions.forEach((action, index) => {
    lines.push(`${index + 1}. ${action}`);
  });
  lines.push('', `_${ASSUMPTION_LABEL}._`, '');
  return lines.join('\n');
}
