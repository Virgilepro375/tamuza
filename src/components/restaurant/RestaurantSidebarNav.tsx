
import React from 'react';
import { NavLink } from 'react-router-dom';
import { BarChart3, Utensils, ShoppingCart, Star, Settings, FileText, Tags } from 'lucide-react';

interface Props {
  activeTab: string;
  onChange: (tab: string) => void;
}

const items = [
  { key: 'overview', label: 'Aperçu', icon: BarChart3 },
  { key: 'menu', label: 'Menu', icon: Utensils },
  { key: 'categories', label: 'Catégories', icon: Tags },
  { key: 'orders', label: 'Commandes', icon: ShoppingCart },
  { key: 'reviews', label: 'Avis', icon: Star },
  { key: 'reports', label: 'Rapports', icon: FileText },
  { key: 'profile', label: 'Profil', icon: Settings },
];

export function RestaurantSidebarNav({ activeTab, onChange }: Props) {
  return (
    <aside aria-label="Navigation du restaurant" className="sticky top-4">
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
          </button>
        ))}
      </nav>
    </aside>
  );
}
