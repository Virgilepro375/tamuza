import React, { useState, useEffect } from 'react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useDeliverers, Deliverer } from '@/hooks/useDeliverers';
import { DelivererCreationForm } from '@/components/deliverer/DelivererCreationForm';
import { supabase } from '@/integrations/supabase/client';
import {
  Truck,
  Plus,
  Search,
  Eye,
  MapPin,
  Phone,
  Star,
  Edit,
  Trash2
} from 'lucide-react';

const AdminDelivery = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddingDeliverer, setIsAddingDeliverer] = useState(false);
  const [isEditingDeliverer, setIsEditingDeliverer] = useState(false);
  const [isViewingDeliverer, setIsViewingDeliverer] = useState(false);
  const [showFullCreationForm, setShowFullCreationForm] = useState(false);
  const [selectedDeliverer, setSelectedDeliverer] = useState<Deliverer | null>(null);
  const [delivererForm, setDelivererForm] = useState({
    name: '',
    phone: '',
    whatsapp_number: '',
    zone: '',
    vehicle: ''
  });
  const { toast } = useToast();

  const { deliverers, loading, fetchDeliverers } = useDeliverers();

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

  const handleAddDeliverer = async () => {
    if (!delivererForm.name.trim() || !delivererForm.phone.trim() || !delivererForm.whatsapp_number.trim()) {
      toast({
        title: "Erreur",
        description: "Le nom, téléphone et WhatsApp sont requis",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('deliverers')
        .insert([{
          name: delivererForm.name,
          phone: delivererForm.phone,
          whatsapp_number: delivererForm.whatsapp_number,
          zone: delivererForm.zone,
          vehicle: delivererForm.vehicle,
          rating: 5.0,
          deliveries_count: 0,
          status: 'offline',
          is_available: true
        }]);

      if (error) throw error;

      await fetchDeliverers();
      resetForm();
      setIsAddingDeliverer(false);
      
      toast({
        title: "Succès",
        description: "Livreur ajouté avec succès",
      });
    } catch (error) {
      console.error('Erreur lors de l\'ajout du livreur:', error);
      toast({
        title: "Erreur",
        description: "Impossible d'ajouter le livreur",
        variant: "destructive",
      });
    }
  };

  const handleEditDeliverer = async () => {
    if (!selectedDeliverer || !delivererForm.name.trim()) return;

    try {
      const { error } = await supabase
        .from('deliverers')
        .update({
          name: delivererForm.name,
          phone: delivererForm.phone,
          whatsapp_number: delivererForm.whatsapp_number,
          zone: delivererForm.zone,
          vehicle: delivererForm.vehicle,
          updated_at: new Date().toISOString()
        })
        .eq('id', selectedDeliverer.id);

      if (error) throw error;

      await fetchDeliverers();
      resetForm();
      setIsEditingDeliverer(false);
      setSelectedDeliverer(null);
      
      toast({
        title: "Succès",
        description: "Livreur modifié avec succès",
      });
    } catch (error) {
      console.error('Erreur lors de la modification du livreur:', error);
      toast({
        title: "Erreur",
        description: "Impossible de modifier le livreur",
        variant: "destructive",
      });
    }
  };

  const handleDeleteDeliverer = async (delivererId: string) => {
    try {
      const { error } = await supabase
        .from('deliverers')
        .delete()
        .eq('id', delivererId);

      if (error) throw error;

      await fetchDeliverers();
      
      toast({
        title: "Succès",
        description: "Livreur supprimé avec succès",
      });
    } catch (error) {
      console.error('Erreur lors de la suppression du livreur:', error);
      toast({
        title: "Erreur",
        description: "Impossible de supprimer le livreur",
        variant: "destructive",
      });
    }
  };

  const handleViewDeliverer = (deliverer: Deliverer) => {
    setSelectedDeliverer(deliverer);
    setIsViewingDeliverer(true);
  };

  const handleEditClick = (deliverer: Deliverer) => {
    setSelectedDeliverer(deliverer);
    setDelivererForm({
      name: deliverer.name,
      phone: deliverer.phone,
      whatsapp_number: deliverer.whatsapp_number,
      zone: deliverer.zone,
      vehicle: deliverer.vehicle
    });
    setIsEditingDeliverer(true);
  };

  const resetForm = () => {
    setDelivererForm({
      name: '',
      phone: '',
      whatsapp_number: '',
      zone: '',
      vehicle: ''
    });
    setSelectedDeliverer(null);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <AdminSidebar />
        <div className="flex-1 flex items-center justify-center">
          <p>Chargement des livreurs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      
      <div className="flex-1 overflow-auto">
        <header className="bg-white shadow-sm border-b">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-gray-900">Gestion des livreurs</h1>
              <div className="flex gap-2">
                <Button 
                  onClick={() => setShowFullCreationForm(true)}
                  className="bg-primary hover:bg-primary/90"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nouveau livreur complet
                </Button>
                
                <Dialog open={isAddingDeliverer} onOpenChange={(open) => {
                  setIsAddingDeliverer(open);
                  if (!open) resetForm();
                }}>
                  <DialogTrigger asChild>
                    <Button variant="outline">
                      <Plus className="h-4 w-4 mr-2" />
                      Ajout rapide
                    </Button>
                  </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Ajouter un livreur</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="delivererName">Nom complet</Label>
                      <Input 
                        id="delivererName" 
                        placeholder="Ex: Ahmed Kone"
                        value={delivererForm.name}
                        onChange={(e) => setDelivererForm(prev => ({ ...prev, name: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="delivererPhone">Téléphone</Label>
                      <Input 
                        id="delivererPhone" 
                        placeholder="Ex: +225 07 12 34 56 78"
                        value={delivererForm.phone}
                        onChange={(e) => setDelivererForm(prev => ({ ...prev, phone: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="delivererWhatsApp">WhatsApp</Label>
                      <Input 
                        id="delivererWhatsApp" 
                        placeholder="Ex: +225 07 12 34 56 78"
                        value={delivererForm.whatsapp_number}
                        onChange={(e) => setDelivererForm(prev => ({ ...prev, whatsapp_number: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="delivererZone">Zone</Label>
                      <Select value={delivererForm.zone} onValueChange={(value) => setDelivererForm(prev => ({ ...prev, zone: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner une zone" />
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                          <SelectItem value="Centre-ville">Centre-ville</SelectItem>
                          <SelectItem value="Plateau">Plateau</SelectItem>
                          <SelectItem value="Marcory">Marcory</SelectItem>
                          <SelectItem value="Treichville">Treichville</SelectItem>
                          <SelectItem value="Yopougon">Yopougon</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="delivererVehicle">Véhicule</Label>
                      <Select value={delivererForm.vehicle} onValueChange={(value) => setDelivererForm(prev => ({ ...prev, vehicle: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner un véhicule" />
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                          <SelectItem value="Moto">Moto</SelectItem>
                          <SelectItem value="Voiture">Voiture</SelectItem>
                          <SelectItem value="Scooter">Scooter</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="outline" 
                        onClick={() => setIsAddingDeliverer(false)}
                      >
                        Annuler
                      </Button>
                      <Button onClick={handleAddDeliverer}>
                        Ajouter
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
              </div>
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
                          {deliverer.rating} • {deliverer.deliveries_count} livraisons • {deliverer.vehicle}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={getStatusColor(deliverer.status)}>
                        {getStatusText(deliverer.status)}
                      </Badge>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleViewDeliverer(deliverer)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleEditClick(deliverer)}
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
                            <AlertDialogTitle>Supprimer le livreur</AlertDialogTitle>
                            <AlertDialogDescription>
                              Êtes-vous sûr de vouloir supprimer le livreur "{deliverer.name}" ?
                              Cette action est irréversible.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Annuler</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteDeliverer(deliverer.id)}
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
        </main>
      </div>
      
      {/* Formulaire complet de création */}
      {showFullCreationForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-h-[90vh] overflow-y-auto">
            <DelivererCreationForm
              onSuccess={() => {
                setShowFullCreationForm(false);
                fetchDeliverers();
              }}
              onCancel={() => setShowFullCreationForm(false)}
            />
          </div>
        </div>
      )}

      {/* Dialog pour voir les détails */}
      <Dialog open={isViewingDeliverer} onOpenChange={setIsViewingDeliverer}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Détails du livreur</DialogTitle>
          </DialogHeader>
          {selectedDeliverer && (
            <div className="space-y-4">
              <div className="text-center">
                <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto">
                  <Truck className="h-10 w-10 text-orange-600" />
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-500">Nom</label>
                  <p className="font-semibold">{selectedDeliverer.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Téléphone</label>
                  <p>{selectedDeliverer.phone}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Zone</label>
                  <p>{selectedDeliverer.zone}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Véhicule</label>
                  <p>{selectedDeliverer.vehicle}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Note</label>
                  <p className="flex items-center">
                    <Star className="h-4 w-4 mr-1 text-yellow-500" />
                    {selectedDeliverer.rating}/5
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Livraisons</label>
                  <p className="font-semibold">{selectedDeliverer.deliveries_count} livraisons</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Statut</label>
                  <div className="mt-1">
                    <Badge variant={getStatusColor(selectedDeliverer.status)}>
                      {getStatusText(selectedDeliverer.status)}
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="flex justify-end">
                <Button onClick={() => setIsViewingDeliverer(false)}>
                  Fermer
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog pour modifier */}
      <Dialog open={isEditingDeliverer} onOpenChange={(open) => {
        setIsEditingDeliverer(open);
        if (!open) resetForm();
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Modifier le livreur</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="editDelivererName">Nom complet</Label>
              <Input 
                id="editDelivererName" 
                placeholder="Ex: Ahmed Kone"
                value={delivererForm.name}
                onChange={(e) => setDelivererForm(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="editDelivererPhone">Téléphone</Label>
              <Input 
                id="editDelivererPhone" 
                placeholder="Ex: +225 07 12 34 56 78"
                value={delivererForm.phone}
                onChange={(e) => setDelivererForm(prev => ({ ...prev, phone: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="editDelivererWhatsApp">WhatsApp</Label>
              <Input 
                id="editDelivererWhatsApp" 
                placeholder="Ex: +225 07 12 34 56 78"
                value={delivererForm.whatsapp_number}
                onChange={(e) => setDelivererForm(prev => ({ ...prev, whatsapp_number: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="editDelivererZone">Zone</Label>
              <Select value={delivererForm.zone} onValueChange={(value) => setDelivererForm(prev => ({ ...prev, zone: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner une zone" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="Centre-ville">Centre-ville</SelectItem>
                  <SelectItem value="Plateau">Plateau</SelectItem>
                  <SelectItem value="Marcory">Marcory</SelectItem>
                  <SelectItem value="Treichville">Treichville</SelectItem>
                  <SelectItem value="Yopougon">Yopougon</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="editDelivererVehicle">Véhicule</Label>
              <Select value={delivererForm.vehicle} onValueChange={(value) => setDelivererForm(prev => ({ ...prev, vehicle: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un véhicule" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="Moto">Moto</SelectItem>
                  <SelectItem value="Voiture">Voiture</SelectItem>
                  <SelectItem value="Scooter">Scooter</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button 
                variant="outline" 
                onClick={() => setIsEditingDeliverer(false)}
              >
                Annuler
              </Button>
              <Button onClick={handleEditDeliverer}>
                Modifier
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDelivery;
