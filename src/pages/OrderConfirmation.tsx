
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, Phone, CheckCircle, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useOrders } from '@/hooks/useOrders';
import { useOrderCancellation } from '@/hooks/useOrderCancellation';
import { useWhatsAppRedirection } from '@/hooks/useWhatsAppRedirection';
import { useWhatsAppTemplates } from '@/hooks/useWhatsAppTemplates';
import { useLanguage } from '@/hooks/useLanguage';
import { useMobileDetection } from '@/hooks/useMobileDetection';
import { toast } from 'sonner';

const OrderConfirmation = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { fetchOrderById } = useOrders();
  const { cancelOrder, canCancelOrder, isLoading: isCancelling } = useOrderCancellation();
  const { redirectToWhatsApp, loading: whatsappLoading } = useWhatsAppRedirection();
  const { getTemplateByRestaurant } = useWhatsAppTemplates();
  const { t } = useLanguage();
  const { isMobile } = useMobileDetection();

  useEffect(() => {
    const loadOrder = async () => {
      if (!orderId) {
        setLoading(false);
        return;
      }
      
      console.log('Loading order:', orderId);
      setLoading(true);
      
      try {
        const orderData = await fetchOrderById(orderId);
        if (orderData) {
          console.log('Order loaded successfully:', orderData);
          setOrder(orderData);
        } else {
          console.log('Order not found');
        }
      } catch (error) {
        console.error('Error loading order:', error);
        toast.error('Erreur lors du chargement de la commande');
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [orderId, fetchOrderById]); // Seulement se déclencher quand l'orderId change

  const handleCancelOrder = async () => {
    if (!orderId) return;
    
    const success = await cancelOrder(orderId);
    if (success) {
      // Recharger les données de la commande
      const updatedOrder = await fetchOrderById(orderId);
      if (updatedOrder) {
        setOrder(updatedOrder);
      }
    }
  };

  const handleWhatsAppRedirection = async () => {
    if (!order || !order.restaurant?.phone) {
      toast.error('Numéro WhatsApp du restaurant non disponible');
      return;
    }

    try {
      // Récupérer le template du restaurant
      const template = await getTemplateByRestaurant(order.restaurant_id);
      
      // Préparer les données pour le message
      const itemsList = order.order_items?.map((item: any) => 
        `${item.quantity}x ${item.menu_item?.name || 'Article'} - ${(item.total_price * 100).toLocaleString('fr-FR')} FCFA`
      ).join('\n') || '';

      const deliveryInfo = order.delivery_type === 'delivery' 
        ? `📍 Livraison: ${order.delivery_address}`
        : '📍 Type: À emporter';

      const paymentText = order.payment_method === 'cash' ? 'Efectivo' : 
                         order.payment_method === 'mobile_money' ? 'Mobile Money' : 'Tarjeta';

      // Construire le message WhatsApp
      let message = template?.template_content || 
        `¡Hola! He realizado un pedido en {{platformName}}.\n\n👤 Cliente: {{customerName}}\n📱 Teléfono: {{customerPhone}}\n🛒 Pedido:\n{{itemsList}}\n\n💰 Total: {{totalAmount}} FCFA\n💳 Método de pago: {{paymentMethod}}\n📍 {{deliveryInfo}}\n\n{{#notes}}📝 Instrucciones especiales: {{notes}}{{/notes}}\n\n¡Gracias por confirmar el pedido! 🙏`;

      // Remplacer les variables du template
      message = message
        .replace(/{{platformName}}/g, 'DELIVERO')
        .replace(/{{customerName}}/g, 'Cliente')
        .replace(/{{customerPhone}}/g, order.phone || '')
        .replace(/{{itemsList}}/g, itemsList)
        .replace(/{{totalAmount}}/g, order.total_amount.toLocaleString('fr-FR'))
        .replace(/{{paymentMethod}}/g, paymentText)
        .replace(/{{deliveryInfo}}/g, deliveryInfo);

      // Gérer les notes conditionnelles
      if (order.notes && order.notes.trim()) {
        message = message.replace(/{{#notes}}(.*?){{\/notes}}/gs, '$1');
        message = message.replace(/{{notes}}/g, order.notes);
      } else {
        message = message.replace(/{{#notes}}(.*?){{\/notes}}/gs, '');
      }

      // Rediriger vers WhatsApp
      await redirectToWhatsApp(order.restaurant.phone, message, true);
    } catch (error) {
      console.error('Erreur lors de la redirection WhatsApp:', error);
      toast.error('Erreur lors de l\'ouverture de WhatsApp');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-delivery-orange mx-auto mb-4"></div>
          <p>Chargement de votre commande...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Commande introuvable</h1>
            <p className="text-gray-600 mb-8">Cette commande n'existe pas ou vous n'y avez pas accès.</p>
            <Link to="/restaurants">
              <Button className="bg-delivery-orange hover:bg-delivery-orange-hover">
                Retour aux restaurants
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { canCancel, reason, remainingMinutes } = canCancelOrder(order);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'text-blue-600';
      case 'preparing': return 'text-yellow-600';
      case 'ready': return 'text-green-600';
      case 'delivered': return 'text-green-700';
      case 'cancelled': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'En attente';
      case 'confirmed': return 'Confirmée';
      case 'preparing': return 'En préparation';
      case 'ready': return 'Prête';
      case 'delivered': return 'Livrée';
      case 'cancelled': return 'Annulée';
      default: return status;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-center mb-6">
          <Link to="/profile">
            <Button variant="outline" className="mr-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Commande #{order.id.slice(-6).toUpperCase()}</h1>
            <p className={`text-sm font-medium ${getStatusColor(order.status)}`}>
              {getStatusText(order.status)}
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Statut et informations principales */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                  <div>
                    <h3 className="font-semibold">Numéro de pedido #{order.id.slice(-6).toUpperCase()}</h3>
                    <p className="text-sm text-orange-600 bg-orange-50 px-2 py-1 rounded-full inline-block mt-1">
                      En espera
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center text-gray-600">
                  <Clock className="h-4 w-4 mr-3" />
                  <div>
                    <p className="font-medium text-gray-900">Tiempo estimado de entrega</p>
                    <p className="text-sm">25-35 minutos</p>
                  </div>
                </div>

                {order.delivery_type === 'delivery' && (
                  <div className="flex items-center text-gray-600">
                    <MapPin className="h-4 w-4 mr-3" />
                    <div>
                      <p className="font-medium text-gray-900">Dirección de entrega</p>
                      <p className="text-sm">{order.delivery_address}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center text-gray-600">
                  <Phone className="h-4 w-4 mr-3" />
                  <div>
                    <p className="font-medium text-gray-900">Contacto del restaurante</p>
                    <p className="text-sm">{order.restaurant?.phone}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Articles de la commande */}
          <Card>
            <CardHeader>
              <CardTitle>Détails de la commande</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {order.order_items?.map((item: any) => (
                  <div key={item.id} className="flex justify-between">
                    <div>
                      <p className="font-medium">{item.menu_item?.name}</p>
                      <p className="text-sm text-gray-600">Quantité: {item.quantity}</p>
                    </div>
                    <p className="font-medium">{(item.total_price * 100).toLocaleString('fr-FR')} FCFA</p>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 mt-4">
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-delivery-orange">{order.total_amount.toLocaleString('fr-FR')} FCFA</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="space-y-4">
            {/* Bouton WhatsApp */}
            {order.restaurant?.phone && order.status !== 'cancelled' && (
              <Card className="border-green-200 bg-green-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <MessageCircle className="h-5 w-5 text-green-600 mr-3" />
                      <div>
                        <p className="font-medium text-green-800">Confirmer sur WhatsApp</p>
                        <p className="text-sm text-green-600">Contactez directement le restaurant</p>
                      </div>
                    </div>
                    <Button
                      onClick={handleWhatsAppRedirection}
                      disabled={whatsappLoading}
                      className="bg-green-600 hover:bg-green-700 text-white"
                      size="sm"
                    >
                      {whatsappLoading ? 'Ouverture...' : 'Confirmer'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Annulation */}
            {canCancel && (
              <Card className="border-yellow-200 bg-yellow-50">
                <CardContent className="p-4">
                  <p className="text-yellow-700 text-sm mb-3">
                    {reason}
                  </p>
                  <Button
                    onClick={handleCancelOrder}
                    disabled={isCancelling}
                    variant="outline"
                    className="w-full text-red-600 border-red-300 hover:bg-red-50"
                  >
                    {isCancelling ? 'Annulation...' : 'Cancelar pedido'}
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
