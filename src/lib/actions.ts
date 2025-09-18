'use server';

import { refineCustomerPersona } from '@/ai/flows/refine-customer-persona';
import { researchMarketRates } from '@/ai/flows/research-market-rates';
import { analyzeStartupCosts } from '@/ai/flows/analyze-startup-costs';
import { researchCompetitors } from '@/ai/flows/research-competitors';
import { refineSolution } from '@/ai/flows/refine-solution';
import { generateUvpSuggestions } from '@/ai/flows/generate-uvp-suggestions';
import { generateLogo } from '@/ai/flows/generate-logo';
import { z } from 'zod';

const refinePersonaSchema = z.object({
  customerPersona: z.string(),
  existingAnswers: z.string(),
});

export async function refinePersonaAction(input: z.infer<typeof refinePersonaSchema>) {
  try {
    const validatedInput = refinePersonaSchema.parse(input);
    const result = await refineCustomerPersona(validatedInput);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to refine persona.' };
  }
}

const researchRateSchema = z.object({
  businessExpense: z.string(),
});

export async function researchMarketRateAction(input: z.infer<typeof researchRateSchema>) {
  try {
    const validatedInput = researchRateSchema.parse(input);
    const result = await researchMarketRates(validatedInput);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to research market rate.' };
  }
}

const analyzeCostsSchema = z.object({
  businessInfo: z.string(),
  geographicRegion: z.string().optional(),
});

export async function analyzeStartupCostsAction(input: z.infer<typeof analyzeCostsSchema>) {
    try {
        const validatedInput = analyzeCostsSchema.parse(input);
        const result = await analyzeStartupCosts(validatedInput);
        return { success: true, data: result };
    } catch (error) {
        console.error(error);
        return { success: false, error: 'Failed to analyze startup costs.' };
    }
}

const researchCompetitorsSchema = z.object({
    businessInfo: z.string(),
    geographicRegion: z.string().optional(),
});

export async function researchCompetitorsAction(input: z.infer<typeof researchCompetitorsSchema>) {
    try {
        const validatedInput = researchCompetitorsSchema.parse(input);
        const result = await researchCompetitors(validatedInput);
        return { success: true, data: result };
    } catch (error) {
        console.error(error);
        return { success: false, error: 'Failed to research competitors.' };
    }
}

const refineSolutionSchema = z.object({
  solution: z.string(),
  existingAnswers: z.string(),
});

export async function refineSolutionAction(input: z.infer<typeof refineSolutionSchema>) {
    try {
        const validatedInput = refineSolutionSchema.parse(input);
        const result = await refineSolution(validatedInput);
        return { success: true, data: result };
    } catch (error) {
        console.error(error);
        return { success: false, error: 'Failed to refine solution.' };
    }
}

const generateUvpSuggestionsSchema = z.object({
    existingAnswers: z.string(),
});

export async function generateUvpSuggestionsAction(input: z.infer<typeof generateUvpSuggestionsSchema>) {
    try {
        const validatedInput = generateUvpSuggestionsSchema.parse(input);
        const result = await generateUvpSuggestions(validatedInput);
        return { success: true, data: result };
    } catch (error) {
        console.error(error);
        return { success: false, error: 'Failed to generate UVP suggestions.' };
    }
}

const generateLogoSchema = z.object({
    businessName: z.string(),
    businessDescription: z.string(),
});

export async function generateLogoAction(input: z.infer<typeof generateLogoSchema>) {
    try {
        const validatedInput = generateLogoSchema.parse(input);
        const result = await generateLogo(validatedInput);
        return { success: true, data: result };
    } catch (error) {
        console.error(error);
        return { success: false, error: 'Failed to generate logo.' };
    }
}
