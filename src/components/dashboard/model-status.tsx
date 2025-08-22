
'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { getModelPerformance } from '@/app/actions';
import type { AiModelPerformanceSummaryOutput } from '@/ai/flows/ai-model-performance-summary';
import { BrainCircuit } from 'lucide-react';
import { Button } from '../ui/button';

export function ModelStatus() {
  const [data, setData] = useState<AiModelPerformanceSummaryOutput | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Generate random values on the client first
      const accuracy = Math.random() * (0.95 - 0.8) + 0.8; // Accuracy between 80% and 95%
      const winRate = Math.random() * (0.8 - 0.65) + 0.65; // Win rate between 65% and 80%
      
      const performanceData = await getModelPerformance({
        modelName: 'ApexTrader-XGBoost-v1',
        accuracy,
        winRate,
      });

      if (performanceData) {
        setData(performanceData);
      } else {
        // Fallback to client-side data if server fails
        setData({
          modelName: 'ApexTrader-XGBoost-v1',
          accuracy,
          winRate,
          summary: 'Could not fetch AI summary. Displaying local metrics.',
        });
      }
    } catch (error) {
      console.error('Failed to fetch model performance:', error);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
            <div className='flex items-center gap-2'>
                <BrainCircuit className="h-5 w-5" />
                <span>AI Model Status</span>
            </div>
            <Button variant="outline" size="sm" onClick={fetchData} disabled={loading}>
                {loading ? 'Refreshing...' : 'Refresh'}
            </Button>
        </CardTitle>
        <CardDescription>
          Live performance of ApexTrader-XGBoost-v1
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading || !data ? (
          <>
            <div className="space-y-2">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-4 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-4 w-full" />
            </div>
            <Skeleton className="h-10 w-full" />
          </>
        ) : (
          <>
            <div>
              <div className="flex justify-between text-sm font-medium mb-1">
                <span>Accuracy</span>
                <span>{(data.accuracy * 100).toFixed(2)}%</span>
              </div>
              <Progress value={data.accuracy * 100} />
            </div>
            <div>
              <div className="flex justify-between text-sm font-medium mb-1">
                <span>Win Rate</span>
                <span>{(data.winRate * 100).toFixed(2)}%</span>
              </div>
              <Progress value={data.winRate * 100} />
            </div>
            <p className="text-sm text-muted-foreground">{data.summary}</p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
