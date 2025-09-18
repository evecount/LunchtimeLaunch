'use server';

/**
 * @fileOverview This file defines a Genkit flow for researching market rates of common business expenses.
 *
 * The flow uses generative AI to provide users with realistic cost estimates.
 *
 * @param {ResearchMarketRatesInput} input - The input containing the business expense to research.
 * @returns {Promise<ResearchMarketRatesOutput>} - A promise resolving to the market rate research results.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ResearchMarketRatesInputSchema = z.object({
  businessExpense: z
    .string()
    .describe('The specific business expense to research market rates for.'),
});
export type ResearchMarketRatesInput = z.infer<
  typeof ResearchMarketRatesInputSchema
>;

const ResearchMarketRatesOutputSchema = z.object({
  marketRateEstimate: z
    .string()
    .describe(
      'An estimated market rate for the specified business expense, including any relevant context or caveats.'
    ),
});
export type ResearchMarketRatesOutput = z.infer<
  typeof ResearchMarketRatesOutputSchema
>;

export async function researchMarketRates(
  input: ResearchMarketRatesInput
): Promise<ResearchMarketRatesOutput> {
  return researchMarketRatesFlow(input);
}

const researchMarketRatesPrompt = ai.definePrompt({
  name: 'researchMarketRatesPrompt',
  input: {schema: ResearchMarketRatesInputSchema},
  output: {schema: ResearchMarketRatesOutputSchema},
  prompt: `You are an expert in business costs and market rates.  Please research the current market rate for the following business expense, and provide an estimate including any relevant context or caveats:\n\nExpense: {{{businessExpense}}}`,
});

const researchMarketRatesFlow = ai.defineFlow(
  {
    name: 'researchMarketRatesFlow',
    inputSchema: ResearchMarketRatesInputSchema,
    outputSchema: ResearchMarketRatesOutputSchema,
  },
  async input => {
    const {output} = await researchMarketRatesPrompt(input);
    return output!;
  }
);
