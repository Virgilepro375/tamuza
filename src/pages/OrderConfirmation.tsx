import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle, Clock, MapPin, Phone, XCircle, MessageCircle, Smartphone, Tablet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useOrderCancellation } from '@/hooks/useOrderCancellation';
import { useAuth } from '@/hooks/useAuth';
import { useMobileDetection } from '@/hooks/useMobileDetection';
import { useLanguage } from '@/hooks/useLanguage';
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
  const { cancelOrder, canCancelOrder, isLoading: isCancelling } = useOrderCancellation();
  const { isMobile, isTablet, isTouchDevice, deviceType, isIOS, isAndroid } = useMobileDetection();
  const { t } = useLanguage();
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
          profiles:user_id(first_name, last_name, phone, whatsapp_number),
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
      console.log('Restaurant WhatsApp number:', data.restaurant?.whatsapp_number);
      setOrder(data as Order);
    } catch (error) {
      console.error('Error:', error);
      navigate('/restaurants');
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsAppConfirmation = async () => {
    if (!order || !order.restaurant?.whatsapp_number) {
      console.error('WhatsApp number not available:', order?.restaurant);
      toast.error('Numéro WhatsApp du restaurant non disponible');
      return;
    }

    try {
      console.log('=== WhatsApp Confirmation ===');
      console.log('Device:', deviceType, 'iOS:', isIOS, 'Android:', isAndroid);
      console.log('Order:', order.id);
      console.log('Restaurant WhatsApp:', order.restaurant.whatsapp_number);

      const template = getDefaultTemplate();
      if (!template) {
        console.warn('No WhatsApp template found, using default message');
      }

      // Créer la liste détaillée des articles avec toutes les informations
      const itemsList = order.order_items?.map(item => 
        `• ${item.menu_item?.name || 'Artículo'} x${item.quantity} - ${Math.round(item.unit_price)} FCFA c/u = ${Math.round(item.total_price)} FCFA`
      ).join('\n') || 'Sin artículos especificados';

      // Récupérer le nom et téléphone du client avec toutes les sources possibles
      const customerName = order.profiles ? 
        `${order.profiles.first_name || ''} ${order.profiles.last_name || ''}`.trim() : 
        (user?.user_metadata?.first_name ? 
          `${user.user_metadata.first_name} ${user.user_metadata.last_name || ''}`.trim() : 
          'Cliente');
      
      // Prioriser le téléphone dans cet ordre : profiles.phone, order.phone, profiles.whatsapp_number, user.phone
      const customerPhone = order.profiles?.phone || 
                           order.phone || 
                           order.profiles?.whatsapp_number || 
                           user?.phone || 
                           user?.user_metadata?.phone || 
                           '';

      const messageData = {
        platformName: siteName || 'TAMUZA',
        customerName,
        customerPhone,
        itemsList,
        totalAmount: Math.round(order.total_amount).toString(),
        paymentMethod: 'Efectivo',
        deliveryInfo: order.delivery_type === 'delivery' ? 
          `Entrega a domicilio: ${order.delivery_address || ''}` : 
          'Recoger en restaurante',
        notes: order.notes || null,
        orderNumber: `#${order.id.slice(-6).toUpperCase()}`
      };

      let processedMessage;
      if (template) {
        processedMessage = processTemplate(template.template_content, messageData);
      } else {
        // Message amélioré avec TOUTES les informations requises en espagnol
        processedMessage = `🛒 NUEVO PEDIDO desde ${messageData.platformName}

📋 Número de pedido: ${messageData.orderNumber}
📅 Fecha y hora: ${new Date().toLocaleDateString('es-ES', { 
  day: '2-digit', 
  month: '2-digit', 
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit'
})}

👤 INFORMACIÓN DEL CLIENTE:
• Nombre: ${messageData.customerName}
• Teléfono: ${messageData.customerPhone}

🍽️ ARTÍCULOS PEDIDOS:
${messageData.itemsList}

💰 RESUMEN DEL PEDIDO:
• Subtotal artículos: ${Math.round(order.total_amount)} FCFA
• Total a pagar: ${messageData.totalAmount} FCFA
• Método de pago: ${messageData.paymentMethod}

🚚 INFORMACIÓN DE ENTREGA:
${messageData.deliveryInfo}

${messageData.notes ? `📝 NOTAS ESPECIALES:
${messageData.notes}

` : ''}¿Pueden confirmar la recepción de este pedido?
¡Muchas gracias!

---
Pedido realizado a través de ${messageData.platformName}`;
      }

      console.log('WhatsApp message generated:', processedMessage);

      // Record redirection
      await recordRedirection({
        orderId: order.id,
        restaurantId: order.restaurant_id,
        customerPhone: customerPhone,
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
        toast.success('Pedido enviado por WhatsApp con todos los detalles');
      }
    } catch (error) {
      console.error('Error during WhatsApp confirmation:', error);
      toast.error('Error al redirigir a WhatsApp');
    }
  };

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

  const cancellationInfo = order ? canCancelOrder(order) : { canCancel: false, reason: '' };

  console.log('Cancellation info:', cancellationInfo);
  console.log('Order restaurant WhatsApp available:', !!order?.restaurant?.whatsapp_number);

  const getDeviceIcon = () => {
    if (isMobile) return <Smartphone className="h-4 w-4 ml-2 text-blue-500" />;
    if (isTablet) return <Tablet className="h-4 w-4 ml-2 text-green-500" />;
    return null;
  };

  const getOrderStatusText = (status: string) => {
    switch (status) {
      case 'pending': return t('orderStatus.pending');
      case 'confirmed': return t('orderStatus.confirmed');
      case 'preparing': return t('orderStatus.preparing');
      case 'ready': return t('orderStatus.ready');
      case 'delivered': return t('orderStatus.delivered');
      case 'cancelled': return t('orderStatus.cancelled');
      default: return t('orderStatus.unknown');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-delivery-orange mx-auto"></div>
          <p className={`mt-4 text-gray-600 ${classes.text}`}>{t('orderConfirmation.loading')}</p>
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
          <h2 className={`font-semibold mb-4 text-gray-700 ${classes.title}`}>{t('orderConfirmation.notFound')}</h2>
          <p className={`text-gray-600 mb-8 ${classes.text}`}>{t('orderConfirmation.notFoundDesc')}</p>
          <div className="space-y-4">
            <Link to="/restaurants">
              <Button className={`bg-delivery-orange hover:bg-delivery-orange-hover ${classes.button}`}>
                {t('orderConfirmation.discoverRestaurants')}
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
      <div className={`mx-auto ${classes.container}`}>
        <div className="text-center mb-8">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4 animate-order-success" />
          <h1 className={`font-bold text-gray-900 mb-2 flex items-center justify-center ${classes.title}`}>
            {t('orderConfirmation.confirmed')}
            {getDeviceIcon()}
          </h1>
          <p className={`text-gray-600 ${classes.text}`}>
            {t('orderConfirmation.sent')}
          </p>
        </div>

        <Card className={classes.card}>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className={isMobile ? 'text-lg' : ''}>{t('orderConfirmation.order')} {orderNumber}</span>
              <Badge className={`${
                order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                'bg-green-100 text-green-800'
              } ${classes.badge}`}>
                {getOrderStatusText(order.status)}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Customer Information Display - MEJORADO */}
            {order.profiles && (
              <div className="flex items-center space-x-3">
                <div className="h-5 w-5 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-xs text-blue-600">👤</span>
                </div>
                <div>
                  <p className={`font-medium ${classes.text}`}>
                    Cliente: {order.profiles.first_name} {order.profiles.last_name}
                  </p>
                  {/* Afficher le numéro de téléphone avec priorité */}
                  {(order.profiles.phone || order.phone || order.profiles.whatsapp_number) && (
                    <p className="text-sm text-gray-600">
                      Tel: {order.profiles.phone || order.phone || order.profiles.whatsapp_number}
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="flex items-center space-x-3">
              <Clock className="h-5 w-5 text-gray-400" />
              <div>
                <p className={`font-medium ${classes.text}`}>{t('orderConfirmation.estimatedTime')}</p>
                <p className="text-sm text-gray-600">{t('orderConfirmation.minutes')}</p>
              </div>
            </div>
            
            {order.delivery_type === 'delivery' && order.delivery_address && (
              <div className="flex items-center space-x-3">
                <MapPin className="h-5 w-5 text-gray-400" />
                <div>
                  <p className={`font-medium ${classes.text}`}>{t('orderConfirmation.deliveryAddress')}</p>
                  <p className="text-sm text-gray-600">{order.delivery_address}</p>
                </div>
              </div>
            )}

            {order.restaurant?.phone && (
              <div className="flex items-center space-x-3">
                <Phone className="h-5 w-5 text-gray-400" />
                <div>
                  <p className={`font-medium ${classes.text}`}>{t('orderConfirmation.restaurantContact')}</p>
                  <p className="text-sm text-gray-600">{order.restaurant.phone}</p>
                </div>
              </div>
            )}

            {/* WhatsApp button - MEJORADO avec message détaillé */}
            {order.restaurant?.whatsapp_number && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center space-x-3 mb-3">
                  <MessageCircle className="h-5 w-5 text-green-600" />
                  <div>
                    <p className={`font-medium text-green-800 ${classes.text}`}>
                      Confirmar pedido por WhatsApp
                      {(isMobile || isTablet) && (
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full ml-2">
                          Optimizado {deviceType}
                        </span>
                      )}
                    </p>
                    <p className="text-sm text-green-600">
                      Envía tu pedido completo con todos los detalles al restaurante
                    </p>
                  </div>
                </div>
                <Button 
                  onClick={handleWhatsAppConfirmation}
                  className={`bg-green-600 hover:bg-green-700 text-white ${classes.button}`}
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Enviar pedido completo por WhatsApp
                </Button>
              </div>
            )}

            {!order.restaurant?.whatsapp_number && (
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-yellow-800 text-sm">
                  Este restaurante no tiene WhatsApp configurado
                </p>
              </div>
            )}

            {/* Enhanced cancellation section - fixed time calculation */}
            {cancellationInfo.canCancel && order.status !== 'cancelled' && (
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className={`text-yellow-800 mb-3 ${classes.text}`}>
                  Puedes cancelar esta orden en los próximos {cancellationInfo.remainingMinutes} minuto{cancellationInfo.remainingMinutes > 1 ? 's' : ''}
                </p>
                <Button
                  variant="outline"
                  onClick={handleCancelOrder}
                  disabled={isCancelling}
                  className={`text-red-600 border-red-300 hover:bg-red-50 ${classes.button}`}
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  {isCancelling ? 'Cancelando...' : 'Cancelar orden'}
                </Button>
              </div>
            )}

            {!cancellationInfo.canCancel && order.status !== 'cancelled' && cancellationInfo.reason && (
              <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                <p className="text-gray-600 text-sm">
                  {cancellationInfo.reason}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Order details optimized for all devices - MEJORADO */}
        <Card className={classes.card}>
          <CardHeader>
            <CardTitle className={isMobile ? 'text-lg' : ''}>{t('orderConfirmation.orderDetails')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {order.restaurant && (
                <div className={`font-medium mb-2 ${classes.text}`}>
                  {order.restaurant.name}
                </div>
              )}
              
              {/* Affichage amélioré des articles avec plus de détails */}
              {order.order_items?.map((item) => (
                <div key={item.id} className={`flex justify-between items-start ${classes.text} py-2 border-b border-gray-100 last:border-b-0`}>
                  <div className="flex-1">
                    <span className="font-medium">{item.quantity}x {item.menu_item?.name}</span>
                    <div className="text-sm text-gray-500">
                      {Math.round(item.unit_price)} FCFA c/u
                    </div>
                  </div>
                  <span className="font-semibold">{Math.round(item.total_price)} FCFA</span>
                </div>
              ))}
              
              <div className="border-t pt-3">
                <div className={`flex justify-between font-bold text-delivery-orange ${isMobile ? 'text-xl' : 'text-lg'}`}>
                  <span>{t('orderConfirmation.total')}</span>
                  <span>{Math.round(order.total_amount)} FCFA</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center space-y-4">
          <p className={`text-gray-600 ${classes.text}`}>
            {t('orderConfirmation.notification')}
          </p>
          
          <div className={`flex gap-3 justify-center ${(isMobile || isTablet) ? 'flex-col' : 'flex-col sm:flex-row'}`}>
            <Link to="/" className={(isMobile || isTablet) ? 'w-full' : ''}>
              <Button variant="outline" className={classes.button}>
                {t('orderConfirmation.backHome')}
              </Button>
            </Link>
            <Link to={`/order-tracking/${order.id}`} className={(isMobile || isTablet) ? 'w-full' : ''}>
              <Button className={`bg-delivery-orange hover:bg-delivery-orange-hover ${classes.button}`}>
                {t('orderConfirmation.trackOrder')}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
