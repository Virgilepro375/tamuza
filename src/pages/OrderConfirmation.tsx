
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle, Clock, MapPin, Phone, XCircle, MessageCircle, Smartphone, Tablet } from 'lucide-react';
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
import { useLanguage } from '@/hooks/useLanguage';
import { toast } from 'sonner';

const OrderConfirmation = () => {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const { user } = useAuth();
  const { t } = useLanguage();
  const { cancelOrder, canCancelOrder, isLoading: isCancelling } = useOrderCancellation();
  const { isMobile, isTablet, isTouchDevice, deviceType, isIOS, isAndroid } = useMobileDetection();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const { processTemplate, recordRedirection, redirectToWhatsApp, deviceInfo } = useWhatsAppRedirection();
  const { getDefaultTemplate } = useWhatsAppTemplates(
    order?.restaurant_id || undefined
  );
  const { siteName } = usePlatformSettingsDisplay();

  // Responsive classes based on device
  const getResponsiveClasses = () => {
    if (isMobile) {
      return {
        container: 'max-w-full px-3 py-4',
        title: 'text-xl',
        card: 'mb-4',
        button: 'w-full py-3 text-base',
        text: 'text-base',
        badge: 'text-sm px-2 py-1'
      };
    } else if (isTablet) {
      return {
        container: 'max-w-3xl px-4 py-6',
        title: 'text-2xl',
        card: 'mb-5',
        button: 'w-full py-3 text-base',
        text: 'text-base',
        badge: 'text-sm px-3 py-1'
      };
    } else {
      return {
        container: 'max-w-2xl px-4 py-8',
        title: 'text-3xl',
        card: 'mb-6',
        button: 'w-full sm:w-auto',
        text: '',
        badge: ''
      };
    }
  };

  const classes = getResponsiveClasses();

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
      console.log('Fetching order:', orderId, 'Device:', deviceType);
      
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

      console.log('Order fetched successfully:', data);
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
    
    console.log('Cancelling order on device:', deviceType);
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
      toast.error(t('whatsapp.notAvailable'));
      return;
    }

    try {
      console.log('=== WhatsApp Confirmation ===');
      console.log('Device:', deviceType, 'iOS:', isIOS, 'Android:', isAndroid);
      console.log('Order:', order.id);

      const template = getDefaultTemplate();
      if (!template) {
        toast.error('Template WhatsApp no disponible');
        return;
      }

      const itemsList = order.order_items?.map(item => 
        `• ${item.menu_item?.name || t('cart.item')} x${item.quantity} - ${item.total_price.toFixed(0)} FCFA`
      ).join('\n') || '';

      const messageData = {
        platformName: siteName || 'Food Delivery',
        customerName: user?.user_metadata?.first_name || t('reviews.anonymousClient'),
        customerPhone: user?.phone || '',
        itemsList,
        totalAmount: order.total_amount.toFixed(0),
        paymentMethod: t('payment.cash'),
        deliveryInfo: order.delivery_type === 'delivery' ? 
          `${t('cart.delivery')}: ${order.delivery_address || ''}` : 
          t('cart.pickup'),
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

      // Redirect to WhatsApp
      const success = await redirectToWhatsApp(
        order.restaurant.whatsapp_number,
        processedMessage,
        true
      );

      if (success) {
        console.log('WhatsApp redirection successful');
      }
    } catch (error) {
      console.error('Error during WhatsApp confirmation:', error);
      toast.error('Error al redirigir a WhatsApp');
    }
  };

  // Check if order can be cancelled
  const cancellationInfo = order ? canCancelOrder(order) : { canCancel: false, reason: '' };

  const getDeviceIcon = () => {
    if (isMobile) return <Smartphone className="h-4 w-4 ml-2 text-blue-500" />;
    if (isTablet) return <Tablet className="h-4 w-4 ml-2 text-green-500" />;
    return null;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-delivery-orange mx-auto"></div>
          <p className={`mt-4 text-gray-600 ${classes.text}`}>{t('cart.loading')}</p>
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
          <h2 className={`font-semibold mb-4 text-gray-700 ${classes.title}`}>{t('cart.orderNotFound')}</h2>
          <p className={`text-gray-600 mb-8 ${classes.text}`}>{t('cart.notFoundMessage')}</p>
          <div className="space-y-4">
            <Link to="/restaurants">
              <Button className={`bg-delivery-orange hover:bg-delivery-orange-hover ${classes.button}`}>
                {t('cart.discoverRestaurants')}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const orderNumber = '#' + order.id.slice(-6).toUpperCase();

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return t('order.statusPending');
      case 'confirmed': return t('order.statusConfirmed');
      case 'preparing': return t('order.statusPreparing');
      case 'ready': return t('order.statusReady');
      case 'delivered': return t('order.statusDelivered');
      case 'cancelled': return t('order.statusCancelled');
      default: return t('order.statusUnknown');
    }
  };
  
  return (
    <div className="min-h-screen bg-gray-50">
      <div className={`mx-auto ${classes.container}`}>
        <div className="text-center mb-8">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4 animate-order-success" />
          <h1 className={`font-bold text-gray-900 mb-2 flex items-center justify-center ${classes.title}`}>
            {t('cart.orderConfirmed')}
            {getDeviceIcon()}
          </h1>
          <p className={`text-gray-600 ${classes.text}`}>
            {t('cart.orderSent')}
          </p>
        </div>

        <Card className={classes.card}>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className={isMobile ? 'text-lg' : ''}>{t('cart.orderNumber')} {orderNumber}</span>
              <Badge className={`${
                order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                'bg-green-100 text-green-800'
              } ${classes.badge}`}>
                {getStatusText(order.status)}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-3">
              <Clock className="h-5 w-5 text-gray-400" />
              <div>
                <p className={`font-medium ${classes.text}`}>{t('cart.estimatedDelivery')}</p>
                <p className="text-sm text-gray-600">25-35 {t('time.minutes')}</p>
              </div>
            </div>
            
            {order.delivery_type === 'delivery' && order.delivery_address && (
              <div className="flex items-center space-x-3">
                <MapPin className="h-5 w-5 text-gray-400" />
                <div>
                  <p className={`font-medium ${classes.text}`}>{t('cart.deliveryAddress')}</p>
                  <p className="text-sm text-gray-600">{order.delivery_address}</p>
                </div>
              </div>
            )}

            {order.restaurant?.phone && (
              <div className="flex items-center space-x-3">
                <Phone className="h-5 w-5 text-gray-400" />
                <div>
                  <p className={`font-medium ${classes.text}`}>{t('cart.restaurantContact')}</p>
                  <p className="text-sm text-gray-600">{order.restaurant.phone}</p>
                </div>
              </div>
            )}

            {/* WhatsApp button optimized for all devices */}
            {order.restaurant?.whatsapp_number && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center space-x-3 mb-3">
                  <MessageCircle className="h-5 w-5 text-green-600" />
                  <div>
                    <p className={`font-medium text-green-800 ${classes.text}`}>
                      {t('cart.confirmWhatsApp')}
                      {(isMobile || isTablet) && (
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full ml-2">
                          {t('cart.optimizedFor')} {deviceType}
                        </span>
                      )}
                    </p>
                    <p className="text-sm text-green-600">
                      {t('cart.communicateDirectly')}
                    </p>
                  </div>
                </div>
                <Button 
                  onClick={handleWhatsAppConfirmation}
                  className={`bg-green-600 hover:bg-green-700 text-white ${classes.button}`}
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  {t('cart.continueWhatsApp')}
                </Button>
              </div>
            )}

            {/* Enhanced cancellation section for all devices */}
            {cancellationInfo.canCancel && order.status !== 'cancelled' && (
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className={`text-yellow-800 mb-3 ${classes.text}`}>
                  {cancellationInfo.reason}
                </p>
                <Button
                  variant="outline"
                  onClick={handleCancelOrder}
                  disabled={isCancelling}
                  className={`text-red-600 border-red-300 hover:bg-red-50 ${classes.button}`}
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  {isCancelling ? t('cart.cancelling') : t('cart.cancelOrder')}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Order details optimized for all devices */}
        <Card className={classes.card}>
          <CardHeader>
            <CardTitle className={isMobile ? 'text-lg' : ''}>{t('cart.orderDetails')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {order.restaurant && (
                <div className={`font-medium mb-2 ${classes.text}`}>
                  {order.restaurant.name}
                </div>
              )}
              
              {order.order_items?.map((item) => (
                <div key={item.id} className={`flex justify-between ${classes.text}`}>
                  <span>{item.quantity}x {item.menu_item?.name}</span>
                  <span className="font-semibold">{item.total_price} FCFA</span>
                </div>
              ))}
              
              <div className="border-t pt-3">
                <div className={`flex justify-between font-bold text-delivery-orange ${isMobile ? 'text-xl' : 'text-lg'}`}>
                  <span>{t('cart.total')}</span>
                  <span>{order.total_amount} FCFA</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center space-y-4">
          <p className={`text-gray-600 ${classes.text}`}>
            {t('cart.orderReceived')}
          </p>
          
          <div className={`flex gap-3 justify-center ${(isMobile || isTablet) ? 'flex-col' : 'flex-col sm:flex-row'}`}>
            <Link to="/" className={(isMobile || isTablet) ? 'w-full' : ''}>
              <Button variant="outline" className={classes.button}>
                {t('order.backToHome')}
              </Button>
            </Link>
            <Link to={`/order-tracking/${order.id}`} className={(isMobile || isTablet) ? 'w-full' : ''}>
              <Button className={`bg-delivery-orange hover:bg-delivery-orange-hover ${classes.button}`}>
                {t('order.tracking')}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
