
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
    if (quantity < 1) {
      removeFromCart(itemId);
      return;
    }
    updateQuantity(itemId, quantity);
  };

  const handleClearCart = () => {
    clearCart();
    navigate('/');
  };

  // Validation améliorée pour mobile
  const validateForm = (): string | null => {
    if (!session || !user) {
      return t('cart.loginRequired');
    }

    if (cartItems.length === 0) {
      return t('cart.empty');
    }

    if (!phoneNumber.trim()) {
      return t('cart.phoneRequired');
    }

    // Validation du numéro de téléphone pour Guinée équatoriale
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    if (cleanPhone.length < 6) {
      return 'Por favor, ingrese un número de teléfono válido';
    }

    if (deliveryType === 'delivery' && !deliveryAddress.trim()) {
      return t('cart.addressRequired');
    }

    if (!restaurant) {
      return 'Error: No se encontró información del restaurante';
    }

    const totalAmount = getCartTotal() + (restaurant?.delivery_fee || 0);
    if (totalAmount <= 0) {
      return 'El monto total debe ser mayor a 0';
    }

    return null;
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('=== Début de la soumission de commande ===');
    console.log('Session:', session);
    console.log('Articles du panier:', cartItems);
    console.log('Numéro de téléphone:', phoneNumber);
    
    // Validation améliorée
    const validationError = validateForm();
    if (validationError) {
      console.error('Validation error:', validationError);
      toast.error(validationError);
      
      if (validationError === t('cart.loginRequired')) {
        navigate('/login');
      }
      return;
    }
    
    setLoading(true);
    
    try {
      // Calculer les montants
      const subtotal = getCartTotal();
      const deliveryFee = deliveryType === 'delivery' ? (restaurant?.delivery_fee || 0) : 0;
      const totalAmount = subtotal + deliveryFee;
      
      console.log('Montants de la commande:', { subtotal, deliveryFee, totalAmount });
      
      // Créer la commande avec timeout pour mobile
      const orderPromise = supabase
        .from('orders')
        .insert({
          user_id: user!.id,
          restaurant_id: cartItems[0].restaurantId,
          total_amount: totalAmount,
          delivery_address: deliveryType === 'delivery' ? deliveryAddress : null,
          delivery_type: deliveryType,
          notes: notes || null,
          status: 'pending'
        })
        .select()
        .single();

      // Timeout pour éviter les blocages sur mobile
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Timeout: La operación tardó demasiado')), 30000);
      });

      const { data: orderData, error: orderError } = await Promise.race([
        orderPromise,
        timeoutPromise
      ]) as any;

      if (orderError) {
        console.error('Erreur lors de la création de la commande:', orderError);
        throw new Error(`Erreur lors de la création de la commande: ${orderError.message}`);
      }

      console.log('Commande créée avec succès:', orderData);
      
      // Insérer les éléments de commande avec gestion d'erreur améliorée
      const orderItemsPromises = cartItems.map(item => 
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

      await Promise.all(orderItemsPromises);
      
      console.log('Tous les éléments de commande insérés avec succès');
      
      // Vider le panier
      clearCart();
      
      // Message de succès
      toast.success('Pedido creado exitosamente');
      
      // Rediriger vers la confirmation avec un petit délai pour les mobiles
      setTimeout(() => {
        navigate(`/order-confirmation/${orderData.id}`);
      }, 500);
      
    } catch (error: any) {
      console.error('=== Erreur lors de la soumission de commande ===');
      console.error('Détails de l\'erreur:', error);
      
      const errorMessage = error.message || 'Erreur inconnue lors du traitement de la commande';
      toast.error(`Error al procesar el pedido: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  if (userLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-delivery-orange"></div>
        </div>
      </div>
    );
  }

  if (!restaurant && cartItems.length === 0) {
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
        <div className="text-center py-12">
          <p className="text-lg mb-4">{t('cart.empty')}</p>
          <Link to="/restaurants">
            <Button className="bg-delivery-orange hover:bg-delivery-orange-hover">
              Ver Restaurantes
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-4 md:py-8">
      <div className="flex items-center mb-6 md:mb-8">
        <Link to="/restaurants">
          <Button variant="outline" className="mr-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t('cart.back')}
          </Button>
        </Link>
        <h1 className="text-xl md:text-2xl font-bold">{t('cart.title')}</h1>
      </div>
      
      <div className="grid lg:grid-cols-3 gap-4 md:gap-8">
        <div className="lg:col-span-2">
          {cartItems.length === 0 ? (
            <p>{t('cart.empty')}</p>
          ) : (
            <div className="space-y-4">
              {cartItems.map(item => (
                <Card key={item.id}>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">{item.name}</CardTitle>
                    <CardDescription>{item.restaurant}</CardDescription>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        className="w-full h-32 object-cover rounded-md" 
                      />
                    </div>
                    <div className="space-y-3">
                      <p className="text-sm md:text-base">
                        {t('cart.price')}: {item.price.toFixed(0)} {t('unit.fcfa')}
                      </p>
                      <div className="flex items-center space-x-2">
                        <Label htmlFor={`quantity-${item.id}`} className="text-sm">
                          {t('cart.quantity')}:
                        </Label>
                        <Input
                          type="number"
                          id={`quantity-${item.id}`}
                          value={item.quantity}
                          onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value) || 1)}
                          className="w-20"
                          min="1"
                        />
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="justify-between pt-3">
                    <Button 
                      variant="destructive" 
                      size="sm" 
                      onClick={() => handleRemoveFromCart(item.id)}
                    >
                      {t('cart.remove')}
                    </Button>
                    <div className="text-sm md:text-base font-medium">
                      {t('cart.total')}: {(item.price * item.quantity).toFixed(0)} {t('unit.fcfa')}
                    </div>
                  </CardFooter>
                </Card>
              ))}
              <Button 
                onClick={handleClearCart} 
                variant="secondary" 
                className="w-full md:w-auto"
              >
                {t('cart.clear')}
              </Button>
            </div>
          )}
        </div>
        
        <div className="space-y-4 md:space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t('cart.orderSummary')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span>{t('cart.subtotal')}:</span>
                <span>{getCartTotal().toFixed(0)} {t('unit.fcfa')}</span>
              </div>
              <div className="flex justify-between">
                <span>{t('cart.deliveryFee')}:</span>
                <span>
                  {deliveryType === 'delivery' 
                    ? (restaurant?.delivery_fee || 0).toFixed(0) + ' ' + t('unit.fcfa')
                    : '0 ' + t('unit.fcfa')
                  }
                </span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t pt-2">
                <span>{t('cart.total')}:</span>
                <span>
                  {(getCartTotal() + (deliveryType === 'delivery' ? (restaurant?.delivery_fee || 0) : 0)).toFixed(0)} {t('unit.fcfa')}
                </span>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t('cart.deliveryDetails')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="deliveryType">{t('cart.deliveryType')}</Label>
                <RadioGroup 
                  value={deliveryType} 
                  onValueChange={(value) => setDeliveryType(value as 'delivery' | 'pickup')}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="delivery" id="r1" />
                    <Label htmlFor="r1" className="cursor-pointer">
                      {t('cart.delivery')}
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="pickup" id="r2" />
                    <Label htmlFor="r2" className="cursor-pointer">
                      {t('cart.pickup')}
                    </Label>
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
                    className="text-base" // Améliorer la lisibilité sur mobile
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
                  placeholder="Ej: 222123456 o +240222123456"
                  required
                  className="text-base"
                />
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
                  className="text-base min-h-[80px]"
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button 
                onClick={handleOrderSubmit} 
                disabled={loading || cartItems.length === 0} 
                className="w-full bg-delivery-orange hover:bg-delivery-orange-hover text-base py-3"
              >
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
