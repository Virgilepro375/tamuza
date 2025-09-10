import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '@/hooks/useCart';
import { useUser } from '@/hooks/useUser';
import { useMobileDetection } from '@/hooks/useMobileDetection';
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
import { Loader2, ArrowLeft, Phone, Smartphone, AlertCircle, Truck, Store } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import PaymentMethodSelector from '@/components/PaymentMethodSelector';
import { Link } from 'react-router-dom';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface Restaurant {
  id: string;
  name: string;
  delivery_fee: number;
  whatsapp_enabled?: boolean;
  whatsapp_number?: string;
  payment_methods?: {
    cash?: boolean;
    mobile_money?: boolean;
    bank_card?: boolean;
    card?: boolean;
  };
}

const Cart = () => {
  const navigate = useNavigate();
  const { cartItems, clearCart, getCartTotal, removeFromCart, updateQuantity } = useCart();
  const { user, session, loading: userLoading } = useUser();
  const { isMobile, isTablet, isTouchDevice } = useMobileDetection();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
  const [notes, setNotes] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'mobile_money' | 'card'>('cash');
  const [loading, setLoading] = useState(false);
  const [formErrors, setFormErrors] = useState<{[key: string]: string}>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { t, setLanguage } = useLanguage();

  // Configure default language to Spanish
  useEffect(() => {
    setLanguage('es');
  }, [setLanguage]);

  useEffect(() => {
    if (cartItems.length > 0) {
      fetchRestaurant(cartItems[0].restaurantId);
    } else {
      setRestaurant(null);
    }
  }, [cartItems]);

  const fetchRestaurant = async (restaurantId: string) => {
    const { data, error } = await supabase
      .from('restaurants_public')
      .select('*')
      .eq('id', restaurantId)
      .single();

    if (error) {
      console.error('Error fetching restaurant:', error);
      toast.error('Error al cargar los detalles del restaurante');
    } else {
      setRestaurant({
        ...data,
        payment_methods: data.payment_methods as Restaurant['payment_methods']
      });
    }
  };

  const validateForm = (): boolean => {
    const errors: {[key: string]: string} = {};
    
    console.log('=== Mobile Form Validation ===');
    console.log('Device info:', { isMobile, isTablet, isTouchDevice });
    console.log('Form data:', { deliveryType, deliveryAddress, phoneNumber });

    // Validate phone number
    if (!phoneNumber.trim()) {
      errors.phoneNumber = 'El número de teléfono es obligatorio';
    } else if (phoneNumber.trim().length < 9) {
      errors.phoneNumber = 'El número debe tener al menos 9 dígitos';
    }

    // Validate delivery address if delivery is selected
    if (deliveryType === 'delivery' && !deliveryAddress.trim()) {
      errors.deliveryAddress = 'La dirección de entrega es obligatoria';
    } else if (deliveryType === 'delivery' && deliveryAddress.trim().length < 10) {
      errors.deliveryAddress = 'Por favor, proporciona una dirección más detallada';
    }

    // Validate cart
    if (cartItems.length === 0) {
      errors.cart = 'El carrito está vacío';
    }

    setFormErrors(errors);
    console.log('Validation errors:', errors);
    return Object.keys(errors).length === 0;
  };

  const handleRemoveFromCart = (itemId: string) => {
    removeFromCart(itemId);
  };

  const handleQuantityChange = (itemId: string, quantity: number) => {
    if (quantity > 0) {
      updateQuantity(itemId, quantity);
    }
  };

  const handleClearCart = () => {
    clearCart();
    navigate('/');
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('=== Mobile Order Submission Started ===');
    console.log('Device info:', { isMobile, isTablet, isTouchDevice });
    console.log('Session:', session);
    console.log('Cart items:', cartItems);
    console.log('Form data:', { phoneNumber, deliveryAddress, deliveryType });
    
    // Prevent double submission
    if (isSubmitting) {
      console.log('Already submitting, preventing double submission');
      return;
    }

    setIsSubmitting(true);
    setFormErrors({});

    try {
      if (!session || !user) {
        console.error('No session found');
        toast.error(t('cart.loginRequired'));
        navigate('/login');
        return;
      }

      // Validate form
      if (!validateForm()) {
        console.error('Form validation failed');
        toast.error('Por favor, corrige los errores en el formulario');
        return;
      }
      
      if (!restaurant) {
        console.error('No restaurant found');
        toast.error('Error: No se encontró información del restaurante');
        return;
      }
      
      setLoading(true);
      
      // Calculate amounts
      const subtotal = getCartTotal();
      const deliveryFee = restaurant?.delivery_fee || 0;
      const totalAmount = subtotal + deliveryFee;
      
      console.log('Order amounts:', { subtotal, deliveryFee, totalAmount });
      
      if (totalAmount <= 0) {
        throw new Error('El monto total debe ser supérior a 0');
      }

      // Add mobile-specific timeout for better UX
      const orderPromise = supabase
        .from('orders')
        .insert({
          user_id: user.id,
          restaurant_id: cartItems[0].restaurantId,
          total_amount: totalAmount,
          delivery_address: deliveryAddress,
          delivery_type: deliveryType,
          notes: notes || null,
          phone: phoneNumber,
          payment_method: paymentMethod,
          status: 'pending'
        })
        .select()
        .single();

      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Request timeout')), 60000); // Increased to 60 seconds
      });

      const { data: orderData, error: orderError } = await Promise.race([
        orderPromise,
        timeoutPromise
      ]) as any;

      if (orderError) {
        console.error('Error creating order:', orderError);
        throw new Error(`Error al crear la orden: ${orderError.message}`);
      }

      console.log('Order created successfully:', orderData);
      
      // Insert order items with better error handling
      const orderItemPromises = cartItems.map(item => 
        supabase
          .from('order_items')
          .insert({
            order_id: orderData.id,
            menu_item_id: item.id,
            quantity: item.quantity,
            unit_price: item.price,
            total_price: item.price * item.quantity
          })
      );

      const orderItemResults = await Promise.allSettled(orderItemPromises);
      
      // Check if any insertions failed
      const failedInsertions = orderItemResults.filter(result => result.status === 'rejected');
      if (failedInsertions.length > 0) {
        console.error('Some order items failed to insert:', failedInsertions);
        toast.error('Algunos artículos no pudieron agregarse, pero la orden fue creada');
      }
      
      console.log('All order items processed');
      
      // Clear cart
      clearCart();
      
      // Success message
      toast.success('Pedido creado exitosamente');
      
      // Navigate to confirmation
      navigate(`/order-confirmation/${orderData.id}`);
      
    } catch (error: any) {
      console.error('=== Mobile Order Submission Error ===');
      console.error('Error details:', error);
      
      const errorMessage = error.message || 'Error desconocido al procesar el pedido';
      toast.error(`Error al procesar el pedido: ${errorMessage}`);
      
      // On mobile, provide more specific error feedback
      if (isMobile || isTouchDevice) {
        if (error.message?.includes('timeout')) {
          toast.error('La conexión es lenta. Por favor, inténtalo de nuevo.');
        } else if (error.message?.includes('network')) {
          toast.error('Problema de conexión. Verifica tu internet.');
        }
      }
    } finally {
      setLoading(false);
      setIsSubmitting(false);
    }
  };

  if (userLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto" />
          <p className="mt-4">{t('loading')}</p>
        </div>
      </div>
    );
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
        <h1 className="text-2xl font-bold flex items-center">
          {t('cart.title')}
          {(isMobile || isTouchDevice) && (
            <Smartphone className="h-5 w-5 ml-2 text-blue-500" />
          )}
        </h1>
      </div>

      {Object.keys(formErrors).length > 0 && (
        <Alert className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Por favor, corrige los errores marcados en el formulario.
          </AlertDescription>
        </Alert>
      )}
      
      <div className={`grid gap-8 ${isMobile ? 'grid-cols-1' : 'lg:grid-cols-3'}`}>
        <div className={isMobile ? 'order-2' : 'lg:col-span-2'}>
          {cartItems.length === 0 ? (
            <p>{t('cart.empty')}</p>
          ) : (
            <div className="space-y-4">
              {cartItems.map(item => (
                <Card key={item.id}>
                  <CardHeader>
                    <CardTitle className="text-lg">{item.name}</CardTitle>
                    <CardDescription>{item.restaurant}</CardDescription>
                  </CardHeader>
                  <CardContent className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
                    <div>
                      <img src={item.image} alt={item.name} className={`w-full object-cover rounded-md ${isMobile ? 'h-40' : 'h-32'}`} />
                    </div>
                    <div>
                      <p className="text-lg font-semibold">{t('cart.price')}: {item.price.toFixed(0)} {t('unit.fcfa')}</p>
                      <div className="flex items-center space-x-2 mt-2">
                        <Label htmlFor={`quantity-${item.id}`}>{t('cart.quantity')}:</Label>
                        <Input
                          type="number"
                          id={`quantity-${item.id}`}
                          value={item.quantity}
                          onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value))}
                          className={`${isMobile ? 'w-16 text-base' : 'w-20'}`}
                          min="1"
                        />
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="justify-between">
                    <Button variant="destructive" onClick={() => handleRemoveFromCart(item.id)}>
                      {t('cart.remove')}
                    </Button>
                    <div className="font-semibold">{t('cart.total')}: {(item.price * item.quantity).toFixed(0)} {t('unit.fcfa')}</div>
                  </CardFooter>
                </Card>
              ))}
              <Button onClick={handleClearCart} variant="secondary" className="w-full">
                {t('cart.clear')}
              </Button>
            </div>
          )}
        </div>
        
        <div className={`space-y-6 ${isMobile ? 'order-1' : ''}`}>
          <Card>
            <CardHeader>
              <CardTitle>{t('cart.orderSummary')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-lg">
                <p>{t('cart.subtotal')}: {getCartTotal().toFixed(0)} {t('unit.fcfa')}</p>
                <p>{t('cart.deliveryFee')}: {(restaurant?.delivery_fee || 0).toFixed(0)} {t('unit.fcfa')}</p>
                <p className="font-bold text-xl border-t pt-2">{t('cart.total')}: {(getCartTotal() + (restaurant?.delivery_fee || 0)).toFixed(0)} {t('unit.fcfa')}</p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>{t('cart.deliveryDetails')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3">
                <Label htmlFor="deliveryType" className={isMobile ? 'text-base font-medium' : ''}>{t('cart.deliveryType')}</Label>
                <RadioGroup value={deliveryType} onValueChange={(value: 'delivery' | 'pickup') => setDeliveryType(value)}>
                  <div 
                    className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all hover:bg-gray-50 ${
                      deliveryType === 'delivery' 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200'
                    }`}
                    onClick={() => setDeliveryType('delivery')}
                  >
                    <RadioGroupItem value="delivery" id="delivery" className="mr-3" />
                    <Truck className="h-5 w-5 mr-3 text-blue-600" />
                    <div className="flex-1">
                      <Label htmlFor="delivery" className={`cursor-pointer font-medium ${isMobile ? 'text-base' : ''}`}>
                        {t('cart.delivery')}
                      </Label>
                      <p className="text-sm text-gray-600 mt-1">Livraison à votre adresse</p>
                    </div>
                  </div>
                  <div 
                    className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all hover:bg-gray-50 ${
                      deliveryType === 'pickup' 
                        ? 'border-green-500 bg-green-50' 
                        : 'border-gray-200'
                    }`}
                    onClick={() => setDeliveryType('pickup')}
                  >
                    <RadioGroupItem value="pickup" id="pickup" className="mr-3" />
                    <Store className="h-5 w-5 mr-3 text-green-600" />
                    <div className="flex-1">
                      <Label htmlFor="pickup" className={`cursor-pointer font-medium ${isMobile ? 'text-base' : ''}`}>
                        {t('cart.pickup')}
                      </Label>
                      <p className="text-sm text-gray-600 mt-1">Retirer au restaurant</p>
                    </div>
                  </div>
                </RadioGroup>
              </div>

              {deliveryType === 'delivery' && (
                <div className="grid gap-2">
                  <Label htmlFor="address" className={isMobile ? 'text-base font-medium' : ''}>{t('cart.address')}</Label>
                  <Input
                    type="text"
                    id="address"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder={t('cart.addressPlaceholder')}
                    className={`${isMobile ? 'text-base py-3' : ''} ${formErrors.deliveryAddress ? 'border-red-500' : ''}`}
                  />
                  {formErrors.deliveryAddress && (
                    <p className="text-red-500 text-sm">{formErrors.deliveryAddress}</p>
                  )}
                </div>
              )}

              <div className="grid gap-2">
                <Label htmlFor="phone" className={isMobile ? 'text-base font-medium' : ''}>
                  <Phone className="h-4 w-4 inline mr-2" />
                  {t('cart.phone')}
                </Label>
                <Input
                  type="tel"
                  id="phone"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="Ingrese su número de teléfono"
                  className={`${isMobile ? 'text-base py-3' : ''} ${formErrors.phoneNumber ? 'border-red-500' : ''}`}
                  required
                />
                {formErrors.phoneNumber && (
                  <p className="text-red-500 text-sm">{formErrors.phoneNumber}</p>
                )}
              </div>

              <div className="grid gap-2">
                <Label className={isMobile ? 'text-base font-medium' : ''}>Método de pago</Label>
                <PaymentMethodSelector
                  selectedMethod={paymentMethod}
                  onMethodChange={setPaymentMethod}
                  restaurantPaymentMethods={restaurant?.payment_methods}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="notes" className={isMobile ? 'text-base font-medium' : ''}>{t('cart.notes')}</Label>
                <Textarea
                  id="notes"
                  placeholder={t('cart.notesPlaceholder')}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className={isMobile ? 'text-base min-h-[100px]' : ''}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button 
                onClick={handleOrderSubmit} 
                disabled={loading || isSubmitting} 
                className={`w-full ${isMobile ? 'py-4 text-lg' : ''}`}
              >
                {(loading || isSubmitting) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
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
