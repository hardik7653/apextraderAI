
'use client';

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { ApexTraderLogo } from '@/components/icons';
import {
  LayoutDashboard,
  Signal,
  BrainCircuit,
  Bell,
  Settings,
} from 'lucide-react';
import { usePathname } from 'next/navigation';

export function AppSidebar() {
  const pathname = usePathname();

  const menuItems = [
    {
      href: '/',
      icon: LayoutDashboard,
      label: 'Dashboard',
      isActive: pathname === '/',
    },
    {
      href: '/signals',
      icon: Signal,
      label: 'Trading Signals',
      isActive: pathname === '/signals',
    },
    {
      href: '/performance',
      icon: BrainCircuit,
      label: 'Model Performance',
      isActive: pathname === '/performance',
    },
    {
      href: '/alerts',
      icon: Bell,
      label: 'Alerts',
      isActive: pathname === '/alerts',
    },
  ];

  return (
    <Sidebar variant="sidebar" collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-2 p-2">
          <ApexTraderLogo className="size-8" />
          <span className="text-lg font-semibold text-sidebar-foreground">
            ApexTraderAI
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.label}>
              <SidebarMenuButton
                href={item.href}
                isActive={item.isActive}
                tooltip={item.label}
              >
                <item.icon />
                <span>{item.label}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton href="/settings" tooltip="Settings" isActive={pathname === '/settings'}>
              <Settings />
              <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
