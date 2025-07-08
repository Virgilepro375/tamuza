
import React, { useState } from 'react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { RestaurantForm } from '@/components/RestaurantForm';
import { RestaurantFilters } from '@/components/RestaurantFilters';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  Search, 
  Star, 
  MapPin, 
  Clock,
  Edit,
  Trash2,
  Eye
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const AdminRestaurants = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState<any>(null);
  const [filters, setFilters] = useState({
    categories: [] as string[],
    status: [] as string[]
  });

  const [restaurants, setRestaurants] = useState([
    {
      id: 1,
      name: 'Chez Mario',
      category: 'Italien',
      address: '123 Rue de la Paix, Paris',
      rating: 4.5,
      orders: 156,
      revenue: '2,450€',
      status: 'active',
      deliveryTime: '25-35 min',
      image: '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png',
      username: 'mario_resto',
      password: '••••••••'
    },
    {
      id: 2,
      name: 'Sushi Express',
      category: 'Japonais',
      address: '456 Avenue des Champs, Paris',
      rating: 4.3,
      orders: 89,
      revenue: '1,890€',
      status: 'active',
      deliveryTime: '30-40 min',
      image: '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png',
      username: 'sushi_express',
      password: '••••••••'
    },
    {
      id: 3,
      name: 'Burger House',
      category: 'Fast Food',
      address: '789 Boulevard Saint-Germain, Paris',
      rating: 4.1,
      orders: 234,
      revenue: '3,120€',
      status: 'pending',
      deliveryTime: '20-30 min',
      image: '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png',
      username: 'burger_house',
      password: '••••••••'
    }
  ]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800">Actif</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">En attente</Badge>;
      case 'inactive':
        return <Badge className="bg-red-100 text-red-800">Inactif</Badge>;
      default:
        return <Badge variant="secondary">Inconnu</Badge>;
    }
  };

  const filteredRestaurants = restaurants.filter(restaurant => {
    const matchesSearch = restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         restaurant.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         restaurant.address.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = filters.categories.length === 0 || 
                           filters.categories.includes(restaurant.category);
    
    const matchesStatus = filters.status.length === 0 || 
                         filters.status.includes(restaurant.status);

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleAddRestaurant = (data: any) => {
    const newRestaurant = {
      id: restaurants.length + 1,
      ...data,
      rating: 0,
      orders: 0,
      revenue: '0€',
      deliveryTime: '30-40 min',
      status: 'pending'
    };
    setRestaurants([...restaurants, newRestaurant]);
    console.log('Nouveau restaurant ajouté:', newRestaurant);
  };

  const handleEditRestaurant = (data: any) => {
    setRestaurants(restaurants.map(r => 
      r.id === selectedRestaurant.id ? { ...r, ...data } : r
    ));
    console.log('Restaurant modifié:', data);
  };

  const handleDeleteRestaurant = (id: number) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce restaurant ?')) {
      setRestaurants(restaurants.filter(r => r.id !== id));
      console.log('Restaurant supprimé:', id);
    }
  };

  const handleViewDetails = (restaurant: any) => {
    setSelectedRestaurant(restaurant);
    setShowDetailsDialog(true);
  };

  const handleEditClick = (restaurant: any) => {
    setSelectedRestaurant(restaurant);
    setShowEditForm(true);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-gray-900">Restaurants</h1>
              <Button 
                className="bg-delivery-orange hover:bg-delivery-orange-hover"
                onClick={() => setShowAddForm(true)}
              >
                <Plus className="h-4 w-4 mr-2" />
                Ajouter un restaurant
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="p-6">
          {/* Filters and Search */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Rechercher par nom, catégorie ou adresse..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <RestaurantFilters onFiltersChange={setFilters} />
              </div>
            </CardContent>
          </Card>

          {/* Stats Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">{filteredRestaurants.length}</p>
                  <p className="text-sm text-gray-600">Total restaurants</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">
                    {filteredRestaurants.filter(r => r.status === 'active').length}
                  </p>
                  <p className="text-sm text-gray-600">Actifs</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-yellow-600">
                    {filteredRestaurants.filter(r => r.status === 'pending').length}
                  </p>
                  <p className="text-sm text-gray-600">En attente</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">4.3</p>
                  <p className="text-sm text-gray-600">Note moyenne</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Restaurants List */}
          <Card>
            <CardHeader>
              <CardTitle>Liste des restaurants</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredRestaurants.map((restaurant) => (
                  <div key={restaurant.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <img
                          src={restaurant.image}
                          alt={restaurant.name}
                          className="w-16 h-16 rounded-lg object-cover"
                        />
                        <div>
                          <h3 className="font-semibold text-lg">{restaurant.name}</h3>
                          <p className="text-gray-600 text-sm">{restaurant.category}</p>
                          <div className="flex items-center text-gray-500 text-sm mt-1">
                            <MapPin className="h-3 w-3 mr-1" />
                            {restaurant.address}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-6">
                        <div className="text-center">
                          <div className="flex items-center">
                            <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                            <span className="font-medium">{restaurant.rating}</span>
                          </div>
                          <p className="text-xs text-gray-500">Note</p>
                        </div>
                        
                        <div className="text-center">
                          <p className="font-medium">{restaurant.orders}</p>
                          <p className="text-xs text-gray-500">Commandes</p>
                        </div>
                        
                        <div className="text-center">
                          <p className="font-medium text-green-600">{restaurant.revenue}</p>
                          <p className="text-xs text-gray-500">Revenus</p>
                        </div>
                        
                        <div className="text-center">
                          <div className="flex items-center">
                            <Clock className="h-3 w-3 mr-1" />
                            <span className="text-sm">{restaurant.deliveryTime}</span>
                          </div>
                          <p className="text-xs text-gray-500">Livraison</p>
                        </div>
                        
                        <div className="text-center">
                          {getStatusBadge(restaurant.status)}
                        </div>
                        
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              •••
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-white border shadow-lg">
                            <DropdownMenuItem onClick={() => handleViewDetails(restaurant)}>
                              <Eye className="h-4 w-4 mr-2" />
                              Voir détails
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEditClick(restaurant)}>
                              <Edit className="h-4 w-4 mr-2" />
                              Modifier
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-red-600"
                              onClick={() => handleDeleteRestaurant(restaurant.id)}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Supprimer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </div>
                ))}
                {filteredRestaurants.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    Aucun restaurant trouvé avec les filtres sélectionnés.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </main>
      </div>

      {/* Add Restaurant Dialog */}
      <RestaurantForm
        open={showAddForm}
        onClose={() => setShowAddForm(false)}
        onSubmit={handleAddRestaurant}
      />

      {/* Edit Restaurant Dialog */}
      <RestaurantForm
        open={showEditForm}
        onClose={() => setShowEditForm(false)}
        onSubmit={handleEditRestaurant}
        restaurant={selectedRestaurant}
        isEditing={true}
      />

      {/* Restaurant Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Détails du restaurant</DialogTitle>
          </DialogHeader>
          {selectedRestaurant && (
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <img
                  src={selectedRestaurant.image}
                  alt={selectedRestaurant.name}
                  className="w-20 h-20 rounded-lg object-cover"
                />
                <div>
                  <h3 className="text-lg font-semibold">{selectedRestaurant.name}</h3>
                  <p className="text-gray-600">{selectedRestaurant.category}</p>
                  {getStatusBadge(selectedRestaurant.status)}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="font-medium text-gray-700">Adresse:</label>
                  <p className="text-gray-600">{selectedRestaurant.address}</p>
                </div>
                <div>
                  <label className="font-medium text-gray-700">Nom d'utilisateur:</label>
                  <p className="text-gray-600">{selectedRestaurant.username}</p>
                </div>
                <div>
                  <label className="font-medium text-gray-700">Note:</label>
                  <p className="text-gray-600 flex items-center">
                    <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                    {selectedRestaurant.rating}
                  </p>
                </div>
                <div>
                  <label className="font-medium text-gray-700">Temps de livraison:</label>
                  <p className="text-gray-600">{selectedRestaurant.deliveryTime}</p>
                </div>
                <div>
                  <label className="font-medium text-gray-700">Commandes:</label>
                  <p className="text-gray-600">{selectedRestaurant.orders}</p>
                </div>
                <div>
                  <label className="font-medium text-gray-700">Revenus:</label>
                  <p className="text-green-600 font-medium">{selectedRestaurant.revenue}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminRestaurants;
