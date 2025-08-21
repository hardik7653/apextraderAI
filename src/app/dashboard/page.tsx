
'use client';

import { useEffect, useState, useCallback } from 'react';
import { StatCard } from '@/components/dashboard/stat-card';
import { MarketChart } from '@/components/dashboard/market-chart';
import { ModelStatus } from '@/components/dashboard/model-status';
import { TradingSignalGenerator } from '@/components/dashboard/trading-signal-generator';
import { RecentSignals } from '@/components/dashboard/recent-signals';
import { Coins, Bot, Wallet, BarChart, AlertTriangle } from 'lucide-react';
import type { TradingSignalOutput } from '@/ai/flows/trading-signal-generation';
import { getAccountData } from '@/app/actions';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface AccountData {
    portfolioValue: number;
    todaysPL: number;
}

export default function DashboardPage() {
  const [signals, setSignals] = useState<TradingSignalOutput[]>([]);
  const [accountData, setAccountData] = useState<AccountData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

   useEffect(() => {
    async function fetchData() {
        try {
            setLoading(true);
            const data = await getAccountData();
            if (data.error) {
                setError(data.error);
                setAccountData(null);
            } else {
                setAccountData({
                    portfolioValue: data.portfolioValue || 0,
                    todaysPL: data.todaysPL || 0,
                });
                setError(null);
            }
        } catch (e) {
            console.error(e);
            setError('An unexpected error occurred while fetching your account data.');
            setAccountData(null);
        } finally {
            setLoading(false);
        }
    }
    fetchData();
  }, []);

  const handleNewSignal = useCallback((newSignal: TradingSignalOutput) => {
    setSignals((prevSignals) => [
        {...newSignal, asset: 'BTC/USD', time: 'Just now'}, 
        ...prevSignals
    ]);
  }, []);

  const portfolioValue = accountData?.portfolioValue ?? 0;
  const todaysPL = accountData?.todaysPL ?? 0;

  const portfolioChange = 1.5; // Mock change
  const plChange = todaysPL > 0 ? 2.1 : -0.5; // Mock change

  if (loading) {
      return (
        <div className="p-4 sm:p-6 md:p-8 space-y-6">
            <h2 className="text-2xl font-bold">Welcome, Trader!</h2>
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
                </div>
            </div>
        </div>
      )
  }

  if (error) {
      return (
          <div className="p-4 sm:p-6 md:p-8">
               <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Connection Error</AlertTitle>
                  <AlertDescription>
                    {error}
                  </AlertDescription>
                </Alert>
          </div>
      )
  }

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
          value={`$${todaysPL.toFixed(2)}`}
          change={`${plChange.toFixed(2)}%`}
          icon={BarChart}
          changeColor={plChange >= 0 ? 'text-green-500' : 'text-red-500'}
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
          value="12"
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
