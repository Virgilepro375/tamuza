
import React, { useState, useEffect } from 'react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, CheckCircle } from 'lucide-react';
import { useRestaurants } from '@/hooks/useRestaurants';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface RestaurantStatusToggleProps {
  restaurantId: string;
  currentStatus?: boolean;
  restaurantName?: string;
}

export function RestaurantStatusToggle({ restaurantId, currentStatus = true, restaurantName = "Mon Restaurant" }: RestaurantStatusToggleProps) {
  const [isOpen, setIsOpen] = useState(currentStatus);
  const [loading, setLoading] = useState(false);
  const [restaurantData, setRestaurantData] = useState<any>(null);

  // Charger les données du restaurant
  useEffect(() => {
    const fetchRestaurant = async () => {
      try {
        const { data, error } = await supabase
          .from('restaurants')
          .select('*')
          .eq('id', restaurantId)
          .single();

        if (error) throw error;

        setRestaurantData(data);
        setIsOpen(data.is_open);
      } catch (error) {
        console.error('Error fetching restaurant:', error);
      }
    };

    if (restaurantId) {
      fetchRestaurant();
    }
  }, [restaurantId]);

  const handleStatusChange = async (newStatus: boolean) => {
    if (loading) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('restaurants')
        .update({ is_open: newStatus })
        .eq('id', restaurantId);

      if (error) throw error;

      setIsOpen(newStatus);
      toast.success(
        newStatus 
          ? 'Restaurant ouvert avec succès' 
          : 'Restaurant fermé avec succès'
      );
    } catch (error) {
      console.error('Error updating restaurant status:', error);
      toast.error('Erreur lors de la mise à jour du statut');
    } finally {
      setLoading(false);
    }
  };

  const displayName = restaurantData?.name || restaurantName;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {isOpen ? (
            <CheckCircle className="h-5 w-5 text-green-600" />
          ) : (
            <Clock className="h-5 w-5 text-red-600" />
          )}
          Statut du Restaurant
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div>
            <Label htmlFor="restaurant-status" className="text-base font-medium">
              {displayName}
            </Label>
            <p className="text-sm text-gray-600 mt-1">
              {isOpen ? 'Actuellement ouvert' : 'Actuellement fermé'}
            </p>
          </div>
          <Switch
            id="restaurant-status"
            checked={isOpen}
            onCheckedChange={handleStatusChange}
            disabled={loading}
          />
        </div>
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-700">
            {isOpen 
              ? 'Vos clients peuvent passer des commandes'
              : 'Vos clients ne peuvent pas passer de commandes'
            }
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
