// refine-customer-persona.ts
'use server';

/**
 * @fileOverview This file defines a Genkit flow for refining a customer persona description using generative AI.
 *
 * - refineCustomerPersona - A function that takes a customer persona description and suggests improvements.
 * - RefineCustomerPersonaInput - The input type for the refineCustomerPersona function.
 * - RefineCustomerPersonaOutput - The return type for the refineCustomerPersona function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RefineCustomerPersonaInputSchema = z.object({
  customerPersona: z
    .string()
    .describe('A description of the customer persona to be refined.'),
  existingAnswers: z
    .string()
    .describe('Existing answers and information about the business and customer.'),
});
export type RefineCustomerPersonaInput = z.infer<typeof RefineCustomerPersonaInputSchema>;

const RefineCustomerPersonaOutputSchema = z.object({
  refinedPersona: z
    .string()
    .describe('The refined customer persona description.'),
});
export type RefineCustomerPersonaOutput = z.infer<typeof RefineCustomerPersonaOutputSchema>;

export async function refineCustomerPersona(input: RefineCustomerPersonaInput): Promise<RefineCustomerPersonaOutput> {
  return refineCustomerPersonaFlow(input);
}

const refineCustomerPersonaPrompt = ai.definePrompt({
  name: 'refineCustomerPersonaPrompt',
  input: {schema: RefineCustomerPersonaInputSchema},
  output: {schema: RefineCustomerPersonaOutputSchema},
  prompt: `You are an expert marketing assistant specializing in customer persona development. Based on the information provided about the business, the customer, and the current customer persona description, suggest improvements to create a more well-rounded and accurate view of the target customer.\n\nExisting Answers: {{{existingAnswers}}}\n\nCurrent Customer Persona: {{{customerPersona}}}\n\nRefined Customer Persona:`,
});

const refineCustomerPersonaFlow = ai.defineFlow(
  {
    name: 'refineCustomerPersonaFlow',
    inputSchema: RefineCustomerPersonaInputSchema,
    outputSchema: RefineCustomerPersonaOutputSchema,
  },
  async input => {
    const {output} = await refineCustomerPersonaPrompt(input);
    return output!;
  }
);
