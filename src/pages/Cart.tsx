
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Minus, Plus, Trash2, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { PaymentMethodSelector } from '@/components/PaymentMethodSelector';
import { WhatsAppRedirectionOption } from '@/components/WhatsAppRedirectionOption';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const Cart = () => {
  const navigate = useNavigate();
  const { items, updateQuantity, removeItem, clearCart, getTotal, getSubtotal } = useCart();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showWhatsApp, setShowWhatsApp] = useState(false);
  
  // Obtenir les détails du restaurant du premier article du panier
  const restaurantId = items.length > 0 ? items[0].menu_item.restaurant_id : null;
  const restaurantName = items.length > 0 ? items[0].menu_item.restaurant?.name : '';
  const deliveryFee = deliveryType === 'delivery' ? 1000 : 0;

  const handleSubmitOrder = async (skipWhatsApp: boolean = false) => {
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
      // Créer la commande
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          restaurant_id: restaurantId,
          total_amount: getTotal(),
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

      // Créer les articles de commande
      const orderItems = items.map(item => ({
        order_id: order.id,
        menu_item_id: item.menu_item.id,
        quantity: item.quantity,
        unit_price: item.menu_item.price,
        total_price: item.menu_item.price * item.quantity
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) {
        console.error('Error creating order items:', itemsError);
        toast.error(t('cart.orderError'));
        return;
      }

      // Vider le panier
      clearCart();
      
      toast.success(t('cart.orderSuccess'));
      
      // Rediriger vers la page de confirmation
      navigate(`/order-confirmation/${order.id}`);

    } catch (error) {
      console.error('Error submitting order:', error);
      toast.error(t('cart.orderError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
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
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center mb-6">
          <Link to="/restaurants">
            <Button variant="outline" className="mr-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('cart.back')}
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">{t('cart.title')}</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Articles du panier */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>{t('cart.item')}s ({items.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {items.map((item) => (
                    <div key={`${item.menu_item.id}-${item.selectedOptions?.join(',') || 'default'}`} 
                         className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <h3 className="font-semibold">{item.menu_item.name}</h3>
                        <p className="text-gray-600">{restaurantName}</p>
                        <p className="text-delivery-orange font-bold">
                          {item.menu_item.price} FCFA
                        </p>
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item.menu_item.id, item.quantity - 1, item.selectedOptions)}
                            disabled={item.quantity <= 1}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-8 text-center">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item.menu_item.id, item.quantity + 1, item.selectedOptions)}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeItem(item.menu_item.id, item.selectedOptions)}
                          className="text-red-600 hover:text-red-700"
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
                    className="w-full text-red-600 hover:text-red-700"
                  >
                    {t('cart.clear')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Résumé et informations de livraison */}
          <div className="space-y-6">
            {/* Résumé de la commande */}
            <Card>
              <CardHeader>
                <CardTitle>{t('cart.orderSummary')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span>{t('cart.subtotal')}</span>
                  <span>{getSubtotal()} FCFA</span>
                </div>
                
                <div className="flex justify-between">
                  <span>{t('cart.deliveryFee')}</span>
                  <span>{deliveryFee} FCFA</span>
                </div>
                
                <div className="border-t pt-4">
                  <div className="flex justify-between font-bold text-lg">
                    <span>{t('cart.total')}</span>
                    <span className="text-delivery-orange">{getTotal()} FCFA</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Détails de livraison */}
            <Card>
              <CardHeader>
                <CardTitle>{t('cart.deliveryDetails')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>{t('cart.deliveryType')}</Label>
                  <div className="flex gap-2 mt-2">
                    <Button
                      variant={deliveryType === 'delivery' ? 'default' : 'outline'}
                      onClick={() => setDeliveryType('delivery')}
                      className="flex-1"
                    >
                      {t('cart.delivery')}
                    </Button>
                    <Button
                      variant={deliveryType === 'pickup' ? 'default' : 'outline'}
                      onClick={() => setDeliveryType('pickup')}
                      className="flex-1"
                    >
                      {t('cart.pickup')}
                    </Button>
                  </div>
                </div>

                {deliveryType === 'delivery' && (
                  <div>
                    <Label htmlFor="address">{t('cart.address')}</Label>
                    <Input
                      id="address"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder={t('cart.addressPlaceholder')}
                    />
                  </div>
                )}

                <div>
                  <Label htmlFor="phone">{t('cart.phone')}</Label>
                  <Input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t('cart.phonePlaceholder')}
                  />
                </div>

                <div>
                  <Label htmlFor="notes">{t('cart.notes')}</Label>
                  <Textarea
                    id="notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={t('cart.notesPlaceholder')}
                    rows={3}
                  />
                </div>

                <PaymentMethodSelector
                  value={paymentMethod}
                  onChange={setPaymentMethod}
                />

                <div className="space-y-3">
                  <Button
                    onClick={() => handleSubmitOrder(true)}
                    disabled={isSubmitting}
                    className="w-full bg-delivery-orange hover:bg-delivery-orange-hover"
                  >
                    {isSubmitting ? t('message.loading') : t('cart.submitOrder')}
                  </Button>

                  {restaurantId && (
                    <WhatsAppRedirectionOption
                      restaurantId={restaurantId}
                      orderData={{
                        items,
                        total: getTotal(),
                        deliveryType,
                        deliveryAddress,
                        phone,
                        notes,
                        paymentMethod
                      }}
                      onOrderSubmit={() => handleSubmitOrder(false)}
                      isSubmitting={isSubmitting}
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
