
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

// Augmented signal type to include fields that are not in TradingSignalOutput
interface DisplaySignal {
    asset: string;
    signal: string;
    confidence: number;
    time: string;
    reason: string;
}

const initialSignals: DisplaySignal[] = [
  {
    asset: 'BTC/USD',
    signal: 'BUY',
    confidence: 0.925,
    time: '2 minutes ago',
    reason: 'Strong upward trend and volume spike.',
  },
  {
    asset: 'ETH/USD',
    signal: 'HOLD',
    confidence: 0.781,
    time: '15 minutes ago',
    reason: 'Market is consolidating, no clear direction.',
  },
  {
    asset: 'SOL/USD',
    signal: 'SELL',
    confidence: 0.853,
    time: '45 minutes ago',
    reason: 'Reached resistance level with bearish divergence on RSI.',
  },
  {
    asset: 'DOGE/USD',
    signal: 'BUY',
    confidence: 0.889,
    time: '1 hour ago',
    reason: 'Breakout from a bullish pennant pattern.',
  },
  {
    asset: 'ADA/USD',
    signal: 'HOLD',
    confidence: 0.652,
    time: '3 hours ago',
    reason: 'Low volatility and trading within a narrow range.',
  },
];

const getBadgeVariant = (signal: string) => {
  if (signal === 'BUY') return 'default';
  if (signal === 'SELL') return 'destructive';
  return 'secondary';
};

export function RecentSignals({ signals: newSignals }: { signals: (DisplaySignal | {confidence: number | null})[]}) {
  const [allSignals, setAllSignals] = useState<DisplaySignal[]>([]);

  useEffect(() => {
    const storedSignalsRaw = localStorage.getItem('apex-trader-signals');
    const storedSignals = storedSignalsRaw ? JSON.parse(storedSignalsRaw) : initialSignals;
    setAllSignals(storedSignals);
  }, []);

  useEffect(() => {
    // This is a bit of a hack to merge the initial state with the new signals
    // and also filter out any bad data.
    const signals = [...newSignals, ...allSignals].filter(s => s.signal && s.confidence);
    const uniqueSignals = signals.filter((s, i, a) => i === a.findIndex(s2 => s2.reason === s.reason));

    setAllSignals(uniqueSignals as DisplaySignal[]);
    localStorage.setItem('apex-trader-signals', JSON.stringify(uniqueSignals));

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
            {allSignals.map((s, i) => (
              <TableRow key={`${s.asset}-${i}`}>
                <TableCell className="font-medium">{s.asset}</TableCell>
                <TableCell>
                  <Badge variant={getBadgeVariant(s.signal)}>{s.signal}</Badge>
                </TableCell>
                <TableCell className="text-right">{(s.confidence * 100).toFixed(1)}%</TableCell>
                <TableCell className="text-right">{s.time}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
