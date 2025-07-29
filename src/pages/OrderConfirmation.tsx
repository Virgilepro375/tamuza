
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle, Clock, MapPin, Phone, XCircle, MessageCircle, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useOrderCancellation } from '@/hooks/useOrderCancellation';
import { useAuth } from '@/hooks/useAuth';
import { useMobileDetection } from '@/hooks/useMobileDetection';
import { supabase } from '@/integrations/supabase/client';
import { Order } from '@/hooks/useOrders';
import { useWhatsAppRedirection } from '@/hooks/useWhatsAppRedirection';
import { useWhatsAppTemplates } from '@/hooks/useWhatsAppTemplates';
import { usePlatformSettingsDisplay } from '@/hooks/usePlatformSettingsDisplay';
import { toast } from 'sonner';

const OrderConfirmation = () => {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const { user } = useAuth();
  const { cancelOrder, isLoading: isCancelling } = useOrderCancellation();
  const { isMobile, isTablet, isTouchDevice, deviceType } = useMobileDetection();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const { processTemplate, recordRedirection, redirectToWhatsApp, deviceInfo } = useWhatsAppRedirection();
  const { getDefaultTemplate } = useWhatsAppTemplates(
    order?.restaurant_id || undefined
  );
  const { platformName } = usePlatformSettingsDisplay();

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
      console.log('Fetching order:', orderId);
      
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
        console.error('Error fetching order:', error);
        navigate('/restaurants');
        return;
      }

      console.log('Order fetched:', data);
      setOrder(data as Order);
    } catch (error) {
      console.error('Error:', error);
      navigate('/restaurants');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!order) return;
    
    const success = await cancelOrder(order.id);
    if (success) {
      await fetchOrder();
      setTimeout(() => {
        navigate('/');
      }, 2000);
    }
  };

  const handleWhatsAppConfirmation = async () => {
    if (!order || !order.restaurant?.whatsapp_number) {
      toast.error('Número WhatsApp del restaurant no disponible');
      return;
    }

    try {
      console.log('=== WhatsApp Confirmation on Mobile ===');
      console.log('Device info:', deviceInfo);
      console.log('Order:', order.id);

      const template = getDefaultTemplate();
      if (!template) {
        toast.error('Template WhatsApp no disponible');
        return;
      }

      const itemsList = order.order_items?.map(item => 
        `• ${item.menu_item?.name || 'Artículo'} x${item.quantity} - ${item.total_price.toFixed(0)} FCFA`
      ).join('\n') || '';

      const messageData = {
        platformName: platformName || 'Food Delivery',
        customerName: user?.user_metadata?.first_name || 'Cliente',
        customerPhone: user?.phone || '',
        itemsList,
        totalAmount: order.total_amount.toFixed(0),
        paymentMethod: 'Efectivo',
        deliveryInfo: order.delivery_type === 'delivery' ? 
          `Entrega a domicilio: ${order.delivery_address || ''}` : 
          'Recoger en restaurant',
        notes: order.notes || null
      };

      const processedMessage = processTemplate(template.template_content, messageData);

      // Record redirection
      await recordRedirection({
        orderId: order.id,
        restaurantId: order.restaurant_id,
        customerPhone: user?.phone || '',
        restaurantWhatsApp: order.restaurant.whatsapp_number,
        messageContent: processedMessage,
        userChoice: true
      });

      // Show loading toast for better mobile UX
      if (isMobile || isTouchDevice) {
        toast.loading('Abriendo WhatsApp...', { id: 'whatsapp-loading' });
        
        setTimeout(() => {
          toast.dismiss('whatsapp-loading');
        }, 3000);
      }

      // Redirect to WhatsApp
      const success = await redirectToWhatsApp(
        order.restaurant.whatsapp_number,
        processedMessage,
        true
      );

      if (success) {
        toast.success('Redirection vers WhatsApp réussie');
      }
    } catch (error) {
      console.error('Error during WhatsApp confirmation:', error);
      toast.error('Error al redirigir a WhatsApp');
    }
  };

  // Check if order can be cancelled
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
      <div className={`mx-auto px-4 py-8 ${isMobile ? 'max-w-full' : 'max-w-2xl'}`}>
        <div className="text-center mb-8">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4 animate-order-success" />
          <h1 className={`font-bold text-gray-900 mb-2 flex items-center justify-center ${isMobile ? 'text-2xl' : 'text-3xl'}`}>
            Commande confirmée !
            {(isMobile || isTouchDevice) && (
              <Smartphone className="h-5 w-5 ml-2 text-blue-500" />
            )}
          </h1>
          <p className="text-gray-600">
            Votre commande a été envoyée au restaurant
          </p>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className={isMobile ? 'text-lg' : ''}>Commande {orderNumber}</span>
              <Badge className={`${
                order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                'bg-green-100 text-green-800'
              } ${isMobile ? 'text-sm px-2 py-1' : ''}`}>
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
                <p className={`font-medium ${isMobile ? 'text-base' : ''}`}>Temps de livraison estimé</p>
                <p className="text-sm text-gray-600">25-35 minutes</p>
              </div>
            </div>
            
            {order.delivery_type === 'delivery' && order.delivery_address && (
              <div className="flex items-center space-x-3">
                <MapPin className="h-5 w-5 text-gray-400" />
                <div>
                  <p className={`font-medium ${isMobile ? 'text-base' : ''}`}>Adresse de livraison</p>
                  <p className="text-sm text-gray-600">{order.delivery_address}</p>
                </div>
              </div>
            )}

            {order.restaurant?.phone && (
              <div className="flex items-center space-x-3">
                <Phone className="h-5 w-5 text-gray-400" />
                <div>
                  <p className={`font-medium ${isMobile ? 'text-base' : ''}`}>Contact restaurant</p>
                  <p className="text-sm text-gray-600">{order.restaurant.phone}</p>
                </div>
              </div>
            )}

            {/* WhatsApp button with mobile optimization */}
            {order.restaurant?.whatsapp_number && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center space-x-3 mb-3">
                  <MessageCircle className="h-5 w-5 text-green-600" />
                  <div>
                    <p className={`font-medium text-green-800 ${isMobile ? 'text-base' : ''}`}>
                      Confirmer via WhatsApp
                      {(isMobile || isTouchDevice) && (
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full ml-2">
                          Optimizé mobile
                        </span>
                      )}
                    </p>
                    <p className="text-sm text-green-600">
                      Communiquez directement avec le restaurant
                    </p>
                  </div>
                </div>
                <Button 
                  onClick={handleWhatsAppConfirmation}
                  className={`w-full bg-green-600 hover:bg-green-700 text-white ${isMobile ? 'py-4 text-lg' : ''}`}
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Confirmer sur WhatsApp
                </Button>
              </div>
            )}

            {/* Cancellation option */}
            {canCancel && canCancelBasedOnTime && order.status !== 'cancelled' && (
              <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className={`text-yellow-800 mb-3 ${isMobile ? 'text-base' : 'text-sm'}`}>
                  Vous pouvez encore annuler cette commande dans les {Math.ceil(5 - timeDifferenceMinutes)} minutes.
                </p>
                <Button
                  variant="outline"
                  size={isMobile ? 'default' : 'sm'}
                  onClick={handleCancelOrder}
                  disabled={isCancelling}
                  className={`text-red-600 border-red-300 hover:bg-red-50 ${isMobile ? 'w-full' : ''}`}
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  {isCancelling ? 'Annulation...' : 'Annuler la commande'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Order details with mobile optimization */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className={isMobile ? 'text-lg' : ''}>Détails de la commande</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {order.restaurant && (
                <div className={`font-medium mb-2 ${isMobile ? 'text-lg' : 'text-lg'}`}>
                  {order.restaurant.name}
                </div>
              )}
              
              {order.order_items?.map((item) => (
                <div key={item.id} className={`flex justify-between ${isMobile ? 'text-base' : ''}`}>
                  <span>{item.quantity}x {item.menu_item?.name}</span>
                  <span className="font-semibold">{item.total_price} FCFA</span>
                </div>
              ))}
              
              <div className="border-t pt-3">
                <div className={`flex justify-between font-bold text-delivery-orange ${isMobile ? 'text-xl' : 'text-lg'}`}>
                  <span>Total</span>
                  <span>{order.total_amount} FCFA</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center space-y-4">
          <p className={`text-gray-600 ${isMobile ? 'text-base' : ''}`}>
            Vous recevrez une notification lorsque votre commande sera prête pour la livraison.
          </p>
          
          <div className={`flex gap-3 justify-center ${isMobile ? 'flex-col' : 'flex-col sm:flex-row'}`}>
            <Link to="/" className={isMobile ? 'w-full' : ''}>
              <Button variant="outline" className={`${isMobile ? 'w-full py-3 text-base' : 'w-full sm:w-auto'}`}>
                Retour à l'accueil
              </Button>
            </Link>
            <Link to={`/order-tracking/${order.id}`} className={isMobile ? 'w-full' : ''}>
              <Button className={`bg-delivery-orange hover:bg-delivery-orange-hover ${isMobile ? 'w-full py-3 text-base' : 'w-full sm:w-auto'}`}>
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
