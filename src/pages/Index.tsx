
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Truck, Shield, CreditCard, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useRestaurants } from '@/hooks/useRestaurants';
import { RestaurantCard } from '@/components/RestaurantCard';
import { useLanguage } from '@/hooks/useLanguage';

const Index = () => {
  const { restaurants, loading } = useRestaurants();
  const { t } = useLanguage();

  const featuredRestaurants = restaurants.slice(0, 6);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-delivery-orange to-orange-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              {t('home.title')}
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-orange-100">
              {t('home.subtitle')}
            </p>
            <Link to="/restaurants">
              <Button size="lg" className="bg-white text-delivery-orange hover:bg-gray-100">
                {t('home.orderNow')}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Pourquoi nous choisir */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">{t('home.whyChooseUs')}</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card>
              <CardContent className="p-6 text-center">
                <Truck className="h-12 w-12 text-delivery-orange mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">{t('home.fastDelivery')}</h3>
                <p className="text-gray-600">{t('home.fastDeliveryDesc')}</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6 text-center">
                <Shield className="h-12 w-12 text-delivery-orange mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">{t('home.qualityGuaranteed')}</h3>
                <p className="text-gray-600">{t('home.qualityGuaranteedDesc')}</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6 text-center">
                <CreditCard className="h-12 w-12 text-delivery-orange mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">{t('home.securePayment')}</h3>
                <p className="text-gray-600">{t('home.securePaymentDesc')}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Restaurants populaires */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900">{t('home.popularRestaurants')}</h2>
            <Link to="/restaurants">
              <Button variant="outline">
                {t('home.seeAllRestaurants')}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
          
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <div className="h-48 bg-gray-200"></div>
                  <CardContent className="p-4">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredRestaurants.map((restaurant) => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Comment ça marche */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">{t('home.howItWorks')}</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-delivery-orange text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                1
              </div>
              <h3 className="text-xl font-semibold mb-2">{t('home.step1')}</h3>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-delivery-orange text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                2
              </div>
              <h3 className="text-xl font-semibold mb-2">{t('home.step2')}</h3>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-delivery-orange text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                3
              </div>
              <h3 className="text-xl font-semibold mb-2">{t('home.step3')}</h3>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
