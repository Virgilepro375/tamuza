
import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Clock, Phone, CheckCircle, Truck, ChefHat, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const OrderTracking = () => {
  const { orderId } = useParams();
  const [orderStatus, setOrderStatus] = useState('confirmed');
  
  // Simuler une commande
  const orderData = {
    id: orderId || 'CMD001',
    restaurant: 'Pizza Palace',
    items: '2x Pizza Margherita, 1x Coca Cola',
    total: '15000 FCFA',
    deliveryType: 'delivery',
    address: '123 Rue de la Paix, Yaoundé',
    phone: '+237 6XX XXX XXX',
    estimatedTime: '25-35 minutes',
    orderTime: '12:30'
  };

  const statusSteps = [
    { key: 'confirmed', label: 'Commande confirmée', icon: CheckCircle, time: '12:30' },
    { key: 'preparing', label: 'En préparation', icon: ChefHat, time: '12:35' },
    { key: 'ready', label: 'Prêt pour livraison', icon: Package, time: '13:00' },
    { key: 'delivering', label: 'En cours de livraison', icon: Truck, time: '13:05' },
    { key: 'delivered', label: 'Livrée', icon: CheckCircle, time: '13:25' }
  ];

  const pickupSteps = [
    { key: 'confirmed', label: 'Commande confirmée', icon: CheckCircle, time: '12:30' },
    { key: 'preparing', label: 'En préparation', icon: ChefHat, time: '12:35' },
    { key: 'ready', label: 'Prêt à emporter', icon: Package, time: '13:00' },
    { key: 'collected', label: 'Récupérée', icon: CheckCircle, time: '13:15' }
  ];

  const currentSteps = orderData.deliveryType === 'delivery' ? statusSteps : pickupSteps;

  const getCurrentStepIndex = () => {
    return currentSteps.findIndex(step => step.key === orderStatus);
  };

  const getStepStatus = (index: number) => {
    const currentIndex = getCurrentStepIndex();
    if (index < currentIndex) return 'completed';
    if (index === currentIndex) return 'current';
    return 'pending';
  };

  // Simuler la progression de la commande
  useEffect(() => {
    const timer = setInterval(() => {
      const currentIndex = getCurrentStepIndex();
      if (currentIndex < currentSteps.length - 1) {
        setOrderStatus(currentSteps[currentIndex + 1].key);
      }
    }, 10000); // Changer de statut toutes les 10 secondes pour la démo

    return () => clearInterval(timer);
  }, [orderStatus]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-center mb-6">
          <Link to="/profile">
            <Button variant="outline" className="mr-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour au profil
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">Suivi de commande</h1>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Commande {orderData.id}</span>
              <Badge className="bg-green-100 text-green-800">
                {orderData.deliveryType === 'delivery' ? 'Livraison' : 'À emporter'}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-3">
              <Clock className="h-5 w-5 text-gray-400" />
              <div>
                <p className="font-medium">Temps estimé</p>
                <p className="text-sm text-gray-600">{orderData.estimatedTime}</p>
              </div>
            </div>
            
            {orderData.deliveryType === 'delivery' && (
              <div className="flex items-center space-x-3">
                <MapPin className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="font-medium">Adresse de livraison</p>
                  <p className="text-sm text-gray-600">{orderData.address}</p>
                </div>
              </div>
            )}

            <div className="flex items-center space-x-3">
              <Phone className="h-5 w-5 text-gray-400" />
              <div>
                <p className="font-medium">Numéro de contact</p>
                <p className="text-sm text-gray-600">{orderData.phone}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>État de la commande</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {currentSteps.map((step, index) => {
                const status = getStepStatus(index);
                const StepIcon = step.icon;
                
                return (
                  <div key={step.key} className="flex items-center space-x-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      status === 'completed' ? 'bg-green-500 text-white' :
                      status === 'current' ? 'bg-delivery-orange text-white' :
                      'bg-gray-200 text-gray-400'
                    }`}>
                      <StepIcon className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <p className={`font-medium ${
                        status === 'completed' ? 'text-green-600' :
                        status === 'current' ? 'text-delivery-orange' :
                        'text-gray-400'
                      }`}>
                        {step.label}
                      </p>
                      {status !== 'pending' && (
                        <p className="text-sm text-gray-600">{step.time}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Détails de la commande</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="font-medium">{orderData.restaurant}</span>
              </div>
              <div className="flex justify-between">
                <span>{orderData.items}</span>
              </div>
              <div className="border-t pt-3">
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-delivery-orange">{orderData.total}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 text-center">
          <Link to="/">
            <Button variant="outline" className="mr-4">
              Retour à l'accueil
            </Button>
          </Link>
          <Button 
            variant="outline"
            onClick={() => console.log('Contacter le support')}
          >
            Contacter le support
          </Button>
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;
