import React, { useState } from 'react';
import { Search, MapPin, Star, Clock, ChefHat, Utensils, Pizza, Coffee, User, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link, useNavigate } from 'react-router-dom';

const Index = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const navigate = useNavigate();

  const categories = [
    { 
      name: 'Pizza', 
      image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=150&h=150&fit=crop&crop=center',
      color: 'bg-red-50'
    },
    { 
      name: 'Sushi', 
      image: 'https://images.unsplash.com/photo-1553621042-f6e147245754?w=150&h=150&fit=crop&crop=center',
      color: 'bg-green-50'
    },
    { 
      name: 'Burger', 
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=150&h=150&fit=crop&crop=center',
      color: 'bg-yellow-50'
    },
    { 
      name: 'Café', 
      image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=150&h=150&fit=crop&crop=center',
      color: 'bg-amber-50'
    },
  ];

  const restaurants = [
    {
      id: 1,
      name: 'Chez Mario',
      category: 'Italien',
      rating: 4.5,
      deliveryTime: '25-35 min',
      deliveryFee: '1250 FCFA',
      image: '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png',
      isPartner: true
    },
    {
      id: 2,
      name: 'Sushi Express',
      category: 'Japonais',
      rating: 4.3,
      deliveryTime: '30-40 min',
      deliveryFee: '1500 FCFA',
      image: '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png',
      isPartner: false
    },
    {
      id: 3,
      name: 'Burger King',
      category: 'Fast Food',
      rating: 4.2,
      deliveryTime: '20-30 min',
      deliveryFee: '1000 FCFA',
      image: '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png',
      isPartner: true
    },
  ];

  const popularDishes = [
    { id: 1, name: 'Pizza Margherita', restaurant: 'Chez Mario', price: '6450 FCFA', restaurantId: 1 },
    { id: 2, name: 'Sushi Saumon', restaurant: 'Sushi Express', price: '7750 FCFA', restaurantId: 2 },
    { id: 3, name: 'Burger Classic', restaurant: 'Burger House', price: '4950 FCFA', restaurantId: 3 },
  ];

  const handleCategoryClick = (categoryName: string) => {
    setSelectedCategory(categoryName);
    console.log(`Catégorie sélectionnée: ${categoryName}`);
  };

  const handleRestaurantClick = (restaurantId: number) => {
    console.log(`Restaurant sélectionné: ${restaurantId}`);
    navigate(`/restaurant/${restaurantId}`);
  };

  const handleDishClick = (dish: typeof popularDishes[0]) => {
    console.log(`Plat sélectionné: ${dish.name}`);
    navigate(`/restaurant/${dish.restaurantId}`);
  };

  const handleSearch = () => {
    console.log(`Recherche: ${searchQuery} à ${location}`);
    navigate('/restaurants');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link to="/" className="text-2xl font-bold text-delivery-orange">
                FoodDelivery
              </Link>
            </div>
            <nav className="hidden md:flex space-x-8">
              <Link to="/" className="text-gray-700 hover:text-delivery-orange">
                Accueil
              </Link>
              <Link to="/restaurants" className="text-gray-700 hover:text-delivery-orange">
                Restaurants
              </Link>
              <Link to="/admin" className="text-gray-700 hover:text-delivery-orange">
                Administration
              </Link>
              <Link to="/cart" className="text-gray-700 hover:text-delivery-orange flex items-center">
                <ShoppingCart className="h-4 w-4 mr-1" />
                Panier
              </Link>
            </nav>
            <div className="flex items-center space-x-4">
              <Link to="/login">
                <Button variant="outline">Connexion</Button>
              </Link>
              <Link to="/register">
                <Button className="bg-delivery-orange hover:bg-delivery-orange-hover">S'inscrire</Button>
              </Link>
              <Link to="/profile">
                <Button variant="outline" className="flex items-center">
                  <User className="h-4 w-4 mr-1" />
                  Profil
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-gradient py-20">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
            Vos restaurants préférés livrés à votre porte
          </h1>
          <p className="text-xl text-white/90 mb-8">
            Commandez en ligne et faites-vous livrer en moins de 30 minutes
          </p>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto bg-white rounded-full p-2 shadow-lg">
            <div className="flex items-center space-x-2">
              <div className="flex-1 flex items-center">
                <MapPin className="h-5 w-5 text-gray-400 ml-4" />
                <Input
                  type="text"
                  placeholder="Votre adresse"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="border-0 focus:ring-0 px-2"
                />
              </div>
              <div className="flex-1 flex items-center">
                <Search className="h-5 w-5 text-gray-400 ml-4" />
                <Input
                  type="text"
                  placeholder="Restaurant, cuisine, plat..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="border-0 focus:ring-0 px-2"
                />
              </div>
              <Button 
                className="bg-delivery-orange hover:bg-delivery-orange-hover rounded-full px-8"
                onClick={handleSearch}
              >
                Rechercher
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-center mb-12">Explorer par catégorie</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {categories.map((category) => (
              <Card 
                key={category.name} 
                className={`cursor-pointer hover:shadow-lg transition-shadow ${
                  selectedCategory === category.name ? 'ring-2 ring-delivery-orange' : ''
                }`}
                onClick={() => handleCategoryClick(category.name)}
              >
                <CardContent className="p-6 text-center">
                  <div className={`w-16 h-16 ${category.color} rounded-full flex items-center justify-center mx-auto mb-4 overflow-hidden`}>
                    <img 
                      src={category.image} 
                      alt={category.name}
                      className="w-12 h-12 object-cover rounded-full"
                    />
                  </div>
                  <h3 className="font-semibold">{category.name}</h3>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Restaurants Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-bold mb-12">Restaurants en vedette</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {restaurants.map((restaurant) => (
              <Card 
                key={restaurant.id} 
                className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => handleRestaurantClick(restaurant.id)}
              >
                <div className="h-48 bg-gray-200 relative">
                  <img 
                    src={restaurant.image} 
                    alt={restaurant.name}
                    className="w-full h-full object-cover"
                  />
                  {restaurant.isPartner && (
                    <Badge className="absolute top-4 left-4 bg-delivery-green text-white">
                      Partenaire
                    </Badge>
                  )}
                </div>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg">{restaurant.name}</h3>
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span className="ml-1 text-sm">{restaurant.rating}</span>
                    </div>
                  </div>
                  <p className="text-gray-600 mb-3">{restaurant.category}</p>
                  <div className="flex justify-between items-center text-sm text-gray-500">
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      {restaurant.deliveryTime}
                    </div>
                    <span>Livraison {restaurant.deliveryFee}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Dishes */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-bold mb-12">Plats populaires</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {popularDishes.map((dish) => (
              <Card 
                key={dish.id} 
                className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => handleDishClick(dish)}
              >
                <h3 className="font-bold text-lg mb-2">{dish.name}</h3>
                <p className="text-gray-600 mb-2">{dish.restaurant}</p>
                <p className="text-delivery-orange font-bold">{dish.price}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 bg-delivery-orange text-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-center mb-12">Comment ça marche</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="h-8 w-8" />
              </div>
              <h3 className="font-semibold mb-2">Choisissez votre adresse</h3>
              <p className="text-white/80">Entrez votre adresse de livraison</p>
            </div>
            <div>
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="h-8 w-8" />
              </div>
              <h3 className="font-semibold mb-2">Découvrez les restaurants</h3>
              <p className="text-white/80">Parcourez une sélection de restaurants qui livrent</p>
            </div>
            <div>
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Utensils className="h-8 w-8" />
              </div>
              <h3 className="font-semibold mb-2">Choisissez vos plats</h3>
              <p className="text-white/80">Sélectionnez vos plats préférés</p>
            </div>
            <div>
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="h-8 w-8" />
              </div>
              <h3 className="font-semibold mb-2">Livraison rapide</h3>
              <p className="text-white/80">Recevez votre commande en moins de 30 minutes</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">FoodDelivery</h3>
              <p className="text-gray-400">Votre plateforme de livraison de nourriture préférée</p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Service client</h4>
              <ul className="space-y-2 text-gray-400">
                <li>Centre d'aide</li>
                <li>Contact</li>
                <li>FAQ</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Entreprise</h4>
              <ul className="space-y-2 text-gray-400">
                <li>À propos</li>
                <li>Carrières</li>
                <li>Presse</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Télécharger notre application</h4>
              <div className="space-y-2">
                <Button variant="outline" className="w-full">
                  App Store
                </Button>
                <Button variant="outline" className="w-full">
                  Google Play
                </Button>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
