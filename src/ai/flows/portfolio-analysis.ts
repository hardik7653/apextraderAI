'use server';
/**
 * @fileOverview An AI flow for analyzing a user's investment portfolio.
 *
 * - analyzePortfolio - A function that takes portfolio data and returns an AI-driven analysis.
 * - PortfolioAnalysisInput - The input type for the analyzePortfolio function.
 * - PortfolioAnalysisOutput - The return type for the analyzePortfolio function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const PortfolioAnalysisInputSchema = z.object({
  portfolio: z.string().describe('A JSON string representing the user\'s portfolio, e.g., [{"asset": "BTC", "amount": 0.5}, {"asset": "ETH", "amount": 10}]'),
});
export type PortfolioAnalysisInput = z.infer<typeof PortfolioAnalysisInputSchema>;

const PortfolioAnalysisOutputSchema = z.object({
  analysisSummary: z.string().describe('A high-level summary of the portfolio analysis.'),
  diversificationScore: z.number().min(0).max(10).describe('A score from 0 (poor) to 10 (excellent) representing portfolio diversification.'),
  riskAssessment: z.string().describe('An assessment of the portfolio\'s overall risk level (e.g., Low, Medium, High).'),
  recommendations: z.array(z.string()).describe('A list of actionable recommendations to improve the portfolio.'),
});
export type PortfolioAnalysisOutput = z.infer<typeof PortfolioAnalysisOutputSchema>;

export async function analyzePortfolio(input: PortfolioAnalysisInput): Promise<PortfolioAnalysisOutput> {
  return portfolioAnalysisFlow(input);
}

const portfolioAnalysisPrompt = ai.definePrompt({
  name: 'portfolioAnalysisPrompt',
  input: { schema: PortfolioAnalysisInputSchema },
  output: { schema: PortfolioAnalysisOutputSchema },
  prompt: `You are an expert crypto portfolio analyst. Analyze the following portfolio and provide a detailed assessment.

Portfolio Data (JSON):
{{{portfolio}}}

Your analysis should include:
1.  A concise summary of the portfolio's current state.
2.  A diversification score from 0 (not diversified) to 10 (well diversified).
3.  An overall risk assessment (Low, Medium, High).
4.  A list of 2-3 clear, actionable recommendations for improvement.

Focus on factors like asset allocation, concentration risk, and potential opportunities within the crypto market.
`,
});

const portfolioAnalysisFlow = ai.defineFlow(
  {
    name: 'portfolioAnalysisFlow',
    inputSchema: PortfolioAnalysisInputSchema,
    outputSchema: PortfolioAnalysisOutputSchema,
  },
  async (input) => {
    const { output } = await portfolioAnalysisPrompt(input);
    return output!;
  }
);
