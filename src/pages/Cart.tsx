import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '@/hooks/useCart';
import { useUser } from '@/hooks/useUser';
import { supabase } from '@/integrations/supabase/client';
import { MenuItem } from '@/types';
import { toast } from 'sonner';
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, ArrowLeft, Phone } from 'lucide-react';
import { WhatsAppRedirectionOption } from '@/components/WhatsAppRedirectionOption';
import { useWhatsAppTemplates } from '@/hooks/useWhatsAppTemplates';
import { useWhatsAppRedirection } from '@/hooks/useWhatsAppRedirection';
import { useLanguage } from '@/hooks/useLanguage';
import PaymentMethodSelector from '@/components/PaymentMethodSelector';
import { Link } from 'react-router-dom';

interface Restaurant {
  id: string;
  name: string;
  delivery_fee: number;
  whatsapp_enabled?: boolean;
  whatsapp_number?: string;
}

const Cart = () => {
  const navigate = useNavigate();
  const { cartItems, clearCart, getCartTotal, removeFromCart, updateQuantity } = useCart();
  const { user, session, loading: userLoading } = useUser();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
  const [notes, setNotes] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'mobile_money' | 'card'>('cash');
  const [loading, setLoading] = useState(false);
  const { t, setLocale } = useLanguage();
  
  const [whatsappEnabled, setWhatsappEnabled] = useState(true);
  const [customMessage, setCustomMessage] = useState('');
  
  const { templates, getDefaultTemplate } = useWhatsAppTemplates(
    cartItems.length > 0 ? cartItems[0].restaurantId : undefined
  );
  
  const { processTemplate, recordRedirection, redirectToWhatsApp } = useWhatsAppRedirection();

  // Configurer la langue par défaut en espagnol
  useEffect(() => {
    setLocale('es');
  }, [setLocale]);

  useEffect(() => {
    if (cartItems.length > 0) {
      fetchRestaurant(cartItems[0].restaurantId);
    } else {
      setRestaurant(null);
    }
  }, [cartItems]);

  const fetchRestaurant = async (restaurantId: string) => {
    const { data, error } = await supabase
      .from('restaurants')
      .select('*')
      .eq('id', restaurantId)
      .single();

    if (error) {
      console.error('Error fetching restaurant:', error);
      toast.error('Error al cargar los detalles del restaurante');
    } else {
      setRestaurant(data);
    }
  };

  const handleRemoveFromCart = (itemId: string) => {
    removeFromCart(itemId);
  };

  const handleQuantityChange = (itemId: string, quantity: number) => {
    updateQuantity(itemId, quantity);
  };

  const handleClearCart = () => {
    clearCart();
    navigate('/');
  };

  const validatePhoneNumber = (phone: string): boolean => {
    const cleanPhone = phone.replace(/\D/g, '');
    
    // Accept Equatorial Guinea numbers with or without country code
    // Format: +240 XXX XXX XXX or 240XXXXXXXXX or XXXXXXXXX
    return cleanPhone.length === 9 || 
           (cleanPhone.length === 12 && cleanPhone.startsWith('240')) ||
           (cleanPhone.length === 13 && cleanPhone.startsWith('240'));
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!session) {
      toast.error(t('cart.loginRequired'));
      navigate('/login');
      return;
    }

    if (cartItems.length === 0) {
      toast.error(t('cart.empty'));
      return;
    }

    if (!deliveryAddress && deliveryType === 'delivery') {
      toast.error(t('cart.addressRequired'));
      return;
    }

    if (!phoneNumber) {
      toast.error(t('cart.phoneRequired'));
      return;
    }

    if (!validatePhoneNumber(phoneNumber)) {
      toast.error('Número de teléfono inválido. Use el formato: +240 XXX XXX XXX');
      return;
    }
    
    setLoading(true);
    
    try {
      // Convertir les montants en nombres entiers (centimes) pour éviter les problèmes de précision
      const totalAmount = Math.round(getCartTotal() * 100) / 100;
      const deliveryFee = Math.round((restaurant?.delivery_fee || 0) * 100) / 100;
      
      console.log('Submitting order with total:', totalAmount, 'delivery fee:', deliveryFee);
      console.log('Phone number:', phoneNumber);
      console.log('Delivery address:', deliveryAddress);
      console.log('Payment method:', paymentMethod);
      
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          restaurant_id: cartItems[0].restaurantId,
          total_amount: totalAmount,
          delivery_address: deliveryAddress,
          delivery_type: deliveryType,
          notes: notes || null,
          status: 'pending'
        })
        .select()
        .single();

      if (orderError) {
        console.error('Order error:', orderError);
        throw orderError;
      }

      console.log('Order created successfully:', orderData);
      
      // Insérer les articles de la commande
      for (const item of cartItems) {
        const unitPrice = Math.round(item.price * 100) / 100;
        const totalPrice = Math.round(item.price * item.quantity * 100) / 100;
        
        const { error: orderItemError } = await supabase
          .from('order_items')
          .insert({
            order_id: orderData.id,
            menu_item_id: item.id,
            quantity: item.quantity,
            unit_price: unitPrice,
            total_price: totalPrice
          });

        if (orderItemError) {
          console.error('Order item error:', orderItemError);
          throw orderItemError;
        }
      }
      
      // Handle WhatsApp redirection if enabled
      if (whatsappEnabled && restaurant?.whatsapp_enabled && restaurant?.whatsapp_number) {
        const template = getDefaultTemplate();
        if (template) {
          const itemsList = cartItems.map(item => 
            `• ${item.name} x${item.quantity} - ${Math.round(item.price * item.quantity)} FCFA`
          ).join('\n');
          
          const messageData = {
            platformName: 'Food Delivery',
            customerName: user.user_metadata?.first_name || 'Cliente',
            customerPhone: phoneNumber,
            itemsList,
            totalAmount: Math.round(totalAmount),
            paymentMethod: paymentMethod === 'cash' ? 'Efectivo' : 
                          paymentMethod === 'mobile_money' ? 'Mobile Money' : 'Tarjeta',
            deliveryInfo: deliveryType === 'delivery' ? 
              `Entrega a domicilio: ${deliveryAddress}` : 
              'Recoger en restaurante',
            notes: notes || null
          };
          
          const processedMessage = customMessage || processTemplate(template.template_content, messageData);
          
          // Record the redirection
          await recordRedirection({
            orderId: orderData.id,
            restaurantId: cartItems[0].restaurantId,
            customerPhone: phoneNumber,
            restaurantWhatsApp: restaurant.whatsapp_number,
            messageContent: processedMessage,
            userChoice: whatsappEnabled
          });
          
          // Redirect to WhatsApp
          const success = await redirectToWhatsApp(
            restaurant.whatsapp_number,
            processedMessage,
            whatsappEnabled
          );
          
          if (success) {
            toast.success(t('whatsapp.redirectSuccess'));
          }
        }
      }
      
      clearCart();
      toast.success(t('cart.orderSuccess'));
      // Rediriger vers la page de confirmation de commande
      navigate(`/order-confirmation/${orderData.id}`);
      
    } catch (error: any) {
      console.error('Error submitting order:', error);
      toast.error(t('cart.orderError') + ': ' + (error.message || 'Error desconocido'));
    } finally {
      setLoading(false);
    }
  };

  const getMessagePreview = () => {
    if (!restaurant || cartItems.length === 0) return '';
    
    const template = getDefaultTemplate();
    if (!template) return '';
    
    const itemsList = cartItems.map(item => 
      `• ${item.name} x${item.quantity} - ${Math.round(item.price * item.quantity)} FCFA`
    ).join('\n');
    
    const messageData = {
      platformName: 'Food Delivery',
      customerName: user?.user_metadata?.first_name || 'Cliente',
      customerPhone: phoneNumber,
      itemsList,
      totalAmount: Math.round(getCartTotal()),
      paymentMethod: paymentMethod === 'cash' ? 'Efectivo' : 
                    paymentMethod === 'mobile_money' ? 'Mobile Money' : 'Tarjeta',
      deliveryInfo: deliveryType === 'delivery' ? 
        `Entrega a domicilio: ${deliveryAddress}` : 
        'Recoger en restaurante',
      notes: notes || null
    };
    
    return customMessage || processTemplate(template.template_content, messageData);
  };

  if (userLoading) {
    return <div className="container mx-auto px-4 py-8">Cargando...</div>;
  }

  if (!restaurant) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center mb-6">
          <Link to="/restaurants">
            <Button variant="outline" className="mr-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('cart.back')}
            </Button>
          </Link>
          <h1 className="text-2xl font-bold">{t('cart.title')}</h1>
        </div>
        <p>{t('cart.empty')}</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center mb-8">
        <Link to="/restaurants">
          <Button variant="outline" className="mr-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t('cart.back')}
          </Button>
        </Link>
        <h1 className="text-2xl font-bold">{t('cart.title')}</h1>
      </div>
      
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {cartItems.length === 0 ? (
            <p>{t('cart.empty')}</p>
          ) : (
            <div className="space-y-4">
              {cartItems.map(item => (
                <Card key={item.id}>
                  <CardHeader>
                    <CardTitle>{item.name}</CardTitle>
                    <CardDescription>{item.restaurant}</CardDescription>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-4">
                    <div>
                      <img src={item.image} alt={item.name} className="w-full h-32 object-cover rounded-md" />
                    </div>
                    <div>
                      <p>{t('cart.price')}: {Math.round(item.price)} {t('unit.fcfa')}</p>
                      <div className="flex items-center space-x-2 mt-2">
                        <Label htmlFor={`quantity-${item.id}`}>{t('cart.quantity')}:</Label>
                        <Input
                          type="number"
                          id={`quantity-${item.id}`}
                          value={item.quantity}
                          onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value))}
                          className="w-20"
                          min="1"
                        />
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="justify-between">
                    <Button variant="destructive" onClick={() => handleRemoveFromCart(item.id)}>
                      {t('cart.remove')}
                    </Button>
                    <div>{t('cart.total')}: {Math.round(item.price * item.quantity)} {t('unit.fcfa')}</div>
                  </CardFooter>
                </Card>
              ))}
              <Button onClick={handleClearCart} variant="secondary">{t('cart.clear')}</Button>
            </div>
          )}
        </div>
        
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t('cart.orderSummary')}</CardTitle>
            </CardHeader>
            <CardContent>
              <p>{t('cart.subtotal')}: {Math.round(getCartTotal())} {t('unit.fcfa')}</p>
              <p>{t('cart.deliveryFee')}: {Math.round(restaurant?.delivery_fee || 0)} {t('unit.fcfa')}</p>
              <p className="font-bold">{t('cart.total')}: {Math.round(getCartTotal() + (restaurant?.delivery_fee || 0))} {t('unit.fcfa')}</p>
            </CardContent>
          </Card>
          
          {/* WhatsApp Redirection Option */}
          {restaurant?.whatsapp_enabled && restaurant?.whatsapp_number && (
            <WhatsAppRedirectionOption
              enabled={whatsappEnabled}
              onToggle={setWhatsappEnabled}
              restaurantName={restaurant.name}
              restaurantWhatsApp={restaurant.whatsapp_number}
              messagePreview={getMessagePreview()}
              onMessageChange={setCustomMessage}
              canEdit={true}
            />
          )}
          
          <Card>
            <CardHeader>
              <CardTitle>{t('cart.deliveryDetails')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="deliveryType">{t('cart.deliveryType')}</Label>
                <RadioGroup defaultValue={deliveryType} onValueChange={(value) => setDeliveryType(value as 'delivery' | 'pickup')}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="delivery" id="r1" />
                    <Label htmlFor="r1">{t('cart.delivery')}</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="pickup" id="r2" />
                    <Label htmlFor="r2">{t('cart.pickup')}</Label>
                  </div>
                </RadioGroup>
              </div>

              {deliveryType === 'delivery' && (
                <div className="grid gap-2">
                  <Label htmlFor="address">{t('cart.address')}</Label>
                  <Input
                    type="text"
                    id="address"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder={t('cart.addressPlaceholder')}
                  />
                </div>
              )}

              <div className="grid gap-2">
                <Label htmlFor="phone">
                  <Phone className="h-4 w-4 inline mr-2" />
                  {t('cart.phone')}
                </Label>
                <Input
                  type="tel"
                  id="phone"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder={t('cart.phonePlaceholder')}
                  required
                />
                <p className="text-sm text-gray-500">
                  Formato: +240 XXX XXX XXX o 240XXXXXXXXX
                </p>
              </div>

              <div className="grid gap-2">
                <Label>Método de pago</Label>
                <PaymentMethodSelector
                  selectedMethod={paymentMethod}
                  onMethodChange={setPaymentMethod}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="notes">{t('cart.notes')}</Label>
                <Textarea
                  id="notes"
                  placeholder={t('cart.notesPlaceholder')}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleOrderSubmit} disabled={loading} className="w-full">
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t('cart.submitOrder')}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Cart;
