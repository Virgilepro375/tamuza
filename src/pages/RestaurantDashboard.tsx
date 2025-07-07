
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, Utensils, ShoppingCart, Star, Settings } from 'lucide-react';
import { RestaurantOverview } from '@/components/restaurant/RestaurantOverview';
import { RestaurantMenu } from '@/components/restaurant/RestaurantMenu';
import { RestaurantOrders } from '@/components/restaurant/RestaurantOrders';
import { RestaurantReviews } from '@/components/restaurant/RestaurantReviews';
import { RestaurantProfile } from '@/components/restaurant/RestaurantProfile';

const RestaurantDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Dashboard Restaurant</h1>
              <p className="text-gray-600">Gérez votre restaurant en temps réel</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                Restaurant: <span className="font-medium">Mon Restaurant</span>
              </div>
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
