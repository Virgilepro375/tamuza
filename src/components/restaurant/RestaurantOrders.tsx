
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useOrders } from '@/hooks/useOrders';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Phone, MessageCircle, X, Check } from 'lucide-react';
import { toast } from 'sonner';

interface RestaurantOrdersProps {
  restaurantId: string;
}

export const RestaurantOrders: React.FC<RestaurantOrdersProps> = ({ restaurantId }) => {
  const { orders, loading, fetchRestaurantOrders, updateOrderStatus } = useOrders();
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  React.useEffect(() => {
    if (restaurantId) {
      fetchRestaurantOrders(restaurantId);
    }
  }, [restaurantId]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'preparing': return 'bg-orange-100 text-orange-800';
      case 'ready': return 'bg-purple-100 text-purple-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    const statusMap = {
      'pending': 'Pendiente',
      'confirmed': 'Confirmado',
      'preparing': 'Preparando',
      'ready': 'Listo',
      'delivered': 'Entregado',
      'cancelled': 'Cancelado'
    };
    return statusMap[status as keyof typeof statusMap] || status;
  };

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    const success = await updateOrderStatus(orderId, newStatus);
    if (success) {
      toast.success('Estado actualizado correctamente');
      setSelectedOrder(null);
    } else {
      toast.error('Error al actualizar el estado');
    }
  };

  const handleCallClient = (phone: string) => {
    if (phone) {
      window.open(`tel:${phone}`, '_self');
    }
  };

  const generateWhatsAppMessage = (order: any) => {
    const customerName = order.profiles ? 
      `${order.profiles.first_name || ''} ${order.profiles.last_name || ''}`.trim() : 
      'Cliente';
    
    const customerPhone = order.profiles?.phone || order.phone || '';
    
    // Crear lista detallada de artículos
    const itemsList = order.order_items?.map((item: any) => 
      `• ${item.menu_item?.name || 'Artículo'} x${item.quantity} - ${Math.round(item.total_price)} FCFA`
    ).join('\n') || 'Sin artículos especificados';

    const message = `🛒 Confirmación de pedido

📋 Pedido: #${order.id.slice(-6).toUpperCase()}
📅 Fecha: ${format(new Date(order.created_at), 'dd/MM/yyyy HH:mm')}

👤 Cliente: ${customerName}
📞 Teléfono: ${customerPhone}

🍽️ Artículos pedidos:
${itemsList}

💰 Total: ${Math.round(order.total_amount)} FCFA
🚚 ${order.delivery_type === 'delivery' ? 
  `Entrega a domicilio: ${order.delivery_address || ''}` : 
  'Recoger en restaurante'}
💳 Pago: Efectivo

${order.notes ? `📝 Notas especiales: ${order.notes}` : ''}

Por favor, confirme la recepción de este pedido.
¡Gracias!`;

    return message;
  };

  const handleWhatsAppContact = (order: any) => {
    const customerPhone = order.profiles?.phone || order.phone;
    
    if (!customerPhone) {
      toast.error('Número de teléfono del cliente no disponible');
      return;
    }

    const message = generateWhatsAppMessage(order);
    const encodedMessage = encodeURIComponent(message);
    const cleanNumber = customerPhone.replace(/[\s\-\(\)]/g, '');
    const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4">
        {orders.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-gray-500">No hay pedidos disponibles</p>
            </CardContent>
          </Card>
        ) : (
          orders.map((order) => (
            <Card key={order.id} className="cursor-pointer hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1" onClick={() => setSelectedOrder(order)}>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold">
                        Pedido #{order.id.slice(-6).toUpperCase()}
                      </h3>
                      <Badge className={getStatusColor(order.status)}>
                        {getStatusText(order.status)}
                      </Badge>
                    </div>
                    
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>Cliente: {order.profiles ? 
                        `${order.profiles.first_name || ''} ${order.profiles.last_name || ''}`.trim() : 
                        'Cliente'}</p>
                      <p>Total: {Math.round(order.total_amount)} FCFA</p>
                      <p>Hora: {format(new Date(order.created_at), 'HH:mm', { locale: es })}</p>
                      <p>Tipo: {order.delivery_type === 'delivery' ? 'Entrega' : 'Recogida'}</p>
                      {order.order_items && order.order_items.length > 0 && (
                        <p className="text-xs">
                          Artículos: {order.order_items.length} item(s)
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2 ml-4">
                    {(order.profiles?.phone || order.phone) && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCallClient(order.profiles?.phone || order.phone)}
                        className="text-blue-600"
                      >
                        <Phone className="h-4 w-4" />
                      </Button>
                    )}
                    
                    {(order.profiles?.phone || order.phone) && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleWhatsAppContact(order)}
                        className="text-green-600"
                      >
                        <MessageCircle className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>

                {order.status === 'pending' && (
                  <div className="flex gap-2 mt-3 pt-3 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleStatusUpdate(order.id, 'cancelled')}
                      className="text-red-600"
                    >
                      <X className="h-4 w-4 mr-1" />
                      Rechazar
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleStatusUpdate(order.id, 'confirmed')}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      <Check className="h-4 w-4 mr-1" />
                      Aceptar
                    </Button>
                  </div>
                )}

                {order.status === 'confirmed' && (
                  <div className="flex gap-2 mt-3 pt-3 border-t">
                    <Button
                      size="sm"
                      onClick={() => handleStatusUpdate(order.id, 'preparing')}
                      className="bg-orange-600 hover:bg-orange-700 text-white"
                    >
                      Marcar como Preparando
                    </Button>
                  </div>
                )}

                {order.status === 'preparing' && (
                  <div className="flex gap-2 mt-3 pt-3 border-t">
                    <Button
                      size="sm"
                      onClick={() => handleStatusUpdate(order.id, 'ready')}
                      className="bg-purple-600 hover:bg-purple-700 text-white"
                    >
                      Marcar como Listo
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Modal de detalles del pedido */}
      {selectedOrder && (
        <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Pedido #{selectedOrder.id.slice(-6).toUpperCase()}</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              {/* Información del cliente */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Información del cliente</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-600">👤</span>
                    <span>{selectedOrder.profiles ? 
                      `${selectedOrder.profiles.first_name || ''} ${selectedOrder.profiles.last_name || ''}`.trim() : 
                      'Cliente'}</span>
                  </div>
                  
                  {(selectedOrder.profiles?.phone || selectedOrder.phone) && (
                    <div className="flex items-center gap-2">
                      <span className="text-gray-600">📞</span>
                      <span>{selectedOrder.profiles?.phone || selectedOrder.phone}</span>
                    </div>
                  )}
                  
                  {selectedOrder.delivery_address && (
                    <div className="flex items-center gap-2">
                      <span className="text-gray-600">📍</span>
                      <span>{selectedOrder.delivery_address}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Detalles del pedido */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Detalles del pedido</h3>
                <div className="text-sm space-y-1">
                  <p>Pedido el: {format(new Date(selectedOrder.created_at), 'dd/MM/yyyy, HH:mm')}</p>
                  <p>Tipo: {selectedOrder.delivery_type === 'delivery' ? 'Entrega' : 'Recogida'}</p>
                  <Badge className={getStatusColor(selectedOrder.status)}>
                    {getStatusText(selectedOrder.status)}
                  </Badge>
                </div>
              </div>

              {/* Artículos pedidos */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Artículos pedidos</h3>
                {selectedOrder.order_items && selectedOrder.order_items.length > 0 ? (
                  <div className="space-y-2">
                    {selectedOrder.order_items.map((item: any) => (
                      <div key={item.id} className="flex justify-between items-center py-2 px-3 bg-gray-50 rounded">
                        <div>
                          <span className="font-medium">{item.menu_item?.name || 'Artículo'}</span>
                          <span className="text-gray-600 ml-2">x{item.quantity}</span>
                        </div>
                        <span className="font-semibold">{Math.round(item.total_price)} FCFA</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 italic">No se encontraron artículos para este pedido</p>
                )}
              </div>

              {/* Total */}
              <div className="border-t pt-3">
                <div className="flex justify-between items-center text-lg font-bold">
                  <span>Total</span>
                  <span className="text-orange-600">{Math.round(selectedOrder.total_amount)} FCFA</span>
                </div>
              </div>

              {/* Notas */}
              {selectedOrder.notes && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Notas</h3>
                  <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                    {selectedOrder.notes}
                  </p>
                </div>
              )}

              {/* Acciones */}
              <div className="flex gap-2 pt-4 border-t">
                {(selectedOrder.profiles?.phone || selectedOrder.phone) && (
                  <>
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => handleCallClient(selectedOrder.profiles?.phone || selectedOrder.phone)}
                    >
                      <Phone className="h-4 w-4 mr-2" />
                      Llamar cliente
                    </Button>
                    
                    <Button
                      variant="outline"
                      className="flex-1 text-green-600 border-green-600"
                      onClick={() => handleWhatsAppContact(selectedOrder)}
                    >
                      <MessageCircle className="h-4 w-4 mr-2" />
                      WhatsApp
                    </Button>
                  </>
                )}

                {selectedOrder.status === 'pending' && (
                  <div className="flex gap-2 w-full mt-2">
                    <Button
                      variant="outline"
                      className="flex-1 text-red-600 border-red-600"
                      onClick={() => handleStatusUpdate(selectedOrder.id, 'cancelled')}
                    >
                      <X className="h-4 w-4 mr-1" />
                      Rechazar
                    </Button>
                    <Button
                      className="flex-1 bg-green-600 hover:bg-green-700"
                      onClick={() => handleStatusUpdate(selectedOrder.id, 'confirmed')}
                    >
                      <Check className="h-4 w-4 mr-1" />
                      Aceptar
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default RestaurantOrders;
