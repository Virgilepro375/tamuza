
import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Star, Clock, MapPin, Plus, Minus, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const RestaurantDetail = () => {
  const { id } = useParams();
  const [cart, setCart] = useState<{ [key: string]: number }>({});
  const [selectedCategory, setSelectedCategory] = useState('Entrées');

  // Données simulées du restaurant
  const restaurant = {
    id: parseInt(id || '1'),
    name: 'Chez Mario',
    category: 'Italien',
    rating: 4.5,
    deliveryTime: '25-35 min',
    deliveryFee: '1250 FCFA',
    minimumOrder: '5000 FCFA',
    image: '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png',
    address: '123 Rue de la Cuisine, Yaoundé',
    description: 'Restaurant italien authentique avec des plats traditionnels faits maison'
  };

  const menuCategories = [
    {
      name: 'Entrées',
      items: [
        { id: 1, name: 'Bruschetta', price: 2500, description: 'Pain grillé aux tomates et basilic', image: '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png' },
        { id: 2, name: 'Antipasti', price: 3500, description: 'Assortiment de charcuterie et fromages italiens', image: '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png' }
      ]
    },
    {
      name: 'Pizzas',
      items: [
        { id: 3, name: 'Pizza Margherita', price: 6450, description: 'Sauce tomate, mozzarella, basilic frais', image: '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png' },
        { id: 4, name: 'Pizza Pepperoni', price: 7500, description: 'Sauce tomate, mozzarella, pepperoni', image: '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png' },
        { id: 5, name: 'Pizza Quattro Stagioni', price: 8500, description: 'Quatre saisons avec jambon, champignons, artichauts', image: '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png' }
      ]
    },
    {
      name: 'Pâtes',
      items: [
        { id: 6, name: 'Spaghetti Carbonara', price: 7000, description: 'Pâtes aux œufs, lardons et parmesan', image: '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png' },
        { id: 7, name: 'Lasagnes', price: 8000, description: 'Lasagnes maison à la bolognaise', image: '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png' }
      ]
    },
    {
      name: 'Desserts',
      items: [
        { id: 8, name: 'Tiramisu', price: 3500, description: 'Dessert italien au café et mascarpone', image: '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png' },
        { id: 9, name: 'Panna Cotta', price: 3000, description: 'Crème dessert aux fruits rouges', image: '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png' }
      ]
    }
  ];

  const addToCart = (itemId: number) => {
    setCart(prev => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + 1
    }));
  };

  const removeFromCart = (itemId: number) => {
    setCart(prev => ({
      ...prev,
      [itemId]: Math.max((prev[itemId] || 0) - 1, 0)
    }));
  };

  const getCartTotal = () => {
    return Object.entries(cart).reduce((total, [itemId, quantity]) => {
      const item = menuCategories.flatMap(cat => cat.items).find(item => item.id === parseInt(itemId));
      return total + (item ? item.price * quantity : 0);
    }, 0);
  };

  const getCartItemsCount = () => {
    return Object.values(cart).reduce((total, quantity) => total + quantity, 0);
  };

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
                  src={restaurant.image} 
                  alt={restaurant.name}
                  className="w-32 h-32 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <h1 className="text-3xl font-bold mb-2">{restaurant.name}</h1>
                  <p className="text-gray-600 mb-4">{restaurant.description}</p>
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                      <span>{restaurant.rating}</span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 text-gray-400 mr-1" />
                      <span>{restaurant.deliveryTime}</span>
                    </div>
                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 text-gray-400 mr-1" />
                      <span className="text-sm">{restaurant.address}</span>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Badge variant="secondary">Livraison {restaurant.deliveryFee}</Badge>
                    <Badge variant="outline">Commande min. {restaurant.minimumOrder}</Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Menu */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
          <TabsList className="grid w-full grid-cols-4 mb-8">
            {menuCategories.map((category) => (
              <TabsTrigger key={category.name} value={category.name}>
                {category.name}
              </TabsTrigger>
            ))}
          </TabsList>

          {menuCategories.map((category) => (
            <TabsContent key={category.name} value={category.name}>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {category.items.map((item) => (
                  <Card key={item.id} className="overflow-hidden">
                    <div className="h-48 bg-gray-200">
                      <img 
                        src={item.image} 
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-bold text-lg mb-2">{item.name}</h3>
                      <p className="text-gray-600 text-sm mb-3">{item.description}</p>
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
