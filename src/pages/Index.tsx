import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { Clock, Star, Truck, MapPin } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { useRestaurants } from '@/hooks/useRestaurants';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

const Index = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { restaurants, loading } = useRestaurants();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-delivery-orange/5 to-white">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-delivery-orange mx-auto"></div>
            <p className="mt-4 text-gray-600">{t('message.loading')}</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-delivery-orange/5 to-white">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-r from-delivery-orange to-delivery-orange-hover text-white">
        <div className="container mx-auto px-4 py-20">
          <div className="max-w-2xl">
            <h1 className="text-5xl font-bold mb-6">
              {t('hero.title')}
            </h1>
            <p className="text-xl mb-8 text-delivery-orange-light">
              {t('hero.subtitle')}
            </p>
            <Button 
              size="lg" 
              className="bg-white text-delivery-orange hover:bg-gray-100"
              onClick={() => navigate('/restaurants')}
            >
              {t('hero.cta')}
            </Button>
          </div>
        </div>
      </section>

      <main className="container mx-auto px-4 py-12">
        {/* Featured Restaurants */}
        <section className="mb-16">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                {t('home.featuredRestaurants')}
              </h2>
              <p className="text-gray-600">
                {t('home.featuredSubtitle')}
              </p>
            </div>
            <Button 
              variant="outline"
              onClick={() => navigate('/restaurants')}
            >
              Voir tous les restaurants
            </Button>
          </div>

          {restaurants.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg mb-4">
                {t('home.noRestaurants')}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {restaurants.slice(0, 3).map((restaurant) => (
                <Card 
                  key={restaurant.id} 
                  className="group hover:shadow-lg transition-all duration-300 cursor-pointer border-0 shadow-md"
                  onClick={() => navigate(`/restaurant/${restaurant.id}`)}
                >
                  <div className="relative overflow-hidden rounded-t-lg">
                    <img
                      src={restaurant.image_url || '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png'}
                      alt={restaurant.name}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 right-3">
                      <Badge variant={restaurant.is_open ? "default" : "secondary"} className="bg-white/90 text-gray-900">
                        {restaurant.is_open ? t('restaurant.open') : t('restaurant.closed')}
                      </Badge>
                    </div>
                  </div>
                  
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-lg text-gray-900 group-hover:text-delivery-orange transition-colors">
                        {restaurant.name}
                      </h3>
                      <div className="flex items-center text-sm text-gray-600">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 mr-1" />
                        <span>4.5</span>
                      </div>
                    </div>
                    
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                      {restaurant.description || t('restaurant.noDescription')}
                    </p>
                    
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        <span>{restaurant.delivery_time || 30} min</span>
                      </div>
                      <div className="flex items-center">
                        <Truck className="h-4 w-4 mr-1" />
                        <span>{restaurant.delivery_fee?.toFixed(2) || '2.50'}€</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center mt-2 text-sm text-gray-500">
                      <MapPin className="h-4 w-4 mr-1" />
                      <span className="truncate">{restaurant.address}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Why Choose Us */}
        <section className="py-16 bg-gray-50 rounded-2xl">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              {t('home.whyChooseUs')}
            </h2>
            <p className="text-gray-600 mb-12">
              {t('home.whyChooseUsSubtitle')}
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="bg-delivery-orange rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <Truck className="h-8 w-8 text-white" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{t('home.feature1Title')}</h3>
                <p className="text-gray-600">{t('home.feature1Desc')}</p>
              </div>
              
              <div className="text-center">
                <div className="bg-delivery-orange rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <Star className="h-8 w-8 text-white" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{t('home.feature2Title')}</h3>
                <p className="text-gray-600">{t('home.feature2Desc')}</p>
              </div>
              
              <div className="text-center">
                <div className="bg-delivery-orange rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <Clock className="h-8 w-8 text-white" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{t('home.feature3Title')}</h3>
                <p className="text-gray-600">{t('home.feature3Desc')}</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
