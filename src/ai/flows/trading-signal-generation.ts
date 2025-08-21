'use server';

/**
 * @fileOverview AI-driven trading signal generation flow.
 *
 * - generateTradingSignal - A function that generates trading signals based on market data analysis.
 * - TradingSignalInput - The input type for the generateTradingSignal function.
 * - TradingSignalOutput - The return type for the generateTradingSignal function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TradingSignalInputSchema = z.object({
  marketData: z.string().describe('Real-time market data in JSON format.'),
  userPreferences: z.string().describe('User-defined trading preferences in JSON format.'),
});
export type TradingSignalInput = z.infer<typeof TradingSignalInputSchema>;

const TradingSignalOutputSchema = z.object({
  signal: z.string().describe('The generated trading signal (e.g., BUY, SELL, HOLD).'),
  reason: z.string().describe('The rationale behind the generated trading signal.'),
  confidence: z.number().describe('Confidence level (0-1) of the signal.'),
});
export type TradingSignalOutput = z.infer<typeof TradingSignalOutputSchema>;

export async function generateTradingSignal(input: TradingSignalInput): Promise<TradingSignalOutput> {
  return tradingSignalFlow(input);
}

const tradingSignalPrompt = ai.definePrompt({
  name: 'tradingSignalPrompt',
  input: {schema: TradingSignalInputSchema},
  output: {schema: TradingSignalOutputSchema},
  prompt: `You are an AI-powered trading signal generator. Analyze the provided market data and user preferences to generate a trading signal.

Market Data:
{{{marketData}}}

User Preferences:
{{{userPreferences}}}

Based on this information, provide a trading signal (BUY, SELL, or HOLD), the reason behind the signal, and a confidence level (0-1).

Format your response as a JSON object conforming to the schema:
${TradingSignalOutputSchema.description}`,
});

const tradingSignalFlow = ai.defineFlow(
  {
    name: 'tradingSignalFlow',
    inputSchema: TradingSignalInputSchema,
    outputSchema: TradingSignalOutputSchema,
  },
  async input => {
    const {output} = await tradingSignalPrompt(input);
    return output!;
  }
);
