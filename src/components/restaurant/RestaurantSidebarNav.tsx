import React from 'react';
import { NavLink, useParams } from 'react-router-dom';
import { BarChart3, Utensils, ShoppingCart, Star, Settings, FileText } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { useRestaurantOrderNotifications } from '@/hooks/useRestaurantOrderNotifications';
import { Badge } from '@/components/ui/badge';

interface Props {
  activeTab: string;
  onChange: (tab: string) => void;
}

export function RestaurantSidebarNav({ activeTab, onChange }: Props) {
  const { t } = useLanguage();
  const { restaurantId } = useParams();
  const { pendingOrdersCount, loading, error } = useRestaurantOrderNotifications(restaurantId);
  
  // Debug logging
  console.log('🎛️ RestaurantSidebarNav - Restaurant ID:', restaurantId);
  console.log('🔢 RestaurantSidebarNav - Pending count:', pendingOrdersCount);
  console.log('⏳ RestaurantSidebarNav - Loading:', loading);
  console.log('❌ RestaurantSidebarNav - Error:', error);
  
  const items = [
    { key: 'overview', label: t('restaurant.sidebar.overview'), icon: BarChart3 },
    { key: 'menu', label: t('restaurant.sidebar.menu'), icon: Utensils },
    { key: 'orders', label: t('restaurant.sidebar.orders'), icon: ShoppingCart },
    { key: 'reviews', label: t('restaurant.sidebar.reviews'), icon: Star },
    { key: 'reports', label: t('restaurant.sidebar.reports'), icon: FileText },
    { key: 'profile', label: t('restaurant.sidebar.profile'), icon: Settings },
  ];
  return (
    <aside aria-label={t('restaurant.sidebar.navigation') || "Restaurant navigation"} className="sticky top-4">
      <nav className="space-y-1">
        {items.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => onChange(key)}
            className={`w-full flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors ${
              activeTab === key
                ? 'bg-muted text-primary font-medium'
                : 'hover:bg-muted/50'
            }`}
            aria-current={activeTab === key ? 'page' : undefined}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
            {key === 'orders' && pendingOrdersCount > 0 && (
              <Badge variant="destructive" className="ml-auto text-xs">
                {pendingOrdersCount}
              </Badge>
            )}
          </button>
        ))}
      </nav>
    </aside>
  );
}
