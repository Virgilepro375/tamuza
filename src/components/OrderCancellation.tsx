
import React from 'react';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { X, Clock } from 'lucide-react';
import { useOrderCancellation } from '@/hooks/useOrderCancellation';
import { useLanguage } from '@/hooks/useLanguage';

interface OrderCancellationProps {
  order: {
    id: string;
    status: string;
    created_at: string;
    total_amount: number;
    restaurant?: {
      name: string;
    };
  };
  onOrderCancelled?: () => void;
}

export const OrderCancellation: React.FC<OrderCancellationProps> = ({ order, onOrderCancelled }) => {
  const { cancelOrder, canCancelOrder, isLoading } = useOrderCancellation();
  const { t } = useLanguage();
  
  const { canCancel, remainingMinutes, reason } = canCancelOrder(order);

  const handleCancelOrder = async () => {
    const success = await cancelOrder(order.id);
    if (success && onOrderCancelled) {
      onOrderCancelled();
    }
  };

  if (!canCancel) {
    return null;
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
          <X className="h-4 w-4 mr-1" />
          Annuler la commande
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <X className="h-5 w-5 text-red-600" />
            Annuler la commande #{order.id.slice(-6).toUpperCase()}
          </AlertDialogTitle>
          <AlertDialogDescription className="space-y-3">
            <div>
              Êtes-vous sûr de vouloir annuler cette commande ?
            </div>
            
            {order.restaurant && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="text-sm"><strong>Restaurant :</strong> {order.restaurant.name}</p>
                <p className="text-sm"><strong>Montant :</strong> {Math.round(Number(order.total_amount)).toLocaleString()} FCFA</p>
              </div>
            )}
            
            <div className="flex items-center gap-2 text-orange-600 bg-orange-50 p-2 rounded">
              <Clock className="h-4 w-4" />
              <span className="text-sm">{reason}</span>
            </div>
            
            <p className="text-sm text-gray-600">
              Cette action ne peut pas être annulée. Le remboursement sera traité automatiquement.
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Garder la commande</AlertDialogCancel>
          <AlertDialogAction 
            onClick={handleCancelOrder}
            disabled={isLoading}
            className="bg-red-600 hover:bg-red-700"
          >
            {isLoading ? 'Annulation...' : 'Oui, annuler'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
