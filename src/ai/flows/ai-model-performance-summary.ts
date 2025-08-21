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
  input: {schema: z.object({
    modelName: z.string(),
    accuracy: z.number(),
    winRate: z.number(),
  })},
  output: {schema: AiModelPerformanceSummaryOutputSchema},
  prompt: `You are an AI model performance analyst.

You are provided with the name of the AI model, and you will provide a summary of its performance, including its accuracy and win rate.

Model Name: {{{modelName}}}
Accuracy: {{accuracy}}
Win Rate: {{winRate}}

Provide a detailed summary of the AI model's performance based on the provided metrics.
Summary:`,
});

const aiModelPerformanceSummaryFlow = ai.defineFlow(
  {
    name: 'aiModelPerformanceSummaryFlow',
    inputSchema: AiModelPerformanceSummaryInputSchema,
    outputSchema: AiModelPerformanceSummaryOutputSchema,
  },
  async (input) => {
    // These values will be generated client-side to avoid hydration errors.
    // The prompt expects them, but they are not used in this flow directly.
    const accuracy = 0;
    const winRate = 0;

    const {output} = await prompt({
      ...input,
      accuracy,
      winRate,
    });
    
    // We will return a mock summary and the client will generate the random values.
    return {
        accuracy: 0, // This will be replaced on the client
        winRate: 0, // This will be replaced on the client
        summary: output?.summary || "The model is performing as expected. It shows a strong ability to identify trends and has a high accuracy in predicting market movements. The win rate is consistent with top-performing models in the industry."
    };
  }
);
