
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
import { getTradingSignal } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Lightbulb } from 'lucide-react';
import type { TradingSignalOutput } from '@/ai/flows/trading-signal-generation';

const initialState = {
  signal: null,
  reason: null,
  confidence: null,
  error: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? 'Generating...' : 'Generate Signal'}
    </Button>
  );
}

interface TradingSignalGeneratorProps {
  onNewSignal: (signal: TradingSignalOutput) => void;
}

export function TradingSignalGenerator({ onNewSignal }: TradingSignalGeneratorProps) {
  const [state, formAction] = useActionState(getTradingSignal, initialState);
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
    if (state?.signal && state.reason && state.confidence) {
      onNewSignal(state as TradingSignalOutput);
    }
  }, [state, toast, onNewSignal]);

  const getBadgeVariant = (signal: string | null) => {
    if (signal?.toUpperCase() === 'BUY') return 'default';
    if (signal?.toUpperCase() === 'SELL') return 'destructive';
    return 'secondary';
  };

  return (
    <Card>
      <form ref={formRef} action={formAction}>
        <CardHeader>
          <CardTitle>AI Trading Signal</CardTitle>
          <CardDescription>
            Generate real-time signals using AI analysis.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="marketData">Market Data (JSON)</Label>
            <Textarea
              id="marketData"
              name="marketData"
              placeholder='e.g., {"price": "70000", "volume": "1200"}'
              rows={3}
              defaultValue='{"asset":"BTC/USD", "price": "68500.00", "volume_24h": "34000.50", "trend": "up"}'
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="userPreferences">User Preferences (JSON)</Label>
            <Textarea
              id="userPreferences"
              name="userPreferences"
              placeholder='e.g., {"risk_tolerance": "high", "strategy": "short_term"}'
              rows={3}
              defaultValue='{"risk_tolerance": "medium", "investment_horizon": "1-3 months", "preferred_indicators": ["RSI", "MACD"]}'
            />
          </div>
        </CardContent>
        <CardFooter className="flex-col items-start gap-4">
          <SubmitButton />

          {state?.signal && (
            <div className="w-full space-y-4 rounded-lg border bg-secondary/50 p-4">
              <div className="flex justify-between items-center">
                <h4 className="font-semibold">AI Recommendation</h4>
                <Badge variant={getBadgeVariant(state.signal)}>
                  {state.signal}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">Confidence:</strong>{' '}
                {state.confidence
                  ? (state.confidence * 100).toFixed(1) + '%'
                  : 'N/A'}
              </p>
              <div className="flex items-start gap-2 text-sm text-muted-foreground">
                <Lightbulb className="h-4 w-4 mt-1 flex-shrink-0 text-primary" />
                <p>
                  <strong className="text-foreground">Reason:</strong>{' '}
                  {state.reason}
                </p>
              </div>
            </div>
          )}
        </CardFooter>
      </form>
    </Card>
  );
}
