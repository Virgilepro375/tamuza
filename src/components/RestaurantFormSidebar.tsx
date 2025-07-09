
import React from 'react';
import { Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { Store, User, MenuSquare } from 'lucide-react';

interface RestaurantFormSidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

export const RestaurantFormSidebar = ({ activeSection, onSectionChange }: RestaurantFormSidebarProps) => {
  const sections = [
    {
      id: 'basic',
      label: 'Informations du restaurant',
      icon: Store,
    },
    {
      id: 'owner',
      label: 'Propriétaire/Manager',
      icon: User,
    },
    {
      id: 'menu',
      label: 'Menu',
      icon: MenuSquare,
    },
  ];

  return (
    <Sidebar className="w-64">
      <SidebarHeader>
        <h2 className="text-lg font-semibold px-4 py-2">Configuration</h2>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <SidebarMenuItem key={section.id}>
                <SidebarMenuButton 
                  onClick={() => onSectionChange(section.id)}
                  isActive={activeSection === section.id}
                  className="w-full justify-start"
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {section.label}
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
};
