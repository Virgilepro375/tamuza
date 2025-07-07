
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const Cart = () => {
  return (
    <div className="min-h-screen bg-gray-50">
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
              <Link to="/">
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
};

export default Cart;
