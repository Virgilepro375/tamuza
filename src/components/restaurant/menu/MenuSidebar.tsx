
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Utensils, Grid3X3, Info } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';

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
  const { t } = useLanguage();

  return (
    <div className="w-64 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Utensils className="h-5 w-5" />
            Gestionar menú
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <h4 className="font-medium text-sm">Acciones rápidas</h4>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full justify-start"
              onClick={onAddItem}
            >
              <Plus className="h-4 w-4 mr-2" />
              Añadir plato
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full justify-start"
              onClick={onAddCategory}
            >
              <Grid3X3 className="h-4 w-4 mr-2" />
              Añadir categoría
            </Button>
          </div>
          
          <div className="space-y-2 mt-4">
            <h4 className="font-medium text-sm">Estadísticas</h4>
            <div className="text-sm text-gray-600">
              <p>Total de platos: {menuItemsCount}</p>
              <p>Categorías: {categoriesCount}</p>
            </div>
          </div>
          
          <div className="space-y-2 mt-4">
            <h4 className="font-medium text-sm flex items-center gap-1">
              <Info className="h-3 w-3" />
              Consejos
            </h4>
            <div className="text-xs text-gray-500">
              <p>• Añade imágenes atractivas a tus platos</p>
              <p>• Mantén los precios actualizados</p>
              <p>• Organiza tu menú por categorías</p>
              <p>• Desactiva platos no disponibles</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
