
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle, Clock, MapPin, Phone, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useOrderCancellation } from '@/hooks/useOrderCancellation';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Order } from '@/hooks/useOrders';

const OrderConfirmation = () => {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const { user } = useAuth();
  const { cancelOrder, isLoading: isCancelling } = useOrderCancellation();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    if (!orderId) {
      navigate('/restaurants');
      return;
    }

    fetchOrder();
  }, [user, orderId, navigate]);

  const fetchOrder = async () => {
    if (!orderId) return;
    
    try {
      setLoading(true);
      console.log('Récupération de la commande:', orderId);
      
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          restaurant:restaurants(name, phone, whatsapp_number),
          deliverer:deliverers(name, phone, whatsapp_number, vehicle, rating),
          order_items(
            id,
            quantity,
            unit_price,
            total_price,
            menu_item:menu_items(name)
          )
        `)
        .eq('id', orderId)
        .eq('user_id', user?.id)
        .single();

      if (error) {
        console.error('Erreur lors de la récupération de la commande:', error);
        navigate('/restaurants');
        return;
      }

      console.log('Commande récupérée:', data);
      setOrder(data as Order);
    } catch (error) {
      console.error('Erreur:', error);
      navigate('/restaurants');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!order) return;
    
    const success = await cancelOrder(order.id);
    if (success) {
      // Recharger la commande pour mettre à jour le statut
      await fetchOrder();
      // Rediriger vers la page d'accueil après annulation
      setTimeout(() => {
        navigate('/');
      }, 2000);
    }
  };

  // Vérifier si la commande peut être annulée
  const canCancel = order && 
    ['pending', 'confirmed'].includes(order.status) &&
    order.created_at;

  const orderTime = order ? new Date(order.created_at) : null;
  const now = new Date();
  const timeDifferenceMinutes = orderTime ? (now.getTime() - orderTime.getTime()) / (1000 * 60) : 0;
  const canCancelBasedOnTime = timeDifferenceMinutes <= 5;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-delivery-orange mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement de votre commande...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-400 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h2 className="text-2xl font-semibold mb-4 text-gray-700">Commande introuvable</h2>
          <p className="text-gray-600 mb-8">Nous n'avons pas pu trouver cette commande.</p>
          <div className="space-y-4">
            <Link to="/restaurants">
              <Button className="bg-delivery-orange hover:bg-delivery-orange-hover">
                Découvrir les restaurants
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const orderNumber = '#' + order.id.slice(-6).toUpperCase();
  
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4 animate-order-success" />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Commande confirmée !
          </h1>
          <p className="text-gray-600">
            Votre commande a été envoyée au restaurant
          </p>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Commande {orderNumber}</span>
              <Badge className={`${
                order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                'bg-green-100 text-green-800'
              }`}>
                {order.status === 'pending' ? 'En attente' : 
                 order.status === 'confirmed' ? 'Confirmée' :
                 order.status === 'preparing' ? 'En préparation' :
                 order.status === 'ready' ? 'Prête' :
                 order.status === 'delivered' ? 'Livrée' : 
                 order.status === 'cancelled' ? 'Annulée' : 'Statut inconnu'}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-3">
              <Clock className="h-5 w-5 text-gray-400" />
              <div>
                <p className="font-medium">Temps de livraison estimé</p>
                <p className="text-sm text-gray-600">25-35 minutes</p>
              </div>
            </div>
            
            {order.delivery_type === 'delivery' && order.delivery_address && (
              <div className="flex items-center space-x-3">
                <MapPin className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="font-medium">Adresse de livraison</p>
                  <p className="text-sm text-gray-600">{order.delivery_address}</p>
                </div>
              </div>
            )}

            {order.restaurant?.phone && (
              <div className="flex items-center space-x-3">
                <Phone className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="font-medium">Contact restaurant</p>
                  <p className="text-sm text-gray-600">{order.restaurant.phone}</p>
                </div>
              </div>
            )}

            {/* Possibilité d'annulation */}
            {canCancel && canCancelBasedOnTime && order.status !== 'cancelled' && (
              <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-800 mb-3">
                  Vous pouvez encore annuler cette commande dans les {Math.ceil(5 - timeDifferenceMinutes)} minutes.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCancelOrder}
                  disabled={isCancelling}
                  className="text-red-600 border-red-300 hover:bg-red-50"
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  {isCancelling ? 'Annulation...' : 'Annuler la commande'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Détails de la commande</CardTitle>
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
                  <span>{item.total_price} FCFA</span>
                </div>
              ))}
              
              <div className="border-t pt-3">
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-delivery-orange">{order.total_amount} FCFA</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center space-y-4">
          <p className="text-gray-600">
            Vous recevrez une notification lorsque votre commande sera prête pour la livraison.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/">
              <Button variant="outline" className="w-full sm:w-auto">
                Retour à l'accueil
              </Button>
            </Link>
            <Link to={`/order-tracking/${order.id}`}>
              <Button className="w-full sm:w-auto bg-delivery-orange hover:bg-delivery-orange-hover">
                Suivre ma commande
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
