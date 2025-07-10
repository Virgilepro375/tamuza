
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface Schedule {
  id: string;
  restaurant_id: string;
  day_of_week: number;
  open_time: string;
  close_time: string;
  is_open: boolean;
  created_at: string;
  updated_at: string;
}

export const useSchedules = () => {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchSchedules = async () => {
    try {
      const { data, error } = await supabase
        .from('schedules')
        .select('*')
        .order('day_of_week');

      if (error) throw error;
      setSchedules(data || []);
    } catch (error) {
      console.error('Error fetching schedules:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les plannings",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createSchedule = async (schedule: Omit<Schedule, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('schedules')
        .insert([schedule])
        .select()
        .single();

      if (error) throw error;
      
      setSchedules(prev => [...prev, data]);
      toast({
        title: "Succès",
        description: "Planning créé avec succès",
      });
      
      return data;
    } catch (error) {
      console.error('Error creating schedule:', error);
      toast({
        title: "Erreur",
        description: "Impossible de créer le planning",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateSchedule = async (id: string, updates: Partial<Schedule>) => {
    try {
      const { data, error } = await supabase
        .from('schedules')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      
      setSchedules(prev => prev.map(schedule => 
        schedule.id === id ? data : schedule
      ));
      
      toast({
        title: "Succès",
        description: "Planning mis à jour avec succès",
      });
      
      return data;
    } catch (error) {
      console.error('Error updating schedule:', error);
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour le planning",
        variant: "destructive",
      });
      throw error;
    }
  };

  const deleteSchedule = async (id: string) => {
    try {
      const { error } = await supabase
        .from('schedules')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setSchedules(prev => prev.filter(schedule => schedule.id !== id));
      toast({
        title: "Succès",
        description: "Planning supprimé avec succès",
      });
    } catch (error) {
      console.error('Error deleting schedule:', error);
      toast({
        title: "Erreur",
        description: "Impossible de supprimer le planning",
        variant: "destructive",
      });
      throw error;
    }
  };

  useEffect(() => {
    fetchSchedules();
  }, []);

  return {
    schedules,
    loading,
    createSchedule,
    updateSchedule,
    deleteSchedule,
    refetch: fetchSchedules,
  };
};
