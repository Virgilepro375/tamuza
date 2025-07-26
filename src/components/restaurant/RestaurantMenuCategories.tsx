
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Edit, Trash2, GripVertical } from 'lucide-react';
import { useRestaurantCategories } from '@/hooks/useRestaurantCategories';
import { toast } from 'sonner';

interface RestaurantMenuCategoriesProps {
  restaurantId: string;
}

export function RestaurantMenuCategories({ restaurantId }: RestaurantMenuCategoriesProps) {
  const { categories, isLoading, addCategory, updateCategory, deleteCategory } = useRestaurantCategories(restaurantId);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  
  const [newCategory, setNewCategory] = useState({
    name: '',
    description: '',
    display_order: categories.length + 1
  });

  const handleAddCategory = async () => {
    try {
      if (!newCategory.name) {
        toast.error('Le nom de la catégorie est requis');
        return;
      }

      await addCategory(newCategory);
      toast.success('Catégorie ajoutée avec succès');
      setIsAddingCategory(false);
      setNewCategory({ name: '', description: '', display_order: categories.length + 2 });
    } catch (error) {
      console.error('Error adding category:', error);
    }
  };

  const handleUpdateCategory = async () => {
    try {
      if (!editingCategory || !editingCategory.name) {
        toast.error('Le nom de la catégorie est requis');
        return;
      }

      await updateCategory(editingCategory.id, {
        name: editingCategory.name,
        description: editingCategory.description,
        display_order: editingCategory.display_order
      });

      toast.success('Catégorie modifiée avec succès');
      setEditingCategory(null);
    } catch (error) {
      console.error('Error updating category:', error);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette catégorie ?')) {
      try {
        await deleteCategory(id);
        toast.success('Catégorie supprimée avec succès');
      } catch (error) {
        console.error('Error deleting category:', error);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-delivery-orange"></div>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Catégories de Menu</CardTitle>
          <Dialog open={isAddingCategory} onOpenChange={setIsAddingCategory}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Ajouter une catégorie
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Ajouter une catégorie</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="categoryName">Nom de la catégorie *</Label>
                  <Input 
                    id="categoryName" 
                    placeholder="Ex: Plats principaux"
                    value={newCategory.name}
                    onChange={(e) => setNewCategory({...newCategory, name: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="categoryDescription">Description</Label>
                  <Textarea 
                    id="categoryDescription" 
                    placeholder="Description de la catégorie..."
                    value={newCategory.description}
                    onChange={(e) => setNewCategory({...newCategory, description: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="displayOrder">Ordre d'affichage</Label>
                  <Input 
                    id="displayOrder" 
                    type="number"
                    value={newCategory.display_order}
                    onChange={(e) => setNewCategory({...newCategory, display_order: parseInt(e.target.value)})}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setIsAddingCategory(false)}>
                    Annuler
                  </Button>
                  <Button onClick={handleAddCategory}>
                    Ajouter
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {categories.map((category) => (
            <div key={category.id} className="flex items-center gap-3 p-3 border rounded-lg">
              <GripVertical className="h-4 w-4 text-gray-400" />
              <div className="flex-1">
                <h4 className="font-medium">{category.name}</h4>
                <p className="text-sm text-gray-600">
                  {category.description || 'Aucune description'}
                </p>
              </div>
              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => setEditingCategory({...category})}
                >
                  <Edit className="h-3 w-3" />
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => handleDeleteCategory(category.id)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {categories.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">Aucune catégorie créée</p>
            <Button onClick={() => setIsAddingCategory(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Créer votre première catégorie
            </Button>
          </div>
        )}
      </CardContent>

      {/* Edit Category Dialog */}
      {editingCategory && (
        <Dialog open={!!editingCategory} onOpenChange={() => setEditingCategory(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Modifier la catégorie</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="editCategoryName">Nom de la catégorie *</Label>
                <Input 
                  id="editCategoryName" 
                  value={editingCategory.name}
                  onChange={(e) => setEditingCategory({...editingCategory, name: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="editCategoryDescription">Description</Label>
                <Textarea 
                  id="editCategoryDescription" 
                  value={editingCategory.description || ''}
                  onChange={(e) => setEditingCategory({...editingCategory, description: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="editDisplayOrder">Ordre d'affichage</Label>
                <Input 
                  id="editDisplayOrder" 
                  type="number"
                  value={editingCategory.display_order || 0}
                  onChange={(e) => setEditingCategory({...editingCategory, display_order: parseInt(e.target.value)})}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setEditingCategory(null)}>
                  Annuler
                </Button>
                <Button onClick={handleUpdateCategory}>
                  Modifier
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </Card>
  );
}
