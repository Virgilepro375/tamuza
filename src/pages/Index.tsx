
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Clock, Star, Phone, Utensils, ShoppingCart, Truck, Users } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/hooks/useLanguage';
import { usePlatformSettingsDisplay } from '@/hooks/usePlatformSettingsDisplay';
import { useCart } from '@/hooks/useCart';

interface Restaurant {
  id: string;
  name: string;
  description: string;
  image_url: string;
  address: string;
  phone: string;
  rating: number;
  delivery_time: string;
  delivery_fee: number;
  is_open: boolean;
  category?: string;
}

const Index = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalRestaurants: 0,
    totalOrders: 0,
    avgDeliveryTime: '30 min'
  });
  const { t } = useLanguage();
  const { siteName, siteDescription, isLoading: settingsLoading } = usePlatformSettingsDisplay();
  const { cartItems } = useCart();

  useEffect(() => {
    fetchRestaurants();
    fetchStats();
  }, []);

  const fetchRestaurants = async () => {
    try {
      const { data, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('is_approved', true)
        .limit(6);

      if (error) throw error;

      setRestaurants(data || []);
    } catch (error) {
      console.error('Error fetching restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const { count: restaurantCount } = await supabase
        .from('restaurants')
        .select('*', { count: 'exact', head: true })
        .eq('is_approved', true);

      const { count: orderCount } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true });

      setStats({
        totalRestaurants: restaurantCount || 0,
        totalOrders: orderCount || 0,
        avgDeliveryTime: '30 min'
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  if (loading || settingsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-delivery-orange"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
      {/* Hero Section */}
      <section className="relative py-20 px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            {t('home.welcome')} {siteName}
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            {siteDescription}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <Link to="/restaurants">
              <Button size="lg" className="bg-delivery-orange hover:bg-delivery-orange-hover text-white px-8 py-3 text-lg">
                <Utensils className="mr-2 h-5 w-5" />
                {t('home.browseRestaurants')}
              </Button>
            </Link>
            
            {itemCount > 0 && (
              <Link to="/cart">
                <Button size="lg" variant="outline" className="px-8 py-3 text-lg relative">
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  {t('home.viewCart')}
                  <span className="absolute -top-2 -right-2 bg-delivery-orange text-white text-xs rounded-full h-6 w-6 flex items-center justify-center">
                    {itemCount}
                  </span>
                </Button>
              </Link>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            <div className="bg-white rounded-lg p-6 shadow-md">
              <div className="flex items-center justify-center mb-2">
                <Utensils className="h-8 w-8 text-delivery-orange" />
              </div>
              <div className="text-3xl font-bold text-gray-900">{stats.totalRestaurants}+</div>
              <div className="text-gray-600">{t('home.restaurants')}</div>
            </div>
            
            <div className="bg-white rounded-lg p-6 shadow-md">
              <div className="flex items-center justify-center mb-2">
                <Truck className="h-8 w-8 text-delivery-orange" />
              </div>
              <div className="text-3xl font-bold text-gray-900">{stats.totalOrders}+</div>
              <div className="text-gray-600">{t('home.orders')}</div>
            </div>
            
            <div className="bg-white rounded-lg p-6 shadow-md">
              <div className="flex items-center justify-center mb-2">
                <Clock className="h-8 w-8 text-delivery-orange" />
              </div>
              <div className="text-3xl font-bold text-gray-900">{stats.avgDeliveryTime}</div>
              <div className="text-gray-600">{t('home.avgDelivery')}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Restaurants */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {t('home.featuredRestaurants')}
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              {t('home.featuredDesc')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {restaurants.map((restaurant) => (
              <Card key={restaurant.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative">
                  <img 
                    src={restaurant.image_url || '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png'} 
                    alt={restaurant.name}
                    className="w-full h-48 object-cover"
                  />
                  {restaurant.is_open ? (
                    <Badge className="absolute top-2 right-2 bg-green-500 text-white">
                      {t('restaurant.open')}
                    </Badge>
                  ) : (
                    <Badge className="absolute top-2 right-2 bg-red-500 text-white">
                      {t('restaurant.closed')}
                    </Badge>
                  )}
                </div>
                
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{restaurant.name}</span>
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-400 mr-1" />
                      <span className="text-sm text-gray-600">{restaurant.rating}</span>
                    </div>
                  </CardTitle>
                  <CardDescription>{restaurant.description}</CardDescription>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 mr-2" />
                      <span>{restaurant.address}</span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-2" />
                      <span>{restaurant.delivery_time}</span>
                    </div>
                    <div className="flex items-center">
                      <Phone className="h-4 w-4 mr-2" />
                      <span>{restaurant.phone}</span>
                    </div>
                  </div>
                </CardContent>
                
                <CardFooter>
                  <Link to={`/restaurant/${restaurant.id}`} className="w-full">
                    <Button className="w-full bg-delivery-orange hover:bg-delivery-orange-hover">
                      {t('restaurant.viewMenu')}
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>

          <div className="text-center">
            <Link to="/restaurants">
              <Button size="lg" variant="outline" className="px-8 py-3 text-lg">
                {t('home.viewAllRestaurants')}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-12">
            {t('home.howItWorks')}
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center">
              <div className="bg-delivery-orange rounded-full p-4 mb-4">
                <Utensils className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{t('home.step1Title')}</h3>
              <p className="text-gray-600">{t('home.step1Desc')}</p>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="bg-delivery-orange rounded-full p-4 mb-4">
                <ShoppingCart className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{t('home.step2Title')}</h3>
              <p className="text-gray-600">{t('home.step2Desc')}</p>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="bg-delivery-orange rounded-full p-4 mb-4">
                <Truck className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{t('home.step3Title')}</h3>
              <p className="text-gray-600">{t('home.step3Desc')}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
