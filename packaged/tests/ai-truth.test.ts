import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { buildCanvasPrompt, normalizeCanvas } from '../src/lib/ai';
import { sampleCanvasJson, sampleIntake } from './helpers';

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

describe('truthfulness surgery', () => {
  it('instructs the model never to invent market research', () => {
    const prompt = buildCanvasPrompt(sampleIntake);
    assert.match(prompt, /Do not invent market sizes/);
    assert.match(prompt, /competitor reviews/);
    assert.match(prompt, /financial rates/);
    assert.match(prompt, /working assumption to validate/);
    assert.doesNotMatch(prompt, /research the current market rate/i);
  });

  it('labels cost and revenue output as founder assumptions', () => {
    const canvas = normalizeCanvas(sampleIntake, {
      ...sampleCanvasJson,
      costStructure: 'About $12,000 to start',
      revenueStreams: 'Subscriptions at $29',
      keyMetrics: 'CAC and LTV',
    });
    assert.match(canvas.costStructure, /working assumption/i);
    assert.match(canvas.revenueStreams, /working assumption/i);
    assert.match(canvas.keyMetrics, /working assumption/i);
    assert.match(canvas.disclaimer, /not market research/i);
  });

  it('does not ship the deleted ungrounded research flows', () => {
    const files = walk(join(process.cwd(), 'src')).filter((file) => file.endsWith('.ts') || file.endsWith('.tsx'));
    const blob = files.map((file) => readFileSync(file, 'utf8')).join('\n');
    assert.doesNotMatch(blob, /researchCompetitors/);
    assert.doesNotMatch(blob, /researchMarketRates/);
    assert.doesNotMatch(blob, /analyzeStartupCosts/);
    assert.doesNotMatch(blob, /generateLogo/);
    assert.doesNotMatch(blob, /imagen-4/);
  });
});
