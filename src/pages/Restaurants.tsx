
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Clock, Star, ChefHat, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useRestaurants } from '@/hooks/useRestaurants';
import { useCategories } from '@/hooks/useCategories';

const Restaurants = () => {
  const { restaurants, loading, error } = useRestaurants();
  const { categories } = useCategories();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center mb-6">
          <Link to="/">
            <Button variant="outline" className="mr-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour à l'accueil
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">Tous les restaurants</h1>
        </div>

        {/* Filtres par catégorie */}
        {categories.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Filtrer par catégorie</h2>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="cursor-pointer hover:bg-primary hover:text-primary-foreground">
                Tous
              </Badge>
              {categories.map((category) => (
                <Badge 
                  key={category.id} 
                  variant="outline" 
                  className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                >
                  {category.name}
                </Badge>
              ))}
            </div>
          </div>
        )}
        
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="overflow-hidden animate-pulse">
                <div className="h-48 bg-gray-200"></div>
                <CardContent className="p-6">
                  <div className="h-6 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded mb-4"></div>
                  <div className="flex justify-between items-center">
                    <div className="h-4 bg-gray-200 rounded w-20"></div>
                    <div className="h-4 bg-gray-200 rounded w-16"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <div className="text-red-500 mb-4">
              <ChefHat className="h-16 w-16 mx-auto mb-4" />
              <h2 className="text-2xl font-semibold">Erreur de chargement</h2>
              <p className="text-gray-600">{error}</p>
            </div>
          </div>
        ) : restaurants.length === 0 ? (
          <div className="text-center py-20">
            <ChefHat className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold mb-4">Aucun restaurant disponible</h2>
            <p className="text-gray-600">Les restaurants apparaîtront ici une fois qu'ils seront ajoutés à la plateforme</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {restaurants.map((restaurant) => {
              // Find the category for this restaurant
              const restaurantCategory = categories.find(cat => cat.id === restaurant.category_id);
              
              return (
                <Link key={restaurant.id} to={`/restaurant/${restaurant.id}`} className="group">
                  <Card className="overflow-hidden hover:shadow-lg transition-all group-hover:scale-105">
                    <div className="h-48 bg-gradient-to-r from-delivery-orange to-orange-400 relative">
                      {restaurant.image_url ? (
                        <img
                          src={restaurant.image_url}
                          alt={restaurant.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ChefHat className="h-16 w-16 text-white" />
                        </div>
                      )}
                      <Badge className="absolute top-4 left-4 bg-white text-delivery-orange">
                        {restaurantCategory?.name || 'Restaurant'}
                      </Badge>
                      {restaurant.is_open ? (
                        <Badge className="absolute top-4 right-4 bg-green-500 text-white">
                          Ouvert
                        </Badge>
                      ) : (
                        <Badge className="absolute top-4 right-4 bg-red-500 text-white">
                          Fermé
                        </Badge>
                      )}
                    </div>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-semibold mb-2">{restaurant.name}</h3>
                      <p className="text-gray-600 mb-4 line-clamp-2">{restaurant.description}</p>
                      
                      {restaurant.address && (
                        <div className="flex items-center text-sm text-gray-600 mb-2">
                          <MapPin className="h-4 w-4 mr-1" />
                          {restaurant.address}
                        </div>
                      )}
                      
                      <div className="flex justify-between items-center text-sm text-gray-600">
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 mr-1" />
                          {restaurant.delivery_time || 30} min
                        </div>
                        <div className="flex items-center">
                          <Star className="h-4 w-4 mr-1 fill-yellow-400 text-yellow-400" />
                          4.5
                        </div>
                        <div className="text-delivery-orange font-semibold">
                          {restaurant.delivery_fee || 0} FCFA
                        </div>
                      </div>
                      
                      {restaurant.minimum_order && (
                        <div className="mt-2 text-xs text-gray-500">
                          Commande minimum: {restaurant.minimum_order} FCFA
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Restaurants;
