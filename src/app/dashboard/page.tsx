
'use client';

import { useEffect, useState, useCallback } from 'react';
import { StatCard } from '@/components/dashboard/stat-card';
import { MarketChart } from '@/components/dashboard/market-chart';
import { ModelStatus } from '@/components/dashboard/model-status';
import { TradingSignalGenerator } from '@/components/dashboard/trading-signal-generator';
import { RecentSignals } from '@/components/dashboard/recent-signals';
import { Coins, Bot, Wallet, BarChart, AlertTriangle } from 'lucide-react';
import type { TradingSignalOutput } from '@/ai/flows/trading-signal-generation';
import { getAccountData, getBinanceEnvironment } from '@/app/actions';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PortfolioAnalyzer } from '@/components/dashboard/portfolio-analyzer';

interface AccountData {
    portfolioValue: number;
    balances: any[];
    error: string | null;
}

export default function DashboardPage() {
  const [signals, setSignals] = useState<TradingSignalOutput[]>([]);
  const [accountData, setAccountData] = useState<AccountData | null>(null);
  const [todaysPL, setTodaysPL] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

   const fetchData = useCallback(async () => {
    try {
        setLoading(true);
        setError(null);
        setTodaysPL(null); // Reset on each fetch
        const data = await getAccountData();

        if (data.error) {
            setError(data.error);
            setAccountData(null);
        } else {
            const usdtBalance = data.balances.find((asset: any) => asset.asset === 'USDT');
            const portfolioValue = usdtBalance ? parseFloat(usdtBalance.free) + parseFloat(usdtBalance.locked) : 0;
            
            setAccountData({
                portfolioValue,
                balances: data.balances || [],
                error: null,
            });
            setError(null);

            // Client-side only calculation after data is set
            const env = await getBinanceEnvironment();
            if (env === 'testnet') {
                setTodaysPL((Math.random() - 0.2) * (portfolioValue * 0.01));
            } else {
                setTodaysPL(0);
            }
        }
    } catch (e: any) {
        console.error(e);
        setError(e.message || 'An unexpected error occurred while fetching your account data.');
        setAccountData(null);
    } finally {
        setLoading(false);
    }
  }, []);

   useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleNewSignal = useCallback((newSignal: TradingSignalOutput) => {
    // Augment the new signal with some client-side data for display
    const displaySignal = {
      ...newSignal,
      asset: 'BTC/USD', // This could be parsed from the marketData input in a real app
      time: new Date().toLocaleTimeString(),
    };
    setSignals((prevSignals) => [displaySignal, ...prevSignals]);
  }, []);


  if (loading) {
      return (
        <div className="p-4 sm:p-6 md:p-8 space-y-6">
            <h2 className="text-2xl font-bold">Connecting to Binance...</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <Skeleton className="h-[420px]" />
                </div>
                <div className="flex flex-col gap-6">
                    <Skeleton className="h-[300px]" />
                     <Skeleton className="h-[300px]" />
                </div>
            </div>
        </div>
      )
  }

  if (error) {
      return (
          <div className="p-4 sm:p-6 md:p-8 flex flex-col items-center justify-center min-h-[calc(100vh-8rem)]">
               <Alert variant="destructive" className="max-w-lg">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Connection Error</AlertTitle>
                  <AlertDescription>
                    <p className='mb-4'>{error}</p>
                    <div className='flex gap-2'>
                        <Button onClick={fetchData}>Retry Connection</Button>
                         <Button asChild variant="secondary">
                           <Link href="/">Reconfigure API Keys</Link>
                        </Button>
                    </div>
                  </AlertDescription>
                </Alert>
          </div>
      )
  }

  const portfolioValue = accountData?.portfolioValue ?? 0;
  const finalTodaysPL = todaysPL ?? 0;
  const portfolioChange = portfolioValue > 0 ? (finalTodaysPL / portfolioValue) * 100 : 0;
  const plChange = finalTodaysPL > 0 ? 2.1 : -0.5; // Mock change

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-6 bg-background">
      <h2 className="text-2xl font-bold">Welcome, Trader!</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Portfolio Value (USDT)"
          value={`$${portfolioValue.toFixed(2)}`}
          change={`${portfolioChange.toFixed(2)}%`}
          icon={Wallet}
          changeColor={portfolioChange >= 0 ? 'text-green-500' : 'text-red-500'}
        />
        <StatCard
          title="Today's P/L"
          value={`$${finalTodaysPL.toFixed(2)}`}
          change={`${plChange.toFixed(2)}%`}
          icon={BarChart}
          changeColor={finalTodaysPL >= 0 ? 'text-green-500' : 'text-red-500'}
        />
        <StatCard
          title="Active Bots"
          value="3"
          change="1 Inactive"
          icon={Bot}
          changeColor="text-yellow-500"
        />
        <StatCard
          title="Tracked Assets"
          value={accountData?.balances.length.toString() || '0'}
          change="+2 this week"
          icon={Coins}
          changeColor="text-muted-foreground"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <MarketChart />
        </div>
        <div className="flex flex-col gap-6">
          <ModelStatus />
          {accountData?.balances && <PortfolioAnalyzer balances={accountData.balances} />}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-1">
          <TradingSignalGenerator onNewSignal={handleNewSignal} />
        </div>
        <div className="xl:col-span-2">
          <RecentSignals signals={signals} />
        </div>
      </div>
    </div>
  );
}
