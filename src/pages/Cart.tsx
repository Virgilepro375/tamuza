
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, Trash2, MapPin, Phone, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { generateWhatsAppMessage, redirectToWhatsApp } from '@/utils/whatsappRedirect';
import PaymentMethodSelector from '@/components/PaymentMethodSelector';

const Cart = () => {
  const { 
    cartItems, 
    updateQuantity, 
    removeItem, 
    getCartTotal, 
    clearCart 
  } = useCart();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'mobile_money' | 'card'>('cash');
  const [customerInfo, setCustomerInfo] = useState({
    phone: profile?.phone || '',
    address: '',
    notes: ''
  });

  // Get restaurant info from first cart item
  const restaurant = cartItems.length > 0 ? {
    id: cartItems[0].restaurantId,
    name: cartItems[0].restaurant,
    delivery_fee: 2.50,
    minimum_order: 15
  } : null;

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <ShoppingCart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Tu carrito está vacío</h2>
          <p className="text-gray-600 mb-6">Descubre nuestros deliciosos restaurantes y comienza tu pedido</p>
          <Link to="/restaurants">
            <Button className="bg-delivery-orange hover:bg-delivery-orange-hover">
              Descubrir restaurantes
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const deliveryFee = restaurant?.delivery_fee || 2.50;
  const minimumOrder = restaurant?.minimum_order || 15;
  const subtotal = getCartTotal();
  const total = deliveryType === 'delivery' ? subtotal + deliveryFee : subtotal;

  const handleQuantityChange = (itemId: string, newQuantity: number) => {
    if (newQuantity === 0) {
      removeItem(itemId);
    } else {
      updateQuantity(itemId, newQuantity);
    }
  };

  const handlePlaceOrder = async () => {
    if (!user) {
      toast.error('Debes estar conectado para realizar un pedido');
      navigate('/login');
      return;
    }

    if (!customerInfo.phone.trim()) {
      toast.error('El número de teléfono es obligatorio');
      return;
    }

    if (deliveryType === 'delivery' && !customerInfo.address.trim()) {
      toast.error('La dirección de entrega es obligatoria');
      return;
    }

    if (subtotal < minimumOrder) {
      toast.error(`Pedido mínimo de ${minimumOrder} FCFA requerido`);
      return;
    }

    try {
      setLoading(true);
      setIsAnimating(true);

      console.log('Creando el pedido...');

      // Crear la orden con las instrucciones especiales
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          restaurant_id: restaurant?.id,
          total_amount: total,
          delivery_type: deliveryType,
          delivery_address: deliveryType === 'delivery' ? customerInfo.address : null,
          notes: customerInfo.notes, // Incluir las instrucciones especiales
          status: 'pending',
          payment_method: paymentMethod
        })
        .select()
        .single();

      if (orderError) {
        console.error('Error creando orden:', orderError);
        throw orderError;
      }

      console.log('Orden creada:', order);

      // Crear los items de la orden
      const orderItems = cartItems.map(item => ({
        order_id: order.id,
        menu_item_id: item.id,
        quantity: item.quantity,
        unit_price: item.price,
        total_price: item.price * item.quantity
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) {
        console.error('Error creando items:', itemsError);
        throw itemsError;
      }

      // Actualizar el perfil con el número de teléfono si se proporciona
      if (customerInfo.phone !== profile?.phone) {
        await supabase
          .from('profiles')
          .update({ phone: customerInfo.phone })
          .eq('id', user.id);
      }

      // Obtener el número de WhatsApp del restaurante
      const { data: restaurantData, error: restaurantError } = await supabase
        .from('restaurants')
        .select('whatsapp_number, name')
        .eq('id', restaurant?.id)
        .single();

      if (restaurantError) {
        console.error('Error obteniendo restaurante:', restaurantError);
      }

      console.log('Datos del restaurante:', restaurantData);

      // Preparar datos para el mensaje de WhatsApp
      const customerName = `${profile?.first_name || ''} ${profile?.last_name || ''}`.trim() || 'Cliente';
      
      const whatsappOrderData = {
        customerName,
        items: cartItems.map(item => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price
        })),
        totalAmount: total,
        deliveryAddress: deliveryType === 'delivery' ? customerInfo.address : undefined,
        deliveryType,
        paymentMethod,
        notes: customerInfo.notes, // Incluir las instrucciones especiales
        platformName: 'Food Delivery'
      };

      console.log('Datos WhatsApp:', whatsappOrderData);

      // Animación de éxito
      setTimeout(() => {
        setIsAnimating(false);
        toast.success('¡Pedido realizado con éxito!');
        
        // Redirección a WhatsApp si el restaurante tiene un número
        if (restaurantData?.whatsapp_number) {
          console.log('Redirección a WhatsApp:', restaurantData.whatsapp_number);
          
          // Generar mensaje con instrucciones especiales
          let message = `¡Hola! He realizado un pedido en Food Delivery.\n\n`;
          message += `👤 Cliente: ${customerName}\n`;
          message += `📱 Teléfono: ${customerInfo.phone}\n`;
          message += `🛒 Pedido:\n`;
          
          whatsappOrderData.items.forEach(item => {
            message += `${item.quantity}x ${item.name} (${item.price * item.quantity} FCFA)\n`;
          });
          
          message += `\n💰 Total: ${total.toLocaleString('es-ES')} FCFA\n`;
          message += `💳 Método de pago: ${paymentMethod === 'cash' ? 'Efectivo' : paymentMethod === 'mobile_money' ? 'Mobile Money' : 'Tarjeta'}\n`;
          
          if (deliveryType === 'delivery' && customerInfo.address) {
            message += `📍 Dirección: ${customerInfo.address}\n`;
          } else if (deliveryType === 'pickup') {
            message += `📍 Tipo: Para llevar\n`;
          }
          
          // Incluir las instrucciones especiales si existen
          if (customerInfo.notes.trim()) {
            message += `📝 Instrucciones especiales: ${customerInfo.notes}\n`;
          }
          
          message += `\n¡Gracias por confirmar el pedido! 🙏`;
          
          console.log('Mensaje WhatsApp generado:', message);
          
          // Redirección inmediata a WhatsApp
          redirectToWhatsApp(restaurantData.whatsapp_number, message);
          
          // Vaciar el carrito y redirigir después de un retraso
          setTimeout(() => {
            clearCart();
            navigate(`/order-confirmation/${order.id}`);
          }, 2000);
        } else {
          console.log('No se encontró número de WhatsApp');
          // Si no hay número de WhatsApp, redirección normal
          clearCart();
          navigate(`/order-confirmation/${order.id}`);
        }
      }, 1500);

    } catch (error) {
      console.error('Error durante el pedido:', error);
      setIsAnimating(false);
      toast.error('Error durante el pedido');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center mb-6">
          <Link to="/restaurants">
            <Button variant="outline" className="mr-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver a restaurantes
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">Mi Carrito</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Artículos del carrito */}
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Artículos ({cartItems.length})</CardTitle>
                {restaurant && (
                  <p className="text-sm text-gray-600">
                    Restaurante: {restaurant.name}
                  </p>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                    {item.image && (
                      <img 
                        src={item.image} 
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                    )}
                    <div className="flex-1">
                      <h3 className="font-semibold">{item.name}</h3>
                      <p className="font-medium text-delivery-orange">{item.price} FCFA</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-8 text-center">{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600"
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Tipo de entrega */}
            <Card>
              <CardHeader>
                <CardTitle>Tipo de pedido</CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup value={deliveryType} onValueChange={(value: 'delivery' | 'pickup') => setDeliveryType(value)}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="delivery" id="delivery" />
                    <Label htmlFor="delivery" className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      Entrega a domicilio (+{deliveryFee} FCFA)
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="pickup" id="pickup" />
                    <Label htmlFor="pickup">Para llevar (gratis)</Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Método de pago */}
            <Card>
              <CardHeader>
                <CardTitle>Método de pago</CardTitle>
              </CardHeader>
              <CardContent>
                <PaymentMethodSelector 
                  selectedMethod={paymentMethod} 
                  onMethodChange={setPaymentMethod} 
                />
              </CardContent>
            </Card>

            {/* Información de contacto */}
            <Card>
              <CardHeader>
                <CardTitle>Información de contacto</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="phone">Número de teléfono *</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <Phone className="h-4 w-4 text-gray-400" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="Ingresa tu número"
                      value={customerInfo.phone}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                {deliveryType === 'delivery' && (
                  <div>
                    <Label htmlFor="address">Dirección de entrega *</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <Input
                        id="address"
                        placeholder="Ingresa tu dirección completa"
                        value={customerInfo.address}
                        onChange={(e) => setCustomerInfo(prev => ({ ...prev, address: e.target.value }))}
                        required
                      />
                    </div>
                  </div>
                )}

                <div>
                  <Label htmlFor="notes">Instrucciones especiales (opcional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Comentarios para el restaurante o el repartidor..."
                    value={customerInfo.notes}
                    onChange={(e) => setCustomerInfo(prev => ({ ...prev, notes: e.target.value }))}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Resumen */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Resumen</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{subtotal.toFixed(2)} FCFA</span>
                  </div>
                  {deliveryType === 'delivery' && (
                    <div className="flex justify-between">
                      <span>Gastos de envío</span>
                      <span>{deliveryFee} FCFA</span>
                    </div>
                  )}
                  <div className="border-t pt-2">
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total</span>
                      <span className="text-delivery-orange">{total.toFixed(2)} FCFA</span>
                    </div>
                  </div>
                </div>

                {subtotal < minimumOrder && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                    <p className="text-sm text-yellow-800">
                      Pedido mínimo: {minimumOrder} FCFA
                      <br />
                      Te faltan {(minimumOrder - subtotal).toFixed(2)} FCFA
                    </p>
                  </div>
                )}

                <Button
                  onClick={handlePlaceOrder}
                  disabled={loading || subtotal < minimumOrder || !customerInfo.phone.trim() || (deliveryType === 'delivery' && !customerInfo.address.trim())}
                  className={`w-full transition-all duration-300 ${
                    isAnimating 
                      ? 'animate-pulse bg-delivery-orange hover:bg-delivery-orange-hover' 
                      : 'bg-delivery-orange hover:bg-delivery-orange-hover'
                  }`}
                >
                  {isAnimating ? 'Redirección WhatsApp...' : 
                   loading ? 'Procesando...' : 
                   'Realizar pedido'}
                </Button>

                <p className="text-xs text-gray-500 text-center">
                  Al realizar el pedido, aceptas nuestras condiciones de uso y serás redirigido a WhatsApp
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
