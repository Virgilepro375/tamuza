import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { Deliverer } from './useDeliverers';

export const useCurrentDeliverer = () => {
  const { user, profile } = useAuth();
  const [deliverer, setDeliverer] = useState<Deliverer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCurrentDeliverer = async () => {
      if (!user || profile?.user_type !== 'deliverer') {
        setDeliverer(null);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        
        const { data, error } = await supabase
          .from('deliverers')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (error) {
          console.error('Error fetching current deliverer:', error);
          setDeliverer(null);
          return;
        }

        console.log('Current deliverer data:', data);

        const typedDeliverer: Deliverer = {
          ...data,
          status: data.status as 'online' | 'busy' | 'offline',
          rating: data.rating || 5.0,
          deliveries_count: data.deliveries_count || 0
        };

        setDeliverer(typedDeliverer);
      } catch (error) {
        console.error('Error in fetchCurrentDeliverer:', error);
        setDeliverer(null);
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentDeliverer();
  }, [user, profile]);

  useEffect(() => {
    if (!deliverer?.id) return;

    const channel = supabase
      .channel('current-deliverer-updates')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'deliverers', filter: `id=eq.${deliverer.id}` },
        (payload) => {
          const d: any = (payload as any).new;
          setDeliverer(prev => prev ? {
            ...prev,
            deliveries_count: d?.deliveries_count ?? prev.deliveries_count,
            rating: d?.rating ?? prev.rating,
            earnings_balance: d?.earnings_balance ?? prev.earnings_balance,
            total_earnings: d?.total_earnings ?? prev.total_earnings,
            status: (d?.status as any) ?? prev.status,
            updated_at: d?.updated_at ?? prev.updated_at
          } : prev);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [deliverer?.id]);

  const updateDelivererStatus = async (status: 'online' | 'busy' | 'offline') => {
    if (!deliverer) return false;

    try {
      const { error } = await supabase
        .from('deliverers')
        .update({ 
          status, 
          updated_at: new Date().toISOString(),
          is_available: status === 'online'
        })
        .eq('id', deliverer.id);

      if (error) {
        console.error('Error updating deliverer status:', error);
        return false;
      }

      setDeliverer(prev => prev ? {
        ...prev,
        status,
        is_available: status === 'online',
        updated_at: new Date().toISOString()
      } : null);

      return true;
    } catch (error) {
      console.error('Error in updateDelivererStatus:', error);
      return false;
    }
  };

  return {
    deliverer,
    loading,
    updateDelivererStatus
  };
};