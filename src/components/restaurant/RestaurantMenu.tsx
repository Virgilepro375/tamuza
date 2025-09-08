
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { useMenuItems } from '@/hooks/useMenuItems';
import { useRestaurantMenuCategories } from '@/hooks/useRestaurantMenuCategories';
import { RestaurantStatusToggle } from '@/components/restaurant/RestaurantStatusToggle';
import { MenuItemForm } from '@/components/restaurant/menu/MenuItemForm';
import { CategoryForm } from '@/components/restaurant/menu/CategoryForm';
import { MenuSidebar } from '@/components/restaurant/menu/MenuSidebar';
import { useLanguage } from '@/hooks/useLanguage';
import { toast } from 'sonner';

export function RestaurantMenu() {
  const { id } = useParams();
  const { t } = useLanguage();
  const { menuItems, loading, error, addMenuItem, updateMenuItem, deleteMenuItem, refetch } = useMenuItems(id || '');
  const { categories: menuCategories, addCategory, updateCategory, deleteCategory, refetch: refetchCategories } = useRestaurantMenuCategories(id || '');
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  
  const [newItem, setNewItem] = useState({
    name: '',
    description: '',
    price: '',
    restaurant_category_id: '',
    image_url: ''
  });

  const handleFormChange = (field: string, value: string) => {
    setNewItem(prev => ({ ...prev, [field]: value }));
  };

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

      setIsSubmitting(true);
      
      await addMenuItem({
        name: newItem.name,
        description: newItem.description || undefined,
        price: parseFloat(newItem.price),
        restaurant_category_id: newItem.restaurant_category_id || undefined,
        image_url: newItem.image_url || undefined,
        is_available: true,
        restaurant_id: id
      });

      toast.success(t('menu.dishAdded'));
      setIsAddingItem(false);
      setNewItem({ name: '', description: '', price: '', restaurant_category_id: '', image_url: '' });
      
      // Refetch data to ensure updates are reflected
      refetch();
      refetchCategories();
    } catch (error) {
      console.error('Error adding item:', error);
      toast.error(t('menu.addError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateItem = async (id: string, updates: any) => {
    try {
      await updateMenuItem(id, updates);
      toast.success(t('menu.dishUpdated'));
      refetch(); // Refetch to ensure updates are reflected
    } catch (error) {
      console.error('Error updating item:', error);
      toast.error(t('menu.updateError'));
    }
  };

  const handleEditItem = (item : any) => {
    setEditingItem(item);
    setNewItem({
      name: item.name,
      description: item.description || '',
      price: item.price.toString(),
      restaurant_category_id: item.restaurant_category_id || '',
      image_url: item.image_url || ''
    });
    setIsAddingItem(true);
  };

  const handleSaveEditItem = async () => {
    if (!editingItem) return;
    
    try {
      if (!newItem.name || !newItem.price) {
        toast.error(t('menu.fillRequired'));
        return;
      }

      setIsSubmitting(true);
      
      await updateMenuItem(editingItem.id, {
        name: newItem.name,
        description: newItem.description || undefined,
        price: parseFloat(newItem.price),
        restaurant_category_id: newItem.restaurant_category_id || undefined,
        image_url: newItem.image_url || undefined,
      });

      toast.success(t('menu.dishUpdated'));
      setIsAddingItem(false);
      setEditingItem(null);
      setNewItem({ name: '', description: '', price: '', restaurant_category_id: '', image_url: '' });
      refetch();
    } catch (error) {
      console.error('Error updating item:', error);
      toast.error(t('menu.updateError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingItem(null);
    setIsAddingItem(false);
    setNewItem({ name: '', description: '', price: '', restaurant_category_id: '', image_url: '' });
  };

  const handleDeleteItem = async (id: string) => {
    if (window.confirm(t('menu.deleteConfirm'))) {
      try {
        await deleteMenuItem(id);
        toast.success(t('menu.dishDeleted'));
        refetch(); // Refetch to ensure updates are reflected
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
      refetch(); // Refetch to ensure updates are reflected
    } catch (error) {
      console.error('Error toggling availability:', error);
      toast.error(t('menu.availabilityError'));
    }
  };

  const handleAddCategory = async (categoryData: { name: string; description?: string }) => {
    try {
      setIsSubmitting(true);
      if (editingCategory) {
        await updateCategory(editingCategory.id, categoryData);
        toast.success(t('menu.categoryUpdated'));
        setEditingCategory(null);
      } else {
        await addCategory(categoryData);
        toast.success(t('menu.categoryAdded'));
      }
      setIsAddingCategory(false);
      refetchCategories();
    } catch (error) {
      console.error('Error with category:', error);
      toast.error(editingCategory ? t('menu.categoryUpdateError') : t('menu.categoryAddError'));
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditCategory = (category: any) => {
    setEditingCategory(category);
    setIsAddingCategory(true);
  };

  const handleDeleteCategory = async (categoryId: string) => {
    if (window.confirm(t('menu.deleteCategoryConfirm'))) {
      try {
        await deleteCategory(categoryId);
        toast.success(t('menu.categoryDeleted'));
        refetchCategories();
      } catch (error) {
        console.error('Error deleting category:', error);
        toast.error(t('menu.categoryDeleteError'));
      }
    }
  };

  const handleCloseCategoryForm = () => {
    setIsAddingCategory(false);
    setEditingCategory(null);
  };

  // Grouper les éléments par catégorie
  const groupedItems = menuItems.reduce((acc, item) => {
    const category = menuCategories.find(cat => cat.id === item.restaurant_category_id);
    const categoryName = category ? category.name : t('menu.others');
    
    if (!acc[categoryName]) {
      acc[categoryName] = [];
    }
    acc[categoryName].push(item);
    return acc;
  }, {} as Record<string, typeof menuItems>);

  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const category = menuCategories.find(cat => cat.id === item.restaurant_category_id);
    const categoryName = category ? category.name : 'others';
    const matchesCategory = selectedCategory === 'all' || categoryName === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categoriesWithItems = Object.keys(groupedItems);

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
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="status">{t('restaurant.status')}</TabsTrigger>
          <TabsTrigger value="menu">{t('restaurant.menu')}</TabsTrigger>
        </TabsList>

        <TabsContent value="status">
          <RestaurantStatusToggle 
            restaurantId={id || ''}
          />
        </TabsContent>

        <TabsContent value="menu" className="space-y-6">
          <div className="flex gap-6">
            {/* Sidebar */}
            <MenuSidebar
              menuItemsCount={menuItems.length}
              categoriesCount={menuCategories.length}
              onAddItem={() => setIsAddingItem(true)}
              onAddCategory={() => setIsAddingCategory(true)}
            />

            {/* Main Content */}
            <div className="flex-1">
              <Card>
                <CardContent className="p-6">
                  {/* Header */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                    <div>
                      <h2 className="text-2xl font-bold">{t('menu.manage')}</h2>
                      <p className="text-gray-600">{t('menu.manageDesc')}</p>
                    </div>
                    <Button onClick={() => setIsAddingItem(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      {t('menu.addDish')}
                    </Button>
                  </div>

                  {/* Search and Filter */}
                  <div className="flex flex-col sm:flex-row gap-4 mb-6">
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
                        size="sm"
                      >
                        {t('restaurants.all')}
                      </Button>
                      {menuCategories.map((category) => (
                        <div key={category.id} className="flex items-center gap-1">
                          <Button
                            variant={selectedCategory === category.name ? 'default' : 'outline'}
                            onClick={() => setSelectedCategory(category.name)}
                            size="sm"
                          >
                            {category.name}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditCategory(category)}
                            className="h-8 w-8 p-0"
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteCategory(category.id)}
                            className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Menu Items organized by category */}
                  <div className="space-y-6">
                    {categoriesWithItems.map((categoryName) => {
                      const categoryItems = groupedItems[categoryName].filter(item => {
                        const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
                        const matchesCategory = selectedCategory === 'all' || categoryName === selectedCategory;
                        return matchesSearch && matchesCategory;
                      });
                      
                      if (categoryItems.length === 0) return null;
                      
                      return (
                        <div key={categoryName}>
                          <h3 className="text-xl font-semibold mb-4">{categoryName}</h3>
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
                                             onClick={() => handleEditItem(item)}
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
                  </div>

                  {filteredItems.length === 0 && (
                    <div className="text-center py-12">
                      <p className="text-gray-500 mb-4">{t('menu.noDishes')}</p>
                      <Button onClick={() => setIsAddingItem(true)}>
                        <Plus className="h-4 w-4 mr-2" />
                        {t('menu.addFirstDish')}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Menu Item Form Modal */}
      <MenuItemForm
        isOpen={isAddingItem}
        onClose={editingItem ? handleCancelEdit : () => setIsAddingItem(false)}
        onSubmit={editingItem ? handleSaveEditItem : handleAddItem}
        formData={newItem}
        onFormChange={handleFormChange}
        categories={menuCategories}
        isSubmitting={isSubmitting}
      />

      {/* Category Form Modal */}
      <CategoryForm
        isOpen={isAddingCategory}
        onClose={handleCloseCategoryForm}
        onSubmit={handleAddCategory}
        isSubmitting={isSubmitting}
        editingCategory={editingCategory}
      />
    </div>
  );
}
