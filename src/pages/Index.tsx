
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Truck, Shield, ChefHat } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useLanguage } from '@/hooks/useLanguage';
import { usePlatformSettings } from '@/hooks/usePlatformSettings';
import { useRestaurants } from '@/hooks/useRestaurants';
import { useCategories } from '@/hooks/useCategories';
import { useAdvertisements } from '@/hooks/useAdvertisements';

const Index = () => {
  const { t } = useLanguage();
  const { settings } = usePlatformSettings();
  const { restaurants } = useRestaurants();
  const { categories } = useCategories();
  const { advertisements } = useAdvertisements();

  const featuredRestaurants = restaurants.slice(0, 3);
  const featuredCategories = categories.slice(0, 3);
  const activeAds = advertisements.filter(ad => ad.status === 'active');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-delivery-orange to-delivery-orange-hover text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              {t('home.title').replace('FoodDelivery', settings.siteName)}
            </h1>
            <p className="text-xl md:text-2xl mb-8 opacity-90">
              {settings.siteDescription}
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

      {/* Active Advertisements */}
      {activeAds.length > 0 && (
        <section className="py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeAds.map((ad) => (
                <Card key={ad.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <CardContent className="p-0">
                    <div className="relative">
                      <img
                        src={ad.image_url}
                        alt={ad.title}
                        className="w-full h-48 object-cover"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                        <div className="text-center text-white">
                          <h3 className="text-xl font-bold mb-2">{ad.title}</h3>
                          <p className="text-sm opacity-90">{ad.description}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why Choose Us */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              {t('home.whyChooseUs')}
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-delivery-orange rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Truck className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{t('home.fastDelivery')}</h3>
              <p className="text-gray-600">{t('home.fastDeliveryDesc')}</p>
            </div>
            
            <div className="text-center">
              <div className="bg-delivery-orange rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <ChefHat className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{t('home.qualityGuaranteed')}</h3>
              <p className="text-gray-600">{t('home.qualityGuaranteedDesc')}</p>
            </div>
            
            <div className="text-center">
              <div className="bg-delivery-orange rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{t('home.securePayment')}</h3>
              <p className="text-gray-600">{t('home.securePaymentDesc')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Browse Categories */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              {t('home.browseCategories')}
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              {t('home.exploreCategories')}
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {featuredCategories.map((category) => (
              <Link
                key={category.id}
                to={`/restaurants?category=${category.id}`}
                className="group"
              >
                <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                  <CardContent className="p-6 text-center">
                    <div className="w-16 h-16 mx-auto mb-4 bg-delivery-orange rounded-full flex items-center justify-center">
                      <img
                        src={category.image_url || '/placeholder.svg'}
                        alt={category.name}
                        className="w-8 h-8 object-cover rounded-full"
                      />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{category.name}</h3>
                    <p className="text-gray-600 text-sm">{category.description}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
          
          <div className="text-center">
            <Link to="/restaurants">
              <Button variant="outline" size="lg">
                {t('home.seeAllRestaurants')}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Popular Restaurants */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              {t('home.popularRestaurants')}
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredRestaurants.map((restaurant) => (
              <Link
                key={restaurant.id}
                to={`/restaurant/${restaurant.id}`}
                className="group"
              >
                <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                  <CardContent className="p-0">
                    <div className="relative">
                      <img
                        src={restaurant.image_url || '/placeholder.svg'}
                        alt={restaurant.name}
                        className="w-full h-48 object-cover"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-opacity" />
                    </div>
                    <div className="p-6">
                      <h3 className="text-lg font-semibold mb-2">{restaurant.name}</h3>
                      <p className="text-gray-600 text-sm mb-4">{restaurant.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">
                          {restaurant.delivery_time} {t('unit.minutes')}
                        </span>
                        <span className="text-sm text-gray-500">
                          {restaurant.minimum_order} {t('unit.fcfa')}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Link to="/restaurants">
              <Button size="lg" className="bg-delivery-orange hover:bg-delivery-orange-hover">
                {t('home.seeAllRestaurants')}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
