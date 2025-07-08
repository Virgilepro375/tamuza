
import React, { useState } from 'react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import {
  HelpCircle,
  Search,
  Eye,
  MessageSquare,
  Clock,
  User,
  AlertCircle,
  Send,
  CheckCircle
} from 'lucide-react';

interface Ticket {
  id: number;
  customer: string;
  subject: string;
  message: string;
  status: 'open' | 'pending' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  responses: number;
  email?: string;
  phone?: string;
}

const AdminSupport = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [isViewingTicket, setIsViewingTicket] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [responseMessage, setResponseMessage] = useState('');
  const { toast } = useToast();

  const [tickets, setTickets] = useState<Ticket[]>([
    { 
      id: 1, 
      customer: 'Jean Dupont',
      subject: 'Problème de livraison',
      message: 'Ma commande n\'est pas arrivée à temps et le livreur ne répond pas au téléphone.',
      status: 'open',
      priority: 'high',
      createdAt: '2024-01-15 14:30',
      responses: 2,
      email: 'jean@email.com',
      phone: '+225 07 12 34 56 78'
    },
    { 
      id: 2, 
      customer: 'Marie Martin',
      subject: 'Remboursement demandé',
      message: 'Je souhaite un remboursement pour ma dernière commande car elle était froide.',
      status: 'pending',
      priority: 'medium',
      createdAt: '2024-01-15 12:15',
      responses: 1,
      email: 'marie@email.com',
      phone: '+225 05 98 76 54 32'
    },
    { 
      id: 3, 
      customer: 'Pierre Durand',
      subject: 'Question sur le menu',
      message: 'Avez-vous des options végétariennes dans vos restaurants partenaires ?',
      status: 'resolved',
      priority: 'low',
      createdAt: '2024-01-14 16:45',
      responses: 3,
      email: 'pierre@email.com',
      phone: '+225 01 11 22 33 44'
    },
  ]);

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = ticket.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.id.toString().includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || ticket.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || ticket.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'destructive';
      case 'pending': return 'secondary';
      case 'resolved': return 'default';
      case 'closed': return 'outline';
      default: return 'secondary';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'open': return 'Ouvert';
      case 'pending': return 'En attente';
      case 'resolved': return 'Résolu';
      case 'closed': return 'Fermé';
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

  const handleViewTicket = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setIsViewingTicket(true);
  };

  const handleUpdateTicketStatus = (ticketId: number, newStatus: string) => {
    const updatedTickets = tickets.map(ticket =>
      ticket.id === ticketId 
        ? { ...ticket, status: newStatus as Ticket['status'] }
        : ticket
    );
    setTickets(updatedTickets);
    
    toast({
      title: "Succès",
      description: `Statut du ticket mis à jour: ${getStatusText(newStatus)}`,
    });
  };

  const handleSendResponse = () => {
    if (!selectedTicket || !responseMessage.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez saisir une réponse",
        variant: "destructive",
      });
      return;
    }

    const updatedTickets = tickets.map(ticket =>
      ticket.id === selectedTicket.id 
        ? { ...ticket, responses: ticket.responses + 1, status: 'pending' as Ticket['status'] }
        : ticket
    );
    setTickets(updatedTickets);
    setResponseMessage('');
    
    toast({
      title: "Succès",
      description: "Réponse envoyée avec succès",
    });
  };

  const getStatistics = () => {
    return {
      total: tickets.length,
      open: tickets.filter(t => t.status === 'open').length,
      pending: tickets.filter(t => t.status === 'pending').length,
      resolved: tickets.filter(t => t.status === 'resolved').length,
      urgent: tickets.filter(t => t.priority === 'high').length
    };
  };

  const stats = getStatistics();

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
          {/* Statistiques */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold">{stats.total}</p>
                  <p className="text-xs text-gray-600">Total</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-red-600">{stats.open}</p>
                  <p className="text-xs text-gray-600">Ouverts</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
                  <p className="text-xs text-gray-600">En attente</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">{stats.resolved}</p>
                  <p className="text-xs text-gray-600">Résolus</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-red-600">{stats.urgent}</p>
                  <p className="text-xs text-gray-600">Urgents</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filtres */}
          <div className="mb-6 flex space-x-4">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Rechercher un ticket..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filtrer par statut" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="open">Ouverts</SelectItem>
                <SelectItem value="pending">En attente</SelectItem>
                <SelectItem value="resolved">Résolus</SelectItem>
                <SelectItem value="closed">Fermés</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filtrer par priorité" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="all">Toutes les priorités</SelectItem>
                <SelectItem value="high">Urgent</SelectItem>
                <SelectItem value="medium">Moyen</SelectItem>
                <SelectItem value="low">Faible</SelectItem>
              </SelectContent>
            </Select>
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
                      <Select 
                        value={ticket.status} 
                        onValueChange={(value) => handleUpdateTicketStatus(ticket.id, value)}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                          <SelectItem value="open">Ouvert</SelectItem>
                          <SelectItem value="pending">En attente</SelectItem>
                          <SelectItem value="resolved">Résolu</SelectItem>
                          <SelectItem value="closed">Fermé</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleViewTicket(ticket)}
                      >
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

      {/* Dialog pour voir les détails */}
      <Dialog open={isViewingTicket} onOpenChange={setIsViewingTicket}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Détails du ticket de support</DialogTitle>
          </DialogHeader>
          {selectedTicket && (
            <div className="space-y-4">
              <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <HelpCircle className="h-6 w-6 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold">#{selectedTicket.id} - {selectedTicket.subject}</h3>
                  <div className="flex items-center space-x-2 mt-1">
                    <Badge variant={getStatusColor(selectedTicket.status)}>
                      {getStatusText(selectedTicket.status)}
                    </Badge>
                    <Badge variant={getPriorityColor(selectedTicket.priority)}>
                      {getPriorityText(selectedTicket.priority)}
                    </Badge>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Client</label>
                  <p className="font-semibold">{selectedTicket.customer}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Date</label>
                  <p>{selectedTicket.createdAt}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Email</label>
                  <p>{selectedTicket.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Téléphone</label>
                  <p>{selectedTicket.phone}</p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Message</label>
                <div className="mt-2 p-4 bg-gray-50 rounded-lg">
                  <p>{selectedTicket.message}</p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Réponse</label>
                <Textarea 
                  placeholder="Tapez votre réponse ici..."
                  value={responseMessage}
                  onChange={(e) => setResponseMessage(e.target.value)}
                  className="mt-2"
                  rows={4}
                />
              </div>

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setIsViewingTicket(false)}>
                  Fermer
                </Button>
                <div className="flex space-x-2">
                  <Button 
                    variant="outline" 
                    onClick={() => handleUpdateTicketStatus(selectedTicket.id, 'resolved')}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Marquer comme résolu
                  </Button>
                  <Button onClick={handleSendResponse}>
                    <Send className="h-4 w-4 mr-2" />
                    Envoyer la réponse
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminSupport;
