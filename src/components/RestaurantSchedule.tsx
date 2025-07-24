
import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { supabase } from '@/integrations/supabase/client';

interface Schedule {
  id: string;
  day_of_week: number;
  open_time: string;
  close_time: string;
  is_open: boolean;
}

interface RestaurantScheduleProps {
  restaurantId: string;
  className?: string;
  showTitle?: boolean;
}

export const RestaurantSchedule = ({ restaurantId, className = '', showTitle = true }: RestaurantScheduleProps) => {
  const { t } = useLanguage();
  const [schedules, setSchedules] = useState<Schedule[]>([]);

  const dayNames = [
    t('schedule.sunday'),
    t('schedule.monday'),
    t('schedule.tuesday'),
    t('schedule.wednesday'),
    t('schedule.thursday'),
    t('schedule.friday'),
    t('schedule.saturday')
  ];

  useEffect(() => {
    const fetchSchedules = async () => {
      try {
        const { data, error } = await supabase
          .from('schedules')
          .select('*')
          .eq('restaurant_id', restaurantId)
          .order('day_of_week');

        if (!error && data) {
          setSchedules(data);
        }
      } catch (error) {
        console.error('Error fetching schedules:', error);
      }
    };

    if (restaurantId) {
      fetchSchedules();
    }
  }, [restaurantId]);

  if (schedules.length === 0) {
    return null;
  }

  return (
    <div className={className}>
      {showTitle && (
        <h3 className="flex items-center gap-2 font-semibold mb-3">
          <Clock className="h-5 w-5" />
          {t('schedule.openingHours')}
        </h3>
      )}
      <div className="space-y-2">
        {schedules.map((schedule) => (
          <div key={schedule.id} className="flex justify-between items-center text-sm">
            <span className="font-medium">{dayNames[schedule.day_of_week]}</span>
            {schedule.is_open ? (
              <span className="text-green-600">
                {schedule.open_time} - {schedule.close_time}
              </span>
            ) : (
              <span className="text-red-500">{t('schedule.closed')}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
