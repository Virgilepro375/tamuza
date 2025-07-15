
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
import { Plus, Edit, Trash2, Search, Settings } from 'lucide-react';
import { useMenuItems } from '@/hooks/useMenuItems';
import { useCategories } from '@/hooks/useCategories';
import { ImageUpload } from '@/components/ImageUpload';
import { CategoryManager } from '@/components/CategoryManager';
import { toast } from 'sonner';

export function RestaurantMenu() {
  const { id } = useParams();
  const { menuItems, loading, error, addMenuItem, updateMenuItem, deleteMenuItem } = useMenuItems(id || '');
  const { categories } = useCategories();
  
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

  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleAddItem = async () => {
    try {
      if (!newItem.name || !newItem.price || !newItem.category) {
        toast.error('Veuillez remplir tous les champs obligatoires');
        return;
      }

      if (!id) {
        toast.error('ID du restaurant manquant');
        return;
      }

      await addMenuItem({
        name: newItem.name,
        description: newItem.description || null,
        price: parseFloat(newItem.price),
        category: newItem.category,
        image_url: newItem.image_url || null,
        is_available: true,
        restaurant_id: id
      });

      toast.success('Plat ajouté avec succès');
      setIsAddingItem(false);
      setNewItem({ name: '', description: '', price: '', category: '', image_url: '' });
    } catch (error) {
      console.error('Error adding item:', error);
      toast.error('Erreur lors de l\'ajout du plat');
    }
  };

  const handleUpdateItem = async (id: string, updates: any) => {
    try {
      await updateMenuItem(id, updates);
      toast.success('Plat mis à jour avec succès');
      setEditingItem(null);
    } catch (error) {
      console.error('Error updating item:', error);
      toast.error('Erreur lors de la mise à jour du plat');
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce plat ?')) {
      try {
        await deleteMenuItem(id);
        toast.success('Plat supprimé avec succès');
      } catch (error) {
        console.error('Error deleting item:', error);
        toast.error('Erreur lors de la suppression du plat');
      }
    }
  };

  const toggleAvailability = async (item: any) => {
    try {
      await updateMenuItem(item.id, { is_available: !item.is_available });
      toast.success(`Plat ${item.is_available ? 'désactivé' : 'activé'} avec succès`);
    } catch (error) {
      console.error('Error toggling availability:', error);
      toast.error('Erreur lors de la mise à jour de la disponibilité');
    }
  };

  // Grouper les éléments par catégorie pour les statistiques
  const categoriesWithCount = categories.map(category => ({
    name: category.name,
    count: menuItems.filter(item => item.category === category.name).length
  }));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-delivery-orange mx-auto"></div>
          <p className="mt-2 text-gray-600">Chargement du menu...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center text-red-600">
          <p>Erreur lors du chargement du menu</p>
          <p className="text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="menu" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="menu">Gestion du Menu</TabsTrigger>
          <TabsTrigger value="categories">
            <Settings className="h-4 w-4 mr-2" />
            Catégories
          </TabsTrigger>
        </TabsList>

        <TabsContent value="categories">
          <CategoryManager />
        </TabsContent>

        <TabsContent value="menu" className="space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold">Gestion du Menu</h2>
              <p className="text-gray-600">Gérez vos plats et leur disponibilité</p>
            </div>
            <Dialog open={isAddingItem} onOpenChange={setIsAddingItem}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter un plat
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Ajouter un plat</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="itemName">Nom du plat *</Label>
                    <Input 
                      id="itemName" 
                      placeholder="Ex: Pizza Margherita"
                      value={newItem.name}
                      onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="itemDescription">Description</Label>
                    <Textarea 
                      id="itemDescription" 
                      placeholder="Description du plat..."
                      value={newItem.description}
                      onChange={(e) => setNewItem({...newItem, description: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="itemPrice">Prix (FCFA) *</Label>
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
                    <Label htmlFor="itemCategory">Catégorie *</Label>
                    <Select value={newItem.category} onValueChange={(value) => setNewItem({...newItem, category: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner une catégorie" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.id} value={category.name}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Image du plat</Label>
                    <ImageUpload
                      value={newItem.image_url}
                      onChange={(url) => setNewItem({...newItem, image_url: url})}
                      bucketName="restaurant-images"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setIsAddingItem(false)}>
                      Annuler
                    </Button>
                    <Button onClick={handleAddItem}>
                      Ajouter
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Categories Statistics */}
          {categoriesWithCount.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Catégories</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {categoriesWithCount.map((category) => (
                    <div key={category.name} className="p-4 border rounded-lg hover:bg-gray-50">
                      <h3 className="font-medium">{category.name}</h3>
                      <p className="text-sm text-gray-600">{category.count} plats</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Rechercher un plat..."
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
                Tous
              </Button>
              {categories.map((category) => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.name ? 'default' : 'outline'}
                  onClick={() => setSelectedCategory(category.name)}
                >
                  {category.name}
                </Button>
              ))}
            </div>
          </div>

          {/* Menu Items */}
          <div className="space-y-4">
            {filteredItems.length > 0 ? (
              filteredItems.map((item) => (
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
                            <p className="text-gray-600 text-sm mb-2">{item.description || 'Aucune description'}</p>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-lg">{item.price.toLocaleString()} FCFA</span>
                              <Badge variant="secondary">{item.category}</Badge>
                              <Badge 
                                variant={item.is_available ? 'default' : 'destructive'}
                                className="cursor-pointer"
                                onClick={() => toggleAvailability(item)}
                              >
                                {item.is_available ? 'Disponible' : 'Indisponible'}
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
              ))
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <p className="text-gray-500 mb-4">Aucun plat trouvé</p>
                  <Button onClick={() => setIsAddingItem(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Ajouter votre premier plat
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
