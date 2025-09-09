import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { supabase } from '@/integrations/supabase/client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { History, DollarSign, TrendingUp, TrendingDown } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface EarningsRecord {
  id: string;
  amount: number;
  type: string;
  description: string | null;
  created_at: string;
}

interface EarningsHistoryModalProps {
  delivererId: string;
}

export const EarningsHistoryModal: React.FC<EarningsHistoryModalProps> = ({
  delivererId,
}) => {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [earnings, setEarnings] = useState<EarningsRecord[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      fetchEarningsHistory();
    }
  }, [open, delivererId]);

  const fetchEarningsHistory = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('deliverer_earnings')
        .select('*')
        .eq('deliverer_id', delivererId)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      
      setEarnings(data || []);
    } catch (error) {
      console.error('Error fetching earnings history:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'delivery_fee':
      case 'tip':
      case 'bonus':
        return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'payout':
      case 'penalty':
        return <TrendingDown className="w-4 h-4 text-red-500" />;
      default:
        return <DollarSign className="w-4 h-4 text-gray-500" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'delivery_fee':
        return 'bg-blue-100 text-blue-800';
      case 'tip':
        return 'bg-green-100 text-green-800';
      case 'bonus':
        return 'bg-purple-100 text-purple-800';
      case 'payout':
        return 'bg-red-100 text-red-800';
      case 'penalty':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'delivery_fee':
        return t('deliverer.earnings.deliveryFee');
      case 'tip':
        return t('deliverer.earnings.tip');
      case 'bonus':
        return t('deliverer.earnings.bonus');
      case 'payout':
        return t('deliverer.earnings.payout');
      case 'penalty':
        return t('deliverer.earnings.penalty');
      default:
        return type;
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <History className="w-4 h-4 mr-2" />
          {t('deliverer.stats.history')}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History className="w-5 h-5 text-blue-500" />
            {t('deliverer.history.title')}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : earnings.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {t('deliverer.history.noRecords')}
            </div>
          ) : (
            earnings.map((earning) => (
              <div
                key={earning.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {getTypeIcon(earning.type)}
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge className={getTypeColor(earning.type)}>
                        {getTypeLabel(earning.type)}
                      </Badge>
                    </div>
                    {earning.description && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {earning.description}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(earning.created_at), 'dd MMM yyyy, HH:mm', { locale: es })}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-semibold ${
                    ['delivery_fee', 'tip', 'bonus'].includes(earning.type)
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}>
                    {['delivery_fee', 'tip', 'bonus'].includes(earning.type) ? '+' : '-'}
                    {Math.abs(earning.amount).toLocaleString()} FCFA
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};