
import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Clock, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useRestaurants } from '@/hooks/useRestaurants';
import { useCategories } from '@/hooks/useCategories';
import { useLanguage } from '@/hooks/useLanguage';
import RestaurantStatus from '@/components/RestaurantStatus';

const Index = () => {
  const { restaurants, loading: restaurantsLoading } = useRestaurants();
  const { categories, loading: categoriesLoading } = useCategories();
  const { t } = useLanguage();

  // Afficher seulement les 6 premiers restaurants
  const featuredRestaurants = restaurants.slice(0, 6);
  // Afficher seulement les 8 premières catégories
  const featuredCategories = categories.slice(0, 8);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Section héros */}
      <section className="bg-gradient-to-r from-delivery-orange to-orange-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            {t('home.title')}
          </h1>
          <p className="text-xl md:text-2xl mb-8">
            {t('home.subtitle')}
          </p>
          <Link to="/restaurants">
            <Button size="lg" className="bg-white text-delivery-orange hover:bg-gray-100 text-lg px-8 py-3">
              {t('home.orderNow')}
            </Button>
          </Link>
        </div>
      </section>

      {/* Section catégories populaires */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">{t('home.browseCategories')}</h2>
          </div>
          
          {categoriesLoading ? (
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-delivery-orange"></div>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {featuredCategories.map((category) => (
                <Link key={category.id} to={`/restaurants?category=${category.id}`}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                    <CardContent className="p-6 text-center">
                      <div className="w-16 h-16 bg-delivery-orange bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-2xl">🍽️</span>
                      </div>
                      <h3 className="font-semibold text-gray-900">{category.name}</h3>
                      {category.description && (
                        <p className="text-sm text-gray-600 mt-1">{category.description}</p>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section restaurants populaires */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">{t('home.popularRestaurants')}</h2>
            <Link to="/restaurants">
              <Button variant="outline">{t('home.seeAllRestaurants')}</Button>
            </Link>
          </div>
          
          {restaurantsLoading ? (
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-delivery-orange"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredRestaurants.map((restaurant) => (
                <Link key={restaurant.id} to={`/restaurant/${restaurant.id}`}>
                  <Card className="hover:shadow-lg transition-shadow">
                    <div className="relative">
                      <img
                        src={restaurant.image_url || '/placeholder.svg'}
                        alt={restaurant.name}
                        className="w-full h-48 object-cover rounded-t-lg"
                      />
                      <div className="absolute top-3 left-3">
                        <RestaurantStatus isOpen={restaurant.is_open} />
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-bold text-lg mb-2">{restaurant.name}</h3>
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{restaurant.description}</p>
                      
                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 mr-1" />
                          <span>{restaurant.delivery_time} min</span>
                        </div>
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 mr-1" />
                          <span>{restaurant.delivery_fee} FCFA</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section pourquoi nous choisir */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">{t('home.whyChooseUs')}</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-delivery-orange bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="h-8 w-8 text-delivery-orange" />
              </div>
              <h3 className="font-bold text-lg mb-2">{t('home.fastDelivery')}</h3>
              <p className="text-gray-600">{t('home.fastDeliveryDesc')}</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-delivery-orange bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="h-8 w-8 text-delivery-orange" />
              </div>
              <h3 className="font-bold text-lg mb-2">{t('home.qualityGuaranteed')}</h3>
              <p className="text-gray-600">{t('home.qualityGuaranteedDesc')}</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-delivery-orange bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="h-8 w-8 text-delivery-orange" />
              </div>
              <h3 className="font-bold text-lg mb-2">{t('home.securePayment')}</h3>
              <p className="text-gray-600">{t('home.securePaymentDesc')}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
