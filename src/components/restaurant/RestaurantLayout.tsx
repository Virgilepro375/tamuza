
import React from 'react';
import { Outlet } from 'react-router-dom';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { RestaurantSidebar } from './RestaurantSidebar';

export function RestaurantLayout() {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <RestaurantSidebar />
        
        <div className="flex-1 flex flex-col">
          <header className="h-14 border-b bg-background px-4 flex items-center gap-4">
            <SidebarTrigger />
            <h1 className="text-lg font-semibold">Gestion du Restaurant</h1>
          </header>
          
          <main className="flex-1 p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
