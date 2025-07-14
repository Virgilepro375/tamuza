
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Star, Clock, MapPin, Plus, Minus, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { Restaurant, MenuItem, Category } from '@/types';

const RestaurantDetail = () => {
  const { id } = useParams();
  const [cart, setCart] = useState<{ [key: string]: number }>({});
  const [selectedCategory, setSelectedCategory] = useState('Entrées');
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchRestaurantData();
    }
  }, [id]);

  const fetchRestaurantData = async () => {
    try {
      setLoading(true);
      
      // Récupérer les données du restaurant
      const { data: restaurantData, error: restaurantError } = await supabase
        .from('restaurants')
        .select(`
          *,
          categories (
            id,
            name,
            description
          )
        `)
        .eq('id', id)
        .single();

      if (restaurantError) {
        console.error('Error fetching restaurant:', restaurantError);
        return;
      }

      setRestaurant(restaurantData);

      // Récupérer les éléments du menu
      const { data: menuData, error: menuError } = await supabase
        .from('menu_items')
        .select('*')
        .eq('restaurant_id', id)
        .eq('is_available', true);

      if (menuError) {
        console.error('Error fetching menu:', menuError);
      } else {
        setMenuItems(menuData || []);
        
        // Grouper par catégorie et définir la première catégorie comme sélectionnée
        const uniqueCategories = Array.from(new Set(menuData?.map(item => item.category).filter(Boolean)));
        if (uniqueCategories.length > 0) {
          setSelectedCategory(uniqueCategories[0] || 'Entrées');
        }
      }

    } catch (error) {
      console.error('Error in fetchRestaurantData:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (itemId: string) => {
    setCart(prev => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + 1
    }));
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => ({
      ...prev,
      [itemId]: Math.max((prev[itemId] || 0) - 1, 0)
    }));
  };

  const getCartTotal = () => {
    return Object.entries(cart).reduce((total, [itemId, quantity]) => {
      const item = menuItems.find(item => item.id === itemId);
      return total + (item ? item.price * quantity : 0);
    }, 0);
  };

  const getCartItemsCount = () => {
    return Object.values(cart).reduce((total, quantity) => total + quantity, 0);
  };

  // Grouper les éléments du menu par catégorie
  const menuCategories = menuItems.reduce((acc, item) => {
    const category = item.category || 'Autres';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(item);
    return acc;
  }, {} as Record<string, MenuItem[]>);

  const categoryNames = Object.keys(menuCategories);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Chargement...</h2>
          <p className="text-gray-600">Récupération des informations du restaurant</p>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Restaurant non trouvé</h2>
          <p className="text-gray-600 mb-4">Le restaurant demandé n'existe pas ou n'est plus disponible.</p>
          <Link to="/">
            <Button>Retour à l'accueil</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Link to="/">
                <Button variant="outline" className="mr-4">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Retour
                </Button>
              </Link>
            </div>
            {getCartItemsCount() > 0 && (
              <Link to="/cart">
                <Button className="bg-delivery-orange hover:bg-delivery-orange-hover">
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Panier ({getCartItemsCount()}) - {getCartTotal().toLocaleString()} FCFA
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Restaurant Info */}
      <div className="bg-white">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="flex items-start space-x-4">
                <img 
                  src={restaurant.image_url || '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png'} 
                  alt={restaurant.name}
                  className="w-32 h-32 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <h1 className="text-3xl font-bold mb-2">{restaurant.name}</h1>
                  <p className="text-gray-600 mb-4">{restaurant.description || 'Restaurant de qualité'}</p>
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                      <span>4.5</span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 text-gray-400 mr-1" />
                      <span>{restaurant.delivery_time || 30} min</span>
                    </div>
                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 text-gray-400 mr-1" />
                      <span className="text-sm">{restaurant.address}</span>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Badge variant="secondary">
                      Livraison {restaurant.delivery_fee?.toLocaleString()} FCFA
                    </Badge>
                    <Badge variant="outline">
                      Commande min. {restaurant.minimum_order?.toLocaleString()} FCFA
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Menu */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {categoryNames.length > 0 ? (
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            <TabsList className="grid w-full mb-8" style={{ gridTemplateColumns: `repeat(${categoryNames.length}, 1fr)` }}>
              {categoryNames.map((category) => (
                <TabsTrigger key={category} value={category}>
                  {category}
                </TabsTrigger>
              ))}
            </TabsList>

            {categoryNames.map((category) => (
              <TabsContent key={category} value={category}>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {menuCategories[category].map((item) => (
                    <Card key={item.id} className="overflow-hidden">
                      <div className="h-48 bg-gray-200">
                        <img 
                          src={item.image_url || '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png'} 
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <CardContent className="p-4">
                        <h3 className="font-bold text-lg mb-2">{item.name}</h3>
                        <p className="text-gray-600 text-sm mb-3">{item.description || 'Délicieux plat'}</p>
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-delivery-orange">
                            {item.price.toLocaleString()} FCFA
                          </span>
                          <div className="flex items-center space-x-2">
                            {cart[item.id] > 0 && (
                              <>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => removeFromCart(item.id)}
                                >
                                  <Minus className="h-4 w-4" />
                                </Button>
                                <span className="font-medium">{cart[item.id]}</span>
                              </>
                            )}
                            <Button
                              size="sm"
                              className="bg-delivery-orange hover:bg-delivery-orange-hover"
                              onClick={() => addToCart(item.id)}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        ) : (
          <div className="text-center py-20">
            <h2 className="text-2xl font-semibold mb-4">Menu en cours de préparation</h2>
            <p className="text-gray-600">Ce restaurant n'a pas encore ajouté d'éléments à son menu.</p>
          </div>
        )}
      </div>

      {/* Floating Cart Summary */}
      {getCartItemsCount() > 0 && (
        <div className="fixed bottom-4 right-4">
          <Link to="/cart">
            <Button className="bg-delivery-orange hover:bg-delivery-orange-hover shadow-lg">
              <ShoppingCart className="h-4 w-4 mr-2" />
              {getCartItemsCount()} article(s) - {getCartTotal().toLocaleString()} FCFA
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
};

export default RestaurantDetail;
