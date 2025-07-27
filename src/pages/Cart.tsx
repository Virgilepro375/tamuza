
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
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Votre panier est vide</h2>
          <p className="text-gray-600 mb-6">Découvrez nos délicieux restaurants et commencez votre commande</p>
          <Link to="/restaurants">
            <Button className="bg-delivery-orange hover:bg-delivery-orange-hover">
              Découvrir les restaurants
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
      toast.error('Vous devez être connecté pour passer une commande');
      navigate('/login');
      return;
    }

    if (!customerInfo.phone.trim()) {
      toast.error('Le numéro de téléphone est obligatoire');
      return;
    }

    if (deliveryType === 'delivery' && !customerInfo.address.trim()) {
      toast.error('L\'adresse de livraison est obligatoire');
      return;
    }

    if (subtotal < minimumOrder) {
      toast.error(`Commande minimum de ${minimumOrder} FCFA requise`);
      return;
    }

    try {
      setLoading(true);
      setIsAnimating(true);

      console.log('Création de la commande...');

      // Créer la commande
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          restaurant_id: restaurant?.id,
          total_amount: total,
          delivery_type: deliveryType,
          delivery_address: deliveryType === 'delivery' ? customerInfo.address : null,
          notes: customerInfo.notes,
          status: 'pending'
        })
        .select()
        .single();

      if (orderError) {
        console.error('Erreur création commande:', orderError);
        throw orderError;
      }

      console.log('Commande créée:', order);

      // Créer les items de la commande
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
        console.error('Erreur création items:', itemsError);
        throw itemsError;
      }

      // Mettre à jour le profil avec le numéro de téléphone si fourni
      if (customerInfo.phone !== profile?.phone) {
        await supabase
          .from('profiles')
          .update({ phone: customerInfo.phone })
          .eq('id', user.id);
      }

      // Récupérer le numéro WhatsApp du restaurant
      const { data: restaurantData, error: restaurantError } = await supabase
        .from('restaurants')
        .select('whatsapp_number, name')
        .eq('id', restaurant?.id)
        .single();

      if (restaurantError) {
        console.error('Erreur récupération restaurant:', restaurantError);
      }

      console.log('Données restaurant:', restaurantData);

      // Préparer les données pour le message WhatsApp
      const customerName = `${profile?.first_name || ''} ${profile?.last_name || ''}`.trim() || 'Client';
      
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
        platformName: 'Food Delivery'
      };

      console.log('Données WhatsApp:', whatsappOrderData);

      // Animation de succès
      setTimeout(() => {
        setIsAnimating(false);
        toast.success('Commande passée avec succès !');
        
        // Redirection vers WhatsApp si le restaurant a un numéro
        if (restaurantData?.whatsapp_number) {
          console.log('Redirection vers WhatsApp:', restaurantData.whatsapp_number);
          const message = generateWhatsAppMessage(whatsappOrderData);
          console.log('Message WhatsApp généré:', message);
          
          // Redirection immédiate vers WhatsApp
          redirectToWhatsApp(restaurantData.whatsapp_number, message);
          
          // Vider le panier et rediriger après un délai
          setTimeout(() => {
            clearCart();
            navigate(`/order-confirmation/${order.id}`);
          }, 2000);
        } else {
          console.log('Pas de numéro WhatsApp trouvé');
          // Si pas de numéro WhatsApp, redirection normale
          clearCart();
          navigate(`/order-confirmation/${order.id}`);
        }
      }, 1500);

    } catch (error) {
      console.error('Erreur lors de la commande:', error);
      setIsAnimating(false);
      toast.error('Erreur lors de la commande');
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
              Retour aux restaurants
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">Mon Panier</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Articles du panier */}
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Articles ({cartItems.length})</CardTitle>
                {restaurant && (
                  <p className="text-sm text-gray-600">
                    Restaurant: {restaurant.name}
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

            {/* Type de livraison */}
            <Card>
              <CardHeader>
                <CardTitle>Type de commande</CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup value={deliveryType} onValueChange={(value: 'delivery' | 'pickup') => setDeliveryType(value)}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="delivery" id="delivery" />
                    <Label htmlFor="delivery" className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      Livraison à domicile (+{deliveryFee} FCFA)
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="pickup" id="pickup" />
                    <Label htmlFor="pickup">À emporter (gratuit)</Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Informations de contact */}
            <Card>
              <CardHeader>
                <CardTitle>Informations de contact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="phone">Numéro de téléphone *</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <Phone className="h-4 w-4 text-gray-400" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="Entrez votre numéro"
                      value={customerInfo.phone}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                {deliveryType === 'delivery' && (
                  <div>
                    <Label htmlFor="address">Adresse de livraison *</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <Input
                        id="address"
                        placeholder="Entrez votre adresse complète"
                        value={customerInfo.address}
                        onChange={(e) => setCustomerInfo(prev => ({ ...prev, address: e.target.value }))}
                        required
                      />
                    </div>
                  </div>
                )}

                <div>
                  <Label htmlFor="notes">Instructions spéciales (optionnel)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Commentaires pour le restaurant ou le livreur..."
                    value={customerInfo.notes}
                    onChange={(e) => setCustomerInfo(prev => ({ ...prev, notes: e.target.value }))}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Récapitulatif */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Récapitulatif</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Sous-total</span>
                    <span>{subtotal.toFixed(2)} FCFA</span>
                  </div>
                  {deliveryType === 'delivery' && (
                    <div className="flex justify-between">
                      <span>Frais de livraison</span>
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
                      Commande minimum: {minimumOrder} FCFA
                      <br />
                      Il vous manque {(minimumOrder - subtotal).toFixed(2)} FCFA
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
                  {isAnimating ? 'Redirection WhatsApp...' : 
                   loading ? 'Traitement...' : 
                   'Passer la commande'}
                </Button>

                <p className="text-xs text-gray-500 text-center">
                  En passant commande, vous acceptez nos conditions d'utilisation et serez redirigé vers WhatsApp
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
