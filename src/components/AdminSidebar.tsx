
import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  BarChart3,
  Utensils,
  Package,
  Users,
  Megaphone,
  Truck,
  ShoppingCart,
  Settings,
  HelpCircle,
  Calendar,
  Search,
  Bell
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const menuItems = [
  { title: 'Tableau de bord', url: '/admin', icon: BarChart3 },
  { title: 'Restaurants', url: '/admin/restaurants', icon: Utensils },
  { title: 'Catégories', url: '/admin/categories', icon: Package },
  { title: 'Publicités', url: '/admin/ads', icon: Megaphone },
  { title: 'Clients', url: '/admin/clients', icon: Users },
  { title: 'Livreurs', url: '/admin/delivery', icon: Truck },
  { title: 'Commandes', url: '/admin/orders', icon: ShoppingCart },
  { title: 'Support', url: '/admin/support', icon: HelpCircle },
  { title: 'Planning', url: '/admin/planning', icon: Calendar },
  { title: 'Paramètres', url: '/admin/settings', icon: Settings },
];

export function AdminSidebar() {
  const location = useLocation();
  const currentPath = location.pathname;

  const isActive = (path: string) => {
    if (path === '/admin') {
      return currentPath === '/admin';
    }
    return currentPath.startsWith(path);
  };

  return (
    <div className="w-64 min-h-screen admin-sidebar text-white flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-white/10">
        <h1 className="text-xl font-bold">FoodDelivery Admin</h1>
        <div className="flex items-center mt-4 text-sm text-gray-300">
          <span>← Retour à l'accueil</span>
        </div>
      </div>

      {/* Search */}
      <div className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Rechercher..."
            className="pl-10 bg-white/10 border-white/20 text-white placeholder-gray-400 focus:bg-white/20"
          />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 pb-4">
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.title}>
              <NavLink
                to={item.url}
                className={cn(
                  "flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  isActive(item.url)
                    ? "bg-blue-600 text-white"
                    : "text-gray-300 hover:bg-white/10 hover:text-white"
                )}
              >
                <item.icon className="mr-3 h-4 w-4" />
                {item.title}
                {item.title === 'Commandes' && (
                  <Badge className="ml-auto bg-red-500 text-white text-xs">3</Badge>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* User Info */}
      <div className="p-4 border-t border-white/10">
        <div className="flex items-center">
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-sm font-medium">
            AD
          </div>
          <div className="ml-3 flex-1">
            <p className="text-sm font-medium">Admin User</p>
            <p className="text-xs text-gray-400">admin@fooddelivery.com</p>
          </div>
          <Button size="sm" variant="ghost" className="text-gray-400 hover:text-white">
            <Bell className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
