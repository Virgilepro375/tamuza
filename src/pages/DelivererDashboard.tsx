import React, { useState } from 'react';
import { DelivererHeader } from '@/components/deliverer/DelivererHeader';
import { AvailabilityToggle } from '@/components/deliverer/AvailabilityToggle';
import { OrdersList } from '@/components/deliverer/OrdersList';
import { DelivererStats } from '@/components/deliverer/DelivererStats';
import { DelivererProfile } from '@/components/deliverer/DelivererProfile';
import { useLanguage } from '@/hooks/useLanguage';
import { useDeliverers } from '@/hooks/useDeliverers';
import { useAuth } from '@/hooks/useAuth';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Truck, BarChart3, User } from 'lucide-react';

const DelivererDashboard = () => {
  const { t } = useLanguage();
  const { deliverers, updateDelivererStatus } = useDeliverers();
  const { profile, user } = useAuth();
  const [activeTab, setActiveTab] = useState('orders');

  // Use real user data or create mock deliverer data based on authenticated user
  const currentDeliverer = {
    id: user?.id || '1',
    name: profile ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || 'Livreur' : 'Livreur',
    phone: profile?.phone || '+237 123 456 789',
    whatsapp_number: profile?.whatsapp_number || profile?.phone || '+237 123 456 789',
    zone: 'Centre-ville',
    rating: 4.8,
    deliveries_count: 156,
    status: 'online' as const,
    vehicle: 'Moto',
    is_available: true,
    user_id: user?.id || 'user-1',
    created_at: '2024-01-01',
    updated_at: '2024-01-01'
  };

  const handleStatusToggle = async (newStatus: 'online' | 'offline') => {
    if (currentDeliverer) {
      await updateDelivererStatus(currentDeliverer.id, newStatus);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <DelivererHeader deliverer={currentDeliverer} />
      
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Availability Toggle */}
        <Card className="mb-6 border-primary/20 bg-gradient-to-r from-card to-card/80">
          <CardContent className="p-6">
            <AvailabilityToggle 
              deliverer={currentDeliverer}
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
            <OrdersList deliverer={currentDeliverer} />
          </TabsContent>

          <TabsContent value="stats" className="mt-0">
            <DelivererStats deliverer={currentDeliverer} />
          </TabsContent>

          <TabsContent value="profile" className="mt-0">
            <DelivererProfile deliverer={currentDeliverer} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default DelivererDashboard;