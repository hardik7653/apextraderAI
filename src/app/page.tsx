
'use client';

import { useEffect, useState, useCallback } from 'react';
import { StatCard } from '@/components/dashboard/stat-card';
import { MarketChart } from '@/components/dashboard/market-chart';
import { ModelStatus } from '@/components/dashboard/model-status';
import { TradingSignalGenerator } from '@/components/dashboard/trading-signal-generator';
import { RecentSignals } from '@/components/dashboard/recent-signals';
import { Coins, Bot, Wallet, BarChart } from 'lucide-react';
import type { TradingSignalOutput } from '@/ai/flows/trading-signal-generation';
import { useUser } from '@/hooks/use-user';

export default function DashboardPage() {
  const { user } = useUser();
  const [signals, setSignals] = useState<TradingSignalOutput[]>([]);
  const [portfolioValue, setPortfolioValue] = useState(0);
  const [todaysPL, setTodaysPL] = useState(0);

  useEffect(() => {
    // We will replace this with real data from Binance API later
    const initialPortfolioValue = 125430.50;
    const initialTodaysPL = 1280.75;
    setPortfolioValue(initialPortfolioValue);
    setTodaysPL(initialTodaysPL);

    const interval = setInterval(() => {
      setPortfolioValue(prev => prev + (Math.random() - 0.5) * 100);
      setTodaysPL(prev => prev + (Math.random() - 0.5) * 20);
    }, 3000);
    return () => clearInterval(interval);
  }, []);


  const handleNewSignal = useCallback((newSignal: TradingSignalOutput) => {
    setSignals((prevSignals) => [
        {...newSignal, asset: 'BTC/USD', time: 'Just now'}, 
        ...prevSignals
    ]);
  }, []);

  const portfolioChange = portfolioValue > 0 ? (portfolioValue / 125430.50 - 1) * 100 : 0;
  const plChange = todaysPL > 0 && portfolioValue > todaysPL ? (todaysPL / (portfolioValue - todaysPL) - 1) * 100 : 0;


  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-6 bg-background">
      <h2 className="text-2xl font-bold">Welcome, {user?.displayName || 'Trader'}!</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Portfolio Value"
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
