
'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Trade {
  id: number;
  symbol: string;
  isBuyer: boolean;
  price: string;
  qty: string;
  quoteQty: string;
  time: number;
}

interface TradeHistoryProps {
  initialData: Trade[];
  error: string | null;
  symbol: string;
}

export function TradeHistory({ initialData, error, symbol }: TradeHistoryProps) {

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Error Loading Trade History</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }
  
  const sortedData = [...initialData].sort((a, b) => b.time - a.time);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Trade History</CardTitle>
        <CardDescription>Your recent executed trades for {symbol}.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Time</TableHead>
              <TableHead>Side</TableHead>
              <TableHead>Price (USDT)</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead className="text-right">Total (USDT)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedData.length > 0 ? (
              sortedData.map((trade) => (
                <TableRow key={trade.id}>
                  <TableCell>
                    {new Date(trade.time).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={cn(
                        trade.isBuyer
                          ? 'bg-green-600/20 text-green-700'
                          : 'bg-red-600/20 text-red-700'
                      )}
                      variant={trade.isBuyer ? 'default' : 'destructive'}
                    >
                      {trade.isBuyer ? 'BUY' : 'SELL'}
                    </Badge>
                  </TableCell>
                  <TableCell>{parseFloat(trade.price).toFixed(2)}</TableCell>
                  <TableCell>{trade.qty}</TableCell>
                   <TableCell className="text-right">{parseFloat(trade.quoteQty).toFixed(2)}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center text-muted-foreground"
                >
                  You have no trade history for {symbol}.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
