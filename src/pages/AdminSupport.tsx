
import React, { useState } from 'react';
import { Search, Filter, MoreHorizontal, MessageSquare, User, Clock, CheckCircle } from 'lucide-react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface SupportTicket {
  id: string;
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  customer_name: string;
  customer_email: string;
  created_at: string;
  updated_at: string;
}

const AdminSupport = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [response, setResponse] = useState('');

  // Données d'exemple pour les tickets de support
  const tickets: SupportTicket[] = [
    {
      id: '1',
      subject: 'Problème de livraison',
      message: 'Ma commande n\'est pas arrivée après 2 heures d\'attente.',
      status: 'open',
      priority: 'high',
      customer_name: 'Virgile Kouadio',
      customer_email: 'virgile@example.com',
      created_at: '2024-01-10T10:30:00Z',
      updated_at: '2024-01-10T10:30:00Z'
    },
    {
      id: '2',
      subject: 'Remboursement demandé',
      message: 'Je souhaite être remboursé pour ma dernière commande qui était froide.',
      status: 'in_progress',
      priority: 'medium',
      customer_name: 'Marie Dupont',
      customer_email: 'marie@example.com',
      created_at: '2024-01-09T14:15:00Z',
      updated_at: '2024-01-09T16:20:00Z'
    },
    {
      id: '3',
      subject: 'Question sur les frais de livraison',
      message: 'Pourquoi les frais de livraison ont-ils augmenté?',
      status: 'resolved',
      priority: 'low',
      customer_name: 'Paul Martin',
      customer_email: 'paul@example.com',
      created_at: '2024-01-08T09:00:00Z',
      updated_at: '2024-01-08T11:30:00Z'
    }
  ];

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'open':
        return 'Ouvert';
      case 'in_progress':
        return 'En cours';
      case 'resolved':
        return 'Résolu';
      case 'closed':
        return 'Fermé';
      default:
        return 'Inconnu';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-red-100 text-red-800';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      case 'closed':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'low':
        return 'Faible';
      case 'medium':
        return 'Moyenne';
      case 'high':
        return 'Élevée';
      case 'urgent':
        return 'Urgente';
      default:
        return 'Inconnue';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low':
        return 'bg-blue-100 text-blue-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'high':
        return 'bg-orange-100 text-orange-800';
      case 'urgent':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredTickets = tickets.filter(ticket => {
    const searchLower = searchTerm.toLowerCase();
    return ticket.subject.toLowerCase().includes(searchLower) ||
           ticket.customer_name.toLowerCase().includes(searchLower) ||
           ticket.customer_email.toLowerCase().includes(searchLower);
  });

  const openTickets = tickets.filter(t => t.status === 'open').length;
  const inProgressTickets = tickets.filter(t => t.status === 'in_progress').length;
  const resolvedTickets = tickets.filter(t => t.status === 'resolved').length;

  const handleSendResponse = () => {
    if (response.trim() && selectedTicket) {
      // Ici vous pourriez envoyer la réponse à la base de données
      console.log('Sending response:', response, 'to ticket:', selectedTicket.id);
      setResponse('');
      setSelectedTicket(null);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      
      <main className="flex-1 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Support Client</h1>
              <p className="text-gray-600">Gérez les demandes de support des utilisateurs</p>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Rechercher un ticket..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              Filtres
            </Button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total tickets</p>
                    <p className="text-2xl font-bold">{tickets.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Ouverts</p>
                    <p className="text-2xl font-bold text-red-600">{openTickets}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div>
                    <p className="text-sm font-medium text-gray-600">En cours</p>
                    <p className="text-2xl font-bold text-yellow-600">{inProgressTickets}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Résolus</p>
                    <p className="text-2xl font-bold text-green-600">{resolvedTickets}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tickets Table */}
          <Card>
            <CardHeader>
              <CardTitle>Tickets de support</CardTitle>
            </CardHeader>
            <CardContent>
              {filteredTickets.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">Aucun ticket trouvé</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-4">Sujet</th>
                        <th className="text-left p-4">Client</th>
                        <th className="text-left p-4">Priorité</th>
                        <th className="text-left p-4">Statut</th>
                        <th className="text-left p-4">Date</th>
                        <th className="text-right p-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTickets.map((ticket) => (
                        <tr key={ticket.id} className="border-b hover:bg-gray-50">
                          <td className="p-4">
                            <div>
                              <p className="font-medium">{ticket.subject}</p>
                              <p className="text-sm text-gray-600 truncate max-w-xs">
                                {ticket.message}
                              </p>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4" />
                              <div>
                                <p className="font-medium">{ticket.customer_name}</p>
                                <p className="text-sm text-gray-600">{ticket.customer_email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <Badge className={getPriorityColor(ticket.priority)}>
                              {getPriorityLabel(ticket.priority)}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <Badge className={getStatusColor(ticket.status)}>
                              {getStatusLabel(ticket.status)}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              <p className="text-sm">
                                {new Date(ticket.created_at).toLocaleDateString('fr-FR')}
                              </p>
                            </div>
                          </td>
                          <td className="p-4 text-right">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => setSelectedTicket(ticket)}
                                >
                                  <MessageSquare className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                  <DialogTitle>Ticket #{ticket.id} - {ticket.subject}</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <div className="p-4 bg-gray-50 rounded-lg">
                                    <div className="flex justify-between items-start mb-2">
                                      <div>
                                        <p className="font-medium">{ticket.customer_name}</p>
                                        <p className="text-sm text-gray-600">{ticket.customer_email}</p>
                                      </div>
                                      <div className="flex gap-2">
                                        <Badge className={getPriorityColor(ticket.priority)}>
                                          {getPriorityLabel(ticket.priority)}
                                        </Badge>
                                        <Badge className={getStatusColor(ticket.status)}>
                                          {getStatusLabel(ticket.status)}
                                        </Badge>
                                      </div>
                                    </div>
                                    <p className="text-gray-800">{ticket.message}</p>
                                    <p className="text-xs text-gray-500 mt-2">
                                      {new Date(ticket.created_at).toLocaleString('fr-FR')}
                                    </p>
                                  </div>
                                  
                                  <div className="space-y-2">
                                    <label className="text-sm font-medium">Réponse</label>
                                    <Textarea
                                      placeholder="Tapez votre réponse ici..."
                                      value={response}
                                      onChange={(e) => setResponse(e.target.value)}
                                      rows={4}
                                    />
                                  </div>
                                  
                                  <div className="flex justify-end gap-2">
                                    <Button variant="outline" onClick={() => setSelectedTicket(null)}>
                                      Annuler
                                    </Button>
                                    <Button onClick={handleSendResponse}>
                                      Envoyer la réponse
                                    </Button>
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default AdminSupport;
