
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Utensils, Grid3X3, Info } from 'lucide-react';

interface MenuSidebarProps {
  menuItemsCount: number;
  categoriesCount: number;
  onAddItem: () => void;
  onAddCategory: () => void;
}

export function MenuSidebar({ 
  menuItemsCount, 
  categoriesCount, 
  onAddItem, 
  onAddCategory 
}: MenuSidebarProps) {
  return (
    <div className="w-64 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Utensils className="h-5 w-5" />
            Gestion du Menu
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <h4 className="font-medium text-sm">Actions rapides</h4>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full justify-start"
              onClick={onAddItem}
            >
              <Plus className="h-4 w-4 mr-2" />
              Nouveau plat
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full justify-start"
              onClick={onAddCategory}
            >
              <Grid3X3 className="h-4 w-4 mr-2" />
              Nouvelle catégorie
            </Button>
          </div>
          
          <div className="space-y-2">
            <h4 className="font-medium text-sm">Statistiques</h4>
            <div className="text-sm text-gray-600">
              <p>Total plats: {menuItemsCount}</p>
              <p>Catégories: {categoriesCount}</p>
            </div>
          </div>
          
          <div className="space-y-2">
            <h4 className="font-medium text-sm flex items-center gap-1">
              <Info className="h-3 w-3" />
              Conseils
            </h4>
            <div className="text-xs text-gray-500">
              <p>• Utilisez des photos attrayantes</p>
              <p>• Descriptions claires et détaillées</p>
              <p>• Organisez par catégories</p>
              <p>• Mettez à jour les prix régulièrement</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
