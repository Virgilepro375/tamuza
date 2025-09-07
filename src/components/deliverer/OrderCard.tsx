import React, { useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  MapPin, 
  Clock, 
  DollarSign, 
  Phone, 
  Navigation, 
  CheckCircle, 
  XCircle,
  Truck,
  Package
} from 'lucide-react';
import { toast } from 'sonner';

interface Order {
  id: string;
  restaurant_name: string;
  restaurant_address: string;
  customer_name: string;
  customer_address: string;
  customer_phone: string;
  total_amount: number;
  delivery_fee: number;
  commission: number;
  distance: string;
  estimated_time: string;
  status: 'assigned' | 'accepted' | 'picking_up' | 'delivering' | 'completed';
  created_at: string;
  assignment_id?: string;
  order_items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
}

interface OrderCardProps {
  order: Order;
  onAccept?: (orderId: string) => Promise<boolean>;
  onDecline?: (orderId: string) => void;
  onUpdateStatus?: (assignmentId: string, status: Order['status']) => Promise<boolean>;
  showActions?: boolean;
  isHistory?: boolean;
  isAccepting?: boolean;
}

export const OrderCard: React.FC<OrderCardProps> = ({ 
  order, 
  onAccept, 
  onDecline, 
  onUpdateStatus,
  showActions = false,
  isHistory = false,
  isAccepting = false
}) => {
  const { t } = useLanguage();
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    { key: 'arrivedAtRestaurant', label: t('deliverer.orderDetails.steps.arrivedAtRestaurant') },
    { key: 'pickedUpOrder', label: t('deliverer.orderDetails.steps.pickedUpOrder') },
    { key: 'enRoute', label: t('deliverer.orderDetails.steps.enRoute') },
    { key: 'delivered', label: t('deliverer.orderDetails.steps.delivered') }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'assigned':
        return <Badge variant="outline" className="border-orange-500 text-orange-600">{t('deliverer.orderDetails.status.new')}</Badge>;
      case 'accepted':
        return <Badge variant="default" className="bg-blue-500">{t('deliverer.orderDetails.status.accepted')}</Badge>;
      case 'picking_up':
        return <Badge variant="default" className="bg-purple-500">{t('deliverer.orderDetails.status.pickingUp')}</Badge>;
      case 'delivering':
        return <Badge variant="default" className="bg-orange-500">{t('deliverer.orderDetails.status.delivering')}</Badge>;
      case 'completed':
        return <Badge variant="default" className="bg-green-500">{t('deliverer.orderDetails.status.completed')}</Badge>;
      default:
        return <Badge variant="outline">{t('deliverer.orderDetails.status.unknown')}</Badge>;
    }
  };

  const handleAccept = async () => {
    if (onAccept) {
      const success = await onAccept(order.id);
      if (success) {
        toast.success(t('deliverer.orderDetails.acceptSuccess'));
      } else {
        toast.error(t('deliverer.orderDetails.acceptError'));
      }
    }
  };

  const handleDecline = () => {
    if (onDecline) {
      onDecline(order.id);
      toast.info(t('deliverer.orderDetails.declined'));
    }
  };

  const handleNextStep = async () => {
    if (currentStep < steps.length - 1 && onUpdateStatus && order.assignment_id) {
      const statusMap = {
        0: 'picking_up',
        1: 'delivering', 
        2: 'delivering',
        3: 'completed'
      };
      
      const newStatus = statusMap[currentStep + 1 as keyof typeof statusMap];
      if (newStatus) {
        const success = await onUpdateStatus(order.assignment_id, newStatus as Order['status']);
        if (success) {
          setCurrentStep(currentStep + 1);
          toast.success(`${t('deliverer.orderDetails.stepCompleted')} "${steps[currentStep + 1].label}"`);
        } else {
          toast.error(t('deliverer.orderDetails.statusUpdateError'));
        }
      }
    }
  };

  const openNavigation = (address: string, type: 'restaurant' | 'customer') => {
    const encodedAddress = encodeURIComponent(address);
    const mapsUrl = `https://maps.google.com/?q=${encodedAddress}`;
    window.open(mapsUrl, '_blank');
    
    toast.info(
      type === 'restaurant' 
        ? t('deliverer.orderDetails.navigationRestaurant')
        : t('deliverer.orderDetails.navigationCustomer')
    );
  };

  const callCustomer = () => {
    window.location.href = `tel:${order.customer_phone}`;
  };

  return (
    <Card className="border-l-4 border-l-primary hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-lg">{order.restaurant_name}</h3>
              {getStatusBadge(order.status)}
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                <span>{order.estimated_time}</span>
              </div>
              <div className="flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                <span>{order.distance}</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="font-semibold text-lg text-green-600">
              +{order.commission.toLocaleString()} FCFA
            </div>
            <div className="text-sm text-muted-foreground">{t('deliverer.orderDetails.commission')}</div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Restaurant Info */}
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Package className="w-4 h-4 text-orange-500" />
              <span className="font-medium">{t('deliverer.orderDetails.pickup')}</span>
            </div>
            <p className="text-sm text-muted-foreground">{order.restaurant_address}</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => openNavigation(order.restaurant_address, 'restaurant')}
          >
            <Navigation className="w-4 h-4 mr-1" />
              {t('deliverer.orderDetails.navigate')}
          </Button>
        </div>

        <Separator />

        {/* Customer Info */}
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Truck className="w-4 h-4 text-blue-500" />
              <span className="font-medium">{t('deliverer.orderDetails.delivery')} - {order.customer_name}</span>
            </div>
            <p className="text-sm text-muted-foreground">{order.customer_address}</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={callCustomer}
            >
              <Phone className="w-4 h-4 mr-1" />
              {t('deliverer.orderDetails.call')}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => openNavigation(order.customer_address, 'customer')}
            >
              <Navigation className="w-4 h-4 mr-1" />
              {t('deliverer.orderDetails.navigate')}
            </Button>
          </div>
        </div>

        {/* Order Items */}
        <div className="bg-muted/50 p-3 rounded-lg">
          <h4 className="font-medium mb-2">{t('deliverer.orderDetails.orderedItems')}</h4>
          <div className="space-y-1">
            {order.order_items.map((item, index) => (
              <div key={index} className="flex justify-between text-sm">
                <span>{item.quantity}x {item.name}</span>
                <span>{item.price.toLocaleString()} FCFA</span>
              </div>
            ))}
          </div>
          <Separator className="my-2" />
          <div className="flex justify-between font-medium">
            <span>{t('deliverer.orderDetails.totalOrder')}</span>
            <span>{order.total_amount.toLocaleString()} FCFA</span>
          </div>
          <div className="flex justify-between text-sm text-green-600">
            <span>{t('deliverer.orderDetails.deliveryFee')}</span>
            <span>+{order.delivery_fee.toLocaleString()} FCFA</span>
          </div>
        </div>

        {/* Progress Steps for Accepted Orders */}
        {showActions && order.status !== 'assigned' && !isHistory && (
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-medium mb-3">{t('deliverer.orderDetails.deliveryProgress')}</h4>
            <div className="space-y-2">
              {steps.map((step, index) => (
                <div key={step.key} className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium
                    ${index <= currentStep 
                      ? 'bg-green-500 text-white' 
                      : 'bg-gray-200 text-gray-600'
                    }`}>
                    {index <= currentStep ? '✓' : index + 1}
                  </div>
                  <span className={`text-sm ${
                    index <= currentStep ? 'text-green-700 font-medium' : 'text-gray-600'
                  }`}>
                    {step.label}
                  </span>
                </div>
              ))}
            </div>
            {currentStep < steps.length - 1 && (
              <Button
                onClick={handleNextStep}
                className="w-full mt-3"
                size="sm"
              >
                {t('deliverer.orderDetails.markAs')} {steps[currentStep + 1].label}
              </Button>
            )}
          </div>
        )}

        {/* Action Buttons */}
        {order.status === 'assigned' && !isHistory && (
          <div className="flex gap-2">
            <Button
              onClick={handleAccept}
              className="flex-1 bg-green-500 hover:bg-green-600"
              disabled={isAccepting}
            >
              {isAccepting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {t('deliverer.orderDetails.accepting')}
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  {t('deliverer.orderDetails.accept')}
                </>
              )}
            </Button>
            <Button
              onClick={handleDecline}
              variant="outline"
              className="flex-1 border-red-200 text-red-600 hover:bg-red-50"
              disabled={isAccepting}
            >
              <XCircle className="w-4 h-4 mr-2" />
              {t('deliverer.orderDetails.decline')}
            </Button>
          </div>
        )}

        {/* History Status */}
        {isHistory && (
          <div className="text-center text-sm text-muted-foreground">
            {t('deliverer.orderDetails.deliveredOn')} {new Date(order.created_at).toLocaleDateString('fr-FR')}
          </div>
        )}
      </CardContent>
    </Card>
  );
};