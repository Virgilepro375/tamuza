
import React from 'react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, CheckCircle } from 'lucide-react';
import { useRestaurants } from '@/hooks/useRestaurants';
import { toast } from 'sonner';

interface RestaurantStatusToggleProps {
  restaurantId: string;
  currentStatus: boolean;
  restaurantName: string;
}

export function RestaurantStatusToggle({ restaurantId, currentStatus, restaurantName }: RestaurantStatusToggleProps) {
  const { toggleRestaurantStatus } = useRestaurants();

  const handleStatusChange = async (isOpen: boolean) => {
    const result = await toggleRestaurantStatus(restaurantId, isOpen);
    
    if (result.success) {
      toast.success(
        isOpen 
          ? 'Restaurant ouvert avec succès' 
          : 'Restaurant fermé avec succès'
      );
    } else {
      toast.error('Erreur lors de la mise à jour du statut');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {currentStatus ? (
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
              {restaurantName}
            </Label>
            <p className="text-sm text-gray-600 mt-1">
              {currentStatus ? 'Actuellement ouvert' : 'Actuellement fermé'}
            </p>
          </div>
          <Switch
            id="restaurant-status"
            checked={currentStatus}
            onCheckedChange={handleStatusChange}
          />
        </div>
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-700">
            {currentStatus 
              ? 'Vos clients peuvent passer des commandes'
              : 'Vos clients ne peuvent pas passer de commandes'
            }
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
