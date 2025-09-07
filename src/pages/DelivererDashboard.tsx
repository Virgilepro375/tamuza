import React, { useState } from 'react';
import { DelivererHeader } from '@/components/deliverer/DelivererHeader';
import { AvailabilityToggle } from '@/components/deliverer/AvailabilityToggle';
import { OrdersList } from '@/components/deliverer/OrdersList';
import { DelivererStats } from '@/components/deliverer/DelivererStats';
import { DelivererProfile } from '@/components/deliverer/DelivererProfile';
import { useLanguage } from '@/hooks/useLanguage';
import { useCurrentDeliverer } from '@/hooks/useCurrentDeliverer';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Truck, BarChart3, User } from 'lucide-react';

const DelivererDashboard = () => {
  const { t } = useLanguage();
  const { deliverer, updateDelivererStatus } = useCurrentDeliverer();
  const [activeTab, setActiveTab] = useState('orders');

  const handleStatusToggle = async (newStatus: 'online' | 'offline') => {
    if (!deliverer) return;
    
    const success = await updateDelivererStatus(newStatus);
    if (!success) {
      console.error('Failed to update deliverer status');
    }
  };

  if (!deliverer) {
    return (
      <div className="container mx-auto p-4">
        <Card>
          <CardContent className="p-8">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">
                {t('deliverer.loadingInfo')}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <DelivererHeader deliverer={deliverer} />
      
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Availability Toggle */}
        <Card className="mb-6 border-primary/20 bg-gradient-to-r from-card to-card/80">
          <CardContent className="p-6">
            <AvailabilityToggle 
              deliverer={deliverer}
              onToggle={handleStatusToggle}
            />
          </CardContent>
        </Card>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6 bg-muted/50">
            <TabsTrigger 
              value="orders" 
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <Truck className="w-4 h-4 mr-2" />
              {t('deliverer.orders.title')}
            </TabsTrigger>
            <TabsTrigger 
              value="stats"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              {t('deliverer.stats.title')}
            </TabsTrigger>
            <TabsTrigger 
              value="profile"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <User className="w-4 h-4 mr-2" />
              {t('deliverer.profile.title')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="orders" className="mt-0">
            <OrdersList />
          </TabsContent>

          <TabsContent value="stats" className="mt-0">
            <DelivererStats deliverer={deliverer} />
          </TabsContent>

          <TabsContent value="profile" className="mt-0">
            <DelivererProfile deliverer={deliverer} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default DelivererDashboard;