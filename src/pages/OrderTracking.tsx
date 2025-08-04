
import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Clock, Phone, CheckCircle, Truck, ChefHat, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';

interface OrderDetails {
  id: string;
  total_amount: number;
  delivery_type: 'delivery' | 'pickup';
  delivery_address?: string;
  status: string;
  delivery_status?: string;
  created_at: string;
  estimated_delivery_time?: string;
  restaurant?: {
    name: string;
    phone?: string;
  };
  deliverer?: {
    name: string;
    phone: string;
    vehicle: string;
    rating: number;
  };
  order_items?: {
    id: string;
    quantity: number;
    unit_price: number;
    total_price: number;
    menu_item?: {
      name: string;
    };
  }[];
}

const OrderTracking = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOrder = async () => {
    if (!orderId || !user) return;

    try {
      setLoading(true);
      console.log('Récupération de la commande:', orderId);

      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          restaurant:restaurants(name, phone),
          deliverer:deliverers(name, phone, vehicle, rating),
          order_items(
            id,
            quantity,
            unit_price,
            total_price,
            menu_item:menu_items(name)
          )
        `)
        .eq('id', orderId)
        .eq('user_id', user.id)
        .single();

      if (error) {
        console.error('Erreur lors de la récupération de la commande:', error);
        navigate('/profile');
        return;
      }

      console.log('Commande récupérée:', data);
      setOrder(data as OrderDetails);
    } catch (error) {
      console.error('Erreur:', error);
      navigate('/profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [orderId, user]);

  // Écouter les mises à jour en temps réel du statut de la commande
  useEffect(() => {
    if (!orderId) return;

    const channel = supabase
      .channel('order-status-changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${orderId}`
        },
        (payload) => {
          console.log('Mise à jour du statut de la commande en temps réel:', payload);
          if (payload.new && order) {
            setOrder(prev => prev ? { 
              ...prev, 
              status: payload.new.status,
              delivery_status: payload.new.delivery_status,
              estimated_delivery_time: payload.new.estimated_delivery_time,
              deliverer_id: payload.new.deliverer_id
            } : null);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [orderId, order]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-delivery-orange mx-auto"></div>
          <p className="mt-4 text-gray-600">{t('orderTracking.loading')}</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">{t('orderTracking.notFound')}</p>
          <Link to="/profile">
            <Button className="bg-delivery-orange hover:bg-delivery-orange-hover">
              {t('orderTracking.backToProfile')}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // Définir les étapes selon le type de commande
  const getStatusSteps = () => {
    const baseSteps = [
      { key: 'pending', label: t('orderTracking.step.pending'), icon: CheckCircle },
      { key: 'confirmed', label: t('orderTracking.step.confirmed'), icon: CheckCircle },
      { key: 'preparing', label: t('orderTracking.step.preparing'), icon: ChefHat }
    ];

    if (order.delivery_type === 'delivery') {
      return [
        ...baseSteps,
        { key: 'ready', label: t('orderTracking.step.ready'), icon: Package },
        { key: 'delivering', label: t('orderTracking.step.delivering'), icon: Truck },
        { key: 'delivered', label: t('orderTracking.step.delivered'), icon: CheckCircle }
      ];
    } else {
      return [
        ...baseSteps,
        { key: 'ready', label: t('orderTracking.step.readyPickup'), icon: Package },
        { key: 'collected', label: t('orderTracking.step.collected'), icon: CheckCircle }
      ];
    }
  };

  const statusSteps = getStatusSteps();

  const getCurrentStepIndex = () => {
    // Mapper les statuts aux étapes
    const statusToStep: { [key: string]: string } = {
      'pending': 'pending',
      'confirmed': 'confirmed', 
      'preparing': 'preparing',
      'ready': 'ready',
      'delivered': order.delivery_type === 'delivery' ? 'delivered' : 'collected'
    };

    // Pour les livraisons, vérifier aussi le delivery_status
    if (order.delivery_type === 'delivery' && order.delivery_status) {
      if (order.delivery_status === 'en_route' || order.delivery_status === 'picked_up') {
        return statusSteps.findIndex(step => step.key === 'delivering');
      }
      if (order.delivery_status === 'delivered') {
        return statusSteps.findIndex(step => step.key === 'delivered');
      }
    }

    const mappedStatus = statusToStep[order.status] || order.status;
    return statusSteps.findIndex(step => step.key === mappedStatus);
  };

  const getStepStatus = (index: number) => {
    const currentIndex = getCurrentStepIndex();
    if (index < currentIndex) return 'completed';
    if (index === currentIndex) return 'current';
    return 'pending';
  };

  const orderNumber = '#' + order.id.slice(-6).toUpperCase();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-center mb-6">
          <Link to="/profile">
            <Button variant="outline" className="mr-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('orderTracking.backToProfile')}
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">{t('orderTracking.title')}</h1>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{t('orderTracking.orderNumber')} {orderNumber}</span>
              <Badge className="bg-green-100 text-green-800">
                {order.delivery_type === 'delivery' ? t('cart.delivery') : t('cart.pickup')}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-3">
              <Clock className="h-5 w-5 text-gray-400" />
              <div>
                <p className="font-medium">{t('orderTracking.orderedOn')}</p>
                <p className="text-sm text-gray-600">
                  {new Date(order.created_at).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
            </div>
            
            {order.delivery_type === 'delivery' && order.delivery_address && (
              <div className="flex items-center space-x-3">
                <MapPin className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="font-medium">{t('orderTracking.deliveryAddress')}</p>
                  <p className="text-sm text-gray-600">{order.delivery_address}</p>
                </div>
              </div>
            )}

            {order.estimated_delivery_time && (
              <div className="flex items-center space-x-3">
                <Clock className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="font-medium">{t('orderTracking.estimatedTime')}</p>
                  <p className="text-sm text-gray-600">
                    {new Date(order.estimated_delivery_time).toLocaleTimeString('fr-FR', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
            )}

            {order.restaurant?.phone && (
              <div className="flex items-center space-x-3">
                <Phone className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="font-medium">{t('orderTracking.restaurantContact')}</p>
                  <p className="text-sm text-gray-600">{order.restaurant.phone}</p>
                </div>
              </div>
            )}

            {order.deliverer && (
              <div className="bg-blue-50 rounded-lg p-4">
                <h4 className="font-medium mb-2">{t('orderTracking.yourDeliverer')}</h4>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{order.deliverer.name}</p>
                    <p className="text-sm text-gray-600">{order.deliverer.vehicle}</p>
                    <p className="text-sm">⭐ {order.deliverer.rating}/5</p>
                  </div>
                  <div>
                    <Button variant="outline" size="sm">
                      <Phone className="h-4 w-4 mr-1" />
                      {order.deliverer.phone}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>{t('orderTracking.orderStatus')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {statusSteps.map((step, index) => {
                const status = getStepStatus(index);
                const StepIcon = step.icon;
                
                return (
                  <div key={step.key} className="flex items-center space-x-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      status === 'completed' ? 'bg-green-500 text-white' :
                      status === 'current' ? 'bg-delivery-orange text-white animate-pulse' :
                      'bg-gray-200 text-gray-400'
                    }`}>
                      <StepIcon className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <p className={`font-medium ${
                        status === 'completed' ? 'text-green-600' :
                        status === 'current' ? 'text-delivery-orange' :
                        'text-gray-400'
                      }`}>
                        {step.label}
                      </p>
                      {status === 'current' && (
                        <p className="text-sm text-gray-500 mt-1">{t('orderTracking.inProgress')}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('orderTracking.orderDetails')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {order.restaurant && (
                <div className="font-medium text-lg mb-2">
                  {order.restaurant.name}
                </div>
              )}
              
              {order.order_items?.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <span>{item.quantity}x {item.menu_item?.name}</span>
                  <span>{item.total_price} {t('unit.fcfa')}</span>
                </div>
              ))}
              
              <div className="border-t pt-3">
                <div className="flex justify-between font-bold text-lg">
                  <span>{t('cart.total')}</span>
                  <span className="text-delivery-orange">{order.total_amount} {t('unit.fcfa')}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 text-center">
          <Link to="/">
            <Button variant="outline" className="mr-4">
              {t('orderTracking.backToHome')}
            </Button>
          </Link>
          <Button 
            variant="outline"
            onClick={() => console.log('Contacter le support')}
          >
            {t('orderTracking.contactSupport')}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;
