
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
      {pending ? <> <Loader2 className="mr-2 h-4 w-4 animate-spin" />Analyzing...</> : 'Analyze Live Portfolio'}
    </Button>
  );
}

export function PortfolioAnalyzer({ balances }: { balances: any[] }) {
  const [state, formAction] = useActionState(getPortfolioAnalysis, initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: state.error,
      });
    }
  }, [state, toast]);
  
  // Create a simplified JSON string of balances for the form
  const portfolioJson = JSON.stringify(balances.map(b => ({
      asset: b.asset,
      amount: parseFloat(b.free) + parseFloat(b.locked)
  })));

  return (
    <Card>
      <form action={formAction} ref={formRef}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PieChart className="h-5 w-5" />
            <span>AI Portfolio Analyzer</span>
          </CardTitle>
          <CardDescription>
            Get AI-driven insights into your live asset allocation and risk from Binance.
          </CardDescription>
        </CardHeader>
        <CardContent>
            {/* Hidden input to pass portfolio data to the server action */}
            <input type="hidden" name="portfolio" value={portfolioJson} />
            <p className="text-sm text-muted-foreground">
                Click the button below to analyze your current portfolio of {balances.length} assets directly from your connected Binance account.
            </p>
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
