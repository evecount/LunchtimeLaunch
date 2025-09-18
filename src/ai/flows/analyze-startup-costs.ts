'use server';

/**
 * @fileOverview A Genkit flow for analyzing and estimating startup costs for a new business.
 *
 * - analyzeStartupCosts - A function that takes business details and returns an estimated cost breakdown.
 * - AnalyzeStartupCostsInput - The input type for the analyzeStartupCosts function.
 * - AnalyzeStartupCostsOutput - The return type for the analyzeStartupCosts function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeStartupCostsInputSchema = z.object({
  businessInfo: z
    .string()
    .describe('A summary of the business, including industry, product/service, and target customer.'),
  geographicRegion: z.string().optional().describe('The geographic region to focus on for cost estimation (e.g., city, country, or "global").'),
});
export type AnalyzeStartupCostsInput = z.infer<typeof AnalyzeStartupCostsInputSchema>;

const CostItemSchema = z.object({
  item: z.string().describe('The specific cost item.'),
  estimate: z.string().describe('The estimated cost for the item.'),
  rationale: z.string().describe('The rationale behind the cost estimate.'),
});

const AnalyzeStartupCostsOutputSchema = z.object({
  oneTimeCosts: z.array(CostItemSchema).describe('A list of estimated initial one-time startup costs.'),
  monthlyRecurringCosts: z.array(CostItemSchema).describe('A list of estimated monthly recurring costs.'),
});
export type AnalyzeStartupCostsOutput = z.infer<typeof AnalyzeStartupCostsOutputSchema>;

export async function analyzeStartupCosts(input: AnalyzeStartupCostsInput): Promise<AnalyzeStartupCostsOutput> {
  return analyzeStartupCostsFlow(input);
}

const analyzeStartupCostsPrompt = ai.definePrompt({
  name: 'analyzeStartupCostsPrompt',
  input: {schema: AnalyzeStartupCostsInputSchema},
  output: {schema: AnalyzeStartupCostsOutputSchema},
  prompt: `You are an expert business intelligence (BI) analyst specializing in startup financial planning.

Based on the provided business information, perform a market and competitor analysis to estimate the startup costs. Provide a detailed breakdown of one-time and monthly recurring costs. For each cost item, provide a realistic estimate and a clear rationale.
{{#if geographicRegion}}
Focus the cost analysis on the following geographic region: {{{geographicRegion}}}. Use local market rates where possible.
{{/if}}

Business Information:
{{{businessInfo}}}`,
});

const analyzeStartupCostsFlow = ai.defineFlow(
  {
    name: 'analyzeStartupCostsFlow',
    inputSchema: AnalyzeStartupCostsInputSchema,
    outputSchema: AnalyzeStartupCostsOutputSchema,
  },
  async (input) => {
    const {output} = await analyzeStartupCostsPrompt(input);
    
    if (output) {
        return output;
    }

    throw new Error('Failed to get a structured response from the AI.');
  }
);
