
import React from 'react';
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { Store, Menu, Settings, Users, BarChart3 } from 'lucide-react';

interface RestaurantFormSidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

const menuItems = [
  { id: 'basic', label: 'Informations de base', icon: Store },
  { id: 'menu', label: 'Menu', icon: Menu },
  { id: 'settings', label: 'Paramètres', icon: Settings },
  { id: 'staff', label: 'Personnel', icon: Users },
  { id: 'analytics', label: 'Statistiques', icon: BarChart3 },
];

export const RestaurantFormSidebar: React.FC<RestaurantFormSidebarProps> = ({
  activeSection,
  onSectionChange,
}) => {
  return (
    <Sidebar className="w-64">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Configuration Restaurant</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton 
                      onClick={() => onSectionChange(item.id)}
                      className={`w-full justify-start ${
                        activeSection === item.id ? 'bg-primary text-primary-foreground' : ''
                      }`}
                    >
                      <Icon className="mr-2 h-4 w-4" />
                      {item.label}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
};
