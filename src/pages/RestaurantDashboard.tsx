
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart3, Utensils, ShoppingCart, Star, Settings } from 'lucide-react';
import { RestaurantOverview } from '@/components/restaurant/RestaurantOverview';
import { RestaurantMenu } from '@/components/restaurant/RestaurantMenu';
import { RestaurantOrders } from '@/components/restaurant/RestaurantOrders';
import { RestaurantReviews } from '@/components/restaurant/RestaurantReviews';
import { RestaurantProfile } from '@/components/restaurant/RestaurantProfile';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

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
      
      // Vérifier que l'utilisateur est le propriétaire
      if (data.owner_id !== user?.id && profile?.user_type !== 'admin') {
        toast.error('Accès non autorisé');
        navigate('/');
        return;
      }
      
      setRestaurant(data);
    } catch (error: any) {
      console.error('Error fetching restaurant:', error);
      toast.error('Restaurant introuvable');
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
          // Aucun restaurant trouvé, rediriger vers la création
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
      toast.error('Erreur lors du chargement du restaurant');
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
    } else if (profile.user_type === 'restaurant') {
      // Redirection automatique pour les utilisateurs restaurant
      fetchUserRestaurant();
    } else {
      navigate('/');
    }
  }, [user, profile, id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-delivery-orange mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement du dashboard...</p>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Aucun restaurant trouvé</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">Vous n'avez pas encore créé de restaurant.</p>
            <Button 
              onClick={() => navigate('/create-restaurant')}
              className="w-full bg-delivery-orange hover:bg-delivery-orange-hover"
            >
              Créer un restaurant
            </Button>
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
              <h1 className="text-2xl font-bold text-gray-900">Dashboard Restaurant</h1>
              <p className="text-gray-600">Gérez {restaurant.name} en temps réel</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                Statut: <span className={`font-medium ${restaurant.is_open ? 'text-green-600' : 'text-red-600'}`}>
                  {restaurant.is_open ? 'Ouvert' : 'Fermé'}
                </span>
              </div>
              <Button
                variant="outline"
                onClick={() => navigate('/')}
              >
                Retour à l'accueil
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5 mb-6">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Vue d'ensemble
            </TabsTrigger>
            <TabsTrigger value="menu" className="flex items-center gap-2">
              <Utensils className="h-4 w-4" />
              Menu
            </TabsTrigger>
            <TabsTrigger value="orders" className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4" />
              Commandes
            </TabsTrigger>
            <TabsTrigger value="reviews" className="flex items-center gap-2">
              <Star className="h-4 w-4" />
              Avis
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Profil
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <RestaurantOverview />
          </TabsContent>

          <TabsContent value="menu">
            <RestaurantMenu />
          </TabsContent>

          <TabsContent value="orders">
            <RestaurantOrders />
          </TabsContent>

          <TabsContent value="reviews">
            <RestaurantReviews />
          </TabsContent>

          <TabsContent value="profile">
            <RestaurantProfile />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default RestaurantDashboard;
