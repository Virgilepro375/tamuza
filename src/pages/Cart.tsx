
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, Trash2, MapPin, Clock, Truck, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';

const Cart = () => {
  const navigate = useNavigate();
  const [deliveryType, setDeliveryType] = useState('delivery');
  const [cartItems, setCartItems] = useState([
    {
      id: 1,
      name: 'Pizza Margherita',
      price: 6450,
      quantity: 2,
      restaurant: 'Pizza Palace',
      image: '/placeholder.svg'
    },
    {
      id: 2,
      name: 'Spaghetti Carbonara',
      price: 7000,
      quantity: 1,
      restaurant: 'Pizza Palace',
      image: '/placeholder.svg'
    }
  ]);

  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: '',
    address: ''
  });

  const updateQuantity = (id: number, change: number) => {
    setCartItems(items =>
      items.map(item =>
        item.id === id
          ? { ...item, quantity: Math.max(0, item.quantity + change) }
          : item
      ).filter(item => item.quantity > 0)
    );
  };

  const removeItem = (id: number) => {
    setCartItems(items => items.filter(item => item.id !== id));
  };

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = deliveryType === 'delivery' ? 1250 : 0;
  const total = subtotal + deliveryFee;

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    
    if (deliveryType === 'delivery' && !customerInfo.address) {
      alert('Veuillez saisir votre adresse de livraison');
      return;
    }
    
    if (!customerInfo.name || !customerInfo.phone) {
      alert('Veuillez remplir vos informations de contact');
      return;
    }

    // Simuler la création de commande
    const orderData = {
      items: cartItems,
      customerInfo,
      deliveryType,
      total,
      orderId: 'CMD' + Date.now().toString().slice(-6)
    };
    
    console.log('Commande créée:', orderData);
    navigate('/order-confirmation');
  };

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
                  <CardTitle>Articles dans votre panier</CardTitle>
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
                          <p className="text-sm text-gray-600">{item.restaurant}</p>
                          <p className="text-delivery-orange font-bold">{item.price} FCFA</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item.id, -1)}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-8 text-center">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item.id, 1)}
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
                  disabled={cartItems.length === 0}
                >
                  Finaliser la commande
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
