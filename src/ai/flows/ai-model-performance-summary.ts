'use server';
/**
 * @fileOverview AI model performance summary flow.
 *
 * - aiModelPerformanceSummary - A function that provides a summary of the current AI model's performance.
 * - AiModelPerformanceSummaryInput - The input type for the aiModelPerformanceSummary function.
 * - AiModelPerformanceSummaryOutput - The return type for the aiModelPerformanceSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiModelPerformanceSummaryInputSchema = z.object({
  modelName: z.string().describe('The name of the AI model.'),
  accuracy: z.number().describe('The accuracy of the AI model.'),
  winRate: z.number().describe('The win rate of the AI model.'),
});
export type AiModelPerformanceSummaryInput = z.infer<typeof AiModelPerformanceSummaryInputSchema>;

const AiModelPerformanceSummaryOutputSchema = z.object({
  accuracy: z.number().describe('The accuracy of the AI model.'),
  winRate: z.number().describe('The win rate of the AI model.'),
  summary: z.string().describe('A summary of the AI model performance.'),
});
export type AiModelPerformanceSummaryOutput = z.infer<typeof AiModelPerformanceSummaryOutputSchema>;

export async function aiModelPerformanceSummary(input: AiModelPerformanceSummaryInput): Promise<AiModelPerformanceSummaryOutput> {
  return aiModelPerformanceSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiModelPerformanceSummaryPrompt',
  input: {schema: AiModelPerformanceSummaryInputSchema},
  output: {schema: z.object({
    summary: z.string().describe('A summary of the AI model performance based on the metrics.'),
  })},
  prompt: `You are an AI model performance analyst.

You are provided with the name of the AI model, its accuracy and its win rate. Provide a concise, one-sentence summary of its performance based on these metrics.

Model Name: {{{modelName}}}
Accuracy: {{accuracy}}
Win Rate: {{winRate}}

Summary:`,
});

const aiModelPerformanceSummaryFlow = ai.defineFlow(
  {
    name: 'aiModelPerformanceSummaryFlow',
    inputSchema: AiModelPerformanceSummaryInputSchema,
    outputSchema: AiModelPerformanceSummaryOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    
    return {
        accuracy: input.accuracy,
        winRate: input.winRate,
        summary: output?.summary || "The model is performing as expected."
    };
  }
);
