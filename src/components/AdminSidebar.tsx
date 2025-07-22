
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
  Bell,
  Languages
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLanguage } from '@/hooks/useLanguage';

const AdminSidebar = () => {
  const location = useLocation();
  const currentPath = location.pathname;
  const { t, language, setLanguage } = useLanguage();

  const menuItems = [
    { title: t('admin.dashboard'), url: '/admin', icon: BarChart3 },
    { title: t('admin.restaurants'), url: '/admin/restaurants', icon: Utensils },
    { title: t('admin.categories'), url: '/admin/categories', icon: Package },
    { title: t('admin.ads'), url: '/admin/ads', icon: Megaphone },
    { title: t('admin.clients'), url: '/admin/clients', icon: Users },
    { title: t('admin.delivery'), url: '/admin/delivery', icon: Truck },
    { title: t('admin.orders'), url: '/admin/orders', icon: ShoppingCart },
    { title: t('admin.support'), url: '/admin/support', icon: HelpCircle },
    { title: t('admin.planning'), url: '/admin/planning', icon: Calendar },
    { title: t('admin.settings'), url: '/admin/settings', icon: Settings },
  ];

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
          <span>← {t('nav.home')}</span>
        </div>
      </div>

      {/* Language Selector */}
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center gap-2 mb-2">
          <Languages className="h-4 w-4" />
          <span className="text-sm font-medium">{t('settings.language')}</span>
        </div>
        <Select value={language} onValueChange={setLanguage}>
          <SelectTrigger className="bg-white/10 border-white/20 text-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="es">Español</SelectItem>
            <SelectItem value="fr">Français</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Search */}
      <div className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Buscar..."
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
                {item.title === t('admin.orders') && (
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
};

export { AdminSidebar };
