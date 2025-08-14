
import React, { useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Clock, Star, ChefHat, Truck, Shield } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useCategories } from '@/hooks/useCategories';
import { useAdvertisements } from '@/hooks/useAdvertisements';
import { useLanguage } from '@/hooks/useLanguage';

const Index = () => {
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [isLoadingRestaurants, setIsLoadingRestaurants] = useState(true);
  const { categories, isLoading: isLoadingCategories } = useCategories();
  const { advertisements, isLoading: isLoadingAds } = useAdvertisements();
  const { t } = useLanguage();
  const navigate = useNavigate();

  // Filtrer les publicités actives
  const activeAds = advertisements.filter(ad => ad.status === 'active');

  const fetchRestaurants = async (retryCount = 0) => {
    try {
      console.log('Fetching restaurants, retry count:', retryCount);
      
      const { data, error } = await supabase
        .from('restaurants_public')
        .select(`
          *,
          categories (
            name
          )
        `)
        .eq('is_open', true)
        .limit(6);

      if (error) {
        console.error('Error fetching restaurants:', error);
        
        // Si c'est une erreur de JWT expiré et qu'on n'a pas encore fait de retry
        if (error.code === 'PGRST301' && retryCount === 0) {
          console.log('JWT expired, attempting to refresh session for restaurants...');
          const { data: { session }, error: refreshError } = await supabase.auth.getSession();
          
          if (!refreshError && session) {
            console.log('Session refreshed, retrying restaurants fetch...');
            return fetchRestaurants(retryCount + 1);
          }
        }
        
        throw error;
      }
      
      console.log('Restaurants fetched successfully:', data?.length || 0, 'restaurants');
      setRestaurants(data || []);
    } catch (error) {
      console.error('Erreur lors du chargement des restaurants:', error);
    } finally {
      setIsLoadingRestaurants(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const handleOrderNow = () => {
    navigate('/restaurants');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      {/* Hero Section avec publicités */}
      <section className="bg-gradient-to-r from-delivery-green to-delivery-orange text-white py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold mb-6">
              {t('home.title')}
            </h1>
            <p className="text-xl mb-8 opacity-90">
              {t('home.subtitle')}
            </p>
            <Button size="lg" className="bg-white text-delivery-orange hover:bg-gray-100" onClick={handleOrderNow}>
              <MapPin className="mr-2 h-5 w-5" />
              {t('home.orderNow')}
            </Button>
          </div>

          {/* Affichage des publicités actives */}
          {!isLoadingAds && activeAds.length > 0 && (
            <div className="mt-12">
              <h2 className="text-2xl font-bold mb-6 text-center">{t('home.promotions')}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeAds.slice(0, 3).map((ad) => (
                  <Card key={ad.id} className="bg-white/10 backdrop-blur-sm border-white/20">
                    <CardContent className="p-6">
                      {ad.image_url && (
                        <img
                          src={ad.image_url}
                          alt={ad.title}
                          className="w-full h-32 object-cover rounded-lg mb-4"
                        />
                      )}
                      <h3 className="text-lg font-semibold mb-2">{ad.title}</h3>
                      <p className="text-sm opacity-90 mb-2">{ad.restaurant_name}</p>
                      {ad.description && (
                        <p className="text-sm opacity-80">{ad.description}</p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">{t('home.browseCategories')}</h2>
          
          {isLoadingCategories ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="text-center p-6 hover:shadow-lg transition-shadow animate-pulse">
                  <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                </Card>
              ))}
            </div>
          ) : categories.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {categories.slice(0, 6).map((category) => (
                <Link key={category.id} to={`/restaurants?category=${category.id}`} className="group">
                  <Card className="text-center p-6 hover:shadow-lg transition-all group-hover:scale-105">
                    <CardContent className="p-0">
                      <div className="w-16 h-16 mx-auto mb-4 rounded-full overflow-hidden bg-gray-100">
                        {category.image_url ? (
                          <img
                            src={category.image_url}
                            alt={category.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ChefHat className="h-8 w-8 text-gray-400" />
                          </div>
                        )}
                      </div>
                      <h3 className="font-semibold text-gray-800">{category.name}</h3>
                      {category.description && (
                        <p className="text-sm text-gray-600 mt-1">{category.description}</p>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <ChefHat className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">{t('home.noCategory')}</p>
            </div>
          )}
        </div>
      </section>

      {/* Featured Restaurants */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">{t('home.popularRestaurants')}</h2>
          
          {isLoadingRestaurants ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="overflow-hidden hover:shadow-lg transition-shadow animate-pulse">
                  <div className="h-48 bg-gray-200"></div>
                  <CardContent className="p-6">
                    <div className="h-6 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded mb-4"></div>
                    <div className="flex justify-between items-center">
                      <div className="h-4 bg-gray-200 rounded w-16"></div>
                      <div className="h-4 bg-gray-200 rounded w-20"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : restaurants.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {restaurants.map((restaurant) => (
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
                        {restaurant.categories?.name || 'Restaurant'}
                      </Badge>
                    </div>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-semibold mb-2">{restaurant.name}</h3>
                      <p className="text-gray-600 mb-4 line-clamp-2">{restaurant.description}</p>
                      <div className="flex justify-between items-center text-sm text-gray-600">
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 mr-1" />
                          {restaurant.delivery_time || 30} {t('time.minutes')}
                        </div>
                        <div className="flex items-center">
                          <Star className="h-4 w-4 mr-1 fill-yellow-400 text-yellow-400" />
                          4.5
                        </div>
                        <div className="text-delivery-orange font-semibold">
                          {restaurant.delivery_fee || 0} {t('unit.fcfa')}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <ChefHat className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">{t('home.noRestaurant')}</p>
              <Link to="/restaurants">
                <Button variant="outline">
                  {t('home.discoverOthers')}
                </Button>
              </Link>
            </div>
          )}

          {restaurants.length > 0 && (
            <div className="text-center mt-12">
              <Link to="/restaurants">
                <Button size="lg" variant="outline">
                  {t('home.seeAllRestaurants')}
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-100">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">{t('home.whyChooseUs')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-delivery-orange rounded-full flex items-center justify-center mx-auto mb-4">
                <Truck className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-4">{t('home.fastDelivery')}</h3>
              <p className="text-gray-600">
                {t('home.fastDeliveryDesc')}
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-delivery-orange rounded-full flex items-center justify-center mx-auto mb-4">
                <ChefHat className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-4">{t('home.qualityGuaranteed')}</h3>
              <p className="text-gray-600">
                {t('home.qualityGuaranteedDesc')}
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-delivery-orange rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-4">{t('home.securePayment')}</h3>
              <p className="text-gray-600">
                {t('home.securePaymentDesc')}
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
