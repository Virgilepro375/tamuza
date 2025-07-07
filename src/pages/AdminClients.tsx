
import React, { useState } from 'react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Users,
  Search,
  Eye,
  Ban,
  Mail,
  Phone
} from 'lucide-react';

const AdminClients = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const clients = [
    { 
      id: 1, 
      name: 'Jean Dupont', 
      email: 'jean@email.com',
      phone: '+33 6 12 34 56 78',
      orders: 15,
      totalSpent: '45000 FCFA',
      status: 'active',
      joinDate: '2024-01-15'
    },
    { 
      id: 2, 
      name: 'Marie Martin', 
      email: 'marie@email.com',
      phone: '+33 6 98 76 54 32',
      orders: 23,
      totalSpent: '78000 FCFA',
      status: 'active',
      joinDate: '2023-12-10'
    },
    { 
      id: 3, 
      name: 'Pierre Durand', 
      email: 'pierre@email.com',
      phone: '+33 6 11 22 33 44',
      orders: 8,
      totalSpent: '25000 FCFA',
      status: 'suspended',
      joinDate: '2024-01-20'
    },
  ];

  const filteredClients = clients.filter(client =>
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      
      <div className="flex-1 overflow-auto">
        <header className="bg-white shadow-sm border-b">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-gray-900">Gestion des clients</h1>
              <div className="flex space-x-2">
                <Button variant="outline">
                  Exporter
                </Button>
              </div>
            </div>
          </div>
        </header>

        <main className="p-6">
          <div className="mb-6">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Rechercher un client..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="h-5 w-5 mr-2" />
                Clients ({filteredClients.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredClients.map((client) => (
                  <div key={client.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-semibold">
                          {client.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-semibold">{client.name}</h3>
                        <div className="flex items-center text-sm text-gray-600 space-x-4">
                          <span className="flex items-center">
                            <Mail className="h-3 w-3 mr-1" />
                            {client.email}
                          </span>
                          <span className="flex items-center">
                            <Phone className="h-3 w-3 mr-1" />
                            {client.phone}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500">
                          Membre depuis le {client.joinDate}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="text-sm font-medium">{client.orders} commandes</p>
                        <p className="text-sm text-gray-600">{client.totalSpent}</p>
                      </div>
                      <Badge variant={client.status === 'active' ? 'default' : 'destructive'}>
                        {client.status === 'active' ? 'Actif' : 'Suspendu'}
                      </Badge>
                      <div className="flex space-x-1">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Ban className="h-4 w-4" />
                        </Button>
                      </div>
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

export default AdminClients;
