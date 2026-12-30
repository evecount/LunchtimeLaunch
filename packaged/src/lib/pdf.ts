import PDFDocument from 'pdfkit';
import type { LeanCanvas } from './types';

function collect(doc: PDFKit.PDFDocument): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    doc.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });
}

function drawBlock(
  doc: PDFKit.PDFDocument,
  title: string,
  body: string,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  doc.save();
  doc.lineWidth(0.8).strokeColor('#d6d3cd').rect(x, y, w, h).stroke();
  doc.fillColor('#0f766e').font('Helvetica-Bold').fontSize(8).text(title.toUpperCase(), x + 6, y + 6, {
    width: w - 12,
  });
  doc.fillColor('#1f2933').font('Helvetica').fontSize(8).text(body || '—', x + 6, y + 20, {
    width: w - 12,
    height: h - 26,
    ellipsis: true,
  });
  doc.restore();
}

export async function generatePdf(canvas: LeanCanvas): Promise<Buffer> {
  const doc = new PDFDocument({
    size: 'LETTER',
    layout: 'landscape',
    margin: 28,
    info: {
      Title: `${canvas.companyName} Lean Canvas`,
      Author: 'LunchtimeLaunch',
    },
  });
  const done = collect(doc);

  doc.fillColor('#c2410c').font('Helvetica-Bold').fontSize(16).text('LunchtimeLaunch', 28, 22);
  doc.fillColor('#1f2933').font('Helvetica-Bold').fontSize(14).text(canvas.companyName, 28, 42);
  doc.fillColor('#57534e').font('Helvetica').fontSize(8).text(canvas.disclaimer, 28, 60, {
    width: 736,
  });

  const top = 88;
  const gap = 6;
  const colW = (736 - gap * 4) / 5;
  const rowH = 168;
  const bottomH = 92;
  const cols = [28, 28 + colW + gap, 28 + (colW + gap) * 2, 28 + (colW + gap) * 3, 28 + (colW + gap) * 4];

  drawBlock(doc, 'Problem', canvas.problem, cols[0], top, colW, rowH * 2 + gap);
  drawBlock(doc, 'Solution', canvas.solution, cols[1], top, colW, rowH);
  drawBlock(doc, 'Key Metrics', canvas.keyMetrics, cols[1], top + rowH + gap, colW, rowH);
  drawBlock(doc, 'Unique Value Proposition', canvas.uniqueValueProposition, cols[2], top, colW, rowH * 2 + gap);
  drawBlock(doc, 'Unfair Advantage', canvas.unfairAdvantage, cols[3], top, colW, rowH);
  drawBlock(doc, 'Channels', canvas.channels, cols[3], top + rowH + gap, colW, rowH);
  drawBlock(doc, 'Customer Segments', canvas.customerSegments, cols[4], top, colW, rowH * 2 + gap);

  const bottomY = top + rowH * 2 + gap * 2;
  const half = (736 - gap) / 2;
  drawBlock(doc, 'Cost Structure', canvas.costStructure, 28, bottomY, half, bottomH);
  drawBlock(doc, 'Revenue Streams', canvas.revenueStreams, 28 + half + gap, bottomY, half, bottomH);

  const actionsY = bottomY + bottomH + 10;
  doc.fillColor('#0f766e').font('Helvetica-Bold').fontSize(9).text('Next validation actions', 28, actionsY);
  doc.fillColor('#1f2933').font('Helvetica').fontSize(8);
  canvas.nextActions.forEach((action, index) => {
    doc.text(`${index + 1}. ${action}`, 28, actionsY + 14 + index * 12, { width: 736 });
  });

  doc.end();
  return done;
}
