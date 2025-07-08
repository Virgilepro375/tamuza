
import React, { useState } from 'react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import {
  Package,
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  Upload
} from 'lucide-react';

interface Category {
  id: number;
  name: string;
  restaurants: number;
  active: boolean;
  image: string;
}

const AdminCategories = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [isEditingCategory, setIsEditingCategory] = useState(false);
  const [isViewingCategory, setIsViewingCategory] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [categoryName, setCategoryName] = useState('');
  const [categoryImage, setCategoryImage] = useState<File | null>(null);
  const [categoryImagePreview, setCategoryImagePreview] = useState<string>('');
  const { toast } = useToast();

  const [categories, setCategories] = useState<Category[]>([
    { 
      id: 1, 
      name: 'Pizza', 
      restaurants: 12, 
      active: true,
      image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=100&h=100&fit=crop&crop=center'
    },
    { 
      id: 2, 
      name: 'Burger', 
      restaurants: 8, 
      active: true,
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=100&h=100&fit=crop&crop=center'
    },
    { 
      id: 3, 
      name: 'Sushi', 
      restaurants: 5, 
      active: true,
      image: 'https://images.unsplash.com/photo-1553621042-f6e147245754?w=100&h=100&fit=crop&crop=center'
    },
    { 
      id: 4, 
      name: 'Café', 
      restaurants: 6, 
      active: false,
      image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=100&h=100&fit=crop&crop=center'
    },
    { 
      id: 5, 
      name: 'Desserts', 
      restaurants: 15, 
      active: true,
      image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=100&h=100&fit=crop&crop=center'
    },
  ]);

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

  const handleAddCategory = () => {
    if (!categoryName.trim()) {
      toast({
        title: "Erreur",
        description: "Le nom de la catégorie est requis",
        variant: "destructive",
      });
      return;
    }

    const newCategory: Category = {
      id: categories.length + 1,
      name: categoryName,
      restaurants: 0,
      active: true,
      image: categoryImagePreview || 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=100&h=100&fit=crop&crop=center'
    };

    setCategories([...categories, newCategory]);
    setCategoryName('');
    setCategoryImage(null);
    setCategoryImagePreview('');
    setIsAddingCategory(false);
    
    toast({
      title: "Succès",
      description: "Catégorie ajoutée avec succès",
    });
  };

  const handleEditCategory = () => {
    if (!selectedCategory || !categoryName.trim()) return;

    const updatedCategories = categories.map(cat =>
      cat.id === selectedCategory.id
        ? {
            ...cat,
            name: categoryName,
            image: categoryImagePreview || cat.image
          }
        : cat
    );

    setCategories(updatedCategories);
    setIsEditingCategory(false);
    setSelectedCategory(null);
    setCategoryName('');
    setCategoryImage(null);
    setCategoryImagePreview('');
    
    toast({
      title: "Succès",
      description: "Catégorie modifiée avec succès",
    });
  };

  const handleToggleStatus = (categoryId: number) => {
    const updatedCategories = categories.map(cat =>
      cat.id === categoryId ? { ...cat, active: !cat.active } : cat
    );
    setCategories(updatedCategories);
    
    toast({
      title: "Succès",
      description: "Statut de la catégorie mis à jour",
    });
  };

  const handleDeleteCategory = (categoryId: number) => {
    const updatedCategories = categories.filter(cat => cat.id !== categoryId);
    setCategories(updatedCategories);
    
    toast({
      title: "Succès",
      description: "Catégorie supprimée avec succès",
    });
  };

  const handleViewCategory = (category: Category) => {
    setSelectedCategory(category);
    setIsViewingCategory(true);
  };

  const handleEditClick = (category: Category) => {
    setSelectedCategory(category);
    setCategoryName(category.name);
    setCategoryImagePreview(category.image);
    setIsEditingCategory(true);
  };

  const resetForm = () => {
    setCategoryName('');
    setCategoryImage(null);
    setCategoryImagePreview('');
    setSelectedCategory(null);
  };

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
                      >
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
                      <div className="w-12 h-12 rounded-lg overflow-hidden">
                        <img 
                          src={category.image} 
                          alt={category.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <h3 className="font-semibold">{category.name}</h3>
                        <p className="text-sm text-gray-600">
                          {category.restaurants} restaurants
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant={category.active ? "default" : "secondary"}
                        size="sm"
                        onClick={() => handleToggleStatus(category.id)}
                        className={category.active ? "bg-green-600 hover:bg-green-700" : ""}
                      >
                        {category.active ? "Actif" : "Inactif"}
                      </Button>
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
                <img
                  src={selectedCategory.image}
                  alt={selectedCategory.name}
                  className="w-32 h-32 object-cover rounded-lg mx-auto"
                />
              </div>
              <div className="space-y-2">
                <div>
                  <Label>Nom</Label>
                  <p className="font-semibold">{selectedCategory.name}</p>
                </div>
                <div>
                  <Label>Restaurants</Label>
                  <p>{selectedCategory.restaurants} restaurants</p>
                </div>
                <div>
                  <Label>Statut</Label>
                  <Badge variant={selectedCategory.active ? "default" : "secondary"}>
                    {selectedCategory.active ? "Actif" : "Inactif"}
                  </Badge>
                </div>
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
              >
                Annuler
              </Button>
              <Button onClick={handleEditCategory}>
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
