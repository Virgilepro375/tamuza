
import React, { useState } from 'react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Megaphone,
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  Calendar
} from 'lucide-react';

const AdminAds = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const ads = [
    { 
      id: 1, 
      title: 'Promotion Pizza', 
      restaurant: 'Pizza Palace', 
      status: 'active',
      startDate: '2024-01-15',
      endDate: '2024-02-15',
      budget: '50000 FCFA'
    },
    { 
      id: 2, 
      title: 'Burger Week', 
      restaurant: 'Burger King', 
      status: 'scheduled',
      startDate: '2024-02-01',
      endDate: '2024-02-07',
      budget: '75000 FCFA'
    },
    { 
      id: 3, 
      title: 'Sushi Special', 
      restaurant: 'Tokyo Sushi', 
      status: 'expired',
      startDate: '2024-01-01',
      endDate: '2024-01-31',
      budget: '30000 FCFA'
    },
  ];

  const filteredAds = ads.filter(ad =>
    ad.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ad.restaurant.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'default';
      case 'scheduled': return 'secondary';
      case 'expired': return 'destructive';
      default: return 'secondary';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return 'Actif';
      case 'scheduled': return 'Programmé';
      case 'expired': return 'Expiré';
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
              <h1 className="text-2xl font-bold text-gray-900">Gestion des publicités</h1>
              <Button className="bg-delivery-orange hover:bg-delivery-orange-hover">
                <Plus className="h-4 w-4 mr-2" />
                Nouvelle publicité
              </Button>
            </div>
          </div>
        </header>

        <main className="p-6">
          <div className="mb-6">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Rechercher une publicité..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Megaphone className="h-5 w-5 mr-2" />
                Publicités ({filteredAds.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredAds.map((ad) => (
                  <div key={ad.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                        <Megaphone className="h-6 w-6 text-gray-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{ad.title}</h3>
                        <p className="text-sm text-gray-600">{ad.restaurant}</p>
                        <div className="flex items-center text-xs text-gray-500 mt-1">
                          <Calendar className="h-3 w-3 mr-1" />
                          {ad.startDate} - {ad.endDate}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="text-right">
                        <p className="text-sm font-medium">{ad.budget}</p>
                        <Badge variant={getStatusColor(ad.status)}>
                          {getStatusText(ad.status)}
                        </Badge>
                      </div>
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="h-4 w-4" />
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

export default AdminAds;
