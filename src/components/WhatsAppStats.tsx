
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, TrendingUp, Users, Clock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/hooks/useLanguage';

interface WhatsAppStatsData {
  totalRedirections: number;
  successfulRedirections: number;
  todayRedirections: number;
  optInRate: number;
  topRestaurants: Array<{
    name: string;
    redirections: number;
  }>;
}

export const WhatsAppStats = () => {
  const [stats, setStats] = useState<WhatsAppStatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Get total redirections
      const { data: totalData, error: totalError } = await supabase
        .from('whatsapp_redirections')
        .select('*');

      if (totalError) throw totalError;

      // Get today's redirections
      const today = new Date().toISOString().split('T')[0];
      const { data: todayData, error: todayError } = await supabase
        .from('whatsapp_redirections')
        .select('*')
        .gte('created_at', `${today}T00:00:00.000Z`)
        .lte('created_at', `${today}T23:59:59.999Z`);

      if (todayError) throw todayError;

      // Get top restaurants
      const { data: restaurantData, error: restaurantError } = await supabase
        .from('whatsapp_redirections')
        .select(`
          restaurant_id,
          restaurants (name)
        `)
        .eq('user_choice', true);

      if (restaurantError) throw restaurantError;

      // Process data
      const total = totalData?.length || 0;
      const successful = totalData?.filter(r => r.user_choice).length || 0;
      const today = todayData?.length || 0;
      const optInRate = total > 0 ? (successful / total) * 100 : 0;

      // Count by restaurant
      const restaurantCounts: Record<string, { name: string; count: number }> = {};
      restaurantData?.forEach(item => {
        const restaurantName = (item.restaurants as any)?.name || 'Unknown';
        if (!restaurantCounts[restaurantName]) {
          restaurantCounts[restaurantName] = { name: restaurantName, count: 0 };
        }
        restaurantCounts[restaurantName].count++;
      });

      const topRestaurants = Object.values(restaurantCounts)
        .sort((a, b) => b.count - a.count)
        .slice(0, 5)
        .map(r => ({ name: r.name, redirections: r.count }));

      setStats({
        totalRedirections: total,
        successfulRedirections: successful,
        todayRedirections: today,
        optInRate,
        topRestaurants
      });
    } catch (error) {
      console.error('Error fetching WhatsApp stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-1/2"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Redirections</p>
                <p className="text-2xl font-bold">{stats.totalRedirections}</p>
              </div>
              <MessageCircle className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Successful</p>
                <p className="text-2xl font-bold text-green-600">{stats.successfulRedirections}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Today</p>
                <p className="text-2xl font-bold">{stats.todayRedirections}</p>
              </div>
              <Clock className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Opt-in Rate</p>
                <p className="text-2xl font-bold">{stats.optInRate.toFixed(1)}%</p>
              </div>
              <Users className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top Restaurants by WhatsApp Usage</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {stats.topRestaurants.map((restaurant, index) => (
              <div key={restaurant.name} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Badge variant="outline">{index + 1}</Badge>
                  <span className="font-medium">{restaurant.name}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <MessageCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm font-medium">{restaurant.redirections}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
