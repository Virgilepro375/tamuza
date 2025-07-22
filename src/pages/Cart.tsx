
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, Trash2, Truck, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { useCart } from '@/hooks/useCart';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import PaymentMethodSelector from '@/components/PaymentMethodSelector';

const Cart = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Vérification de connexion immédiate
  React.useEffect(() => {
    if (!user) {
      toast.error('Vous devez être connecté pour accéder au panier');
      navigate('/login');
    }
  }, [user, navigate]);

  const { 
    cartItems, 
    updateQuantity, 
    removeItem, 
    getCartTotal, 
    getCartItemsCount,
    clearCart 
  } = useCart();
  
  const [deliveryType, setDeliveryType] = useState('delivery');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: '',
    address: ''
  });
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);

  const subtotal = getCartTotal();
  const deliveryFee = deliveryType === 'delivery' ? 1250 : 0;
  const total = subtotal + deliveryFee;

  // Vérifier qu'il n'y a qu'un seul restaurant dans le panier
  const restaurantIds = [...new Set(cartItems.map(item => item.restaurantId))];
  const hasMultipleRestaurants = restaurantIds.length > 1;

  const handleCheckout = async () => {
    // Vérifications de sécurité
    if (!user) {
      toast.error('Vous devez être connecté pour passer une commande');
      navigate('/login');
      return;
    }

    if (cartItems.length === 0) {
      toast.error('Votre panier est vide');
      return;
    }

    if (hasMultipleRestaurants) {
      toast.error('Vous ne pouvez commander que d\'un seul restaurant à la fois');
      return;
    }
    
    if (deliveryType === 'delivery' && !customerInfo.address) {
      toast.error('Veuillez saisir votre adresse de livraison');
      return;
    }
    
    if (!customerInfo.name || !customerInfo.phone) {
      toast.error('Veuillez remplir vos informations de contact');
      return;
    }

    if (!paymentMethod) {
      toast.error('Veuillez sélectionner un mode de paiement');
      return;
    }

    setIsCreatingOrder(true);

    try {
      const restaurantId = cartItems[0].restaurantId;
      const restaurantName = cartItems[0].restaurant;

      // Créer la commande
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          restaurant_id: restaurantId,
          total_amount: total,
          delivery_type: deliveryType,
          delivery_address: deliveryType === 'delivery' ? customerInfo.address : null,
          status: 'pending',
          notes: `Client: ${customerInfo.name}, Téléphone: ${customerInfo.phone}, Paiement: ${paymentMethod}`
        })
        .select()
        .single();

      if (orderError) {
        console.error('Erreur création commande:', orderError);
        throw orderError;
      }

      // Ajouter les articles de la commande
      for (const item of cartItems) {
        const { error: itemError } = await supabase
          .from('order_items')
          .insert({
            order_id: order.id,
            menu_item_id: item.id,
            quantity: item.quantity,
            unit_price: item.price,
            total_price: item.price * item.quantity
          });

        if (itemError) {
          console.error('Erreur ajout article:', itemError);
          throw itemError;
        }
      }

      console.log(`Commande créée pour ${restaurantName}:`, {
        orderId: order.id,
        restaurant: restaurantName,
        total: total,
        items: cartItems.length,
        paymentMethod
      });

      // Vider le panier après succès
      clearCart();
      toast.success('Commande créée avec succès !');
      navigate('/order-confirmation');

    } catch (error) {
      console.error('Erreur lors de la création de la commande:', error);
      toast.error('Erreur lors de la création de la commande');
    } finally {
      setIsCreatingOrder(false);
    }
  };

  // Si l'utilisateur n'est pas connecté, ne pas afficher le contenu
  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center mb-6">
          <Link to="/restaurants">
            <Button variant="outline" className="mr-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Continuer mes achats
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">Mon Panier</h1>
        </div>

        {hasMultipleRestaurants && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 font-medium">
              ⚠️ Attention : Vous ne pouvez commander que d'un seul restaurant à la fois. 
              Veuillez vider votre panier pour changer de restaurant.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {cartItems.length === 0 ? (
              <Card>
                <CardContent className="text-center py-8">
                  <p className="text-gray-600 mb-4">Votre panier est vide</p>
                  <Link to="/restaurants">
                    <Button className="bg-delivery-orange hover:bg-delivery-orange-hover">
                      Découvrir les restaurants
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">{cartItems[0]?.restaurant}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {cartItems.map((item) => (
                      <div key={item.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-16 h-16 object-cover rounded"
                        />
                        <div className="flex-1">
                          <h3 className="font-semibold">{item.name}</h3>
                          <p className="text-delivery-orange font-bold">{item.price} FCFA</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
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
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeItem(item.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            {/* Type de service */}
            <Card>
              <CardHeader>
                <CardTitle>Type de service</CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup value={deliveryType} onValueChange={setDeliveryType}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="delivery" id="delivery" />
                    <Label htmlFor="delivery" className="flex items-center">
                      <Truck className="h-4 w-4 mr-2" />
                      Livraison à domicile
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="pickup" id="pickup" />
                    <Label htmlFor="pickup" className="flex items-center">
                      <Package className="h-4 w-4 mr-2" />
                      À emporter
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Mode de paiement */}
            <PaymentMethodSelector 
              selectedMethod={paymentMethod}
              onMethodChange={setPaymentMethod}
            />

            {/* Informations client */}
            <Card>
              <CardHeader>
                <CardTitle>Informations de contact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="name">Nom complet</Label>
                  <Input
                    id="name"
                    value={customerInfo.name}
                    onChange={(e) => setCustomerInfo({...customerInfo, name: e.target.value})}
                    placeholder="Votre nom complet"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Téléphone</Label>
                  <Input
                    id="phone"
                    value={customerInfo.phone}
                    onChange={(e) => setCustomerInfo({...customerInfo, phone: e.target.value})}
                    placeholder="+237 6XX XXX XXX"
                  />
                </div>
                {deliveryType === 'delivery' && (
                  <div>
                    <Label htmlFor="address">Adresse de livraison</Label>
                    <Input
                      id="address"
                      value={customerInfo.address}
                      onChange={(e) => setCustomerInfo({...customerInfo, address: e.target.value})}
                      placeholder="Votre adresse complète"
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Résumé de la commande */}
            <Card>
              <CardHeader>
                <CardTitle>Résumé de la commande</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Sous-total</span>
                    <span>{subtotal} FCFA</span>
                  </div>
                  <div className="flex justify-between">
                    <span>
                      {deliveryType === 'delivery' ? 'Frais de livraison' : 'Frais de service'}
                    </span>
                    <span>{deliveryFee} FCFA</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span className="text-delivery-orange">{total} FCFA</span>
                  </div>
                </div>
                <Button
                  className="w-full mt-6 bg-delivery-orange hover:bg-delivery-orange-hover"
                  onClick={handleCheckout}
                  disabled={cartItems.length === 0 || isCreatingOrder || hasMultipleRestaurants}
                >
                  {isCreatingOrder ? 'Création en cours...' : 'Finaliser la commande'}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
