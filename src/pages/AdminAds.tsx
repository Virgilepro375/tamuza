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
import { useAdvertisements, Advertisement } from '@/hooks/useAdvertisements';
import {
  Megaphone,
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  Calendar,
  Upload,
  Loader2
} from 'lucide-react';

const AdminAds = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddingAd, setIsAddingAd] = useState(false);
  const [isEditingAd, setIsEditingAd] = useState(false);
  const [isViewingAd, setIsViewingAd] = useState(false);
  const [selectedAd, setSelectedAd] = useState<Advertisement | null>(null);
  const [adForm, setAdForm] = useState({
    title: '',
    restaurant_name: '',
    budget: '',
    start_date: '',
    end_date: '',
    description: '',
    image: null as File | null
  });
  const [adImagePreview, setAdImagePreview] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);

  const { advertisements, isLoading, addAdvertisement, updateAdvertisement, deleteAdvertisement, uploadAdvertisementImage } = useAdvertisements();

  const filteredAds = advertisements.filter(ad =>
    ad.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ad.restaurant_name.toLowerCase().includes(searchTerm.toLowerCase())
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

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAdForm(prev => ({ ...prev, image: file }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setAdImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddAd = async () => {
    if (!adForm.title.trim() || !adForm.restaurant_name.trim()) return;

    try {
      setIsUploading(true);
      let image_url = '';

      if (adForm.image) {
        const tempId = Date.now().toString();
        image_url = await uploadAdvertisementImage(adForm.image, tempId);
      }

      await addAdvertisement({
        title: adForm.title,
        restaurant_name: adForm.restaurant_name,
        status: 'scheduled',
        start_date: adForm.start_date,
        end_date: adForm.end_date,
        budget: adForm.budget,
        description: adForm.description || undefined,
        image_url: image_url || undefined
      });

      resetForm();
      setIsAddingAd(false);
    } catch (error) {
      console.error('Erreur lors de l\'ajout:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleEditAd = async () => {
    if (!selectedAd || !adForm.title.trim()) return;

    try {
      setIsUploading(true);
      let image_url = selectedAd.image_url;

      if (adForm.image) {
        image_url = await uploadAdvertisementImage(adForm.image, selectedAd.id);
      }

      await updateAdvertisement(selectedAd.id, {
        title: adForm.title,
        restaurant_name: adForm.restaurant_name,
        budget: adForm.budget,
        start_date: adForm.start_date,
        end_date: adForm.end_date,
        description: adForm.description || undefined,
        image_url: image_url || undefined
      });

      resetForm();
      setIsEditingAd(false);
      setSelectedAd(null);
    } catch (error) {
      console.error('Erreur lors de la modification:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleToggleStatus = async (adId: string) => {
    const ad = advertisements.find(a => a.id === adId);
    if (!ad) return;

    let newStatus: 'active' | 'scheduled' | 'expired';
    if (ad.status === 'active') newStatus = 'expired';
    else if (ad.status === 'scheduled') newStatus = 'active';
    else newStatus = 'scheduled';

    await updateAdvertisement(adId, { status: newStatus });
  };

  const handleDeleteAd = async (adId: string) => {
    await deleteAdvertisement(adId);
  };

  const handleViewAd = (ad: Advertisement) => {
    setSelectedAd(ad);
    setIsViewingAd(true);
  };

  const handleEditClick = (ad: Advertisement) => {
    setSelectedAd(ad);
    setAdForm({
      title: ad.title,
      restaurant_name: ad.restaurant_name,
      budget: ad.budget,
      start_date: ad.start_date,
      end_date: ad.end_date,
      description: ad.description || '',
      image: null
    });
    setAdImagePreview(ad.image_url || '');
    setIsEditingAd(true);
  };

  const resetForm = () => {
    setAdForm({
      title: '',
      restaurant_name: '',
      budget: '',
      start_date: '',
      end_date: '',
      description: '',
      image: null
    });
    setAdImagePreview('');
    setSelectedAd(null);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <AdminSidebar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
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
              <h1 className="text-2xl font-bold text-gray-900">Gestion des publicités</h1>
              <Dialog open={isAddingAd} onOpenChange={(open) => {
                setIsAddingAd(open);
                if (!open) resetForm();
              }}>
                <DialogTrigger asChild>
                  <Button className="bg-delivery-orange hover:bg-delivery-orange-hover">
                    <Plus className="h-4 w-4 mr-2" />
                    Nouvelle publicité
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Ajouter une publicité</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="adTitle">Titre</Label>
                      <Input 
                        id="adTitle" 
                        placeholder="Ex: Promotion Pizza"
                        value={adForm.title}
                        onChange={(e) => setAdForm(prev => ({ ...prev, title: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="adRestaurant">Restaurant</Label>
                      <Input 
                        id="adRestaurant" 
                        placeholder="Nom du restaurant"
                        value={adForm.restaurant_name}
                        onChange={(e) => setAdForm(prev => ({ ...prev, restaurant_name: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="adBudget">Budget</Label>
                      <Input 
                        id="adBudget" 
                        placeholder="Ex: 50000 FCFA"
                        value={adForm.budget}
                        onChange={(e) => setAdForm(prev => ({ ...prev, budget: e.target.value }))}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label htmlFor="startDate">Date début</Label>
                        <Input 
                          id="startDate" 
                          type="date"
                          value={adForm.start_date}
                          onChange={(e) => setAdForm(prev => ({ ...prev, start_date: e.target.value }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="endDate">Date fin</Label>
                        <Input 
                          id="endDate" 
                          type="date"
                          value={adForm.end_date}
                          onChange={(e) => setAdForm(prev => ({ ...prev, end_date: e.target.value }))}
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="adDescription">Description</Label>
                      <Textarea 
                        id="adDescription" 
                        placeholder="Description de la publicité"
                        value={adForm.description}
                        onChange={(e) => setAdForm(prev => ({ ...prev, description: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="adImage">Image</Label>
                      <div className="mt-2">
                        <input
                          id="adImage"
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => document.getElementById('adImage')?.click()}
                          className="w-full"
                          disabled={isUploading}
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Choisir une image
                        </Button>
                      </div>
                      {adImagePreview && (
                        <div className="mt-2">
                          <img
                            src={adImagePreview}
                            alt="Aperçu"
                            className="w-20 h-20 object-cover rounded-lg"
                          />
                        </div>
                      )}
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="outline" 
                        onClick={() => setIsAddingAd(false)}
                        disabled={isUploading}
                      >
                        Annuler
                      </Button>
                      <Button onClick={handleAddAd} disabled={isUploading}>
                        {isUploading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                        Ajouter
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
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
                        {ad.image_url ? (
                          <img src={ad.image_url} alt={ad.title} className="w-full h-full object-cover rounded-lg" />
                        ) : (
                          <Megaphone className="h-6 w-6 text-gray-600" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold">{ad.title}</h3>
                        <p className="text-sm text-gray-600">{ad.restaurant_name}</p>
                        <div className="flex items-center text-xs text-gray-500 mt-1">
                          <Calendar className="h-3 w-3 mr-1" />
                          {ad.start_date} - {ad.end_date}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="text-right">
                        <p className="text-sm font-medium">{ad.budget}</p>
                        <Button
                          variant={ad.status === 'active' ? "default" : ad.status === 'scheduled' ? "secondary" : "destructive"}
                          size="sm"
                          onClick={() => handleToggleStatus(ad.id)}
                          className="mt-1"
                        >
                          {getStatusText(ad.status)}
                        </Button>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleViewAd(ad)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleEditClick(ad)}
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
                            <AlertDialogTitle>Supprimer la publicité</AlertDialogTitle>
                            <AlertDialogDescription>
                              Êtes-vous sûr de vouloir supprimer la publicité "{ad.title}" ?
                              Cette action est irréversible.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Annuler</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteAd(ad.id)}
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

      {/* Dialog pour voir les détails */}
      <Dialog open={isViewingAd} onOpenChange={setIsViewingAd}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Détails de la publicité</DialogTitle>
          </DialogHeader>
          {selectedAd && (
            <div className="space-y-4">
              {selectedAd.image_url && (
                <div className="text-center">
                  <img
                    src={selectedAd.image_url}
                    alt={selectedAd.title}
                    className="w-32 h-32 object-cover rounded-lg mx-auto"
                  />
                </div>
              )}
              <div className="space-y-2">
                <div>
                  <Label>Titre</Label>
                  <p className="font-semibold">{selectedAd.title}</p>
                </div>
                <div>
                  <Label>Restaurant</Label>
                  <p>{selectedAd.restaurant_name}</p>
                </div>
                <div>
                  <Label>Budget</Label>
                  <p>{selectedAd.budget}</p>
                </div>
                <div>
                  <Label>Période</Label>
                  <p>{selectedAd.start_date} - {selectedAd.end_date}</p>
                </div>
                {selectedAd.description && (
                  <div>
                    <Label>Description</Label>
                    <p>{selectedAd.description}</p>
                  </div>
                )}
                <div>
                  <Label>Statut</Label>
                  <Badge variant={getStatusColor(selectedAd.status)}>
                    {getStatusText(selectedAd.status)}
                  </Badge>
                </div>
              </div>
              <div className="flex justify-end">
                <Button onClick={() => setIsViewingAd(false)}>
                  Fermer
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog pour modifier */}
      <Dialog open={isEditingAd} onOpenChange={(open) => {
        setIsEditingAd(open);
        if (!open) resetForm();
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Modifier la publicité</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="editAdTitle">Titre</Label>
              <Input 
                id="editAdTitle" 
                placeholder="Ex: Promotion Pizza"
                value={adForm.title}
                onChange={(e) => setAdForm(prev => ({ ...prev, title: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="editAdRestaurant">Restaurant</Label>
              <Input 
                id="editAdRestaurant" 
                placeholder="Nom du restaurant"
                value={adForm.restaurant_name}
                onChange={(e) => setAdForm(prev => ({ ...prev, restaurant_name: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="editAdBudget">Budget</Label>
              <Input 
                id="editAdBudget" 
                placeholder="Ex: 50000 FCFA"
                value={adForm.budget}
                onChange={(e) => setAdForm(prev => ({ ...prev, budget: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="editStartDate">Date début</Label>
                <Input 
                  id="editStartDate" 
                  type="date"
                  value={adForm.start_date}
                  onChange={(e) => setAdForm(prev => ({ ...prev, start_date: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="editEndDate">Date fin</Label>
                <Input 
                  id="editEndDate" 
                  type="date"
                  value={adForm.end_date}
                  onChange={(e) => setAdForm(prev => ({ ...prev, end_date: e.target.value }))}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="editAdDescription">Description</Label>
              <Textarea 
                id="editAdDescription" 
                placeholder="Description de la publicité"
                value={adForm.description}
                onChange={(e) => setAdForm(prev => ({ ...prev, description: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="editAdImage">Image</Label>
              <div className="mt-2">
                <input
                  id="editAdImage"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('editAdImage')?.click()}
                  className="w-full"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Choisir une image
                </Button>
              </div>
              {adImagePreview && (
                <div className="mt-2">
                  <img
                    src={adImagePreview}
                    alt="Aperçu"
                    className="w-20 h-20 object-cover rounded-lg"
                  />
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <Button 
                variant="outline" 
                onClick={() => setIsEditingAd(false)}
                disabled={isUploading}
              >
                Annuler
              </Button>
              <Button onClick={handleEditAd} disabled={isUploading}>
                {isUploading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Modifier
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminAds;
