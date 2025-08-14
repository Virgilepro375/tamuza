
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Settings, Tags } from 'lucide-react';
import { MenuItemForm } from './menu/MenuItemForm';
import { MenuSidebar } from './menu/MenuSidebar';
import { useMenuItems } from '@/hooks/useMenuItems';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';

export function RestaurantMenu() {
  const [activeMenuItem, setActiveMenuItem] = useState<any>(null);
  const [isAddingItem, setIsAddingItem] = useState(false);
  const { user } = useAuth();
  const { t } = useLanguage();
  const { menuItems, loading } = useMenuItems(user?.id || '');

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-delivery-orange"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                {t('menu.managementTitle')}
              </CardTitle>
              <p className="text-sm text-gray-600 mt-1">
                {t('menu.managementSubtitle')}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-3">
              <Tags className="h-5 w-5 text-blue-600" />
              <div>
                <h4 className="font-medium text-blue-900">Gestion des catégories</h4>
                <p className="text-sm text-blue-700">
                  Utilisez l'onglet "Catégories" dans la navigation pour gérer vos catégories de menu.
                </p>
              </div>
            </div>
          </div>

          <Tabs defaultValue="items" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="items">Plats du menu</TabsTrigger>
              <TabsTrigger value="settings">Paramètres</TabsTrigger>
            </TabsList>

            <TabsContent value="items" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Vos plats</h3>
                <Button onClick={() => setIsAddingItem(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter un plat
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {menuItems.map((item) => (
                  <Card key={item.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <img
                          src={item.image_url || '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png'}
                          alt={item.name}
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                        <div className="flex-1">
                          <h4 className="font-semibold">{item.name}</h4>
                          <p className="text-sm text-gray-600 mb-2">
                            {item.description || 'Aucune description'}
                          </p>
                          <p className="font-semibold text-delivery-orange">
                            {item.price}€
                          </p>
                          <div className="flex gap-2 mt-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => setActiveMenuItem(item)}
                            >
                              Modifier
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {menuItems.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-gray-500 mb-4">Aucun plat créé</p>
                  <Button onClick={() => setIsAddingItem(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Créer votre premier plat
                  </Button>
                </div>
              )}
            </TabsContent>

            <TabsContent value="settings" className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Paramètres du menu</h3>
                <p className="text-gray-600">
                  Les paramètres du menu seront disponibles prochainement.
                </p>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Menu Item Form Dialog */}
      {(isAddingItem || activeMenuItem) && (
        <MenuItemForm
          isOpen={true}
          onClose={() => {
            setIsAddingItem(false);
            setActiveMenuItem(null);
          }}
          onSubmit={() => {}}
          formData={{
            name: '',
            description: '',
            price: '',
            restaurant_category_id: '',
            image_url: ''
          }}
          onFormChange={() => {}}
          categories={[]}
        />
      )}
    </div>
  );
}
