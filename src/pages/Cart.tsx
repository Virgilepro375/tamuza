import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Plus, Minus, Trash2, MapPin, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/Navbar';

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  restaurant: string;
  image: string;
}

const Cart = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState<CartItem[]>([
    {
      id: 1,
      name: 'Pizza Margherita',
      price: 6450,
      quantity: 2,
      restaurant: 'Chez Mario',
      image: '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png'
    },
    {
      id: 2,
      name: 'Spaghetti Carbonara',
      price: 7000,
      quantity: 1,
      restaurant: 'Chez Mario',
      image: '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png'
    }
  ]);

  const [deliveryInfo, setDeliveryInfo] = useState({
    address: '',
    phone: '',
    notes: ''
  });

  const [paymentMethod, setPaymentMethod] = useState('card');

  const updateQuantity = (id: number, newQuantity: number) => {
    if (newQuantity === 0) {
      removeItem(id);
      return;
    }
    setCartItems(items =>
      items.map(item =>
        item.id === id ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const removeItem = (id: number) => {
    setCartItems(items => items.filter(item => item.id !== id));
    toast({
      title: "Article supprimé",
      description: "L'article a été retiré de votre panier",
    });
  };

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = 1250;
  const total = subtotal + deliveryFee;

  const handleDeliveryInfoChange = (field: string, value: string) => {
    setDeliveryInfo(prev => ({ ...prev, [field]: value }));
  };

  const processOrder = () => {
    // Vérifier si l'utilisateur est connecté
    if (!user) {
      toast({
        title: "Connexion requise",
        description: "Vous devez être connecté pour passer une commande",
        variant: "destructive"
      });
      navigate('/login');
      return;
    }

    if (!deliveryInfo.address || !deliveryInfo.phone) {
      toast({
        title: "Informations manquantes",
        description: "Veuillez remplir votre adresse et numéro de téléphone",
        variant: "destructive"
      });
      return;
    }

    // Simuler le traitement de la commande
    toast({
      title: "Commande confirmée !",
      description: "Votre commande a été envoyée au restaurant",
    });

    setTimeout(() => {
      navigate('/order-confirmation');
    }, 2000);
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="flex items-center mb-6">
            <Link to="/">
              <Button variant="outline" className="mr-4">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour à l'accueil
              </Button>
            </Link>
            <h1 className="text-3xl font-bold flex items-center">
              <ShoppingCart className="h-8 w-8 mr-3" />
              Mon Panier
            </h1>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Votre panier est vide</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <ShoppingCart className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-600 mb-4">
                  Vous n'avez encore rien ajouté à votre panier
                </p>
                <Link to="/restaurants">
                  <Button className="bg-delivery-orange hover:bg-delivery-orange-hover">
                    Découvrir les restaurants
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center mb-6">
          <Link to="/">
            <Button variant="outline" className="mr-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour à l'accueil
            </Button>
          </Link>
          <h1 className="text-3xl font-bold flex items-center">
            <ShoppingCart className="h-8 w-8 mr-3" />
            Mon Panier ({cartItems.length} article{cartItems.length > 1 ? 's' : ''})
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Articles du panier */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Vos articles</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <h3 className="font-semibold">{item.name}</h3>
                      <p className="text-sm text-gray-600">{item.restaurant}</p>
                      <p className="font-bold text-delivery-orange">
                        {item.price.toLocaleString()} FCFA
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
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
                        onClick={() => removeItem(item.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Informations de livraison */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MapPin className="h-5 w-5 mr-2" />
                  Informations de livraison
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="address">Adresse de livraison *</Label>
                  <Input
                    id="address"
                    placeholder="Entrez votre adresse complète"
                    value={deliveryInfo.address}
                    onChange={(e) => handleDeliveryInfoChange('address', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Numéro de téléphone *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+237 6XX XXX XXX"
                    value={deliveryInfo.phone}
                    onChange={(e) => handleDeliveryInfoChange('phone', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="notes">Instructions spéciales (optionnel)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Informations supplémentaires pour le livreur..."
                    value={deliveryInfo.notes}
                    onChange={(e) => handleDeliveryInfoChange('notes', e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Résumé et paiement */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Résumé de la commande</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Sous-total</span>
                    <span>{subtotal.toLocaleString()} FCFA</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Frais de livraison</span>
                    <span>{deliveryFee.toLocaleString()} FCFA</span>
                  </div>
                  <div className="border-t pt-2">
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total</span>
                      <span className="text-delivery-orange">{total.toLocaleString()} FCFA</span>
                    </div>
                  </div>
                </div>

                {/* Méthode de paiement */}
                <div className="space-y-3">
                  <Label>Méthode de paiement</Label>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id="card"
                        name="payment"
                        value="card"
                        checked={paymentMethod === 'card'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <label htmlFor="card" className="flex items-center cursor-pointer">
                        <CreditCard className="h-4 w-4 mr-2" />
                        Carte bancaire
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id="cash"
                        name="payment"
                        value="cash"
                        checked={paymentMethod === 'cash'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <label htmlFor="cash" className="cursor-pointer">
                        Paiement à la livraison
                      </label>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Badge variant="outline" className="w-full justify-center py-2">
                    Temps de livraison estimé: 25-35 min
                  </Badge>
                </div>

                {!user && (
                  <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-800 mb-2">
                      Vous devez être connecté pour passer une commande
                    </p>
                    <Link to="/login">
                      <Button size="sm" variant="outline">
                        Se connecter
                      </Button>
                    </Link>
                  </div>
                )}

                <Button
                  onClick={processOrder}
                  className="w-full bg-delivery-orange hover:bg-delivery-orange-hover"
                  size="lg"
                  disabled={!user}
                >
                  {user ? 'Confirmer la commande' : 'Connexion requise'}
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
