
import React, { useState } from 'react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useCategories } from '@/hooks/useCategories';
import { Category } from '@/types/index';
import {
  Package,
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  Upload,
  Loader2
} from 'lucide-react';

const AdminCategories = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [isEditingCategory, setIsEditingCategory] = useState(false);
  const [isViewingCategory, setIsViewingCategory] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [categoryName, setCategoryName] = useState('');
  const [categoryDescription, setCategoryDescription] = useState('');
  const [categoryImage, setCategoryImage] = useState<File | null>(null);
  const [categoryImagePreview, setCategoryImagePreview] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);

  const { categories, isLoading, addCategory, updateCategory, deleteCategory, uploadCategoryImage } = useCategories();

  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCategoryImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setCategoryImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddCategory = async () => {
    if (!categoryName.trim()) return;

    try {
      setIsUploading(true);
      let image_url = '';

      if (categoryImage) {
        const tempId = Date.now().toString();
        image_url = await uploadCategoryImage(categoryImage, tempId);
      }

      await addCategory({
        name: categoryName,
        description: categoryDescription || undefined,
        image_url: image_url || undefined
      });

      resetForm();
      setIsAddingCategory(false);
    } catch (error) {
      console.error('Erreur lors de l\'ajout:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleEditCategory = async () => {
    if (!selectedCategory || !categoryName.trim()) return;

    try {
      setIsUploading(true);
      let image_url = selectedCategory.image_url;

      if (categoryImage) {
        image_url = await uploadCategoryImage(categoryImage, selectedCategory.id);
      }

      await updateCategory(selectedCategory.id, {
        name: categoryName,
        description: categoryDescription || undefined,
        image_url: image_url || undefined
      });

      resetForm();
      setIsEditingCategory(false);
      setSelectedCategory(null);
    } catch (error) {
      console.error('Erreur lors de la modification:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteCategory = async (categoryId: string) => {
    await deleteCategory(categoryId);
  };

  const handleViewCategory = (category: Category) => {
    setSelectedCategory(category);
    setIsViewingCategory(true);
  };

  const handleEditClick = (category: Category) => {
    setSelectedCategory(category);
    setCategoryName(category.name);
    setCategoryDescription(category.description || '');
    setCategoryImagePreview(category.image_url || '');
    setIsEditingCategory(true);
  };

  const resetForm = () => {
    setCategoryName('');
    setCategoryDescription('');
    setCategoryImage(null);
    setCategoryImagePreview('');
    setSelectedCategory(null);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <AdminSidebar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      
      <div className="flex-1 overflow-auto">
        <header className="bg-white shadow-sm border-b">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-gray-900">Gestion des catégories</h1>
              <Dialog open={isAddingCategory} onOpenChange={(open) => {
                setIsAddingCategory(open);
                if (!open) resetForm();
              }}>
                <DialogTrigger asChild>
                  <Button className="bg-delivery-orange hover:bg-delivery-orange-hover">
                    <Plus className="h-4 w-4 mr-2" />
                    Nouvelle catégorie
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Ajouter une catégorie</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="categoryName">Nom de la catégorie</Label>
                      <Input 
                        id="categoryName" 
                        placeholder="Ex: Pizza"
                        value={categoryName}
                        onChange={(e) => setCategoryName(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="categoryDescription">Description</Label>
                      <Textarea 
                        id="categoryDescription" 
                        placeholder="Description de la catégorie"
                        value={categoryDescription}
                        onChange={(e) => setCategoryDescription(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="categoryImage">Image de la catégorie</Label>
                      <div className="mt-2">
                        <input
                          id="categoryImage"
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => document.getElementById('categoryImage')?.click()}
                          className="w-full"
                          disabled={isUploading}
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Choisir une image
                        </Button>
                      </div>
                      {categoryImagePreview && (
                        <div className="mt-2">
                          <img
                            src={categoryImagePreview}
                            alt="Aperçu"
                            className="w-20 h-20 object-cover rounded-lg"
                          />
                        </div>
                      )}
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="outline" 
                        onClick={() => setIsAddingCategory(false)}
                        disabled={isUploading}
                      >
                        Annuler
                      </Button>
                      <Button onClick={handleAddCategory} disabled={isUploading}>
                        {isUploading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                        Ajouter
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </header>

        <main className="p-6">
          <div className="mb-6">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Rechercher une catégorie..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Package className="h-5 w-5 mr-2" />
                Catégories ({filteredCategories.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredCategories.map((category) => (
                  <div key={category.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-200">
                        {category.image_url ? (
                          <img 
                            src={category.image_url} 
                            alt={category.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="h-6 w-6 text-gray-400" />
                          </div>
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold">{category.name}</h3>
                        {category.description && (
                          <p className="text-sm text-gray-600">{category.description}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleViewCategory(category)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleEditClick(category)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Supprimer la catégorie</AlertDialogTitle>
                            <AlertDialogDescription>
                              Êtes-vous sûr de vouloir supprimer la catégorie "{category.name}" ?
                              Cette action est irréversible.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Annuler</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteCategory(category.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Supprimer
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </main>
      </div>

      {/* Dialog pour voir les détails */}
      <Dialog open={isViewingCategory} onOpenChange={setIsViewingCategory}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Détails de la catégorie</DialogTitle>
          </DialogHeader>
          {selectedCategory && (
            <div className="space-y-4">
              <div className="text-center">
                {selectedCategory.image_url ? (
                  <img
                    src={selectedCategory.image_url}
                    alt={selectedCategory.name}
                    className="w-32 h-32 object-cover rounded-lg mx-auto"
                  />
                ) : (
                  <div className="w-32 h-32 bg-gray-200 rounded-lg mx-auto flex items-center justify-center">
                    <Package className="h-16 w-16 text-gray-400" />
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <div>
                  <Label>Nom</Label>
                  <p className="font-semibold">{selectedCategory.name}</p>
                </div>
                {selectedCategory.description && (
                  <div>
                    <Label>Description</Label>
                    <p>{selectedCategory.description}</p>
                  </div>
                )}
              </div>
              <div className="flex justify-end">
                <Button onClick={() => setIsViewingCategory(false)}>
                  Fermer
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog pour modifier */}
      <Dialog open={isEditingCategory} onOpenChange={(open) => {
        setIsEditingCategory(open);
        if (!open) resetForm();
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Modifier la catégorie</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="editCategoryName">Nom de la catégorie</Label>
              <Input 
                id="editCategoryName" 
                placeholder="Ex: Pizza"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="editCategoryDescription">Description</Label>
              <Textarea 
                id="editCategoryDescription" 
                placeholder="Description de la catégorie"
                value={categoryDescription}
                onChange={(e) => setCategoryDescription(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="editCategoryImage">Image de la catégorie</Label>
              <div className="mt-2">
                <input
                  id="editCategoryImage"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('editCategoryImage')?.click()}
                  className="w-full"
                  disabled={isUploading}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Choisir une image
                </Button>
              </div>
              {categoryImagePreview && (
                <div className="mt-2">
                  <img
                    src={categoryImagePreview}
                    alt="Aperçu"
                    className="w-20 h-20 object-cover rounded-lg"
                  />
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <Button 
                variant="outline" 
                onClick={() => setIsEditingCategory(false)}
                disabled={isUploading}
              >
                Annuler
              </Button>
              <Button onClick={handleEditCategory} disabled={isUploading}>
                {isUploading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Modifier
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminCategories;
