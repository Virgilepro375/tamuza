
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, Star, Utensils, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface Restaurant {
  id: string;
  name: string;
  address: string;
  image_url: string | null;
  delivery_fee: number;
  delivery_time: number;
  is_open: boolean;
  categories?: {
    name: string;
  };
}

interface Category {
  id: string;
  name: string;
  image_url: string | null;
  restaurant_count?: number;
}

const Index = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Récupérer les restaurants
      const { data: restaurantsData, error: restaurantsError } = await supabase
        .from('restaurants')
        .select(`
          *,
          categories (
            name
          )
        `)
        .eq('is_open', true)
        .limit(6);

      if (restaurantsError) throw restaurantsError;

      // Récupérer les catégories avec le nombre de restaurants
      const { data: categoriesData, error: categoriesError } = await supabase
        .from('categories')
        .select('*')
        .limit(6);

      if (categoriesError) throw categoriesError;

      // Compter les restaurants par catégorie
      const categoriesWithCount = await Promise.all(
        (categoriesData || []).map(async (category) => {
          const { count } = await supabase
            .from('restaurants')
            .select('*', { count: 'exact', head: true })
            .eq('category_id', category.id)
            .eq('is_open', true);
          
          return { ...category, restaurant_count: count || 0 };
        })
      );

      setRestaurants(restaurantsData || []);
      setCategories(categoriesWithCount);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      {/* Hero Section with gradient */}
      <div className="hero-gradient text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">
              Livraison de nourriture à Yaoundé
            </h1>
            <p className="text-xl mb-8">
              Commandez vos plats préférés et faites-vous livrer en moins de 30 minutes
            </p>
            
            {/* Search Bar */}
            <div className="max-w-md mx-auto mb-8">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Rechercher un restaurant ou un plat..."
                  className="pl-10 bg-white text-gray-900"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/restaurants">
                <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                  <Utensils className="mr-2 h-5 w-5" />
                  Voir tous les restaurants
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-8">Catégories populaires</h2>
        {loading ? (
          <div className="text-center py-8">
            <p>Chargement des catégories...</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category) => (
              <Link 
                key={category.id} 
                to={`/restaurants?category=${category.name.toLowerCase()}`}
                className="block"
              >
                <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                  <CardContent className="p-4 text-center">
                    <div className="w-16 h-16 mx-auto mb-3 rounded-full overflow-hidden bg-gray-100">
                      {category.image_url ? (
                        <img 
                          src={category.image_url} 
                          alt={category.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl">
                          🍽️
                        </div>
                      )}
                    </div>
                    <h3 className="font-semibold text-gray-900 text-sm">{category.name}</h3>
                    <p className="text-xs text-gray-500">{category.restaurant_count} restaurants</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Featured Restaurants */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Restaurants populaires</h2>
          <Link to="/restaurants">
            <Button variant="outline">Voir tout</Button>
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <p>Chargement des restaurants...</p>
          </div>
        ) : restaurants.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">Aucun restaurant disponible pour le moment</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {restaurants.map((restaurant) => (
              <Link key={restaurant.id} to={`/restaurant/${restaurant.id}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                  <div className="relative">
                    {restaurant.image_url ? (
                      <img
                        src={restaurant.image_url}
                        alt={restaurant.name}
                        className="w-full h-48 object-cover rounded-t-lg"
                      />
                    ) : (
                      <div className="w-full h-48 bg-gray-200 rounded-t-lg flex items-center justify-center">
                        <Utensils className="h-16 w-16 text-gray-400" />
                      </div>
                    )}
                    <Badge className={`absolute top-2 right-2 ${restaurant.is_open ? 'bg-green-500' : 'bg-red-500'}`}>
                      {restaurant.is_open ? 'Ouvert' : 'Fermé'}
                    </Badge>
                  </div>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{restaurant.name}</CardTitle>
                        <CardDescription className="flex items-center mt-1">
                          <MapPin className="h-4 w-4 mr-1" />
                          {restaurant.address}
                        </CardDescription>
                      </div>
                      <div className="flex items-center">
                        <Star className="h-4 w-4 text-yellow-400 mr-1" />
                        <span className="text-sm font-medium">4.5</span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between items-center text-sm text-gray-600 mb-4">
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {restaurant.delivery_time}min
                      </div>
                      <div>Livraison: {restaurant.delivery_fee} FCFA</div>
                    </div>
                    <Badge variant="secondary">
                      {restaurant.categories?.name || 'Non catégorisé'}
                    </Badge>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Index;
