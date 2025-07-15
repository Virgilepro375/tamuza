
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';
import { ImageUpload } from '@/components/ImageUpload';
import { toast } from 'sonner';

export function CategoryManager() {
  const { categories, isLoading, addCategory, updateCategory, deleteCategory } = useCategories();
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  
  const [newCategory, setNewCategory] = useState({
    name: '',
    description: '',
    image_url: ''
  });

  const handleAddCategory = async () => {
    try {
      if (!newCategory.name) {
        toast.error('Le nom de la catégorie est requis');
        return;
      }

      await addCategory({
        name: newCategory.name,
        description: newCategory.description || undefined,
        image_url: newCategory.image_url || undefined
      });

      toast.success('Catégorie ajoutée avec succès');
      setIsAddingCategory(false);
      setNewCategory({ name: '', description: '', image_url: '' });
    } catch (error) {
      console.error('Error adding category:', error);
      toast.error('Erreur lors de l\'ajout de la catégorie');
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
        description: editingCategory.description || undefined,
        image_url: editingCategory.image_url || undefined
      });

      toast.success('Catégorie modifiée avec succès');
      setEditingCategory(null);
    } catch (error) {
      console.error('Error updating category:', error);
      toast.error('Erreur lors de la modification de la catégorie');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette catégorie ?')) {
      try {
        await deleteCategory(id);
        toast.success('Catégorie supprimée avec succès');
      } catch (error) {
        console.error('Error deleting category:', error);
        toast.error('Erreur lors de la suppression de la catégorie');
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Gestion des Catégories</h3>
          <p className="text-gray-600">Créez et gérez vos catégories de plats</p>
        </div>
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
                <Label>Image de la catégorie</Label>
                <ImageUpload
                  value={newCategory.image_url}
                  onChange={(url) => setNewCategory({...newCategory, image_url: url})}
                  bucketName="category-images"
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

      {/* Categories List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((category) => (
          <Card key={category.id}>
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <img
                  src={category.image_url || '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png'}
                  alt={category.name}
                  className="w-16 h-16 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <h4 className="font-semibold">{category.name}</h4>
                  <p className="text-sm text-gray-600 mb-2">
                    {category.description || 'Aucune description'}
                  </p>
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
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {categories.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-gray-500 mb-4">Aucune catégorie créée</p>
            <Button onClick={() => setIsAddingCategory(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Créer votre première catégorie
            </Button>
          </CardContent>
        </Card>
      )}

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
                <Label>Image de la catégorie</Label>
                <ImageUpload
                  value={editingCategory.image_url || ''}
                  onChange={(url) => setEditingCategory({...editingCategory, image_url: url})}
                  bucketName="category-images"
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
    </div>
  );
}
