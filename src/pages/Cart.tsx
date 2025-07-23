
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, Trash2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import PaymentMethodSelector from '@/components/PaymentMethodSelector';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const Cart = () => {
  const { cartItems, updateQuantity, removeFromCart, getCartTotal, clearCart, getCartItemsCount } = useCart();
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'mobile_money' | 'card'>('cash');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [showLoginAlert, setShowLoginAlert] = useState(false);
  const [showMultiRestaurantAlert, setShowMultiRestaurantAlert] = useState(false);
  const [conflictingRestaurant, setConflictingRestaurant] = useState<string>('');
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const subtotal = getCartTotal();
  const deliveryFee = 2.50; // Fixed delivery fee
  const total = subtotal + deliveryFee;

  const handleCheckout = async () => {
    if (!user) {
      setShowLoginAlert(true);
      return;
    }

    if (!deliveryAddress.trim()) {
      alert(t('cart.deliveryAddress') + ' ' + t('message.error'));
      return;
    }

    if (!phoneNumber.trim()) {
      alert('Le numéro de téléphone est requis');
      return;
    }

    setIsCheckingOut(true);

    try {
      // Simulate checkout process
      await new Promise(resolve => setTimeout(resolve, 1000));
      clearCart();
      navigate('/order-confirmation');
    } catch (error: any) {
      console.error('Checkout error:', error);
    } finally {
      setIsCheckingOut(false);
    }
  };

  const handleClearCart = () => {
    clearCart();
    setShowMultiRestaurantAlert(false);
  };

  const handleKeepCurrent = () => {
    setShowMultiRestaurantAlert(false);
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="flex items-center mb-6">
            <Link to="/restaurants">
              <Button variant="outline" className="mr-4">
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t('cart.backToRestaurants')}
              </Button>
            </Link>
            <h1 className="text-3xl font-bold">{t('cart.title')}</h1>
          </div>

          <Card>
            <CardContent className="text-center py-16">
              <div className="text-gray-400 mb-4">
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.5 6M7 13l-1.5-6m0 0L4.5 7M20 13v6a2 2 0 01-2 2H6a2 2 0 01-2-2v-6" />
                </svg>
              </div>
              <h2 className="text-2xl font-semibold mb-4">{t('cart.empty')}</h2>
              <p className="text-gray-600 mb-8">{t('cart.emptyDescription')}</p>
              <Link to="/restaurants">
                <Button>{t('cart.browse')}</Button>
              </Link>
            </CardContent>
          </Card>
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
              {t('cart.backToRestaurants')}
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">{t('cart.title')}</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>{t('cart.title')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <h3 className="font-semibold">{item.name}</h3>
                        <p className="text-sm text-gray-600">{item.restaurant}</p>
                        <p className="text-delivery-orange font-semibold">{item.price} {t('unit.fcfa')}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-8 text-center">{item.quantity}</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeFromCart(item.id)}
                          className="text-red-500 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>{t('cart.total')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span>{t('cart.subtotal')}</span>
                  <span>{subtotal} {t('unit.fcfa')}</span>
                </div>
                <div className="flex justify-between">
                  <span>{t('cart.deliveryFee')}</span>
                  <span>{deliveryFee} {t('unit.fcfa')}</span>
                </div>
                <div className="border-t pt-4">
                  <div className="flex justify-between font-semibold text-lg">
                    <span>{t('cart.total')}</span>
                    <span>{total} {t('unit.fcfa')}</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="payment-method">{t('cart.paymentMethod')}</Label>
                    <PaymentMethodSelector
                      selectedMethod={paymentMethod}
                      onMethodChange={setPaymentMethod}
                    />
                  </div>

                  <div>
                    <Label htmlFor="phone-number">Numéro de téléphone *</Label>
                    <Input
                      id="phone-number"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="Entrez votre numéro"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="delivery-address">{t('cart.deliveryAddress')}</Label>
                    <Input
                      id="delivery-address"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder={t('cart.deliveryAddress')}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="order-notes">{t('cart.orderNotes')}</Label>
                    <Textarea
                      id="order-notes"
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      placeholder={t('cart.orderNotesPlaceholder')}
                      rows={3}
                    />
                  </div>

                  <Button 
                    className="w-full" 
                    onClick={handleCheckout}
                    disabled={isCheckingOut}
                  >
                    {isCheckingOut ? t('cart.placeOrder') + '...' : t('cart.placeOrder')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Login Alert */}
        <AlertDialog open={showLoginAlert} onOpenChange={setShowLoginAlert}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t('nav.login')}</AlertDialogTitle>
              <AlertDialogDescription>
                {t('cart.loginRequired')}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t('button.cancel')}</AlertDialogCancel>
              <AlertDialogAction onClick={() => navigate('/login')}>
                {t('nav.login')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Multi-Restaurant Alert */}
        <AlertDialog open={showMultiRestaurantAlert} onOpenChange={setShowMultiRestaurantAlert}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t('cart.differentRestaurant')}</AlertDialogTitle>
              <AlertDialogDescription>
                {t('cart.differentRestaurantDesc')} ({conflictingRestaurant}). {t('cart.multipleRestaurants')}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={handleKeepCurrent}>
                {t('cart.keepCurrent')}
              </AlertDialogCancel>
              <AlertDialogAction onClick={handleClearCart}>
                {t('cart.clearCart')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
};

export default Cart;
