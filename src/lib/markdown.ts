import type { LeanCanvasData } from '@/lib/types';
import { LEAN_CANVAS_SECTIONS } from '@/lib/constants';

export function generateMarkdown(data: LeanCanvasData): string {
  let markdown = `# ${data.company_name || 'CanvasPilot'} - Lean Canvas\n\n`;
  markdown += `*Generated on: ${new Date().toLocaleDateString()}*\n\n`;

  if (data.logo_shape) {
      markdown += `**Logo:** Shape: ${data.logo_shape}, Text Inside: ${data.logo_text_inside ? 'Yes' : 'No'}\n\n`;
  }

  LEAN_CANVAS_SECTIONS.forEach(section => {
    markdown += `## ${section.title}\n\n`;
    const content = data[section.id] || '_(No content yet)_';
    markdown += `${content.split('\n').map(line => `> ${line}`).join('\n')}\n\n`;
    markdown += '---\n\n';
  });

  return markdown;
}

export function downloadMarkdown(data: LeanCanvasData) {
  const markdown = generateMarkdown(data);
  const blob = new Blob([markdown], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'lean-canvas.md';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
