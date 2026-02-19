'use server';
/**
 * @fileOverview A Genkit flow for validating and suggesting corrections for user-provided locations.
 *
 * - validateLocation - A function that handles the location validation process.
 * - AILocationValidationInput - The input type for the validateLocation function.
 * - AILocationValidationOutput - The return type for the validateLocation function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AILocationValidationInputSchema = z.object({
  location: z.string().describe('The user-provided location string.'),
});
export type AILocationValidationInput = z.infer<typeof AILocationValidationInputSchema>;

const AILocationValidationOutputSchema = z.object({
  isValid: z.boolean().describe('True if the input location appears valid and complete, false otherwise.'),
  suggestedLocation: z.string().describe('The validated or corrected location. If isValid is true, this is usually the original input.'),
  reasoning: z
    .string()
    .describe('Explanation for the validation outcome, including any corrections or suggestions.'),
});
export type AILocationValidationOutput = z.infer<typeof AILocationValidationOutputSchema>;

export async function validateLocation(input: AILocationValidationInput): Promise<AILocationValidationOutput> {
  return aiLocationValidationFlow(input);
}

const aiLocationValidationPrompt = ai.definePrompt({
  name: 'aiLocationValidationPrompt',
  input: { schema: AILocationValidationInputSchema },
  output: { schema: AILocationValidationOutputSchema },
  prompt: `You are an expert in validating and correcting geographical locations. Your goal is to ensure a car wash service can accurately locate a customer based on their provided address.

Given the user's input location, perform the following steps:
1. Determine if the location is a complete and plausible address for a car wash service. Consider common address components like street, city, state/province, and postal code.
2. If the location appears valid and sufficient, set 'isValid' to true, and 'suggestedLocation' should be the original input. Provide a brief reasoning confirming its validity.
3. If the location is ambiguous, incomplete, or potentially incorrect, set 'isValid' to false. Based on the input, generate a 'suggestedLocation' that is a more complete or corrected version. If a precise correction isn't possible, suggest a nearby well-known landmark or a more general area, making it clear in the reasoning that further details might be needed. Provide a detailed 'reasoning' explaining why the original input was deemed invalid or incomplete, and how the suggestion was derived.

Input Location: {{{location}}}`,
});

const aiLocationValidationFlow = ai.defineFlow(
  {
    name: 'aiLocationValidationFlow',
    inputSchema: AILocationValidationInputSchema,
    outputSchema: AILocationValidationOutputSchema,
  },
  async (input) => {
    const { output } = await aiLocationValidationPrompt(input);
    if (!output) {
      throw new Error('Failed to validate location: No output from prompt.');
    }
    return output;
  },
);
