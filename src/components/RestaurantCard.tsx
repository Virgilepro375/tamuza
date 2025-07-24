
import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin, Star } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { RestaurantSchedule } from './RestaurantSchedule';
import { useLanguage } from '@/hooks/useLanguage';

interface Restaurant {
  id: string;
  name: string;
  description: string | null;
  address: string;
  image_url: string | null;
  is_open: boolean;
  delivery_fee: number;
  delivery_time: number;
  schedules?: Array<{
    day_of_week: number;
    open_time: string;
    close_time: string;
    is_open: boolean;
  }>;
}

interface RestaurantCardProps {
  restaurant: Restaurant;
}

export const RestaurantCard = ({ restaurant }: RestaurantCardProps) => {
  const { t } = useLanguage();

  // Vérifier si le restaurant est actuellement ouvert basé sur les horaires
  const getCurrentDayStatus = () => {
    if (!restaurant.schedules || restaurant.schedules.length === 0) {
      return restaurant.is_open;
    }

    const now = new Date();
    const currentDay = now.getDay(); // 0 = dimanche, 1 = lundi, etc.
    const currentTime = now.toTimeString().slice(0, 5); // HH:MM

    const todaySchedule = restaurant.schedules.find(
      schedule => schedule.day_of_week === currentDay
    );

    if (!todaySchedule || !todaySchedule.is_open) {
      return false;
    }

    // Vérifier si l'heure actuelle est dans les heures d'ouverture
    return currentTime >= todaySchedule.open_time && currentTime <= todaySchedule.close_time;
  };

  const isCurrentlyOpen = getCurrentDayStatus() && restaurant.is_open;

  return (
    <Card className={`overflow-hidden hover:shadow-lg transition-shadow ${!isCurrentlyOpen ? 'opacity-75' : ''}`}>
      <Link to={`/restaurants/${restaurant.id}`}>
        <div className="relative">
          <img
            src={restaurant.image_url || '/placeholder.svg'}
            alt={restaurant.name}
            className="w-full h-48 object-cover"
          />
          <div className="absolute top-2 right-2">
            <Badge variant={isCurrentlyOpen ? "default" : "secondary"}>
              {isCurrentlyOpen ? t('restaurant.open') : t('restaurant.closed')}
            </Badge>
          </div>
        </div>
      </Link>
      
      <CardContent className="p-4">
        <Link to={`/restaurants/${restaurant.id}`}>
          <h3 className="font-semibold text-lg mb-2 hover:text-delivery-orange transition-colors">
            {restaurant.name}
          </h3>
        </Link>
        
        {restaurant.description && (
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
            {restaurant.description}
          </p>
        )}

        <div className="space-y-2 mb-4">
          <div className="flex items-center text-sm text-gray-600">
            <MapPin className="h-4 w-4 mr-1" />
            <span className="truncate">{restaurant.address}</span>
          </div>
          
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center text-gray-600">
              <Clock className="h-4 w-4 mr-1" />
              <span>{restaurant.delivery_time} {t('unit.minutes')}</span>
            </div>
            <div className="flex items-center text-gray-600">
              <span>{restaurant.delivery_fee} {t('unit.fcfa')}</span>
            </div>
          </div>
        </div>

        {/* Horaires d'ouverture */}
        <RestaurantSchedule 
          restaurantId={restaurant.id} 
          showTitle={false}
          className="border-t pt-3 mt-3"
        />
      </CardContent>
    </Card>
  );
};
