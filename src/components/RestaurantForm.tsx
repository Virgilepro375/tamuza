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
    delivery_fee: '2.50',
    minimum_order: '15.00',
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
        delivery_fee: restaurant.delivery_fee?.toString() || '2.50',
        minimum_order: restaurant.minimum_order?.toString() || '15.00',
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
        delivery_fee: '2.50',
        minimum_order: '15.00',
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
        // Create new restaurant with owner
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: formData.email || `${formData.owner_username}@temp.com`,
          password: formData.owner_password,
          options: {
            data: {
              username: formData.owner_username,
              first_name: formData.owner_first_name,
              last_name: formData.owner_last_name,
              phone: formData.owner_phone,
              user_type: 'restaurant_owner'
            }
          }
        });

        if (authError) throw authError;
        
        // Create the restaurant
        const { error: restaurantError } = await supabase
          .from('restaurants')
          .insert([{
            name: formData.name,
            address: formData.address,
            phone: formData.phone,
            email: formData.email,
            description: formData.description,
            category_id: formData.category_id || null,
            delivery_fee: parseFloat(formData.delivery_fee),
            minimum_order: parseFloat(formData.minimum_order),
            delivery_time: parseInt(formData.delivery_time),
            owner_id: authData.user?.id,
            is_open: true
          }]);

        if (restaurantError) throw restaurantError;

        toast({
          title: "Succès",
          description: "Restaurant créé avec succès",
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
        description: "Impossible de sauvegarder le restaurant",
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
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Ex: Pizza Palace"
                required
              />
            </div>

            <div>
              <Label htmlFor="address">Adresse *</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                placeholder="Ex: 123 Rue de la Paix, Paris"
                required
              />
            </div>

            <div>
              <Label htmlFor="phone">Téléphone</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="Ex: 01 23 45 67 89"
              />
            </div>

            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="Ex: contact@pizzapalace.fr"
              />
            </div>

            <div>
              <Label htmlFor="category">Catégorie</Label>
              <Select value={formData.category_id} onValueChange={(value) => setFormData(prev => ({ ...prev, category_id: value }))}>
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
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Décrivez votre restaurant..."
                rows={3}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="delivery_fee">Frais de livraison (€)</Label>
                <Input
                  id="delivery_fee"
                  type="number"
                  step="0.01"
                  value={formData.delivery_fee}
                  onChange={(e) => setFormData(prev => ({ ...prev, delivery_fee: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="minimum_order">Commande min (€)</Label>
                <Input
                  id="minimum_order"
                  type="number"
                  step="0.01"
                  value={formData.minimum_order}
                  onChange={(e) => setFormData(prev => ({ ...prev, minimum_order: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="delivery_time">Temps livraison (min)</Label>
                <Input
                  id="delivery_time"
                  type="number"
                  value={formData.delivery_time}
                  onChange={(e) => setFormData(prev => ({ ...prev, delivery_time: e.target.value }))}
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
                  onChange={(e) => setFormData(prev => ({ ...prev, owner_first_name: e.target.value }))}
                  placeholder="Ex: Jean"
                  required
                />
              </div>

              <div>
                <Label htmlFor="owner_last_name">Nom *</Label>
                <Input
                  id="owner_last_name"
                  value={formData.owner_last_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, owner_last_name: e.target.value }))}
                  placeholder="Ex: Dupont"
                  required
                />
              </div>

              <div>
                <Label htmlFor="owner_phone">Téléphone</Label>
                <Input
                  id="owner_phone"
                  value={formData.owner_phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, owner_phone: e.target.value }))}
                  placeholder="Ex: 06 12 34 56 78"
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
                      onChange={(e) => setFormData(prev => ({ ...prev, owner_username: e.target.value }))}
                      placeholder="Nom d'utilisateur généré"
                      readOnly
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
                      onChange={(e) => setFormData(prev => ({ ...prev, owner_password: e.target.value }))}
                      placeholder="Mot de passe généré"
                      readOnly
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
