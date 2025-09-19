'use server';

/**
 * @fileOverview A Genkit flow for generating a logo for a business.
 *
 * - generateLogo - A function that takes business details and returns a logo image.
 * - GenerateLogoInput - The input type for the generateLogo function.
 * - GenerateLogoOutput - The return type for the generateLogo function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'genkit';

const GenerateLogoInputSchema = z.object({
  businessName: z.string().describe('The name of the business.'),
  businessDescription: z.string().describe('A short description of the business, its industry, and target customer.'),
});
export type GenerateLogoInput = z.infer<typeof GenerateLogoInputSchema>;

const GenerateLogoOutputSchema = z.object({
  logoUrl: z.string().describe('The data URI of the generated logo.'),
});
export type GenerateLogoOutput = z.infer<typeof GenerateLogoOutputSchema>;

export async function generateLogo(input: GenerateLogoInput): Promise<GenerateLogoOutput> {
  return generateLogoFlow(input);
}

const generateLogoFlow = ai.defineFlow(
  {
    name: 'generateLogoFlow',
    inputSchema: GenerateLogoInputSchema,
    outputSchema: GenerateLogoOutputSchema,
  },
  async ({businessName, businessDescription}) => {
    const {media} = await ai.generate({
      model: googleAI.model('imagen-4.0-fast-generate-001'),
      prompt: `Create a simple, modern, flat, vector-style logo for a company named '${businessName}'. The company is described as: '${businessDescription}'. The logo should be on a clean white background. Do not include any text in the logo.`,
    });

    if (!media?.url) {
      throw new Error('Failed to generate logo. No media URL returned.');
    }

    return {
      logoUrl: media.url,
    };
  }
);
