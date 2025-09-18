'use server';

/**
 * @fileOverview A Genkit flow for researching competitors for a new business.
 *
 * - researchCompetitors - A function that takes business details and returns a list of competitors.
 * - ResearchCompetitorsInput - The input type for the researchCompetitors function.
 * - ResearchCompetitorsOutput - The return type for the researchCompetitors function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ResearchCompetitorsInputSchema = z.object({
  businessInfo: z
    .string()
    .describe('A summary of the business, including industry, product/service, and target customer.'),
  geographicRegion: z.string().optional().describe('The geographic region to focus on for competitor research (e.g., city, country, or "global").'),
});
export type ResearchCompetitorsInput = z.infer<typeof ResearchCompetitorsInputSchema>;

const CompetitorSchema = z.object({
  name: z.string().describe('The name of the competitor.'),
  description: z.string().describe('A brief description of the competitor and their offering.'),
  strengths: z.array(z.string()).describe('A list of key strengths for the competitor, based on market position and customer reviews.'),
  weaknesses: z.array(z.string()).describe('A list of key weaknesses or areas for improvement for the competitor, based on market position and customer reviews.'),
  advertisingPlatforms: z.array(z.string()).describe('A list of platforms where the competitor is advertising or has a strong presence (e.g., Google, Instagram, TikTok, specific blogs).'),
});

const ResearchCompetitorsOutputSchema = z.object({
  competitors: z.array(CompetitorSchema).describe('A list of potential competitors with detailed analysis.'),
});
export type ResearchCompetitorsOutput = z.infer<typeof ResearchCompetitorsOutputSchema>;

export async function researchCompetitors(input: ResearchCompetitorsInput): Promise<ResearchCompetitorsOutput> {
  return researchCompetitorsFlow(input);
}

const researchCompetitorsPrompt = ai.definePrompt({
  name: 'researchCompetitorsPrompt',
  input: {schema: ResearchCompetitorsInputSchema},
  output: {schema: ResearchCompetitorsOutputSchema},
  prompt: `You are an expert market researcher. Based on the provided business information, identify the top 3-5 direct and indirect competitors.
{{#if geographicRegion}}
Focus the research on the following geographic region: {{{geographicRegion}}}.
{{/if}}
For each competitor, provide a brief description of their offering, an analysis of their strengths and weaknesses based on their market position and customer reviews, and a list of platforms where they are advertising or have a strong presence.

Business Information:
{{{businessInfo}}}`,
});

const researchCompetitorsFlow = ai.defineFlow(
  {
    name: 'researchCompetitorsFlow',
    inputSchema: ResearchCompetitorsInputSchema,
    outputSchema: ResearchCompetitorsOutputSchema,
  },
  async (input) => {
    const {output} = await researchCompetitorsPrompt(input);
    return output!;
  }
);
