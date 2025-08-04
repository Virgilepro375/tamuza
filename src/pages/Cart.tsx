
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Trash } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { useLanguage } from '@/hooks/useLanguage';

const Cart = () => {
  const { cartItems, removeFromCart, updateQuantity, getCartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const { t, changeLanguage } = useLanguage();
  const navigate = useNavigate();

  const total = getCartTotal();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    document.title = `${t('cart.title')} | FoodDelivery`;
  }, [t]);

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    updateQuantity(productId, quantity);
  };

  const handleRemoveFromCart = (productId: string) => {
    removeFromCart(productId);
  };

  const handleClearCart = () => {
    clearCart();
  };

  const handleCheckout = () => {
    if (!user) {
      toast.error(t('cart.loginRequired'));
      navigate('/login');
      return;
    }
    navigate('/checkout');
  };

  if (cartItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">{t('cart.empty')}</h2>
        <p className="text-gray-500">{t('cart.emptyDescription')}</p>
        <Button onClick={() => navigate('/restaurants')} className="mt-4 bg-delivery-orange text-white hover:bg-delivery-orange-hover">{t('cart.backToMenu')}</Button>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-lg overflow-hidden">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg font-medium leading-6 text-gray-900">{t('cart.title')}</h3>
          <p className="mt-1 text-sm text-gray-500">{t('cart.itemsInCart', { count: cartItems.length })}</p>
        </div>
        <div className="border-t border-gray-200">
          <dl>
            {cartItems.map((item) => (
              <div key={item.id} className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">{item.name}</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Label htmlFor={`quantity-${item.id}`} className="mr-2">{t('cart.quantity')}:</Label>
                      <Input
                        type="number"
                        id={`quantity-${item.id}`}
                        min="1"
                        value={item.quantity}
                        onChange={(e) => {
                          const newQuantity = parseInt(e.target.value);
                          if (!isNaN(newQuantity)) {
                            handleUpdateQuantity(item.id, newQuantity);
                          }
                        }}
                        className="w-20"
                      />
                    </div>
                    <div className="flex items-center">
                      <span className="mr-4">{t('cart.price')}: {(item.price * item.quantity).toFixed(2)} {t('unit.fcfa')}</span>
                      <Button variant="outline" size="icon" onClick={() => handleRemoveFromCart(item.id)}>
                        <Trash className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </dd>
              </div>
            ))}
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">{t('cart.total')}</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {total.toFixed(2)} {t('unit.fcfa')}
              </dd>
            </div>
            <Separator />
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-1 sm:gap-4 sm:px-6">
              <Button
                onClick={handleCheckout}
                disabled={isSubmitting}
                className="w-full bg-delivery-orange text-white hover:bg-delivery-orange-hover"
              >
                {isSubmitting ? t('cart.processing') : t('cart.checkout')}
              </Button>
              <Button
                onClick={handleClearCart}
                disabled={isSubmitting}
                variant="destructive"
                className="w-full mt-2"
              >
                {isSubmitting ? t('cart.processing') : t('cart.clear')}
              </Button>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
};

export default Cart;
