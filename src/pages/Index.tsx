import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, Star, Utensils, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const Index = () => {
  const featuredRestaurants = [
    {
      id: 1,
      name: "Chez Mario",
      cuisine: "Italien", 
      rating: 4.5,
      deliveryTime: "25-40 min",
      deliveryFee: "1 250 FCFA",
      image: "/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png",
      location: "Bastos, Yaoundé"
    },
    {
      id: 2,
      name: "Le Safoutier",
      cuisine: "Africain",
      rating: 4.3,
      deliveryTime: "30-45 min",
      deliveryFee: "1 500 FCFA",
      image: "/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png",
      location: "Mendong, Yaoundé"
    },
    {
      id: 3,
      name: "Burger Palace",
      cuisine: "Fast-food",
      rating: 4.2,
      deliveryTime: "20-35 min",
      deliveryFee: "1 000 FCFA",
      image: "/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png",
      location: "Mvan, Yaoundé"
    }
  ];

  const categories = [
    { 
      name: "Pizza", 
      icon: "🍕", 
      count: 12,
      image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=150&h=150&fit=crop&crop=center"
    },
    { 
      name: "Burger", 
      icon: "🍔", 
      count: 8,
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=150&h=150&fit=crop&crop=center"
    },
    { 
      name: "Africain", 
      icon: "🍲", 
      count: 15,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=150&h=150&fit=crop&crop=center"
    },
    { 
      name: "Asiatique", 
      icon: "🍜", 
      count: 7,
      image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=150&h=150&fit=crop&crop=center"
    },
    { 
      name: "Desserts", 
      icon: "🍰", 
      count: 9,
      image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=150&h=150&fit=crop&crop=center"
    },
    { 
      name: "Boissons", 
      icon: "🥤", 
      count: 20,
      image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=150&h=150&fit=crop&crop=center"
    }
  ];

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
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((category, index) => (
            <Link 
              key={index} 
              to={`/restaurants?category=${category.name.toLowerCase()}`}
              className="block"
            >
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                <CardContent className="p-4 text-center">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-full overflow-hidden bg-gray-100">
                    <img 
                      src={category.image} 
                      alt={category.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="font-semibold text-gray-900 text-sm">{category.name}</h3>
                  <p className="text-xs text-gray-500">{category.count} restaurants</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Featured Restaurants */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Restaurants populaires</h2>
          <Link to="/restaurants">
            <Button variant="outline">Voir tout</Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredRestaurants.map((restaurant) => (
            <Link key={restaurant.id} to={`/restaurant/${restaurant.id}`}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <div className="relative">
                  <img
                    src={restaurant.image}
                    alt={restaurant.name}
                    className="w-full h-48 object-cover rounded-t-lg"
                  />
                  <Badge className="absolute top-2 right-2 bg-green-500">
                    Ouvert
                  </Badge>
                </div>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{restaurant.name}</CardTitle>
                      <CardDescription className="flex items-center mt-1">
                        <MapPin className="h-4 w-4 mr-1" />
                        {restaurant.location}
                      </CardDescription>
                    </div>
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-400 mr-1" />
                      <span className="text-sm font-medium">{restaurant.rating}</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center text-sm text-gray-600 mb-4">
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      {restaurant.deliveryTime}
                    </div>
                    <div>Livraison: {restaurant.deliveryFee}</div>
                  </div>
                  <Badge variant="secondary">{restaurant.cuisine}</Badge>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Index;
