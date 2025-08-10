
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { useMenuItems } from '@/hooks/useMenuItems';
import { useRestaurantCategories } from '@/hooks/useRestaurantCategories';
import { ImageUpload } from '@/components/ImageUpload';
import { RestaurantMenuCategories } from '@/components/restaurant/RestaurantMenuCategories';
import { RestaurantStatusToggle } from '@/components/restaurant/RestaurantStatusToggle';
import { toast } from 'sonner';

export function RestaurantMenu() {
  const { id } = useParams();
  const { menuItems, loading, error, addMenuItem, updateMenuItem, deleteMenuItem } = useMenuItems(id || '');
  const { categories } = useRestaurantCategories();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  
  const [newItem, setNewItem] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    image_url: ''
  });

  const handleAddItem = async () => {
    try {
      if (!newItem.name || !newItem.price) {
        toast.error('Le nom et le prix du plat sont obligatoires');
        return;
      }

      if (!id) {
        toast.error('ID du restaurant manquant');
        return;
      }

      setSubmitting(true);

      await addMenuItem({
        name: newItem.name,
        description: newItem.description || undefined,
        price: parseFloat(newItem.price),
        category: newItem.category || undefined,
        image_url: newItem.image_url || undefined,
        is_available: true,
        restaurant_id: id
      });

      toast.success('Plat ajouté avec succès');
      setIsAddingItem(false);
      setNewItem({ name: '', description: '', price: '', category: '', image_url: '' });
    } catch (error) {
      console.error('Erreur lors de l\'ajout du plat:', error);
      toast.error('Erreur lors de l\'ajout du plat');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateItem = async () => {
    if (!editingItem) return;
    
    try {
      setSubmitting(true);
      await updateMenuItem(editingItem.id, editingItem);
      toast.success('Plat modifié avec succès');
      setEditingItem(null);
    } catch (error) {
      console.error('Erreur lors de la modification:', error);
      toast.error('Erreur lors de la modification du plat');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce plat ?')) {
      try {
        await deleteMenuItem(itemId);
        toast.success('Plat supprimé avec succès');
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        toast.error('Erreur lors de la suppression du plat');
      }
    }
  };

  const toggleAvailability = async (item: any) => {
    try {
      await updateMenuItem(item.id, { is_available: !item.is_available });
      toast.success(item.is_available ? 'Plat désactivé' : 'Plat activé');
    } catch (error) {
      console.error('Erreur lors du changement de disponibilité:', error);
      toast.error('Erreur lors du changement de disponibilité');
    }
  };

  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const menuCategories = Array.from(new Set(menuItems.map(item => item.category).filter(Boolean)));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-gray-600">Chargement du menu...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center text-red-600">
          <p>Erreur de chargement</p>
          <p className="text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="menu" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="status">Statut du Restaurant</TabsTrigger>
          <TabsTrigger value="menu">Gestion du Menu</TabsTrigger>
          <TabsTrigger value="categories">Catégories</TabsTrigger>
        </TabsList>

        <TabsContent value="status">
          <RestaurantStatusToggle restaurantId={id || ''} />
        </TabsContent>

        <TabsContent value="categories">
          <RestaurantMenuCategories restaurantId={id || ''} />
        </TabsContent>

        <TabsContent value="menu" className="space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold">Gestion du Menu</h2>
              <p className="text-gray-600">Gérez les plats de votre restaurant</p>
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
                      disabled={submitting}
                    />
                  </div>
                  <div>
                    <Label htmlFor="itemDescription">Description</Label>
                    <Textarea 
                      id="itemDescription" 
                      placeholder="Description du plat..."
                      value={newItem.description}
                      onChange={(e) => setNewItem({...newItem, description: e.target.value})}
                      disabled={submitting}
                    />
                  </div>
                  <div>
                    <Label htmlFor="itemPrice">Prix (FCFA) *</Label>
                    <Input 
                      id="itemPrice" 
                      type="number" 
                      step="1" 
                      placeholder="2500"
                      value={newItem.price}
                      onChange={(e) => setNewItem({...newItem, price: e.target.value})}
                      disabled={submitting}
                    />
                  </div>
                  <div>
                    <Label htmlFor="itemCategory">Catégorie</Label>
                    <Input 
                      id="itemCategory" 
                      placeholder="Ex: Plats principaux"
                      value={newItem.category}
                      onChange={(e) => setNewItem({...newItem, category: e.target.value})}
                      disabled={submitting}
                    />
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
                    <Button 
                      variant="outline" 
                      onClick={() => setIsAddingItem(false)}
                      disabled={submitting}
                    >
                      Annuler
                    </Button>
                    <Button 
                      onClick={handleAddItem}
                      disabled={submitting || !newItem.name || !newItem.price}
                    >
                      {submitting ? 'Ajout...' : 'Ajouter'}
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
                                  <p className="text-gray-600 text-sm mb-2">{item.description || 'Aucune description'}</p>
                                  <div className="flex items-center gap-2">
                                    <span className="font-bold text-lg">{item.price.toLocaleString()} FCFA</span>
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
                                    onClick={() => setEditingItem({...item})}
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
                  <h3 className="text-xl font-semibold mb-4">Autres</h3>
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
                                  <p className="text-gray-600 text-sm mb-2">{item.description || 'Aucune description'}</p>
                                  <div className="flex items-center gap-2">
                                    <span className="font-bold text-lg">{item.price.toLocaleString()} FCFA</span>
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
                                    onClick={() => setEditingItem({...item})}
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
                <p className="text-gray-500 mb-4">Aucun plat trouvé</p>
                <Button onClick={() => setIsAddingItem(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter votre premier plat
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Edit Item Dialog */}
          {editingItem && (
            <Dialog open={!!editingItem} onOpenChange={() => setEditingItem(null)}>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Modifier le plat</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="editItemName">Nom du plat *</Label>
                    <Input 
                      id="editItemName" 
                      value={editingItem.name}
                      onChange={(e) => setEditingItem({...editingItem, name: e.target.value})}
                      disabled={submitting}
                    />
                  </div>
                  <div>
                    <Label htmlFor="editItemDescription">Description</Label>
                    <Textarea 
                      id="editItemDescription" 
                      value={editingItem.description || ''}
                      onChange={(e) => setEditingItem({...editingItem, description: e.target.value})}
                      disabled={submitting}
                    />
                  </div>
                  <div>
                    <Label htmlFor="editItemPrice">Prix (FCFA) *</Label>
                    <Input 
                      id="editItemPrice" 
                      type="number" 
                      step="1" 
                      value={editingItem.price}
                      onChange={(e) => setEditingItem({...editingItem, price: parseFloat(e.target.value)})}
                      disabled={submitting}
                    />
                  </div>
                  <div>
                    <Label htmlFor="editItemCategory">Catégorie</Label>
                    <Input 
                      id="editItemCategory" 
                      value={editingItem.category || ''}
                      onChange={(e) => setEditingItem({...editingItem, category: e.target.value})}
                      disabled={submitting}
                    />
                  </div>
                  <div>
                    <Label>Image du plat</Label>
                    <ImageUpload
                      value={editingItem.image_url || ''}
                      onChange={(url) => setEditingItem({...editingItem, image_url: url})}
                      bucketName="restaurant-images"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button 
                      variant="outline" 
                      onClick={() => setEditingItem(null)}
                      disabled={submitting}
                    >
                      Annuler
                    </Button>
                    <Button 
                      onClick={handleUpdateItem}
                      disabled={submitting || !editingItem.name || !editingItem.price}
                    >
                      {submitting ? 'Modification...' : 'Modifier'}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
