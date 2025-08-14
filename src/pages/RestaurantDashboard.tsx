import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart3, Utensils, ShoppingCart, Star, Settings, FileText, Tags } from 'lucide-react';
import { RestaurantOverview } from '@/components/restaurant/RestaurantOverview';
import { RestaurantMenu } from '@/components/restaurant/RestaurantMenu';
import { RestaurantMenuCategories } from '@/components/restaurant/RestaurantMenuCategories';
import { RestaurantOrders } from '@/components/restaurant/RestaurantOrders';
import { RestaurantReviews } from '@/components/restaurant/RestaurantReviews';
import { RestaurantProfile } from '@/components/restaurant/RestaurantProfile';
import { RestaurantReports } from '@/components/restaurant/RestaurantReports';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { toast } from 'sonner';
import { RestaurantSidebarNav } from '@/components/restaurant/RestaurantSidebarNav';

interface Restaurant {
  id: string;
  name: string;
  description: string | null;
  address: string;
  phone: string | null;
  email: string | null;
  image_url: string | null;
  is_open: boolean;
  delivery_fee: number;
  minimum_order: number;
  delivery_time: number;
}

const RestaurantDashboard = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('overview');
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchRestaurant = async (restaurantId: string) => {
    try {
      setLoading(true);
      console.log('Fetching restaurant with ID:', restaurantId);
      
      const { data, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('id', restaurantId)
        .single();
      
      if (error) {
        console.error('Error fetching restaurant:', error);
        throw error;
      }
      
      console.log('Restaurant data:', data);
      
      // Vérifier les permissions
      const canAccess = (data.owner_id === user?.id) || (profile?.user_type === 'admin');
      
      if (!canAccess) {
        toast.error('Accès non autorisé à ce restaurant');
        navigate('/');
        return;
      }
      
      setRestaurant(data);
    } catch (error: any) {
      console.error('Error fetching restaurant:', error);
      toast.error('Restaurant non trouvé');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserRestaurant = async () => {
    try {
      setLoading(true);
      console.log('Fetching restaurant for user:', user?.id);
      
      const { data, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('owner_id', user?.id)
        .single();
      
      if (error) {
        console.error('Error fetching user restaurant:', error);
        if (error.code === 'PGRST116') {
          // Aucun restaurant trouvé
          navigate('/create-restaurant');
          return;
        }
        throw error;
      }
      
      console.log('User restaurant data:', data);
      setRestaurant(data);
      // Mettre à jour l'URL avec l'ID du restaurant
      navigate(`/restaurant-dashboard/${data.id}`, { replace: true });
    } catch (error: any) {
      console.error('Error fetching user restaurant:', error);
      toast.error('Error al cargar el restaurante');
      navigate('/create-restaurant');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user || !profile) {
      console.log('User or profile not loaded yet');
      return;
    }

    if (id) {
      // Accès direct avec un ID spécifique
      fetchRestaurant(id);
    } else {
      // Pour les utilisateurs restaurant, chercher leur restaurant
      if (profile.user_type === 'restaurant') {
        fetchUserRestaurant();
      } else if (profile.user_type === 'admin') {
        // Pour les admins, rediriger vers la page admin
        navigate('/admin/restaurants');
      } else {
        navigate('/');
      }
    }
  }, [user, profile, id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-delivery-orange mx-auto"></div>
          <p className="mt-4 text-gray-600">{t('message.loading')}</p>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Ningún restaurante encontrado</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              {profile?.user_type === 'restaurant' 
                ? 'Aún no has creado un restaurante.' 
                : 'No tienes acceso a ningún restaurante.'
              }
            </p>
            {profile?.user_type === 'restaurant' && (
              <Button 
                onClick={() => navigate('/create-restaurant')}
                className="w-full bg-delivery-orange hover:bg-delivery-orange-hover"
              >
                Crear un restaurante
              </Button>
            )}
            {profile?.user_type === 'admin' && (
              <Button 
                onClick={() => navigate('/admin/restaurants')}
                className="w-full bg-delivery-orange hover:bg-delivery-orange-hover"
              >
                Gestionar restaurantes
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{t('restaurant.dashboard')}</h1>
              <p className="text-gray-600">
                {t('restaurant.manage')} {restaurant.name} {t('restaurant.realTime')}
                {profile?.user_type === 'admin' && (
                  <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">ADMIN</span>
                )}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                {t('restaurant.status')}: <span className={`font-medium ${restaurant.is_open ? 'text-green-600' : 'text-red-600'}`}>
                  {restaurant.is_open ? t('restaurant.open') : t('restaurant.closed')}
                </span>
              </div>
              <Button
                variant="outline"
                onClick={() => navigate('/')}
              >
                {t('restaurant.backToHome')}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-6">
        <div className="flex gap-6">
          <div className="hidden md:block w-60 shrink-0">
            <RestaurantSidebarNav activeTab={activeTab} onChange={setActiveTab} />
          </div>
          <div className="flex-1">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-7 mb-6 md:hidden">
                <TabsTrigger value="overview" className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  {t('restaurant.overview')}
                </TabsTrigger>
                <TabsTrigger value="menu" className="flex items-center gap-2">
                  <Utensils className="h-4 w-4" />
                  {t('restaurant.menu')}
                </TabsTrigger>
                <TabsTrigger value="categories" className="flex items-center gap-2">
                  <Tags className="h-4 w-4" />
                  Catégories
                </TabsTrigger>
                <TabsTrigger value="orders" className="flex items-center gap-2">
                  <ShoppingCart className="h-4 w-4" />
                  {t('restaurant.orders')}
                </TabsTrigger>
                <TabsTrigger value="reviews" className="flex items-center gap-2">
                  <Star className="h-4 w-4" />
                  {t('restaurant.reviews')}
                </TabsTrigger>
                <TabsTrigger value="reports" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  {t('restaurant.reports')}
                </TabsTrigger>
                <TabsTrigger value="profile" className="flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  {t('restaurant.profile')}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview">
                <RestaurantOverview />
              </TabsContent>

              <TabsContent value="menu">
                <RestaurantMenu />
              </TabsContent>

              <TabsContent value="categories">
                <RestaurantMenuCategories restaurantId={restaurant.id} />
              </TabsContent>

              <TabsContent value="orders">
                <RestaurantOrders />
              </TabsContent>

              <TabsContent value="reviews">
                <RestaurantReviews />
              </TabsContent>

              <TabsContent value="reports">
                <RestaurantReports />
              </TabsContent>

              <TabsContent value="profile">
                <RestaurantProfile />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>
    </div>
  );
};

export default RestaurantDashboard;
