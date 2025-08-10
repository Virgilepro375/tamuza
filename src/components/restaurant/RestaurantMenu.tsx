
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { useMenuItems } from '@/hooks/useMenuItems';
import { useRestaurantCategories } from '@/hooks/useRestaurantCategories';
import { ImageUpload } from '@/components/ImageUpload';
import { RestaurantMenuCategories } from '@/components/restaurant/RestaurantMenuCategories';
import { RestaurantStatusToggle } from '@/components/restaurant/RestaurantStatusToggle';
import { useLanguage } from '@/hooks/useLanguage';
import { toast } from 'sonner';

export function RestaurantMenu() {
  const { id } = useParams();
  const { t } = useLanguage();
  const { menuItems, loading, error, addMenuItem, updateMenuItem, deleteMenuItem } = useMenuItems(id || '');
  const { categories } = useRestaurantCategories();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  
  const [newItem, setNewItem] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    image_url: ''
  });

  // Grouper les éléments par catégorie
  const groupedItems = menuItems.reduce((acc, item) => {
    const categoryName = item.category || t('menu.others');
    if (!acc[categoryName]) {
      acc[categoryName] = [];
    }
    acc[categoryName].push(item);
    return acc;
  }, {} as Record<string, typeof menuItems>);

  const handleAddItem = async () => {
    try {
      if (!newItem.name || !newItem.price) {
        toast.error(t('menu.fillRequired'));
        return;
      }

      if (!id) {
        toast.error(t('menu.restaurantIdMissing'));
        return;
      }

      await addMenuItem({
        name: newItem.name,
        description: newItem.description || undefined,
        price: parseFloat(newItem.price),
        category: newItem.category || undefined,
        image_url: newItem.image_url || undefined,
        is_available: true,
        restaurant_id: id
      });

      toast.success(t('menu.dishAdded'));
      setIsAddingItem(false);
      setNewItem({ name: '', description: '', price: '', category: '', image_url: '' });
    } catch (error) {
      console.error('Error adding item:', error);
      toast.error(t('menu.addError'));
    }
  };

  const handleUpdateItem = async (id: string, updates: any) => {
    try {
      await updateMenuItem(id, updates);
      toast.success(t('menu.dishUpdated'));
      setEditingItem(null);
    } catch (error) {
      console.error('Error updating item:', error);
      toast.error(t('menu.updateError'));
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (window.confirm(t('menu.deleteConfirm'))) {
      try {
        await deleteMenuItem(id);
        toast.success(t('menu.dishDeleted'));
      } catch (error) {
        console.error('Error deleting item:', error);
        toast.error(t('menu.deleteError'));
      }
    }
  };

  const toggleAvailability = async (item: any) => {
    try {
      await updateMenuItem(item.id, { is_available: !item.is_available });
      toast.success(item.is_available ? t('menu.dishDeactivated') : t('menu.dishActivated'));
    } catch (error) {
      console.error('Error toggling availability:', error);
      toast.error(t('menu.availabilityError'));
    }
  };

  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Get unique categories from menu items
  const menuCategories = Array.from(new Set(menuItems.map(item => item.category).filter(Boolean)));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-delivery-orange mx-auto"></div>
          <p className="mt-2 text-gray-600">{t('menu.loading')}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center text-red-600">
          <p>{t('common.error')}</p>
          <p className="text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="menu" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="status">{t('restaurant.status')}</TabsTrigger>
          <TabsTrigger value="menu">{t('restaurant.menu')}</TabsTrigger>
          <TabsTrigger value="categories">{t('admin.categories')}</TabsTrigger>
        </TabsList>

        <TabsContent value="status">
          <RestaurantStatusToggle 
            restaurantId={id || ''}
          />
        </TabsContent>

        <TabsContent value="categories">
          <RestaurantMenuCategories restaurantId={id || ''} />
        </TabsContent>

        <TabsContent value="menu" className="space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold">{t('menu.manage')}</h2>
              <p className="text-gray-600">{t('menu.manageDesc')}</p>
            </div>
            <Dialog open={isAddingItem} onOpenChange={setIsAddingItem}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  {t('menu.addDish')}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>{t('menu.addDish')}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="itemName">{t('menu.dishName')} *</Label>
                    <Input 
                      id="itemName" 
                      placeholder="Ex: Pizza Margherita"
                      value={newItem.name}
                      onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="itemDescription">{t('menu.dishDescription')}</Label>
                    <Textarea 
                      id="itemDescription" 
                      placeholder={t('menu.description') + '...'}
                      value={newItem.description}
                      onChange={(e) => setNewItem({...newItem, description: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="itemPrice">{t('menu.dishPrice')} (FCFA) *</Label>
                    <Input 
                      id="itemPrice" 
                      type="number" 
                      step="0.01" 
                      placeholder="2500"
                      value={newItem.price}
                      onChange={(e) => setNewItem({...newItem, price: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="itemCategory">{t('menu.dishCategory')}</Label>
                    <Input 
                      id="itemCategory" 
                      placeholder="Ex: Platos principales"
                      value={newItem.category}
                      onChange={(e) => setNewItem({...newItem, category: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label>{t('menu.dishImage')}</Label>
                    <ImageUpload
                      value={newItem.image_url}
                      onChange={(url) => setNewItem({...newItem, image_url: url})}
                      bucketName="restaurant-images"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setIsAddingItem(false)}>
                      {t('common.cancel')}
                    </Button>
                    <Button onClick={handleAddItem}>
                      {t('menu.addDish')}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder={t('menu.searchDish')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button
                variant={selectedCategory === 'all' ? 'default' : 'outline'}
                onClick={() => setSelectedCategory('all')}
              >
                {t('restaurants.all')}
              </Button>
              {menuCategories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? 'default' : 'outline'}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>

          {/* Menu Items organized by category */}
          <div className="space-y-6">
            {menuCategories.map((category) => {
              const categoryItems = filteredItems.filter(item => item.category === category);
              if (categoryItems.length === 0) return null;
              
              return (
                <div key={category}>
                  <h3 className="text-xl font-semibold mb-4">{category}</h3>
                  <div className="space-y-4">
                    {categoryItems.map((item) => (
                      <Card key={item.id}>
                        <CardContent className="p-6">
                          <div className="flex items-center gap-4">
                            <img
                              src={item.image_url || '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png'}
                              alt={item.name}
                              className="w-20 h-20 object-cover rounded-lg"
                            />
                            <div className="flex-1">
                              <div className="flex items-start justify-between">
                                <div>
                                  <h3 className="font-semibold text-lg">{item.name}</h3>
                                  <p className="text-gray-600 text-sm mb-2">{item.description || t('menu.description')}</p>
                                  <div className="flex items-center gap-2">
                                    <span className="font-bold text-lg">{item.price.toLocaleString()} FCFA</span>
                                    <Badge 
                                      variant={item.is_available ? 'default' : 'destructive'}
                                      className="cursor-pointer"
                                      onClick={() => toggleAvailability(item)}
                                    >
                                      {item.is_available ? t('menu.available') : t('menu.unavailable')}
                                    </Badge>
                                  </div>
                                </div>
                                <div className="flex gap-2">
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    onClick={() => setEditingItem(item)}
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    onClick={() => handleDeleteItem(item.id)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Items without category */}
            {(() => {
              const uncategorizedItems = filteredItems.filter(item => !item.category);
              if (uncategorizedItems.length === 0) return null;
              
              return (
                <div>
                  <h3 className="text-xl font-semibold mb-4">{t('menu.others')}</h3>
                  <div className="space-y-4">
                    {uncategorizedItems.map((item) => (
                      <Card key={item.id}>
                        <CardContent className="p-6">
                          <div className="flex items-center gap-4">
                            <img
                              src={item.image_url || '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png'}
                              alt={item.name}
                              className="w-20 h-20 object-cover rounded-lg"
                            />
                            <div className="flex-1">
                              <div className="flex items-start justify-between">
                                <div>
                                  <h3 className="font-semibold text-lg">{item.name}</h3>
                                  <p className="text-gray-600 text-sm mb-2">{item.description || t('menu.description')}</p>
                                  <div className="flex items-center gap-2">
                                    <span className="font-bold text-lg">{item.price.toLocaleString()} FCFA</span>
                                    <Badge 
                                      variant={item.is_available ? 'default' : 'destructive'}
                                      className="cursor-pointer"
                                      onClick={() => toggleAvailability(item)}
                                    >
                                      {item.is_available ? t('menu.available') : t('menu.unavailable')}
                                    </Badge>
                                  </div>
                                </div>
                                <div className="flex gap-2">
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    onClick={() => setEditingItem(item)}
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    onClick={() => handleDeleteItem(item.id)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>

          {filteredItems.length === 0 && (
            <Card>
              <CardContent className="p-12 text-center">
                <p className="text-gray-500 mb-4">{t('menu.noDishes')}</p>
                <Button onClick={() => setIsAddingItem(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  {t('menu.addFirstDish')}
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
