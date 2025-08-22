
'use client';

import { useEffect, useState } from 'react';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from '@/components/ui/chart';
import { getChartData } from '@/app/actions';
import { Skeleton } from '../ui/skeleton';
import { AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

interface ChartData {
    date: string;
    price: number;
}

const chartConfig = {
  price: {
    label: 'Price (USD)',
    color: 'hsl(var(--chart-1))',
  },
} satisfies ChartConfig;

export function MarketChart() {
    const [data, setData] = useState<ChartData[] | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchData() {
            try {
                setLoading(true);
                const result = await getChartData();
                if (result.error) {
                    setError(result.error);
                    setData(null);
                } else {
                    setData(result.data);
                    setError(null);
                }
            } catch (e: any) {
                setError('An unexpected error occurred.');
                setData(null);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);


  return (
    <Card>
      <CardHeader>
        <CardTitle>BTC/USDT Daily Chart (Last 30 Days)</CardTitle>
        <CardDescription>
            Live market data fetched from Binance.
        </CardDescription>
      </CardHeader>
      <CardContent>
         {loading ? (
             <div className="h-[300px] w-full flex items-center justify-center">
                 <Skeleton className="h-full w-full" />
             </div>
        ) : error ? (
             <div className="h-[300px] w-full flex items-center justify-center">
                <Alert variant="destructive" className="w-auto">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Chart Error</AlertTitle>
                  <AlertDescription>
                    {error}
                  </AlertDescription>
                </Alert>
             </div>
        ) : (
            <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
                 <AreaChart
                    accessibilityLayer
                    data={data || []}
                    margin={{
                        left: 12,
                        right: 12,
                    }}
                >
                    <CartesianGrid vertical={false} />
                    <XAxis
                        dataKey="date"
                        tickLine={false}
                        axisLine={false}
                        tickMargin={8}
                        tickFormatter={(value) => value}
                    />
                    <YAxis
                        tickLine={false}
                        axisLine={false}
                        tickMargin={8}
                        tickFormatter={(value) => `$${Number(value).toLocaleString()}`}
                    />
                    <ChartTooltip
                        cursor={false}
                        content={<ChartTooltipContent 
                            indicator="line" 
                            labelFormatter={(label, payload) => {
                                return payload?.[0]?.payload.date || label;
                            }}
                            formatter={(value) => `$${Number(value).toLocaleString()}`}
                         />}
                    />
                    <defs>
                        <linearGradient id="fillPrice" x1="0" y1="0" x2="0" y2="1">
                        <stop
                            offset="5%"
                            stopColor="var(--color-price)"
                            stopOpacity={0.8}
                        />
                        <stop
                            offset="95%"
                            stopColor="var(--color-price)"
                            stopOpacity={0.1}
                        />
                        </linearGradient>
                    </defs>
                    <Area
                        dataKey="price"
                        type="natural"
                        fill="url(#fillPrice)"
                        fillOpacity={0.4}
                        stroke="var(--color-price)"
                        stackId="a"
                    />
                </AreaChart>
            </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
