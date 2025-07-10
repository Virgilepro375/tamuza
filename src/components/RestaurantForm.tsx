
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { generatePassword, generateUsername } from '@/utils/passwordGenerator';
import { Copy, RefreshCw } from 'lucide-react';

interface Category {
  id: string;
  name: string;
}

interface Restaurant {
  id: string;
  name: string;
  address: string;
  phone: string | null;
  email: string | null;
  description: string | null;
  category_id: string;
  delivery_fee: number;
  minimum_order: number;
  delivery_time: number;
  is_open: boolean;
}

interface RestaurantFormProps {
  open?: boolean;
  onClose?: () => void;
  onSubmit?: (data: any) => void;
  restaurant?: Restaurant | null;
  isEditing?: boolean;
  categories?: Category[];
  onSuccess?: () => void;
}

export const RestaurantForm = ({ 
  open = false, 
  onClose, 
  onSubmit, 
  restaurant, 
  isEditing = false, 
  categories = [], 
  onSuccess 
}: RestaurantFormProps) => {
  const [loading, setLoading] = useState(false);
  const [availableCategories, setAvailableCategories] = useState<Category[]>(categories);
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    // Restaurant info
    name: '',
    address: '',
    phone: '',
    email: '',
    description: '',
    category_id: '',
    delivery_fee: '2500', // Changé pour FCFA
    minimum_order: '15000', // Changé pour FCFA
    delivery_time: '30',
    
    // Owner info
    owner_first_name: '',
    owner_last_name: '',
    owner_phone: '',
    owner_username: '',
    owner_password: '',
  });

  // Fetch categories if not provided
  useEffect(() => {
    if (availableCategories.length === 0) {
      fetchCategories();
    }
  }, []);

  // Pre-fill form when editing
  useEffect(() => {
    if (isEditing && restaurant) {
      setFormData(prev => ({
        ...prev,
        name: restaurant.name || '',
        address: restaurant.address || '',
        phone: restaurant.phone || '',
        email: restaurant.email || '',
        description: restaurant.description || '',
        category_id: restaurant.category_id || '',
        delivery_fee: restaurant.delivery_fee?.toString() || '2500',
        minimum_order: restaurant.minimum_order?.toString() || '15000',
        delivery_time: restaurant.delivery_time?.toString() || '30',
      }));
    } else if (!isEditing) {
      // Reset form for new restaurant
      setFormData({
        name: '',
        address: '',
        phone: '',
        email: '',
        description: '',
        category_id: '',
        delivery_fee: '2500',
        minimum_order: '15000',
        delivery_time: '30',
        owner_first_name: '',
        owner_last_name: '',
        owner_phone: '',
        owner_username: '',
        owner_password: '',
      });
    }
  }, [isEditing, restaurant, open]);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('id, name')
        .order('name');

      if (error) throw error;
      setAvailableCategories(data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const generateCredentials = () => {
    const username = generateUsername(formData.owner_first_name, formData.owner_last_name);
    const password = generatePassword();
    
    setFormData(prev => ({
      ...prev,
      owner_username: username,
      owner_password: password
    }));
  };

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copié",
      description: `${type} copié dans le presse-papiers`,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.address) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs obligatoires",
        variant: "destructive",
      });
      return;
    }

    if (!isEditing && (!formData.owner_first_name || !formData.owner_last_name)) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir les informations du propriétaire",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      if (isEditing && restaurant) {
        // Update existing restaurant
        const { error: restaurantError } = await supabase
          .from('restaurants')
          .update({
            name: formData.name,
            address: formData.address,
            phone: formData.phone,
            email: formData.email,
            description: formData.description,
            category_id: formData.category_id || null,
            delivery_fee: parseFloat(formData.delivery_fee),
            minimum_order: parseFloat(formData.minimum_order),
            delivery_time: parseInt(formData.delivery_time),
          })
          .eq('id', restaurant.id);

        if (restaurantError) throw restaurantError;

        toast({
          title: "Succès",
          description: "Restaurant mis à jour avec succès",
        });
      } else {
        // Create new restaurant with owner using edge function
        console.log('Calling create-restaurant-with-owner function...');
        
        const { data: result, error } = await supabase.functions.invoke('create-restaurant-with-owner', {
          body: {
            // Restaurant data
            name: formData.name,
            category_id: formData.category_id,
            address: formData.address,
            phone: formData.phone || undefined,
            email: formData.email || undefined,
            description: formData.description || undefined,
            delivery_fee: parseFloat(formData.delivery_fee),
            minimum_order: parseFloat(formData.minimum_order),
            delivery_time: parseInt(formData.delivery_time),
            
            // Owner data
            owner_username: formData.owner_username,
            owner_password: formData.owner_password,
            owner_first_name: formData.owner_first_name,
            owner_last_name: formData.owner_last_name,
            owner_phone: formData.owner_phone || undefined,
          }
        });

        if (error) {
          console.error('Function error:', error);
          throw error;
        }

        if (!result.success) {
          throw new Error(result.error || 'Erreur inconnue');
        }

        console.log('Restaurant and owner created successfully:', result);
        
        toast({
          title: "Succès",
          description: `Restaurant créé avec succès ! 
          Identifiants : ${result.owner.username}
          Mot de passe : ${result.owner.temporary_password}`,
          duration: 8000,
        });
      }

      // Call callbacks
      onSubmit?.(formData);
      onSuccess?.();
      onClose?.();
    } catch (error) {
      console.error('Error saving restaurant:', error);
      toast({
        title: "Erreur",
        description: error.message || "Impossible de sauvegarder le restaurant",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const FormContent = () => (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Restaurant Information */}
        <Card>
          <CardHeader>
            <CardTitle>Informations du restaurant</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="name">Nom du restaurant *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Ex: Pizza Palace"
                required
              />
            </div>

            <div>
              <Label htmlFor="address">Adresse *</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                placeholder="Ex: 123 Rue de la Paix, Libreville"
                required
              />
            </div>

            <div>
              <Label htmlFor="phone">Téléphone</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                placeholder="Ex: 067 203 9338"
              />
            </div>

            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="Ex: contact@pizzapalace.ga"
              />
            </div>

            <div>
              <Label htmlFor="category">Catégorie</Label>
              <Select value={formData.category_id} onValueChange={(value) => handleInputChange('category_id', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner une catégorie" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  {availableCategories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Décrivez votre restaurant..."
                rows={3}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="delivery_fee">Frais de livraison (FCFA)</Label>
                <Input
                  id="delivery_fee"
                  type="number"
                  value={formData.delivery_fee}
                  onChange={(e) => handleInputChange('delivery_fee', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="minimum_order">Commande min (FCFA)</Label>
                <Input
                  id="minimum_order"
                  type="number"
                  value={formData.minimum_order}
                  onChange={(e) => handleInputChange('minimum_order', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="delivery_time">Temps livraison (min)</Label>
                <Input
                  id="delivery_time"
                  type="number"
                  value={formData.delivery_time}
                  onChange={(e) => handleInputChange('delivery_time', e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Owner Information - Only for new restaurants */}
        {!isEditing && (
          <Card>
            <CardHeader>
              <CardTitle>Propriétaire/Manager</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="owner_first_name">Prénom *</Label>
                <Input
                  id="owner_first_name"
                  value={formData.owner_first_name}
                  onChange={(e) => handleInputChange('owner_first_name', e.target.value)}
                  placeholder="Ex: Jean"
                  required
                />
              </div>

              <div>
                <Label htmlFor="owner_last_name">Nom *</Label>
                <Input
                  id="owner_last_name"
                  value={formData.owner_last_name}
                  onChange={(e) => handleInputChange('owner_last_name', e.target.value)}
                  placeholder="Ex: Dupont"
                  required
                />
              </div>

              <div>
                <Label htmlFor="owner_phone">Téléphone</Label>
                <Input
                  id="owner_phone"
                  value={formData.owner_phone}
                  onChange={(e) => handleInputChange('owner_phone', e.target.value)}
                  placeholder="Ex: 067 123 456"
                />
              </div>

              <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <Label>Identifiants de connexion</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={generateCredentials}
                    disabled={!formData.owner_first_name || !formData.owner_last_name}
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Générer
                  </Button>
                </div>

                <div>
                  <Label htmlFor="owner_username">Nom d'utilisateur</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="owner_username"
                      value={formData.owner_username}
                      onChange={(e) => handleInputChange('owner_username', e.target.value)}
                      placeholder="Nom d'utilisateur généré"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(formData.owner_username, 'Nom d\'utilisateur')}
                      disabled={!formData.owner_username}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div>
                  <Label htmlFor="owner_password">Mot de passe</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="owner_password"
                      type="text"
                      value={formData.owner_password}
                      onChange={(e) => handleInputChange('owner_password', e.target.value)}
                      placeholder="Mot de passe généré"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(formData.owner_password, 'Mot de passe')}
                      disabled={!formData.owner_password}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <p className="text-sm text-gray-600">
                  Ces identifiants pourront être modifiés dans les paramètres du restaurant
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="flex justify-end gap-2">
        {onClose && (
          <Button type="button" variant="outline" onClick={onClose}>
            Annuler
          </Button>
        )}
        <Button type="submit" disabled={loading} className="bg-delivery-orange hover:bg-delivery-orange-hover">
          {loading ? (isEditing ? 'Mise à jour...' : 'Création en cours...') : (isEditing ? 'Mettre à jour' : 'Créer le restaurant')}
        </Button>
      </div>
    </form>
  );

  // If open prop is provided, render as dialog
  if (open !== undefined) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {isEditing ? 'Modifier le restaurant' : 'Créer un nouveau restaurant'}
            </DialogTitle>
          </DialogHeader>
          <FormContent />
        </DialogContent>
      </Dialog>
    );
  }

  // Otherwise render normally
  return <FormContent />;
};
