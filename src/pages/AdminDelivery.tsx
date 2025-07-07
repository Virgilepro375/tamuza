
import React, { useState } from 'react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Truck,
  Plus,
  Search,
  Eye,
  MapPin,
  Phone,
  Star
} from 'lucide-react';

const AdminDelivery = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const deliverers = [
    { 
      id: 1, 
      name: 'Ahmed Kone', 
      phone: '+225 07 12 34 56 78',
      zone: 'Cocody',
      rating: 4.8,
      deliveries: 145,
      status: 'online',
      vehicle: 'Moto'
    },
    { 
      id: 2, 
      name: 'Fatou Traore', 
      phone: '+225 05 98 76 54 32',
      zone: 'Plateau',
      rating: 4.9,
      deliveries: 203,
      status: 'busy',
      vehicle: 'Voiture'
    },
    { 
      id: 3, 
      name: 'Koffi Asante', 
      phone: '+225 01 11 22 33 44',
      zone: 'Marcory',
      rating: 4.5,
      deliveries: 87,
      status: 'offline',
      vehicle: 'Moto'
    },
  ];

  const filteredDeliverers = deliverers.filter(deliverer =>
    deliverer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    deliverer.zone.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'default';
      case 'busy': return 'secondary';
      case 'offline': return 'destructive';
      default: return 'secondary';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'online': return 'En ligne';
      case 'busy': return 'Occupé';
      case 'offline': return 'Hors ligne';
      default: return status;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      
      <div className="flex-1 overflow-auto">
        <header className="bg-white shadow-sm border-b">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-gray-900">Gestion des livreurs</h1>
              <Button className="bg-delivery-orange hover:bg-delivery-orange-hover">
                <Plus className="h-4 w-4 mr-2" />
                Nouveau livreur
              </Button>
            </div>
          </div>
        </header>

        <main className="p-6">
          <div className="mb-6">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Rechercher un livreur..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Truck className="h-5 w-5 mr-2" />
                Livreurs ({filteredDeliverers.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredDeliverers.map((deliverer) => (
                  <div key={deliverer.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                        <Truck className="h-6 w-6 text-orange-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{deliverer.name}</h3>
                        <div className="flex items-center text-sm text-gray-600 space-x-4">
                          <span className="flex items-center">
                            <Phone className="h-3 w-3 mr-1" />
                            {deliverer.phone}
                          </span>
                          <span className="flex items-center">
                            <MapPin className="h-3 w-3 mr-1" />
                            {deliverer.zone}
                          </span>
                        </div>
                        <div className="flex items-center text-xs text-gray-500 mt-1">
                          <Star className="h-3 w-3 mr-1 text-yellow-500" />
                          {deliverer.rating} • {deliverer.deliveries} livraisons • {deliverer.vehicle}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={getStatusColor(deliverer.status)}>
                        {getStatusText(deliverer.status)}
                      </Badge>
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
};

export default AdminDelivery;
