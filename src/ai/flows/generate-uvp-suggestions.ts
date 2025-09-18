'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating suggestions for a Unique Value Proposition.
 *
 * - generateUvpSuggestions - A function that takes existing business info and generates a key benefit and differentiator.
 * - GenerateUvpSuggestionsInput - The input type for the generateUvpSuggestions function.
 * - GenerateUvpSuggestionsOutput - The return type for the generateUvpSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateUvpSuggestionsInputSchema = z.object({
  existingAnswers: z
    .string()
    .describe('Existing answers and information about the business, problem, and customer.'),
});
export type GenerateUvpSuggestionsInput = z.infer<typeof GenerateUvpSuggestionsInputSchema>;

const GenerateUvpSuggestionsOutputSchema = z.object({
  statementOfNeed: z
    .string()
    .describe('A concise statement of the need or opportunity the customer has.'),
  keyBenefit: z
    .string()
    .describe('The primary, most compelling benefit the customer receives from the product.'),
    keyDifferentiator: z
    .string()
    .describe('The unique feature or aspect that sets the product apart from competitors.'),
});
export type GenerateUvpSuggestionsOutput = z.infer<typeof GenerateUvpSuggestionsOutputSchema>;

export async function generateUvpSuggestions(input: GenerateUvpSuggestionsInput): Promise<GenerateUvpSuggestionsOutput> {
  return generateUvpSuggestionsFlow(input);
}

const generateUvpSuggestionsPrompt = ai.definePrompt({
  name: 'generateUvpSuggestionsPrompt',
  input: {schema: GenerateUvpSuggestionsInputSchema},
  output: {schema: GenerateUvpSuggestionsOutputSchema},
  prompt: `You are an expert marketing strategist specializing in creating powerful value propositions. Based on the provided business plan information, generate a compelling "statement of need or opportunity", a "statement of key benefit", and a "key differentiator".

The "statement of need" should describe the customer's problem or desire. Remember, many business ideas are variations of existing models, so this need might be familiar.
The "key benefit" should be the single most important positive outcome for the customer.
The "key differentiator" should be what makes this product unique compared to alternatives.

Existing Business Plan Info:
{{{existingAnswers}}}

Generate the Statement of Need, Key Benefit, and Key Differentiator.`,
});

const generateUvpSuggestionsFlow = ai.defineFlow(
  {
    name: 'generateUvpSuggestionsFlow',
    inputSchema: GenerateUvpSuggestionsInputSchema,
    outputSchema: GenerateUvpSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await generateUvpSuggestionsPrompt(input);
    return output!;
  }
);
