
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Minus, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import PaymentMethodSelector from '@/components/PaymentMethodSelector';
import { WhatsAppRedirectionOption } from '@/components/WhatsAppRedirectionOption';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const Cart = () => {
  const navigate = useNavigate();
  const { cartItems, removeItem, updateQuantity, clearCart, getTotalPrice, getSubtotalPrice } = useCart();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showWhatsApp, setShowWhatsApp] = useState(false);
  
  const restaurantId = cartItems.length > 0 ? cartItems[0].restaurantId : null;
  const restaurantName = cartItems.length > 0 ? cartItems[0].restaurantName : '';
  const deliveryFee = deliveryType === 'delivery' ? 1000 : 0;

  const handleSubmitOrder = async () => {
    if (!user) {
      toast.error(t('cart.loginRequired'));
      navigate('/login');
      return;
    }

    if (deliveryType === 'delivery' && !deliveryAddress.trim()) {
      toast.error(t('cart.addressRequired'));
      return;
    }

    if (!phone.trim()) {
      toast.error(t('cart.phoneRequired'));
      return;
    }

    setIsSubmitting(true);

    try {
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          restaurant_id: restaurantId,
          total_amount: getTotalPrice(),
          delivery_type: deliveryType,
          delivery_address: deliveryType === 'delivery' ? deliveryAddress : null,
          phone,
          notes,
          payment_method: paymentMethod,
          status: 'pending'
        })
        .select()
        .single();

      if (orderError) {
        console.error('Error creating order:', orderError);
        toast.error(t('cart.orderError'));
        return;
      }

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
        console.error('Error creating order items:', itemsError);
        toast.error(t('cart.orderError'));
        return;
      }

      clearCart();
      toast.success(t('cart.orderSuccess'));
      navigate(`/order-confirmation/${order.id}`);

    } catch (error) {
      console.error('Error submitting order:', error);
      toast.error(t('cart.orderError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <div className="flex items-center mb-6">
            <Link to="/restaurants">
              <Button variant="outline" className="mr-4">
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t('cart.back')}
              </Button>
            </Link>
            <h1 className="text-3xl font-bold">{t('cart.title')}</h1>
          </div>

          <div className="text-center py-12">
            <ShoppingCart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-700 mb-4">{t('cart.empty')}</h2>
            <p className="text-gray-600 mb-8">{t('profile.startOrdering')}</p>
            <Link to="/restaurants">
              <Button className="bg-delivery-orange hover:bg-delivery-orange-hover">
                {t('cart.discoverRestaurants')}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center mb-6">
          <Link to="/restaurants">
            <Button variant="outline" className="mr-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('cart.back')}
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">{t('cart.title')}</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Cart Items */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t('cart.item')}s ({cartItems.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-4 bg-white border rounded-lg shadow-sm">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{item.name}</h3>
                        <p className="text-sm text-gray-500">{item.restaurantName}</p>
                        <p className="font-bold text-delivery-orange">{item.price} FCFA</p>
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center border rounded">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            className="h-8 w-8 p-0"
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="px-3 py-1 text-sm font-medium">{item.quantity}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="h-8 w-8 p-0"
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeItem(item.id)}
                          className="text-red-600 hover:text-red-700 h-8 w-8 p-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="mt-6 pt-4 border-t">
                  <Button
                    variant="outline"
                    onClick={clearCart}
                    className="w-full text-red-600 hover:text-red-700 border-red-200"
                  >
                    {t('cart.clear')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Order Summary & Details */}
          <div className="space-y-6">
            {/* Order Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t('cart.orderSummary')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">{t('cart.subtotal')}</span>
                  <span className="font-medium">{getSubtotalPrice()} FCFA</span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">{t('cart.deliveryFee')}</span>
                  <span className="font-medium">{deliveryFee} FCFA</span>
                </div>
                
                <div className="border-t pt-3">
                  <div className="flex justify-between">
                    <span className="text-lg font-bold">Total</span>
                    <span className="text-lg font-bold text-delivery-orange">{getTotalPrice()} FCFA</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Delivery Details */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t('cart.deliveryDetails')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">{t('cart.deliveryType')}</Label>
                  <div className="flex gap-2 mt-2">
                    <Button
                      variant={deliveryType === 'delivery' ? 'default' : 'outline'}
                      onClick={() => setDeliveryType('delivery')}
                      size="sm"
                      className="flex-1"
                    >
                      {t('cart.delivery')}
                    </Button>
                    <Button
                      variant={deliveryType === 'pickup' ? 'default' : 'outline'}
                      onClick={() => setDeliveryType('pickup')}
                      size="sm"
                      className="flex-1"
                    >
                      {t('cart.pickup')}
                    </Button>
                  </div>
                </div>

                {deliveryType === 'delivery' && (
                  <div>
                    <Label htmlFor="address" className="text-sm font-medium">{t('cart.address')}</Label>
                    <Input
                      id="address"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder={t('cart.addressPlaceholder')}
                      className="mt-1"
                    />
                  </div>
                )}

                <div>
                  <Label htmlFor="phone" className="text-sm font-medium">{t('cart.phone')}</Label>
                  <Input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t('cart.phonePlaceholder')}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="notes" className="text-sm font-medium">{t('cart.notes')}</Label>
                  <Textarea
                    id="notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={t('cart.notesPlaceholder')}
                    rows={3}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label className="text-sm font-medium mb-2 block">{t('payment.method')}</Label>
                  <PaymentMethodSelector
                    selectedMethod={paymentMethod}
                    onMethodChange={setPaymentMethod}
                  />
                </div>

                <div className="space-y-3 pt-4">
                  <Button
                    onClick={handleSubmitOrder}
                    disabled={isSubmitting}
                    className="w-full bg-delivery-orange hover:bg-delivery-orange-hover text-white"
                    size="lg"
                  >
                    {isSubmitting ? t('message.loading') : t('cart.submitOrder')}
                  </Button>

                  {restaurantId && (
                    <WhatsAppRedirectionOption
                      enabled={showWhatsApp}
                      onToggle={setShowWhatsApp}
                      restaurantName={restaurantName}
                      restaurantWhatsApp="+240123456789"
                      messagePreview="Test message preview"
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
