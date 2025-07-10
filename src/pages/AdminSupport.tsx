
import React, { useState } from 'react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useSupportTickets } from '@/hooks/useSupportTickets';
import { useAuth } from '@/hooks/useAuth';
import {
  HelpCircle,
  Plus,
  MessageSquare,
  Clock,
  User,
  AlertCircle,
  CheckCircle
} from 'lucide-react';

const AdminSupport = () => {
  const [isCreatingTicket, setIsCreatingTicket] = useState(false);
  const [isRespondingToTicket, setIsRespondingToTicket] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [ticketForm, setTicketForm] = useState({
    subject: '',
    message: '',
    priority: 'medium'
  });
  const [responseForm, setResponseForm] = useState({
    admin_response: '',
    status: ''
  });

  const { tickets, loading, createTicket, updateTicket } = useSupportTickets();
  const { user } = useAuth();

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'destructive';
      case 'high': return 'default';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'secondary';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'destructive';
      case 'in_progress': return 'default';
      case 'resolved': return 'secondary';
      case 'closed': return 'outline';
      default: return 'secondary';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'open': return 'Ouvert';
      case 'in_progress': return 'En cours';
      case 'resolved': return 'Résolu';
      case 'closed': return 'Fermé';
      default: return status;
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'Urgent';
      case 'high': return 'Élevée';
      case 'medium': return 'Moyenne';
      case 'low': return 'Faible';
      default: return priority;
    }
  };

  const handleCreateTicket = async () => {
    if (!ticketForm.subject.trim() || !ticketForm.message.trim() || !user) {
      return;
    }

    try {
      await createTicket({
        user_id: user.id,
        subject: ticketForm.subject,
        message: ticketForm.message,
        priority: ticketForm.priority as any,
        status: 'open'
      });
      
      setTicketForm({ subject: '', message: '', priority: 'medium' });
      setIsCreatingTicket(false);
    } catch (error) {
      console.error('Error creating ticket:', error);
    }
  };

  const handleRespondToTicket = async () => {
    if (!selectedTicket || !responseForm.admin_response.trim()) {
      return;
    }

    try {
      await updateTicket(selectedTicket.id, {
        admin_response: responseForm.admin_response,
        status: responseForm.status || selectedTicket.status
      });
      
      setResponseForm({ admin_response: '', status: '' });
      setIsRespondingToTicket(false);
      setSelectedTicket(null);
    } catch (error) {
      console.error('Error responding to ticket:', error);
    }
  };

  const handleRespondClick = (ticket: any) => {
    setSelectedTicket(ticket);
    setResponseForm({
      admin_response: ticket.admin_response || '',
      status: ticket.status
    });
    setIsRespondingToTicket(true);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      
      <div className="flex-1 overflow-auto">
        <header className="bg-white shadow-sm border-b">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-gray-900">Support Client</h1>
              <Dialog open={isCreatingTicket} onOpenChange={setIsCreatingTicket}>
                <DialogTrigger asChild>
                  <Button className="bg-delivery-orange hover:bg-delivery-orange-hover">
                    <Plus className="h-4 w-4 mr-2" />
                    Nouveau ticket
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Créer un ticket de support</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="ticketSubject">Sujet</Label>
                      <Input 
                        id="ticketSubject" 
                        placeholder="Résumé du problème"
                        value={ticketForm.subject}
                        onChange={(e) => setTicketForm(prev => ({ ...prev, subject: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="ticketPriority">Priorité</Label>
                      <Select value={ticketForm.priority} onValueChange={(value) => setTicketForm(prev => ({ ...prev, priority: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner la priorité" />
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                          <SelectItem value="low">Faible</SelectItem>
                          <SelectItem value="medium">Moyenne</SelectItem>
                          <SelectItem value="high">Élevée</SelectItem>
                          <SelectItem value="urgent">Urgent</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="ticketMessage">Message</Label>
                      <Textarea 
                        id="ticketMessage" 
                        placeholder="Décrivez votre problème en détail"
                        value={ticketForm.message}
                        onChange={(e) => setTicketForm(prev => ({ ...prev, message: e.target.value }))}
                        rows={4}
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="outline" 
                        onClick={() => setIsCreatingTicket(false)}
                      >
                        Annuler
                      </Button>
                      <Button onClick={handleCreateTicket}>
                        Créer le ticket
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </header>

        <main className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Tickets</CardTitle>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{tickets.length}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Ouverts</CardTitle>
                <AlertCircle className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">
                  {tickets.filter(t => t.status === 'open').length}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">En cours</CardTitle>
                <Clock className="h-4 w-4 text-yellow-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">
                  {tickets.filter(t => t.status === 'in_progress').length}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Résolus</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {tickets.filter(t => t.status === 'resolved').length}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <MessageSquare className="h-5 w-5 mr-2" />
                Tickets de support
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">Chargement des tickets...</div>
              ) : tickets.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Sujet</TableHead>
                      <TableHead>Priorité</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tickets.map((ticket) => (
                      <TableRow key={ticket.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{ticket.subject}</div>
                            <div className="text-sm text-gray-500 truncate max-w-xs">
                              {ticket.message}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getPriorityColor(ticket.priority)}>
                            {getPriorityText(ticket.priority)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusColor(ticket.status)}>
                            {getStatusText(ticket.status)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(ticket.created_at).toLocaleDateString('fr-FR')}
                        </TableCell>
                        <TableCell>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleRespondClick(ticket)}
                          >
                            Répondre
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  Aucun ticket de support pour le moment
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>

      {/* Dialog pour répondre aux tickets */}
      <Dialog open={isRespondingToTicket} onOpenChange={setIsRespondingToTicket}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Répondre au ticket</DialogTitle>
          </DialogHeader>
          {selectedTicket && (
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold mb-2">{selectedTicket.subject}</h3>
                <p className="text-sm text-gray-600 mb-2">{selectedTicket.message}</p>
                <div className="flex items-center gap-2">
                  <Badge variant={getPriorityColor(selectedTicket.priority)}>
                    {getPriorityText(selectedTicket.priority)}
                  </Badge>
                  <Badge variant={getStatusColor(selectedTicket.status)}>
                    {getStatusText(selectedTicket.status)}
                  </Badge>
                </div>
              </div>
              
              <div>
                <Label htmlFor="adminResponse">Réponse de l'administrateur</Label>
                <Textarea 
                  id="adminResponse" 
                  placeholder="Votre réponse au client"
                  value={responseForm.admin_response}
                  onChange={(e) => setResponseForm(prev => ({ ...prev, admin_response: e.target.value }))}
                  rows={4}
                />
              </div>
              
              <div>
                <Label htmlFor="ticketStatus">Nouveau statut</Label>
                <Select value={responseForm.status} onValueChange={(value) => setResponseForm(prev => ({ ...prev, status: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Changer le statut" />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    <SelectItem value="open">Ouvert</SelectItem>
                    <SelectItem value="in_progress">En cours</SelectItem>
                    <SelectItem value="resolved">Résolu</SelectItem>
                    <SelectItem value="closed">Fermé</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex justify-end gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => setIsRespondingToTicket(false)}
                >
                  Annuler
                </Button>
                <Button onClick={handleRespondToTicket}>
                  Envoyer la réponse
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminSupport;
