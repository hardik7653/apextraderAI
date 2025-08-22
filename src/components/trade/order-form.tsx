
'use client';
import { useActionState, useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { placeOrder } from '@/app/actions';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const initialState = {
  success: null,
  error: null,
  data: null,
};

function SubmitButton({ side }: { side: 'BUY' | 'SELL' }) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      disabled={pending}
      className={cn(
        'w-full',
        side === 'BUY'
          ? 'bg-green-600 hover:bg-green-700'
          : 'bg-red-600 hover:bg-red-700',
        'text-white'
      )}
    >
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Placing...
        </>
      ) : (
        `Place ${side} Order`
      )}
    </Button>
  );
}

export function OrderForm({ symbol }: { symbol: string }) {
  const [state, formAction] = useActionState(placeOrder, initialState);
  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [orderType, setOrderType] = useState<'LIMIT' | 'MARKET'>('LIMIT');
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.error) {
      toast({
        variant: 'destructive',
        title: 'Order Error',
        description: state.error,
      });
    }
    if (state.success) {
      toast({
        title: 'Order Placed',
        description: state.success,
        className: 'bg-green-100 border-green-500 text-green-700',
      });
      formRef.current?.reset();
    }
  }, [state, toast]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Place Order</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} ref={formRef}>
           <input type="hidden" name="symbol" value={symbol} />
           <input type="hidden" name="side" value={side} />
           <input type="hidden" name="type" value={orderType} />
            <Tabs
            defaultValue="BUY"
            onValueChange={(value) => setSide(value as 'BUY' | 'SELL')}
            className="w-full"
            >
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="BUY">Buy</TabsTrigger>
                    <TabsTrigger value="SELL">Sell</TabsTrigger>
                </TabsList>
            </Tabs>
            <Tabs
            defaultValue="LIMIT"
            onValueChange={(value) => setOrderType(value as 'LIMIT' | 'MARKET')}
            className="w-full mt-4"
            >
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="LIMIT">Limit</TabsTrigger>
                    <TabsTrigger value="MARKET">Market</TabsTrigger>
                </TabsList>
            </Tabs>

            <div className="space-y-4 mt-4">
                 {orderType === 'LIMIT' && (
                    <div className="space-y-2">
                        <Label htmlFor="price">Price (USDT)</Label>
                        <Input
                        id="price"
                        name="price"
                        type="number"
                        placeholder="e.g. 65000.00"
                        required
                        />
                    </div>
                )}
                <div className="space-y-2">
                    <Label htmlFor="quantity">Quantity ({symbol.replace('USDT', '')})</Label>
                    <Input
                    id="quantity"
                    name="quantity"
                    type="number"
                    step="any"
                    placeholder="e.g. 0.01"
                    required
                    />
                </div>
            </div>
            <CardFooter className="p-0 pt-6">
                <SubmitButton side={side} />
            </CardFooter>
        </form>
      </CardContent>
    </Card>
  );
}
