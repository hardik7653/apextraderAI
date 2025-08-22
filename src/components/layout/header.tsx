
'use client';

import {
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Bell, Settings, FlaskConical, CircleDot } from 'lucide-react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getBinanceEnvironment } from '@/app/actions';
import { Badge } from '../ui/badge';
import { cn } from '@/lib/utils';


function getTitleFromPathname(pathname: string) {
    if (pathname.startsWith('/dashboard')) return 'Dashboard';
    if (pathname.startsWith('/signals')) return 'Trading Signals';
    if (pathname.startsWith('/performance')) return 'Model Performance';
    if (pathname.startsWith('/alerts')) return 'Alerts';
    if (pathname.startsWith('/trade')) return 'Trade';
    return 'ApexTraderAI';
}

function EnvironmentIndicator() {
  const [environment, setEnvironment] = useState<'live' | 'testnet' | null>(null);

  useEffect(() => {
    async function fetchEnv() {
      const env = await getBinanceEnvironment();
      setEnvironment(env);
    }
    fetchEnv();
  }, [])

  if (environment === null) {
    // Render nothing on the server and initial client render to prevent hydration mismatch
    return null; 
  }

  const isTestnet = environment === 'testnet';

  return (
    <Badge variant={isTestnet ? "outline" : "default"} className={cn(
      isTestnet ? 'border-blue-500/50 text-blue-600 bg-blue-500/10' : 'bg-green-600/80 text-white',
      'gap-2 font-semibold'
    )}>
      {isTestnet ? <FlaskConical className="h-4 w-4" /> : <CircleDot className="h-4 w-4" /> }
      <span>{isTestnet ? "Testnet" : "Live"}</span>
    </Badge>
  )

}


export function AppHeader() {
  const { isMobile } = useSidebar();
  const pathname = usePathname();
  const title = getTitleFromPathname(pathname);

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
      {isMobile && <SidebarTrigger />}
      <div className="flex-1">
        <h1 className="text-lg font-semibold">{title}</h1>
      </div>
      <div className="flex items-center gap-4">
        <EnvironmentIndicator />
        <Button variant="ghost" size="icon" className="rounded-full">
          <Bell className="h-5 w-5" />
          <span className="sr-only">Toggle notifications</span>
        </Button>
         <Button asChild variant="outline" size="icon" className="rounded-full">
           <Link href="/">
              <Settings className="h-5 w-5" />
              <span className="sr-only">Settings</span>
           </Link>
        </Button>
      </div>
    </header>
  );
}
