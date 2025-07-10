import React, { useState } from 'react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useSchedules } from '@/hooks/useSchedules';
import {
  Calendar,
  Plus,
  Clock,
  MapPin,
  User,
  Edit,
  Trash2,
  Eye
} from 'lucide-react';

interface Event {
  id: string;
  title: string;
  type: 'training' | 'maintenance' | 'meeting' | 'delivery';
  date: string;
  time: string;
  location: string;
  participants: number;
  status: 'scheduled' | 'confirmed' | 'cancelled' | 'completed';
  description?: string;
}

const AdminPlanning = () => {
  const [isAddingEvent, setIsAddingEvent] = useState(false);
  const [isEditingEvent, setIsEditingEvent] = useState(false);
  const [isViewingEvent, setIsViewingEvent] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [eventForm, setEventForm] = useState({
    title: '',
    type: '',
    date: '',
    time: '',
    location: '',
    participants: '',
    description: ''
  });
  const { toast } = useToast();
  const { schedules, loading: schedulesLoading } = useSchedules();

  const [events, setEvents] = useState<Event[]>([
    { 
      id: '1', 
      title: 'Formation nouveaux livreurs',
      type: 'training',
      date: '2024-01-20',
      time: '14:00',
      location: 'Siège social',
      participants: 5,
      status: 'scheduled',
      description: 'Formation sur les procédures de livraison et service client'
    },
    { 
      id: '2', 
      title: 'Maintenance serveurs',
      type: 'maintenance',
      date: '2024-01-22',
      time: '02:00',
      location: 'Data center',
      participants: 2,
      status: 'scheduled',
      description: 'Mise à jour des serveurs et maintenance préventive'
    },
    { 
      id: '3', 
      title: 'Réunion restaurateurs',
      type: 'meeting',
      date: '2024-01-25',
      time: '10:00',
      location: 'Salle de conférence',
      participants: 15,
      status: 'confirmed',
      description: 'Réunion mensuelle avec les partenaires restaurateurs'
    },
  ]);

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'training': return 'default';
      case 'maintenance': return 'destructive';
      case 'meeting': return 'secondary';
      case 'delivery': return 'outline';
      default: return 'secondary';
    }
  };

  const getTypeText = (type: string) => {
    switch (type) {
      case 'training': return 'Formation';
      case 'maintenance': return 'Maintenance';
      case 'meeting': return 'Réunion';
      case 'delivery': return 'Livraison';
      default: return type;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'secondary';
      case 'confirmed': return 'default';
      case 'cancelled': return 'destructive';
      case 'completed': return 'outline';
      default: return 'secondary';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'scheduled': return 'Programmé';
      case 'confirmed': return 'Confirmé';
      case 'cancelled': return 'Annulé';
      case 'completed': return 'Terminé';
      default: return status;
    }
  };

  const handleAddEvent = () => {
    if (!eventForm.title.trim() || !eventForm.date || !eventForm.time) {
      toast({
        title: "Erreur",
        description: "Le titre, la date et l'heure sont requis",
        variant: "destructive",
      });
      return;
    }

    const newEvent: Event = {
      id: (events.length + 1).toString(),
      title: eventForm.title,
      type: eventForm.type as Event['type'],
      date: eventForm.date,
      time: eventForm.time,
      location: eventForm.location,
      participants: parseInt(eventForm.participants) || 0,
      status: 'scheduled',
      description: eventForm.description
    };

    setEvents([...events, newEvent]);
    resetForm();
    setIsAddingEvent(false);
    
    toast({
      title: "Succès",
      description: "Événement ajouté avec succès",
    });
  };

  const handleEditEvent = () => {
    if (!selectedEvent || !eventForm.title.trim()) return;

    const updatedEvents = events.map(event =>
      event.id === selectedEvent.id
        ? {
            ...event,
            title: eventForm.title,
            type: eventForm.type as Event['type'],
            date: eventForm.date,
            time: eventForm.time,
            location: eventForm.location,
            participants: parseInt(eventForm.participants) || 0,
            description: eventForm.description
          }
        : event
    );

    setEvents(updatedEvents);
    resetForm();
    setIsEditingEvent(false);
    setSelectedEvent(null);
    
    toast({
      title: "Succès",
      description: "Événement modifié avec succès",
    });
  };

  const handleDeleteEvent = (eventId: string) => {
    const updatedEvents = events.filter(event => event.id !== eventId);
    setEvents(updatedEvents);
    
    toast({
      title: "Succès",
      description: "Événement supprimé avec succès",
    });
  };

  const handleUpdateEventStatus = (eventId: string, newStatus: string) => {
    const updatedEvents = events.map(event =>
      event.id === eventId 
        ? { ...event, status: newStatus as Event['status'] }
        : event
    );
    setEvents(updatedEvents);
    
    toast({
      title: "Succès",
      description: `Statut de l'événement mis à jour: ${getStatusText(newStatus)}`,
    });
  };

  const handleViewEvent = (event: Event) => {
    setSelectedEvent(event);
    setIsViewingEvent(true);
  };

  const handleEditClick = (event: Event) => {
    setSelectedEvent(event);
    setEventForm({
      title: event.title,
      type: event.type,
      date: event.date,
      time: event.time,
      location: event.location,
      participants: event.participants.toString(),
      description: event.description || ''
    });
    setIsEditingEvent(true);
  };

  const resetForm = () => {
    setEventForm({
      title: '',
      type: '',
      date: '',
      time: '',
      location: '',
      participants: '',
      description: ''
    });
    setSelectedEvent(null);
  };

  const getEventsForCalendar = () => {
    const eventDays = events.map(event => parseInt(event.date.split('-')[2]));
    return eventDays;
  };

  const getDayName = (dayOfWeek: number) => {
    const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    return days[dayOfWeek];
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      
      <div className="flex-1 overflow-auto">
        <header className="bg-white shadow-sm border-b">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-gray-900">Planning & Événements</h1>
              <Dialog open={isAddingEvent} onOpenChange={(open) => {
                setIsAddingEvent(open);
                if (!open) resetForm();
              }}>
                <DialogTrigger asChild>
                  <Button className="bg-delivery-orange hover:bg-delivery-orange-hover">
                    <Plus className="h-4 w-4 mr-2" />
                    Nouvel événement
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Ajouter un événement</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="eventTitle">Titre</Label>
                      <Input 
                        id="eventTitle" 
                        placeholder="Ex: Formation livreurs"
                        value={eventForm.title}
                        onChange={(e) => setEventForm(prev => ({ ...prev, title: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="eventType">Type</Label>
                      <Select value={eventForm.type} onValueChange={(value) => setEventForm(prev => ({ ...prev, type: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner un type" />
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                          <SelectItem value="training">Formation</SelectItem>
                          <SelectItem value="maintenance">Maintenance</SelectItem>
                          <SelectItem value="meeting">Réunion</SelectItem>
                          <SelectItem value="delivery">Livraison</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label htmlFor="eventDate">Date</Label>
                        <Input 
                          id="eventDate" 
                          type="date"
                          value={eventForm.date}
                          onChange={(e) => setEventForm(prev => ({ ...prev, date: e.target.value }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="eventTime">Heure</Label>
                        <Input 
                          id="eventTime" 
                          type="time"
                          value={eventForm.time}
                          onChange={(e) => setEventForm(prev => ({ ...prev, time: e.target.value }))}
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="eventLocation">Lieu</Label>
                      <Input 
                        id="eventLocation" 
                        placeholder="Ex: Siège social"
                        value={eventForm.location}
                        onChange={(e) => setEventForm(prev => ({ ...prev, location: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="eventParticipants">Participants</Label>
                      <Input 
                        id="eventParticipants" 
                        type="number"
                        placeholder="Nombre de participants"
                        value={eventForm.participants}
                        onChange={(e) => setEventForm(prev => ({ ...prev, participants: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="eventDescription">Description</Label>
                      <Textarea 
                        id="eventDescription" 
                        placeholder="Description de l'événement"
                        value={eventForm.description}
                        onChange={(e) => setEventForm(prev => ({ ...prev, description: e.target.value }))}
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="outline" 
                        onClick={() => setIsAddingEvent(false)}
                      >
                        Annuler
                      </Button>
                      <Button onClick={handleAddEvent}>
                        Ajouter
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </header>

        <main className="p-6 space-y-6">
          {/* Section Horaires des restaurants */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="h-5 w-5 mr-2" />
                Horaires des restaurants ({schedules.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {schedulesLoading ? (
                <div className="text-center py-4">Chargement des horaires...</div>
              ) : schedules.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {schedules.map((schedule) => (
                    <div key={schedule.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">{getDayName(schedule.day_of_week)}</h4>
                        <Badge variant={schedule.is_open ? 'default' : 'secondary'}>
                          {schedule.is_open ? 'Ouvert' : 'Fermé'}
                        </Badge>
                      </div>
                      {schedule.is_open && (
                        <p className="text-sm text-gray-600">
                          {schedule.open_time} - {schedule.close_time}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  Aucun horaire défini
                </div>
              )}
            </CardContent>
          </Card>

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
                    {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
                      const hasEvent = getEventsForCalendar().includes(day);
                      return (
                        <div 
                          key={day} 
                          className={`p-2 rounded cursor-pointer hover:bg-gray-100 ${
                            hasEvent ? 'bg-delivery-orange text-white' : ''
                          }`}
                        >
                          {day}
                        </div>
                      );
                    })}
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
                          <Select 
                            value={event.status} 
                            onValueChange={(value) => handleUpdateEventStatus(event.id, value)}
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-white">
                              <SelectItem value="scheduled">Programmé</SelectItem>
                              <SelectItem value="confirmed">Confirmé</SelectItem>
                              <SelectItem value="cancelled">Annulé</SelectItem>
                              <SelectItem value="completed">Terminé</SelectItem>
                            </SelectContent>
                          </Select>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleViewEvent(event)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleEditClick(event)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Supprimer l'événement</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Êtes-vous sûr de vouloir supprimer l'événement "{event.title}" ?
                                  Cette action est irréversible.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Annuler</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDeleteEvent(event.id)}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  Supprimer
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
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

      <Dialog open={isViewingEvent} onOpenChange={setIsViewingEvent}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Détails de l'événement</DialogTitle>
          </DialogHeader>
          {selectedEvent && (
            <div className="space-y-4">
              <div className="text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-lg flex items-center justify-center mx-auto">
                  <Calendar className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="font-semibold mt-2">{selectedEvent.title}</h3>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-500">Type</label>
                  <Badge variant={getTypeColor(selectedEvent.type)}>
                    {getTypeText(selectedEvent.type)}
                  </Badge>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Date et heure</label>
                  <p className="font-semibold">{selectedEvent.date} à {selectedEvent.time}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Lieu</label>
                  <p>{selectedEvent.location}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Participants</label>
                  <p>{selectedEvent.participants} participants</p>
                </div>
                {selectedEvent.description && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Description</label>
                    <p>{selectedEvent.description}</p>
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium text-gray-500">Statut</label>
                  <div className="mt-1">
                    <Badge variant={getStatusColor(selectedEvent.status)}>
                      {getStatusText(selectedEvent.status)}
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="flex justify-end">
                <Button onClick={() => setIsViewingEvent(false)}>
                  Fermer
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isEditingEvent} onOpenChange={(open) => {
        setIsEditingEvent(open);
        if (!open) resetForm();
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Modifier l'événement</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="editEventTitle">Titre</Label>
              <Input 
                id="editEventTitle" 
                placeholder="Ex: Formation livreurs"
                value={eventForm.title}
                onChange={(e) => setEventForm(prev => ({ ...prev, title: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="editEventType">Type</Label>
              <Select value={eventForm.type} onValueChange={(value) => setEventForm(prev => ({ ...prev, type: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un type" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="training">Formation</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                  <SelectItem value="meeting">Réunion</SelectItem>
                  <SelectItem value="delivery">Livraison</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="editEventDate">Date</Label>
                <Input 
                  id="editEventDate" 
                  type="date"
                  value={eventForm.date}
                  onChange={(e) => setEventForm(prev => ({ ...prev, date: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="editEventTime">Heure</Label>
                <Input 
                  id="editEventTime" 
                  type="time"
                  value={eventForm.time}
                  onChange={(e) => setEventForm(prev => ({ ...prev, time: e.target.value }))}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="editEventLocation">Lieu</Label>
              <Input 
                id="editEventLocation" 
                placeholder="Ex: Siège social"
                value={eventForm.location}
                onChange={(e) => setEventForm(prev => ({ ...prev, location: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="editEventParticipants">Participants</Label>
              <Input 
                id="editEventParticipants" 
                type="number"
                placeholder="Nombre de participants"
                value={eventForm.participants}
                onChange={(e) => setEventForm(prev => ({ ...prev, participants: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="editEventDescription">Description</Label>
              <Textarea 
                id="editEventDescription" 
                placeholder="Description de l'événement"
                value={eventForm.description}
                onChange={(e) => setEventForm(prev => ({ ...prev, description: e.target.value }))}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button 
                variant="outline" 
                onClick={() => setIsEditingEvent(false)}
              >
                Annuler
              </Button>
              <Button onClick={handleEditEvent}>
                Modifier
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminPlanning;
