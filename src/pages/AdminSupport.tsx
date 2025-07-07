
import React, { useState } from 'react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  HelpCircle,
  Search,
  Eye,
  MessageSquare,
  Clock,
  User,
  AlertCircle
} from 'lucide-react';

const AdminSupport = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const tickets = [
    { 
      id: 1, 
      customer: 'Jean Dupont',
      subject: 'Problème de livraison',
      message: 'Ma commande n\'est pas arrivée à temps...',
      status: 'open',
      priority: 'high',
      createdAt: '2024-01-15 14:30',
      responses: 2
    },
    { 
      id: 2, 
      customer: 'Marie Martin',
      subject: 'Remboursement demandé',
      message: 'Je souhaite un remboursement pour ma dernière commande...',
      status: 'pending',
      priority: 'medium',
      createdAt: '2024-01-15 12:15',
      responses: 1
    },
    { 
      id: 3, 
      customer: 'Pierre Durand',
      subject: 'Question sur le menu',
      message: 'Avez-vous des options végétariennes ?',
      status: 'resolved',
      priority: 'low',
      createdAt: '2024-01-14 16:45',
      responses: 3
    },
  ];

  const filteredTickets = tickets.filter(ticket =>
    ticket.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ticket.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'destructive';
      case 'pending': return 'secondary';
      case 'resolved': return 'default';
      default: return 'secondary';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'open': return 'Ouvert';
      case 'pending': return 'En attente';
      case 'resolved': return 'Résolu';
      default: return status;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'secondary';
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'high': return 'Urgent';
      case 'medium': return 'Moyen';
      case 'low': return 'Faible';
      default: return priority;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      
      <div className="flex-1 overflow-auto">
        <header className="bg-white shadow-sm border-b">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-gray-900">Support client</h1>
              <div className="flex space-x-2">
                <Button variant="outline">
                  Statistiques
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
                placeholder="Rechercher un ticket..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <HelpCircle className="h-5 w-5 mr-2" />
                Tickets de support ({filteredTickets.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredTickets.map((ticket) => (
                  <div key={ticket.id} className="flex items-start justify-between p-4 border rounded-lg">
                    <div className="flex items-start space-x-4 flex-1">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <HelpCircle className="h-6 w-6 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h3 className="font-semibold">#{ticket.id} - {ticket.subject}</h3>
                          <Badge variant={getPriorityColor(ticket.priority)}>
                            {getPriorityText(ticket.priority)}
                          </Badge>
                        </div>
                        <div className="flex items-center text-sm text-gray-600 space-x-4 mb-2">
                          <span className="flex items-center">
                            <User className="h-3 w-3 mr-1" />
                            {ticket.customer}
                          </span>
                          <span className="flex items-center">
                            <Clock className="h-3 w-3 mr-1" />
                            {ticket.createdAt}
                          </span>
                          <span className="flex items-center">
                            <MessageSquare className="h-3 w-3 mr-1" />
                            {ticket.responses} réponses
                          </span>
                        </div>
                        <p className="text-sm text-gray-700 line-clamp-2">
                          {ticket.message}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={getStatusColor(ticket.status)}>
                        {getStatusText(ticket.status)}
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

export default AdminSupport;
