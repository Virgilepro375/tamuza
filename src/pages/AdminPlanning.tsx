
import React, { useState } from 'react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Calendar,
  Plus,
  Clock,
  MapPin,
  User,
  Truck
} from 'lucide-react';

const AdminPlanning = () => {
  const events = [
    { 
      id: 1, 
      title: 'Formation nouveaux livreurs',
      type: 'training',
      date: '2024-01-20',
      time: '14:00',
      location: 'Siège social',
      participants: 5,
      status: 'scheduled'
    },
    { 
      id: 2, 
      title: 'Maintenance serveurs',
      type: 'maintenance',
      date: '2024-01-22',
      time: '02:00',
      location: 'Data center',
      participants: 2,
      status: 'scheduled'
    },
    { 
      id: 3, 
      title: 'Réunion restaurateurs',
      type: 'meeting',
      date: '2024-01-25',
      time: '10:00',
      location: 'Salle de conférence',
      participants: 15,
      status: 'confirmed'
    },
  ];

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'training': return 'default';
      case 'maintenance': return 'destructive';
      case 'meeting': return 'secondary';
      default: return 'secondary';
    }
  };

  const getTypeText = (type: string) => {
    switch (type) {
      case 'training': return 'Formation';
      case 'maintenance': return 'Maintenance';
      case 'meeting': return 'Réunion';
      default: return type;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'secondary';
      case 'confirmed': return 'default';
      case 'cancelled': return 'destructive';
      default: return 'secondary';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'scheduled': return 'Programmé';
      case 'confirmed': return 'Confirmé';
      case 'cancelled': return 'Annulé';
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
              <h1 className="text-2xl font-bold text-gray-900">Planning & Événements</h1>
              <Button className="bg-delivery-orange hover:bg-delivery-orange-hover">
                <Plus className="h-4 w-4 mr-2" />
                Nouvel événement
              </Button>
            </div>
          </div>
        </header>

        <main className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Calendrier simplifié */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Calendar className="h-5 w-5 mr-2" />
                    Janvier 2024
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-7 gap-1 text-center text-sm">
                    {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((day, index) => (
                      <div key={index} className="p-2 font-medium text-gray-500">
                        {day}
                      </div>
                    ))}
                    {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                      <div 
                        key={day} 
                        className={`p-2 rounded cursor-pointer hover:bg-gray-100 ${
                          [20, 22, 25].includes(day) ? 'bg-delivery-orange text-white' : ''
                        }`}
                      >
                        {day}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Liste des événements */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Clock className="h-5 w-5 mr-2" />
                    Événements à venir ({events.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {events.map((event) => (
                      <div key={event.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                            <Calendar className="h-6 w-6 text-purple-600" />
                          </div>
                          <div>
                            <h3 className="font-semibold">{event.title}</h3>
                            <div className="flex items-center text-sm text-gray-600 space-x-4">
                              <span className="flex items-center">
                                <Clock className="h-3 w-3 mr-1" />
                                {event.date} à {event.time}
                              </span>
                              <span className="flex items-center">
                                <MapPin className="h-3 w-3 mr-1" />
                                {event.location}
                              </span>
                            </div>
                            <div className="flex items-center text-xs text-gray-500 mt-1">
                              <User className="h-3 w-3 mr-1" />
                              {event.participants} participants
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant={getTypeColor(event.type)}>
                            {getTypeText(event.type)}
                          </Badge>
                          <Badge variant={getStatusColor(event.status)}>
                            {getStatusText(event.status)}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminPlanning;
