import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle, Clock, MapPin, Phone, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useOrders } from '@/hooks/useOrders';
import { useOrderCancellation } from '@/hooks/useOrderCancellation';
import { useAuth } from '@/hooks/useAuth';

const OrderConfirmation = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getLatestOrder, loading } = useOrders();
  const { cancelOrder, isLoading: isCancelling } = useOrderCancellation();
  
  const latestOrder = getLatestOrder();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    // Si pas de commande après le chargement, rediriger vers les restaurants
    if (!loading && !latestOrder) {
      console.log('No order found, redirecting to restaurants');
      setTimeout(() => {
        navigate('/restaurants');
      }, 2000);
    }
  }, [user, navigate, loading, latestOrder]);

  const handleCancelOrder = async () => {
    if (!latestOrder) return;
    
    const success = await cancelOrder(latestOrder.id);
    if (success) {
      // Rediriger vers la page d'accueil après annulation
      setTimeout(() => {
        navigate('/');
      }, 2000);
    }
  };

  // Vérifier si la commande peut être annulée
  const canCancel = latestOrder && 
    ['pending', 'confirmed'].includes(latestOrder.status) &&
    latestOrder.created_at;

  const orderTime = latestOrder ? new Date(latestOrder.created_at) : null;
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

  if (!latestOrder) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-400 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h2 className="text-2xl font-semibold mb-4 text-gray-700">Recherche de votre commande...</h2>
          <p className="text-gray-600 mb-8">Nous recherchons les détails de votre commande récente.</p>
          <div className="space-y-4">
            <Link to="/restaurants">
              <Button className="bg-delivery-orange hover:bg-delivery-orange-hover">
                Découvrir les restaurants
              </Button>
            </Link>
            <p className="text-sm text-gray-500">
              Si le problème persiste, vous serez redirigé automatiquement.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const orderNumber = '#' + latestOrder.id.slice(-6).toUpperCase();
  
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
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
                latestOrder.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                latestOrder.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                'bg-green-100 text-green-800'
              }`}>
                {latestOrder.status === 'pending' ? 'En attente' : 
                 latestOrder.status === 'confirmed' ? 'Confirmée' :
                 latestOrder.status === 'preparing' ? 'En préparation' :
                 latestOrder.status === 'ready' ? 'Prête' :
                 latestOrder.status === 'delivered' ? 'Livrée' : 
                 latestOrder.status === 'cancelled' ? 'Annulée' : 'Statut inconnu'}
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
            
            {latestOrder.delivery_type === 'delivery' && latestOrder.delivery_address && (
              <div className="flex items-center space-x-3">
                <MapPin className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="font-medium">Adresse de livraison</p>
                  <p className="text-sm text-gray-600">{latestOrder.delivery_address}</p>
                </div>
              </div>
            )}

            {latestOrder.restaurant?.phone && (
              <div className="flex items-center space-x-3">
                <Phone className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="font-medium">Contact restaurant</p>
                  <p className="text-sm text-gray-600">{latestOrder.restaurant.phone}</p>
                </div>
              </div>
            )}

            {/* Possibilité d'annulation */}
            {canCancel && canCancelBasedOnTime && latestOrder.status !== 'cancelled' && (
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
              {latestOrder.restaurant && (
                <div className="font-medium text-lg mb-2">
                  {latestOrder.restaurant.name}
                </div>
              )}
              
              {latestOrder.order_items?.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <span>{item.quantity}x {item.menu_item?.name}</span>
                  <span>{item.total_price} FCFA</span>
                </div>
              ))}
              
              <div className="border-t pt-3">
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-delivery-orange">{latestOrder.total_amount} FCFA</span>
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
            <Link to={`/order-tracking/${latestOrder.id}`}>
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
