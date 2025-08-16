
import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, Trash2, ShoppingBag, MapPin, Clock, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { formatCurrency } from '@/lib/utils';

const Cart = () => {
  const navigate = useNavigate();
  const { cartItems, removeFromCart, updateCartItemQuantity, clearCart } = useCart();
  const { user, profile } = useAuth();
  const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [restaurant, setRestaurant] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string | null>(null);

  useEffect(() => {
    if (cartItems.length > 0) {
      setRestaurantId(cartItems[0].restaurant_id);
    } else {
      setRestaurantId(null);
    }
  }, [cartItems]);

  useEffect(() => {
    const fetchRestaurant = async () => {
      if (restaurantId) {
        const { data, error } = await supabase
          .from('restaurants')
          .select('*')
          .eq('id', restaurantId)
          .single();

        if (error) {
          console.error('Error fetching restaurant:', error);
        } else {
          setRestaurant(data);
        }
      } else {
        setRestaurant(null);
      }
    };

    fetchRestaurant();
  }, [restaurantId]);

  // Simplified payment methods - just set a default for now since the table doesn't exist
  useEffect(() => {
    setPaymentMethods([
      { id: '1', name: 'Cash', type: 'cash' },
      { id: '2', name: 'Card', type: 'card' }
    ]);
    setSelectedPaymentMethod('1');
  }, []);

  const totalPrice = useMemo(() => {
    return cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  }, [cartItems]);

  const deliveryFee = useMemo(() => {
    return deliveryType === 'delivery' && restaurant ? restaurant.delivery_fee : 0;
  }, [deliveryType, restaurant]);

  const totalAmount = useMemo(() => {
    return totalPrice + deliveryFee;
  }, [totalPrice, deliveryFee]);

  const handleRemoveFromCart = (itemId: string) => {
    removeFromCart(itemId);
  };

  const handleQuantityChange = (itemId: string, quantity: number) => {
    updateCartItemQuantity(itemId, quantity);
  };

  const handleClearCart = () => {
    clearCart();
  };

  const handleCreateOrder = async () => {
    if (!user || !restaurantId || !profile || !selectedPaymentMethod) {
      toast.error('Por favor, inicia sesión y selecciona un método de pago.');
      return;
    }

    if (cartItems.length === 0) {
      toast.error('El carrito está vacío.');
      return;
    }

    setLoading(true);
    try {
      const { data: order, error } = await supabase
        .from('orders')
        .insert([
          {
            user_id: user.id,
            restaurant_id: restaurantId,
            items: cartItems,
            delivery_type: deliveryType,
            delivery_address: deliveryType === 'delivery' ? address : null,
            note: note,
            total_amount: totalAmount,
            status: 'pending',
            payment_method_id: selectedPaymentMethod,
          },
        ])
        .select()
        .single();

      if (error) {
        console.error('Error creating order:', error);
        toast.error('Error al crear el pedido.');
      } else {
        clearCart();
        toast.success('Pedido creado con éxito.');
        navigate(`/order-confirmation/${order.id}`);
      }
    } catch (error) {
      console.error('Error creating order:', error);
      toast.error('Error al crear el pedido.');
    } finally {
      setLoading(false);
    }
  };

  const { t, language } = useLanguage();

  return (
    <div className="container mx-auto py-8">
      <Link to="/" className="inline-flex items-center mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" />
        {t('cart.continueShopping')}
      </Link>
      <h1 className="text-2xl font-bold mb-4">{t('cart.shoppingCart')}</h1>

      {cartItems.length === 0 ? (
        <div className="text-center">
          <ShoppingBag className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <p className="text-gray-600">{t('cart.emptyCart')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <Card>
              <CardHeader>
                <CardTitle>{t('cart.orderSummary')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <img src={item.image_url || item.image} alt={item.name} className="w-16 h-16 object-cover rounded mr-4" />
                      <div>
                        <h2 className="text-lg font-semibold">{item.name}</h2>
                        <p className="text-gray-600">{formatCurrency(item.price, language)}</p>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <Input
                        type="number"
                        className="w-20 text-center"
                        value={item.quantity}
                        onChange={(e) => {
                          const newQuantity = parseInt(e.target.value);
                          if (!isNaN(newQuantity) && newQuantity > 0) {
                            handleQuantityChange(item.id, newQuantity);
                          }
                        }}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveFromCart(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                <div className="flex justify-between font-semibold">
                  <span>{t('cart.totalPrice')}</span>
                  <span>{formatCurrency(totalPrice, language)}</span>
                </div>
                {restaurant && (
                  <div className="flex justify-between">
                    <span>{t('cart.deliveryFee')}</span>
                    <span>{formatCurrency(deliveryFee, language)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-lg">
                  <span>{t('cart.totalAmount')}</span>
                  <span>{formatCurrency(totalAmount, language)}</span>
                </div>
                <Button className="w-full" onClick={handleClearCart}>
                  {t('cart.clearCart')}
                </Button>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>{t('cart.deliveryOptions')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <RadioGroup 
                  defaultValue="delivery" 
                  className="flex" 
                  onValueChange={(value) => setDeliveryType(value as 'delivery' | 'pickup')}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="delivery" id="delivery" />
                    <Label htmlFor="delivery">{t('cart.delivery')}</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="pickup" id="pickup" />
                    <Label htmlFor="pickup">{t('cart.pickup')}</Label>
                  </div>
                </RadioGroup>

                {deliveryType === 'delivery' && (
                  <>
                    <div>
                      <Label htmlFor="address">{t('cart.deliveryAddress')}</Label>
                      <Input
                        id="address"
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                      />
                    </div>
                  </>
                )}

                <div>
                  <Label htmlFor="note">{t('cart.additionalNote')}</Label>
                  <Textarea
                    id="note"
                    placeholder={t('cart.additionalNotePlaceholder')}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </div>

                {restaurant && (
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold mb-2">{t('restaurants.title')}</h3>
                    <div className="flex items-center gap-2">
                      <img src={restaurant.image_url} alt={restaurant.name} className="w-12 h-12 object-cover rounded" />
                      <div>
                        <p className="font-medium">{restaurant.name}</p>
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <MapPin className="h-4 w-4" />
                          {restaurant.address}
                        </div>
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <Clock className="h-4 w-4" />
                          {restaurant.delivery_time} {t('unit.minutes')}
                        </div>
                        {restaurant.phone && (
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <Phone className="h-4 w-4" />
                            {restaurant.phone}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Simple payment method selector */}
                <div className="mb-4">
                  <Label>Payment Method</Label>
                  <RadioGroup 
                    value={selectedPaymentMethod || ''}
                    onValueChange={setSelectedPaymentMethod}
                  >
                    {paymentMethods.map((method) => (
                      <div key={method.id} className="flex items-center space-x-2">
                        <RadioGroupItem value={method.id} id={method.id} />
                        <Label htmlFor={method.id}>{method.name}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>

                <Button className="w-full" onClick={handleCreateOrder} disabled={loading}>
                  {loading ? t('cart.creatingOrder') : t('cart.createOrder')}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
