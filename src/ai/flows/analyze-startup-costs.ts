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

const startupCostAnalysisTool = ai.defineTool(
    {
      name: 'startupCostAnalysisTool',
      description: 'Analyzes market and competitor data to estimate startup costs for a new business. Provides a rationale for each cost.',
      inputSchema: AnalyzeStartupCostsInputSchema,
      outputSchema: AnalyzeStartupCostsOutputSchema,
    },
    async (input) => {
      // In a real-world scenario, this tool would use APIs to fetch live market data,
      // competitor pricing, and industry benchmarks.
      // For this example, we'll rely on the LLM's internal knowledge,
      // prompted to act as if it's performing this analysis.
      return { oneTimeCosts: [], monthlyRecurringCosts: [] }; // This is a placeholder; the main logic is in the prompt.
    }
);


const analyzeStartupCostsPrompt = ai.definePrompt({
  name: 'analyzeStartupCostsPrompt',
  input: {schema: AnalyzeStartupCostsInputSchema},
  output: {schema: AnalyzeStartupCostsOutputSchema},
  tools: [startupCostAnalysisTool],
  prompt: `You are an expert business intelligence (BI) analyst specializing in startup financial planning.

Based on the provided business information, perform a market and competitor analysis to estimate the startup costs. Provide a detailed breakdown of one-time and monthly recurring costs. For each cost item, provide a realistic estimate and a clear rationale.

Business Information:
{{{businessInfo}}}

Use the startupCostAnalysisTool to structure your output.`,
});

const analyzeStartupCostsFlow = ai.defineFlow(
  {
    name: 'analyzeStartupCostsFlow',
    inputSchema: AnalyzeStartupCostsInputSchema,
    outputSchema: AnalyzeStartupCostsOutputSchema,
  },
  async (input) => {
    const modelResponse = await analyzeStartupCostsPrompt(input);
    
    // Check if the tool was used and extract the arguments.
    const toolRequest = modelResponse.toolRequest('startupCostAnalysisTool');
    if (toolRequest) {
      // Although we have a dummy tool, we can simulate its output being the AI's direct structured output.
      // In a more complex scenario, you'd call your tool's implementation here with toolRequest.input.
      // For now, we assume the LLM is smart enough to populate the structure directly.
      const toolOutput = modelResponse.output();
      if(toolOutput) {
        return toolOutput;
      }
    }
    
    // Fallback or if the model directly returns the structured data without explicit tool use call
    const directOutput = modelResponse.output();
    if (directOutput) {
        return directOutput;
    }

    throw new Error('Failed to get a structured response from the AI.');
  }
);
