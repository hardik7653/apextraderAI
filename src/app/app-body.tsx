
'use client';

import { usePathname } from 'next/navigation';
import { AppSidebar } from '@/components/layout/sidebar';
import { AppHeader } from '@/components/layout/header';
import { SidebarProvider } from '@/components/ui/sidebar';

export function AppBody({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const showSidebarAndHeader = pathname !== '/';

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        {showSidebarAndHeader && <AppSidebar />}
        <div className="flex flex-1 flex-col">
          {showSidebarAndHeader && <AppHeader />}
          <main className="flex-1 overflow-y-auto">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
