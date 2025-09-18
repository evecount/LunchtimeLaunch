'use server';

/**
 * @fileOverview This file defines a Genkit flow for refining a solution description using generative AI.
 *
 * - refineSolution - A function that takes a solution description and suggests improvements.
 * - RefineSolutionInput - The input type for the refineSolution function.
 * - RefineSolutionOutput - The return type for the refineSolution function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RefineSolutionInputSchema = z.object({
  solution: z
    .string()
    .describe('A description of the solution to be refined.'),
  existingAnswers: z
    .string()
    .describe('Existing answers and information about the business and customer.'),
});
export type RefineSolutionInput = z.infer<typeof RefineSolutionInputSchema>;

const RefineSolutionOutputSchema = z.object({
  refinedSolution: z
    .string()
    .describe('The refined solution description.'),
});
export type RefineSolutionOutput = z.infer<typeof RefineSolutionOutputSchema>;

export async function refineSolution(input: RefineSolutionInput): Promise<RefineSolutionOutput> {
  return refineSolutionFlow(input);
}

const refineSolutionPrompt = ai.definePrompt({
  name: 'refineSolutionPrompt',
  input: {schema: RefineSolutionInputSchema},
  output: {schema: RefineSolutionOutputSchema},
  prompt: `You are an expert startup advisor specializing in product development. Based on the provided business plan information, expand upon the user's "Solution" description. Elaborate on how the product or service directly addresses the stated problems and serves the target customer persona.

Existing Business Plan Info:
{{{existingAnswers}}}

Current Solution Description:
{{{solution}}}

Refined Solution Description:`,
});

const refineSolutionFlow = ai.defineFlow(
  {
    name: 'refineSolutionFlow',
    inputSchema: RefineSolutionInputSchema,
    outputSchema: RefineSolutionOutputSchema,
  },
  async input => {
    const {output} = await refineSolutionPrompt(input);
    return output!;
  }
);
