
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Edit, Trash2, GripVertical } from 'lucide-react';
import { useRestaurantMenuCategories } from '@/hooks/useRestaurantMenuCategories';
import { toast } from 'sonner';

interface RestaurantMenuCategoriesProps {
  restaurantId: string;
}

export function RestaurantMenuCategories({ restaurantId }: RestaurantMenuCategoriesProps) {
  const { categories, isLoading, addCategory, updateCategory, deleteCategory } = useRestaurantMenuCategories(restaurantId);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  
  const [newCategory, setNewCategory] = useState({
    name: '',
    description: ''
  });

  const handleAddCategory = async () => {
    if (!newCategory.name.trim()) {
      toast.error('Le nom de la catégorie est requis');
      return;
    }

    try {
      setSubmitting(true);
      console.log('Ajout de catégorie de menu:', newCategory);
      
      await addCategory({
        name: newCategory.name.trim(),
        description: newCategory.description.trim() || undefined
      });
      
      toast.success('Catégorie de menu ajoutée avec succès');
      setIsAddingCategory(false);
      setNewCategory({ name: '', description: '' });
    } catch (error) {
      console.error('Erreur détaillée lors de l\'ajout:', error);
      toast.error('Erreur lors de l\'ajout de la catégorie de menu');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateCategory = async () => {
    if (!editingCategory || !editingCategory.name.trim()) {
      toast.error('Le nom de la catégorie est requis');
      return;
    }

    try {
      setSubmitting(true);
      await updateCategory(editingCategory.id, {
        name: editingCategory.name.trim(),
        description: editingCategory.description?.trim() || undefined
      });

      toast.success('Catégorie de menu modifiée avec succès');
      setEditingCategory(null);
    } catch (error) {
      console.error('Erreur lors de la modification:', error);
      toast.error('Erreur lors de la modification de la catégorie de menu');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette catégorie de menu ?')) {
      try {
        await deleteCategory(id);
        toast.success('Catégorie de menu supprimée avec succès');
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        toast.error('Erreur lors de la suppression de la catégorie de menu');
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
    <div className="flex gap-6">
      {/* Sidebar */}
      <div className="w-64 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Gestion des Catégories</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Actions rapides</h4>
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full justify-start"
                onClick={() => setIsAddingCategory(true)}
              >
                <Plus className="h-4 w-4 mr-2" />
                Nouvelle catégorie
              </Button>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Statistiques</h4>
              <div className="text-sm text-gray-600">
                <p>Total catégories: {categories.length}</p>
                <p>Catégories actives: {categories.filter(c => c.is_active).length}</p>
              </div>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Conseils</h4>
              <div className="text-xs text-gray-500">
                <p>• Utilisez des noms clairs et courts</p>
                <p>• Organisez par type de plat</p>
                <p>• Ajoutez des descriptions utiles</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="flex-1">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Catégories du Menu</CardTitle>
                <p className="text-sm text-gray-600 mt-1">
                  Gérez les catégories de votre menu restaurant
                </p>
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
                    <DialogTitle>Ajouter une catégorie de menu</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="categoryName">Nom de la catégorie *</Label>
                      <Input 
                        id="categoryName" 
                        placeholder="Ex: Plats principaux"
                        value={newCategory.name}
                        onChange={(e) => setNewCategory({...newCategory, name: e.target.value})}
                        disabled={submitting}
                      />
                    </div>
                    <div>
                      <Label htmlFor="categoryDescription">Description</Label>
                      <Textarea 
                        id="categoryDescription" 
                        placeholder="Description de la catégorie..."
                        value={newCategory.description}
                        onChange={(e) => setNewCategory({...newCategory, description: e.target.value})}
                        disabled={submitting}
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="outline" 
                        onClick={() => setIsAddingCategory(false)}
                        disabled={submitting}
                      >
                        Annuler
                      </Button>
                      <Button 
                        onClick={handleAddCategory}
                        disabled={submitting || !newCategory.name.trim()}
                      >
                        {submitting ? 'Ajout...' : 'Ajouter'}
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
                <div key={category.id} className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50">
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
                <p className="text-gray-500 mb-4">Aucune catégorie de menu créée</p>
                <Button onClick={() => setIsAddingCategory(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Créer votre première catégorie
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Edit Category Dialog */}
      {editingCategory && (
        <Dialog open={!!editingCategory} onOpenChange={() => setEditingCategory(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Modifier la catégorie de menu</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="editCategoryName">Nom de la catégorie *</Label>
                <Input 
                  id="editCategoryName" 
                  value={editingCategory.name}
                  onChange={(e) => setEditingCategory({...editingCategory, name: e.target.value})}
                  disabled={submitting}
                />
              </div>
              <div>
                <Label htmlFor="editCategoryDescription">Description</Label>
                <Textarea 
                  id="editCategoryDescription" 
                  value={editingCategory.description || ''}
                  onChange={(e) => setEditingCategory({...editingCategory, description: e.target.value})}
                  disabled={submitting}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => setEditingCategory(null)}
                  disabled={submitting}
                >
                  Annuler
                </Button>
                <Button 
                  onClick={handleUpdateCategory}
                  disabled={submitting || !editingCategory.name.trim()}
                >
                  {submitting ? 'Modification...' : 'Modifier'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
