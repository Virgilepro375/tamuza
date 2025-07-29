
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { CheckCircle, Clock, MapPin, Phone, MessageCircle, ArrowLeft, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { useLanguage } from '@/hooks/useLanguage';
import { useWhatsAppRedirection } from '@/hooks/useWhatsAppRedirection';
import { generateWhatsAppMessage } from '@/utils/whatsappRedirect';
import { usePlatformSettingsDisplay } from '@/hooks/usePlatformSettingsDisplay';

interface OrderDetails {
  id: string;
  total_amount: number;
  delivery_address: string;
  delivery_type: 'delivery' | 'pickup';
  notes: string;
  status: string;
  created_at: string;
  restaurant: {
    id: string;
    name: string;
    phone: string;
    whatsapp_number?: string;
    whatsapp_enabled?: boolean;
  };
  profiles: {
    first_name: string;
    last_name: string;
    phone: string;
  };
  order_items: Array<{
    quantity: number;
    unit_price: number;
    total_price: number;
    menu_item: {
      name: string;
    };
  }>;
}

const OrderConfirmation = () => {
  const { orderId } = useParams();
  const { t } = useLanguage();
  const { siteName } = usePlatformSettingsDisplay();
  const { redirectToWhatsApp, recordRedirection, loading: whatsappLoading } = useWhatsAppRedirection();
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderId) {
      fetchOrderDetails();
    }
  }, [orderId]);

  const fetchOrderDetails = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          id,
          total_amount,
          delivery_address,
          delivery_type,
          notes,
          status,
          created_at,
          restaurant:restaurants(
            id,
            name,
            phone,
            whatsapp_number,
            whatsapp_enabled
          ),
          profiles(
            first_name,
            last_name,
            phone
          ),
          order_items(
            quantity,
            unit_price,
            total_price,
            menu_item:menu_items(name)
          )
        `)
        .eq('id', orderId)
        .single();

      if (error) {
        console.error('Error fetching order:', error);
        toast.error('Error al cargar los detalles del pedido');
        return;
      }

      setOrder(data);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al cargar los detalles del pedido');
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsAppConfirmation = async () => {
    if (!order || !order.restaurant.whatsapp_number) {
      toast.error('Información de WhatsApp no disponible');
      return;
    }

    try {
      console.log('Initiating WhatsApp confirmation for order:', order.id);
      
      // Generar el mensaje usando el nombre de plataforma dinámico
      const whatsappMessage = generateWhatsAppMessage({
        customerName: `${order.profiles.first_name} ${order.profiles.last_name}`,
        items: order.order_items.map(item => ({
          name: item.menu_item.name,
          quantity: item.quantity,
          price: item.unit_price
        })),
        totalAmount: order.total_amount,
        deliveryAddress: order.delivery_address,
        deliveryType: order.delivery_type,
        notes: order.notes,
        platformName: siteName // Utiliser le nom de plateforme dynamique
      });

      console.log('Generated WhatsApp message:', whatsappMessage);

      // Enregistrer la redirection
      await recordRedirection({
        orderId: order.id,
        restaurantId: order.restaurant.id,
        customerPhone: order.profiles.phone,
        restaurantWhatsApp: order.restaurant.whatsapp_number,
        messageContent: whatsappMessage,
        userChoice: true
      });

      // Rediriger vers WhatsApp avec optimisation mobile
      const success = await redirectToWhatsApp(order.restaurant.whatsapp_number, whatsappMessage, true);
      
      if (success) {
        toast.success('Redirection vers WhatsApp...');
      }
    } catch (error) {
      console.error('Error with WhatsApp confirmation:', error);
      toast.error('Error al confirmar por WhatsApp');
    }
  };

  const copyOrderId = () => {
    if (orderId) {
      navigator.clipboard.writeText(orderId);
      toast.success('ID del pedido copiado');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Pendiente</Badge>;
      case 'confirmed':
        return <Badge variant="secondary" className="bg-blue-100 text-blue-800">Confirmado</Badge>;
      case 'preparing':
        return <Badge variant="secondary" className="bg-orange-100 text-orange-800">Preparando</Badge>;
      case 'ready':
        return <Badge variant="secondary" className="bg-green-100 text-green-800">Listo</Badge>;
      case 'delivered':
        return <Badge variant="secondary" className="bg-green-100 text-green-800">Entregado</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-delivery-orange"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold mb-4">Pedido no encontrado</h1>
        <Link to="/">
          <Button>Volver al inicio</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="flex items-center mb-6">
        <Link to="/restaurants">
          <Button variant="outline" className="mr-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t('cart.back')}
          </Button>
        </Link>
        <h1 className="text-2xl font-bold">Confirmación de Pedido</h1>
      </div>

      {/* Success Message */}
      <Card className="mb-6 border-green-200 bg-green-50">
        <CardContent className="p-6">
          <div className="flex items-center space-x-3">
            <CheckCircle className="h-8 w-8 text-green-600" />
            <div>
              <h2 className="text-xl font-semibold text-green-800">¡Pedido creado exitosamente!</h2>
              <p className="text-green-600">Tu pedido ha sido enviado al restaurante y será procesado pronto.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Order Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Detalles del Pedido</span>
                {getStatusBadge(order.status)}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">ID del Pedido:</span>
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-sm">{order.id.slice(0, 8)}...</span>
                  <Button variant="ghost" size="sm" onClick={copyOrderId}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Fecha:</span>
                <span className="text-sm">{new Date(order.created_at).toLocaleString('es-ES')}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Restaurante:</span>
                <span className="text-sm font-medium">{order.restaurant.name}</span>
              </div>
            </CardContent>
          </Card>

          {/* Items */}
          <Card>
            <CardHeader>
              <CardTitle>Artículos del Pedido</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {order.order_items.map((item, index) => (
                  <div key={index} className="flex justify-between items-center py-2">
                    <div className="flex-1">
                      <span className="font-medium">{item.quantity}x {item.menu_item.name}</span>
                    </div>
                    <span className="font-medium">{item.total_price.toFixed(0)} FCFA</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Delivery Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <MapPin className="h-5 w-5 mr-2" />
                Información de Entrega
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <span className="text-sm text-gray-600">Tipo:</span>
                <span className="ml-2 font-medium">
                  {order.delivery_type === 'delivery' ? 'Entrega a domicilio' : 'Para llevar'}
                </span>
              </div>
              
              {order.delivery_address && (
                <div>
                  <span className="text-sm text-gray-600">Dirección:</span>
                  <span className="ml-2">{order.delivery_address}</span>
                </div>
              )}
              
              {order.notes && (
                <div>
                  <span className="text-sm text-gray-600">Notas:</span>
                  <span className="ml-2">{order.notes}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Summary & Actions */}
        <div className="space-y-6">
          {/* Order Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Resumen del Pedido</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between font-bold text-lg">
                  <span>Total:</span>
                  <span>{order.total_amount.toFixed(0)} FCFA</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Phone className="h-5 w-5 mr-2" />
                Contacto del Restaurante
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <span className="text-sm text-gray-600">Teléfono:</span>
                <span className="ml-2">{order.restaurant.phone}</span>
              </div>
              
              {order.restaurant.whatsapp_enabled && order.restaurant.whatsapp_number && (
                <Button 
                  onClick={handleWhatsAppConfirmation}
                  disabled={whatsappLoading}
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  {whatsappLoading ? 'Enviando...' : 'Confirmar por WhatsApp'}
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Estimated Time */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="h-5 w-5 mr-2" />
                Tiempo Estimado
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-delivery-orange">30-45 min</p>
              <p className="text-sm text-gray-600">Tiempo aproximado de preparación y entrega</p>
            </CardContent>
          </Card>

          <div className="flex flex-col space-y-2">
            <Link to="/restaurants" className="w-full">
              <Button variant="outline" className="w-full">
                Seguir Comprando
              </Button>
            </Link>
            <Link to="/profile" className="w-full">
              <Button variant="outline" className="w-full">
                Ver Mis Pedidos
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
