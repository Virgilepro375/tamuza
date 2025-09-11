
import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, MoreHorizontal, Edit, Trash2, Eye } from 'lucide-react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { RestaurantForm } from '@/components/RestaurantForm';
import { SimpleRestaurantForm } from '@/components/SimpleRestaurantForm';
import { RestaurantStatsModal } from '@/components/RestaurantStatsModal';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useCategories } from '@/hooks/useCategories';
import { useNavigate } from 'react-router-dom';

interface Restaurant {
  id: string;
  name: string;
  address: string;
  phone: string | null;
  email: string | null;
  is_open: boolean;
  delivery_fee: number;
  delivery_time: number;
  category_id: string;
  categories?: {
    name: string;
  };
  image_url: string | null;
  description: string | null;
  minimum_order: number;
  owner_id: string | null;
}

const AdminRestaurants = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingRestaurant, setEditingRestaurant] = useState<Restaurant | null>(null);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [restaurantToDelete, setRestaurantToDelete] = useState<string | null>(null);
  const { categories } = useCategories();
  const navigate = useNavigate();

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('restaurants')
        .select(`
          *,
          categories (
            name
          )
        `)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching restaurants:', error);
        throw error;
      }

      console.log('Fetched restaurants:', data?.length || 0, 'restaurants');
      setRestaurants(data || []);
    } catch (error) {
      console.error('Error fetching restaurants:', error);
      toast.error('Erreur lors du chargement des restaurants');
    } finally {
      setLoading(false);
    }
  };

  const handleView = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant);
    setShowStatsModal(true);
  };

  const handleEdit = (restaurant: Restaurant) => {
    setEditingRestaurant(restaurant);
    setShowForm(true);
  };

  const handleDeleteClick = (restaurantId: string) => {
    setRestaurantToDelete(restaurantId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!restaurantToDelete) return;

    try {
      const { error } = await supabase
        .from('restaurants')
        .delete()
        .eq('id', restaurantToDelete);

      if (error) throw error;
      
      toast.success('Restaurant supprimé avec succès');
      fetchRestaurants();
    } catch (error) {
      console.error('Error deleting restaurant:', error);
      toast.error('Erreur lors de la suppression du restaurant');
    } finally {
      setDeleteDialogOpen(false);
      setRestaurantToDelete(null);
    }
  };

  const handleFormSuccess = async () => {
    await fetchRestaurants();
    setShowForm(false);
    setEditingRestaurant(null);
  };

  const filteredRestaurants = restaurants.filter(restaurant =>
    restaurant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    restaurant.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      
      <main className="flex-1 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Restaurants</h1>
              <p className="text-gray-600">Gérez tous les restaurants de la plateforme</p>
            </div>
            <Button
              onClick={() => {
                setEditingRestaurant(null);
                setShowForm(true);
              }}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Ajouter un restaurant
            </Button>
          </div>

          {/* Search and Filters */}
          <div className="flex gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Rechercher un restaurant..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              Filtres
            </Button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total</p>
                    <p className="text-2xl font-bold">{restaurants.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Ouverts</p>
                    <p className="text-2xl font-bold text-green-600">
                      {restaurants.filter(r => r.is_open).length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Fermés</p>
                    <p className="text-2xl font-bold text-red-600">
                      {restaurants.filter(r => !r.is_open).length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Nouveaux ce mois</p>
                    <p className="text-2xl font-bold text-blue-600">0</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Restaurants Table */}
          <Card>
            <CardHeader>
              <CardTitle>Liste des restaurants</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">
                  <p>Chargement des restaurants...</p>
                </div>
              ) : filteredRestaurants.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">Aucun restaurant trouvé</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-4">Restaurant</th>
                        <th className="text-left p-4">Catégorie</th>
                        <th className="text-left p-4">Adresse</th>
                        <th className="text-left p-4">Statut</th>
                        <th className="text-left p-4">Livraison</th>
                        <th className="text-right p-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRestaurants.map((restaurant) => (
                        <tr key={restaurant.id} className="border-b hover:bg-gray-50">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center">
                                {restaurant.image_url ? (
                                  <img 
                                    src={restaurant.image_url} 
                                    alt={restaurant.name}
                                    className="w-full h-full object-cover rounded-lg"
                                  />
                                ) : (
                                  <span className="text-gray-500">R</span>
                                )}
                              </div>
                              <div>
                                <p className="font-medium">{restaurant.name}</p>
                                <p className="text-sm text-gray-600">{restaurant.phone}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <Badge variant="secondary">
                              {restaurant.categories?.name || 'Non défini'}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <p className="text-sm">{restaurant.address}</p>
                          </td>
                          <td className="p-4">
                            <Badge variant={restaurant.is_open ? "default" : "secondary"}>
                              {restaurant.is_open ? 'Ouvert' : 'Fermé'}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <p className="text-sm">{restaurant.delivery_fee} FCFA • {restaurant.delivery_time}min</p>
                          </td>
                          <td className="p-4 text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleView(restaurant)}>
                                  <Eye className="h-4 w-4 mr-2" />
                                  Voir statistiques
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleEdit(restaurant)}>
                                  <Edit className="h-4 w-4 mr-2" />
                                  Modifier
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => handleDeleteClick(restaurant.id)}
                                  className="text-red-600"
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Supprimer
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      {showForm && !editingRestaurant && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl max-h-[90vh] overflow-y-auto">
            <SimpleRestaurantForm
              categories={categories}
              onSuccess={handleFormSuccess}
              onCancel={() => setShowForm(false)}
            />
          </div>
        </div>
      )}

      {editingRestaurant && (
        <RestaurantForm
          open={showForm}
          onClose={() => {
            setShowForm(false);
            setEditingRestaurant(null);
          }}
          onSubmit={handleFormSuccess}
          restaurant={editingRestaurant}
          isEditing={true}
        />
      )}

      {selectedRestaurant && (
        <RestaurantStatsModal
          open={showStatsModal}
          onClose={() => {
            setShowStatsModal(false);
            setSelectedRestaurant(null);
          }}
          restaurantId={selectedRestaurant.id}
          restaurantName={selectedRestaurant.name}
        />
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer le restaurant</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer ce restaurant ? Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminRestaurants;
