
'use client';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useEffect, useState } from 'react';
import type { TradingSignalOutput } from '@/ai/flows/trading-signal-generation';

// Augmented signal type to include fields that are not in TradingSignalOutput
interface DisplaySignal extends TradingSignalOutput {
    asset: string;
    time: string;
}

const getBadgeVariant = (signal: string) => {
  if (signal === 'BUY') return 'default';
  if (signal === 'SELL') return 'destructive';
  return 'secondary';
};

export function RecentSignals({ signals: newSignals }: { signals: TradingSignalOutput[]}) {
  const [allSignals, setAllSignals] = useState<DisplaySignal[]>([]);

  useEffect(() => {
    // This code now runs only on the client, after the initial render.
    // This prevents a hydration mismatch.
    try {
      const storedSignalsRaw = localStorage.getItem('apex-trader-signals');
      const storedSignals = storedSignalsRaw ? JSON.parse(storedSignalsRaw) : [];
      setAllSignals(storedSignals);
    } catch (error) {
      console.error("Could not parse signals from localStorage", error);
      setAllSignals([]);
    }
  }, []);

  useEffect(() => {
    if (newSignals.length > 0) {
        setAllSignals((prevSignals) => {
            const combined = [...newSignals, ...prevSignals];
            // Remove duplicates based on the 'reason' which is unique enough for this context
            const uniqueSignals = combined.filter((s, i, a) => 
                i === a.findIndex(s2 => s2.reason === s.reason)
            );
             try {
                // Also update localStorage when new signals are received.
                localStorage.setItem('apex-trader-signals', JSON.stringify(uniqueSignals));
            } catch (error) {
                console.error("Could not save signals to localStorage", error);
            }
            return uniqueSignals as DisplaySignal[];
        });
    }
  }, [newSignals]);


  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Signals</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Asset</TableHead>
              <TableHead>Signal</TableHead>
              <TableHead className="text-right">Confidence</TableHead>
              <TableHead className="text-right">Time</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {allSignals.length > 0 ? allSignals.map((s, i) => (
              <TableRow key={`${s.asset}-${i}`}>
                <TableCell className="font-medium">{s.asset}</TableCell>
                <TableCell>
                  <Badge variant={getBadgeVariant(s.signal)}>{s.signal}</Badge>
                </TableCell>
                <TableCell className="text-right">{(s.confidence * 100).toFixed(1)}%</TableCell>
                <TableCell className="text-right">{s.time}</TableCell>
              </TableRow>
            )) : (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">
                  No signals generated yet. Use the AI Trading Signal card to generate one.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

