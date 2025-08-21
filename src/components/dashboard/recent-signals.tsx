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

const signals = [
  {
    asset: 'BTC/USD',
    signal: 'BUY',
    confidence: '92.5%',
    time: '2 minutes ago',
  },
  {
    asset: 'ETH/USD',
    signal: 'HOLD',
    confidence: '78.1%',
    time: '15 minutes ago',
  },
  {
    asset: 'SOL/USD',
    signal: 'SELL',
    confidence: '85.3%',
    time: '45 minutes ago',
  },
  {
    asset: 'DOGE/USD',
    signal: 'BUY',
    confidence: '88.9%',
    time: '1 hour ago',
  },
  {
    asset: 'ADA/USD',
    signal: 'HOLD',
    confidence: '65.2%',
    time: '3 hours ago',
  },
];

const getBadgeVariant = (signal: string) => {
  if (signal === 'BUY') return 'default';
  if (signal === 'SELL') return 'destructive';
  return 'secondary';
};

export function RecentSignals() {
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
            {signals.map((s) => (
              <TableRow key={s.asset}>
                <TableCell className="font-medium">{s.asset}</TableCell>
                <TableCell>
                  <Badge variant={getBadgeVariant(s.signal)}>{s.signal}</Badge>
                </TableCell>
                <TableCell className="text-right">{s.confidence}</TableCell>
                <TableCell className="text-right">{s.time}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
