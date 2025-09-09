import React, { useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Wallet, DollarSign } from 'lucide-react';

interface WithdrawModalProps {
  delivererId: string;
  currentBalance: number;
  onWithdrawSuccess: () => void;
}

export const WithdrawModal: React.FC<WithdrawModalProps> = ({
  delivererId,
  currentBalance,
  onWithdrawSuccess,
}) => {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleWithdraw = async () => {
    const withdrawAmount = parseFloat(amount);
    
    if (!withdrawAmount || withdrawAmount <= 0) {
      toast.error(t('deliverer.withdraw.invalidAmount'));
      return;
    }

    if (withdrawAmount > currentBalance) {
      toast.error(t('deliverer.withdraw.insufficientBalance'));
      return;
    }

    try {
      setLoading(true);

      // Create a payout record in deliverer_earnings
      const { error } = await supabase
        .from('deliverer_earnings')
        .insert({
          deliverer_id: delivererId,
          amount: withdrawAmount,
          type: 'payout',
          description: `Retrait de ${withdrawAmount} FCFA`
        });

      if (error) throw error;

      toast.success(t('deliverer.withdraw.success'));
      setOpen(false);
      setAmount('');
      onWithdrawSuccess();
    } catch (error) {
      console.error('Error processing withdrawal:', error);
      toast.error(t('deliverer.withdraw.error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="flex-1 bg-green-500 text-white hover:bg-green-600">
          <Wallet className="w-4 h-4 mr-2" />
          {t('deliverer.stats.withdraw')}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-green-500" />
            {t('deliverer.withdraw.title')}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-muted-foreground">
              {t('deliverer.withdraw.availableBalance')}
            </p>
            <p className="text-2xl font-bold text-green-600">
              {currentBalance.toLocaleString()} FCFA
            </p>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="amount">{t('deliverer.withdraw.amountToWithdraw')}</Label>
            <Input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              max={currentBalance}
              min="1"
            />
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setOpen(false)}
            >
              {t('common.cancel')}
            </Button>
            <Button
              className="flex-1 bg-green-500 hover:bg-green-600"
              onClick={handleWithdraw}
              disabled={loading || !amount}
            >
              {loading ? t('common.loading') : t('deliverer.withdraw.confirm')}
            </Button>
          </div>

          <p className="text-xs text-muted-foreground">
            {t('deliverer.withdraw.note')}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};