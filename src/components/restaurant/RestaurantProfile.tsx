
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Save, Upload, MapPin, Phone, Mail, Clock } from 'lucide-react';

export function RestaurantProfile() {
  const [isLoading, setIsLoading] = useState(false);
  const [restaurantData, setRestaurantData] = useState({
    name: 'Mon Restaurant',
    description: 'Restaurant de cuisine française traditionnelle',
    address: '123 Rue de la Paix, 75001 Paris',
    phone: '01 23 45 67 89',
    email: 'contact@monrestaurant.fr',
    deliveryFee: 2.50,
    minimumOrder: 15.00,
    deliveryTime: 30,
    isOpen: true
  });

  const [ownerData, setOwnerData] = useState({
    firstName: 'Jean',
    lastName: 'Dupont',
    phone: '06 12 34 56 78',
    email: 'jean.dupont@email.com'
  });

  const [openingHours, setOpeningHours] = useState([
    { day: 'Lundi', open: '11:00', close: '22:00', closed: false },
    { day: 'Mardi', open: '11:00', close: '22:00', closed: false },
    { day: 'Mercredi', open: '11:00', close: '22:00', closed: false },
    { day: 'Jeudi', open: '11:00', close: '22:00', closed: false },
    { day: 'Vendredi', open: '11:00', close: '23:00', closed: false },
    { day: 'Samedi', open: '11:00', close: '23:00', closed: false },
    { day: 'Dimanche', open: '12:00', close: '21:00', closed: false }
  ]);

  const handleSaveRestaurant = async () => {
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
    console.log('Restaurant data saved:', restaurantData);
  };

  const handleSaveOwner = async () => {
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
    console.log('Owner data saved:', ownerData);
  };

  const handleSaveHours = async () => {
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
    console.log('Opening hours saved:', openingHours);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">Configuration du Restaurant</h2>
        <p className="text-gray-600">Gérez les informations de votre restaurant</p>
      </div>

      <Tabs defaultValue="restaurant" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="restaurant">Restaurant</TabsTrigger>
          <TabsTrigger value="owner">Propriétaire</TabsTrigger>
          <TabsTrigger value="hours">Horaires</TabsTrigger>
        </TabsList>

        <TabsContent value="restaurant" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Informations Restaurant
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="restaurantName">Nom du restaurant</Label>
                  <Input
                    id="restaurantName"
                    value={restaurantData.name}
                    onChange={(e) => setRestaurantData({...restaurantData, name: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="restaurantPhone">Téléphone</Label>
                  <Input
                    id="restaurantPhone"
                    value={restaurantData.phone}
                    onChange={(e) => setRestaurantData({...restaurantData, phone: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="restaurantDescription">Description</Label>
                <Textarea
                  id="restaurantDescription"
                  value={restaurantData.description}
                  onChange={(e) => setRestaurantData({...restaurantData, description: e.target.value})}
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="restaurantAddress">Adresse complète</Label>
                <Input
                  id="restaurantAddress"
                  value={restaurantData.address}
                  onChange={(e) => setRestaurantData({...restaurantData, address: e.target.value})}
                />
              </div>

              <div>
                <Label htmlFor="restaurantEmail">Email</Label>
                <Input
                  id="restaurantEmail"
                  type="email"
                  value={restaurantData.email}
                  onChange={(e) => setRestaurantData({...restaurantData, email: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="deliveryFee">Frais de livraison (€)</Label>
                  <Input
                    id="deliveryFee"
                    type="number"
                    step="0.01"
                    value={restaurantData.deliveryFee}
                    onChange={(e) => setRestaurantData({...restaurantData, deliveryFee: parseFloat(e.target.value)})}
                  />
                </div>
                <div>
                  <Label htmlFor="minimumOrder">Commande minimum (€)</Label>
                  <Input
                    id="minimumOrder"
                    type="number"
                    step="0.01"
                    value={restaurantData.minimumOrder}
                    onChange={(e) => setRestaurantData({...restaurantData, minimumOrder: parseFloat(e.target.value)})}
                  />
                </div>
                <div>
                  <Label htmlFor="deliveryTime">Temps de livraison (min)</Label>
                  <Input
                    id="deliveryTime"
                    type="number"
                    value={restaurantData.deliveryTime}
                    onChange={(e) => setRestaurantData({...restaurantData, deliveryTime: parseInt(e.target.value)})}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="restaurantOpen">Restaurant ouvert</Label>
                  <p className="text-sm text-gray-600">Activez pour accepter les commandes</p>
                </div>
                <Switch
                  id="restaurantOpen"
                  checked={restaurantData.isOpen}
                  onCheckedChange={(checked) => setRestaurantData({...restaurantData, isOpen: checked})}
                />
              </div>

              <div>
                <Label>Image du restaurant</Label>
                <div className="mt-2 flex items-center gap-4">
                  <div className="w-32 h-24 bg-gray-100 rounded-lg flex items-center justify-center">
                    <Upload className="h-8 w-8 text-gray-400" />
                  </div>
                  <Button variant="outline">
                    <Upload className="h-4 w-4 mr-2" />
                    Changer l'image
                  </Button>
                </div>
              </div>

              <Button onClick={handleSaveRestaurant} disabled={isLoading}>
                <Save className="h-4 w-4 mr-2" />
                {isLoading ? 'Sauvegarde...' : 'Sauvegarder'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="owner" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="h-5 w-5" />
                Informations Propriétaire
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">Prénom</Label>
                  <Input
                    id="firstName"
                    value={ownerData.firstName}
                    onChange={(e) => setOwnerData({...ownerData, firstName: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">Nom</Label>
                  <Input
                    id="lastName"
                    value={ownerData.lastName}
                    onChange={(e) => setOwnerData({...ownerData, lastName: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="ownerPhone">Téléphone</Label>
                  <Input
                    id="ownerPhone"
                    value={ownerData.phone}
                    onChange={(e) => setOwnerData({...ownerData, phone: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="ownerEmail">Email</Label>
                  <Input
                    id="ownerEmail"
                    type="email"
                    value={ownerData.email}
                    onChange={(e) => setOwnerData({...ownerData, email: e.target.value})}
                  />
                </div>
              </div>

              <Button onClick={handleSaveOwner} disabled={isLoading}>
                <Save className="h-4 w-4 mr-2" />
                {isLoading ? 'Sauvegarde...' : 'Sauvegarder'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="hours" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Horaires d'ouverture
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {openingHours.map((schedule, index) => (
                <div key={schedule.day} className="flex items-center gap-4">
                  <div className="w-20">
                    <span className="text-sm font-medium">{schedule.day}</span>
                  </div>
                  <Switch
                    checked={!schedule.closed}
                    onCheckedChange={(checked) => {
                      const newHours = [...openingHours];
                      newHours[index].closed = !checked;
                      setOpeningHours(newHours);
                    }}
                  />
                  {!schedule.closed && (
                    <>
                      <Input
                        type="time"
                        value={schedule.open}
                        onChange={(e) => {
                          const newHours = [...openingHours];
                          newHours[index].open = e.target.value;
                          setOpeningHours(newHours);
                        }}
                        className="w-32"
                      />
                      <span className="text-sm text-gray-600">à</span>
                      <Input
                        type="time"
                        value={schedule.close}
                        onChange={(e) => {
                          const newHours = [...openingHours];
                          newHours[index].close = e.target.value;
                          setOpeningHours(newHours);
                        }}
                        className="w-32"
                      />
                    </>
                  )}
                  {schedule.closed && (
                    <span className="text-sm text-gray-500">Fermé</span>
                  )}
                </div>
              ))}

              <Button onClick={handleSaveHours} disabled={isLoading}>
                <Save className="h-4 w-4 mr-2" />
                {isLoading ? 'Sauvegarde...' : 'Sauvegarder'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
