
'use client';

import { useActionState, useEffect, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { getPortfolioAnalysis } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { PieChart, Lightbulb, TrendingUp, AlertTriangle, Loader2 } from 'lucide-react';
import type { PortfolioAnalysisOutput } from '@/ai/flows/portfolio-analysis';

const initialState: PortfolioAnalysisOutput & { error: string | null } = {
  analysisSummary: null,
  diversificationScore: null,
  riskAssessment: null,
  recommendations: null,
  error: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? <> <Loader2 className="mr-2 h-4 w-4 animate-spin" />Analyzing...</> : 'Analyze Portfolio'}
    </Button>
  );
}

export function PortfolioAnalyzer() {
  const [state, formAction] = useActionState(getPortfolioAnalysis, initialState);
  const { toast } = useToast();

  useEffect(() => {
    if (state?.error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: state.error,
      });
    }
  }, [state, toast]);

  return (
    <Card>
      <form action={formAction}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PieChart className="h-5 w-5" />
            <span>AI Portfolio Analyzer</span>
          </CardTitle>
          <CardDescription>
            Get AI-driven insights into your asset allocation and risk.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="portfolio">Your Portfolio (JSON)</Label>
            <Textarea
              id="portfolio"
              name="portfolio"
              placeholder='e.g., [{"asset": "BTC", "amount": 0.5}, ...]'
              rows={4}
              defaultValue='[{"asset": "BTC", "amount": 0.5, "value_usd": 34250}, {"asset": "ETH", "amount": 10, "value_usd": 34000}, {"asset": "SOL", "amount": 150, "value_usd": 22500}, {"asset": "USDT", "amount": 25000, "value_usd": 25000}]'
            />
          </div>
        </CardContent>
        <CardFooter className="flex-col items-start gap-4">
          <SubmitButton />

          {state?.analysisSummary && (
            <div className="w-full space-y-4 rounded-lg border bg-secondary/50 p-4 text-sm">
               <p className="text-muted-foreground">{state.analysisSummary}</p>
               <div className='flex justify-between items-center font-medium'>
                    <div className='flex items-center gap-2'>
                        <TrendingUp className="h-4 w-4 text-primary" />
                        <span>Diversification</span>
                    </div>
                    <span>{state.diversificationScore}/10</span>
               </div>
                <div className='flex justify-between items-center font-medium'>
                    <div className='flex items-center gap-2'>
                        <AlertTriangle className="h-4 w-4 text-primary" />
                        <span>Risk Level</span>
                    </div>
                    <span>{state.riskAssessment}</span>
               </div>

              <div>
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Lightbulb className="h-4 w-4 text-primary" />
                    Recommendations
                </h4>
                <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                  {state.recommendations?.map((rec, index) => (
                    <li key={index}>{rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </CardFooter>
      </form>
    </Card>
  );
}
