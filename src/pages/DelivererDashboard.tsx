
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { DelivererHeader } from '@/components/deliverer/DelivererHeader';
import { AvailabilityToggle } from '@/components/deliverer/AvailabilityToggle';
import { OrdersList } from '@/components/deliverer/OrdersList';
import { DelivererProfile } from '@/components/deliverer/DelivererProfile';
import { DelivererStats } from '@/components/deliverer/DelivererStats';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { Package, User, BarChart3, MapPin } from 'lucide-react';

const DelivererDashboard = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [deliverer, setDeliverer] = useState(null);
  const [activeTab, setActiveTab] = useState('orders');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDelivererData();
  }, [user]);

  const fetchDelivererData = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('deliverers')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching deliverer:', error);
        return;
      }

      setDeliverer(data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-delivery-orange"></div>
      </div>
    );
  }

  if (!deliverer) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="p-6 text-center">
            <Package className="h-16 w-16 mx-auto mb-4 text-gray-400" />
            <h2 className="text-xl font-semibold mb-2">{t('deliverer.notRegistered')}</h2>
            <p className="text-gray-600 mb-4">{t('deliverer.contactAdmin')}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <DelivererHeader deliverer={deliverer} />
      
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Availability Toggle */}
        <div className="mb-6">
          <AvailabilityToggle 
            deliverer={deliverer} 
            onStatusChange={fetchDelivererData}
          />
        </div>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-white shadow-sm">
            <TabsTrigger value="orders" className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              <span className="hidden sm:inline">{t('deliverer.orders')}</span>
            </TabsTrigger>
            <TabsTrigger value="navigation" className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              <span className="hidden sm:inline">{t('deliverer.navigation')}</span>
            </TabsTrigger>
            <TabsTrigger value="stats" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">{t('deliverer.stats')}</span>
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">{t('deliverer.profile')}</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="orders">
            <OrdersList delivererId={deliverer.id} />
          </TabsContent>

          <TabsContent value="navigation">
            <div className="bg-white rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4">{t('deliverer.navigation')}</h3>
              <p className="text-gray-600">{t('deliverer.navigationHelp')}</p>
            </div>
          </TabsContent>

          <TabsContent value="stats">
            <DelivererStats delivererId={deliverer.id} />
          </TabsContent>

          <TabsContent value="profile">
            <DelivererProfile deliverer={deliverer} onUpdate={fetchDelivererData} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default DelivererDashboard;
