
'use client';
import { useState, useTransition } from 'react';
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
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, Trash2, Loader2 } from 'lucide-react';
import { cancelOrder } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface Order {
  orderId: number;
  symbol: string;
  side: 'BUY' | 'SELL';
  type: string;
  price: string;
  origQty: string;
  executedQty: string;
  time: number;
}

interface OpenOrdersProps {
  initialData: Order[];
  error: string | null;
  symbol: string;
}


function CancelButton({ symbol, orderId }: { symbol: string, orderId: number}) {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    const handleCancel = () => {
        startTransition(async () => {
            const result = await cancelOrder(symbol, orderId);
             if (result.error) {
                toast({ variant: 'destructive', title: 'Error', description: result.error });
            }
            if (result.success) {
                toast({ title: 'Success', description: result.success });
            }
        })
    }
    return (
        <Button variant="ghost" size="icon" onClick={handleCancel} disabled={isPending}>
            {isPending ? <Loader2 className="h-4 w-4 animate-spin"/> : <Trash2 className="h-4 w-4 text-destructive" />}
        </Button>
    )
}

export function OpenOrders({ initialData, error, symbol }: OpenOrdersProps) {

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Error Loading Open Orders</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Open Orders</CardTitle>
        <CardDescription>Your pending orders for {symbol}.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Time</TableHead>
              <TableHead>Side</TableHead>
              <TableHead>Price (USDT)</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Filled</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {initialData.length > 0 ? (
              initialData.map((order) => (
                <TableRow key={order.orderId}>
                  <TableCell>
                    {new Date(order.time).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={cn(
                        order.side === 'BUY'
                          ? 'bg-green-600/20 text-green-700'
                          : 'bg-red-600/20 text-red-700'
                      )}
                      variant={order.side === 'BUY' ? 'default' : 'destructive'}
                    >
                      {order.side}
                    </Badge>
                  </TableCell>
                  <TableCell>{parseFloat(order.price).toFixed(2)}</TableCell>
                  <TableCell>{order.origQty}</TableCell>
                   <TableCell>{(parseFloat(order.executedQty) / parseFloat(order.origQty) * 100).toFixed(2)}%</TableCell>
                  <TableCell className="text-right">
                    <CancelButton symbol={order.symbol} orderId={order.orderId} />
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center text-muted-foreground"
                >
                  You have no open orders for {symbol}.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
