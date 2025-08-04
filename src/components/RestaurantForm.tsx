
import React, { useState, useEffect, useCallback } from 'react';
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
import { ImageUpload } from './ImageUpload';
import { ChangeCredentials } from './ChangeCredentials';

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
  image_url: string | null;
  owner_id: string | null;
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
  
  // État stable pour le formulaire avec valeurs par défaut assurées
  const [formData, setFormData] = useState(() => ({
    // Restaurant info
    name: restaurant?.name || '',
    address: restaurant?.address || '',
    phone: restaurant?.phone || '',
    email: restaurant?.email || '',
    description: restaurant?.description || '',
    category_id: restaurant?.category_id || '',
    delivery_fee: restaurant?.delivery_fee?.toString() || '2500',
    minimum_order: restaurant?.minimum_order?.toString() || '15000',
    delivery_time: restaurant?.delivery_time?.toString() || '30',
    image_url: restaurant?.image_url || '',
    
    // Owner info (seulement pour les nouveaux restaurants)
    owner_first_name: '',
    owner_last_name: '',
    owner_phone: '',
    owner_username: '',
    owner_password: '',
  }));

  // Gestionnaires d'événements mémorisés
  const handleInputChange = useCallback((field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleImageChange = useCallback((imageUrl: string) => {
    console.log('Image URL changed:', imageUrl);
    setFormData(prev => ({ ...prev, image_url: imageUrl }));
  }, []);

  const generateCredentials = useCallback(() => {
    if (!formData.owner_first_name || !formData.owner_last_name) {
      toast({
        title: "Erreur",
        description: "Veuillez d'abord saisir le prénom et le nom",
        variant: "destructive",
      });
      return;
    }

    const username = generateUsername(formData.owner_first_name, formData.owner_last_name);
    const password = generatePassword();
    
    setFormData(prev => ({
      ...prev,
      owner_username: username,
      owner_password: password
    }));
  }, [formData.owner_first_name, formData.owner_last_name, toast]);

  const copyToClipboard = useCallback((text: string, type: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copié",
      description: `${type} copié dans le presse-papiers`,
    });
  }, [toast]);

  // Validation améliorée avec vérification des champs numériques
  const validateForm = useCallback(() => {
    const errors: string[] = [];

    // Validation des champs texte obligatoires
    if (!formData.name.trim()) {
      errors.push('Le nom du restaurant est requis');
    }

    if (!formData.address.trim()) {
      errors.push('L\'adresse est requise');
    }

    if (!formData.category_id && !isEditing) {
      errors.push('Veuillez sélectionner une catégorie');
    }

    if (!isEditing) {
      if (!formData.owner_first_name.trim()) {
        errors.push('Le prénom du propriétaire est requis');
      }
      if (!formData.owner_last_name.trim()) {
        errors.push('Le nom du propriétaire est requis');
      }
      if (!formData.owner_username.trim()) {
        errors.push('Le nom d\'utilisateur est requis');
      }
      if (!formData.owner_password.trim()) {
        errors.push('Le mot de passe est requis');
      }
    }

    // Validation renforcée des champs numériques
    console.log('Validating numeric fields:', {
      delivery_fee: formData.delivery_fee,
      minimum_order: formData.minimum_order,
      delivery_time: formData.delivery_time
    });

    // Frais de livraison
    const deliveryFeeStr = formData.delivery_fee?.toString().trim() || '2500';
    const deliveryFee = parseFloat(deliveryFeeStr);
    if (!deliveryFeeStr || isNaN(deliveryFee) || deliveryFee < 0) {
      errors.push(`Les frais de livraison doivent être un nombre positif (reçu: "${deliveryFeeStr}")`);
    }

    // Commande minimum
    const minimumOrderStr = formData.minimum_order?.toString().trim() || '15000';
    const minimumOrder = parseFloat(minimumOrderStr);
    if (!minimumOrderStr || isNaN(minimumOrder) || minimumOrder < 0) {
      errors.push(`La commande minimum doit être un nombre positif (reçu: "${minimumOrderStr}")`);
    }

    // Temps de livraison
    const deliveryTimeStr = formData.delivery_time?.toString().trim() || '30';
    const deliveryTime = parseInt(deliveryTimeStr);
    if (!deliveryTimeStr || isNaN(deliveryTime) || deliveryTime < 0) {
      errors.push(`Le temps de livraison doit être un nombre positif (reçu: "${deliveryTimeStr}")`);
    }

    if (errors.length > 0) {
      console.log('Validation errors found:', errors);
    }

    return errors;
  }, [formData, isEditing]);

  // Fonction pour assurer des valeurs numériques valides
  const ensureNumericValues = useCallback(() => {
    const deliveryFee = parseFloat(formData.delivery_fee || '2500');
    const minimumOrder = parseFloat(formData.minimum_order || '15000');
    const deliveryTime = parseInt(formData.delivery_time || '30');

    return {
      delivery_fee: isNaN(deliveryFee) ? 2500 : deliveryFee,
      minimum_order: isNaN(minimumOrder) ? 15000 : minimumOrder,
      delivery_time: isNaN(deliveryTime) ? 30 : deliveryTime,
    };
  }, [formData.delivery_fee, formData.minimum_order, formData.delivery_time]);

  // Chargement des catégories
  useEffect(() => {
    if (availableCategories.length === 0) {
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
          toast({
            title: "Erreur",
            description: "Impossible de charger les catégories",
            variant: "destructive",
          });
        }
      };
      fetchCategories();
    }
  }, [availableCategories.length, toast]);

  // Mise à jour du formulaire lors de l'édition
  useEffect(() => {
    if (isEditing && restaurant && open) {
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
        image_url: restaurant.image_url || '',
      }));
    } else if (!isEditing && open) {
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
        image_url: '',
        owner_first_name: '',
        owner_last_name: '',
        owner_phone: '',
        owner_username: '',
        owner_password: '',
      });
    }
  }, [isEditing, restaurant, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('=== FORM SUBMISSION START ===');
    console.log('Form data before validation:', formData);

    // Validation renforcée
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      console.log('Validation failed:', validationErrors);
      toast({
        title: "Erreur de validation",
        description: validationErrors.join(', '),
        variant: "destructive",
      });
      return;
    }

    // Assurer des valeurs numériques valides
    const numericValues = ensureNumericValues();
    console.log('Numeric values ensured:', numericValues);

    setLoading(true);

    try {
      if (isEditing && restaurant) {
        // Mise à jour du restaurant existant
        const { error: restaurantError } = await supabase
          .from('restaurants')
          .update({
            name: formData.name.trim(),
            address: formData.address.trim(),
            phone: formData.phone.trim() || null,
            email: formData.email.trim() || null,
            description: formData.description.trim() || null,
            category_id: formData.category_id || null,
            delivery_fee: numericValues.delivery_fee,
            minimum_order: numericValues.minimum_order,
            delivery_time: numericValues.delivery_time,
            image_url: formData.image_url || null,
          })
          .eq('id', restaurant.id);

        if (restaurantError) throw restaurantError;

        toast({
          title: "Succès",
          description: "Restaurant mis à jour avec succès",
        });
      } else {
        // Préparation des données avec validation renforcée
        const requestPayload = {
          // Restaurant data
          name: formData.name.trim(),
          category_id: formData.category_id,
          address: formData.address.trim(),
          phone: formData.phone.trim() || undefined,
          email: formData.email.trim() || undefined,
          description: formData.description.trim() || undefined,
          image_url: formData.image_url || undefined,
          delivery_fee: numericValues.delivery_fee,
          minimum_order: numericValues.minimum_order,
          delivery_time: numericValues.delivery_time,
          
          // Owner data
          owner_username: formData.owner_username.trim(),
          owner_password: formData.owner_password.trim(),
          owner_first_name: formData.owner_first_name.trim(),
          owner_last_name: formData.owner_last_name.trim(),
          owner_phone: formData.owner_phone.trim() || undefined,
        };

        console.log('=== CALLING EDGE FUNCTION ===');
        console.log('Request payload:', requestPayload);
        
        const { data: result, error } = await supabase.functions.invoke('create-restaurant-with-owner', {
          body: requestPayload
        });

        console.log('=== EDGE FUNCTION RESPONSE ===');
        console.log('Result:', result);
        console.log('Error:', error);

        if (error) {
          console.error('Function invocation error:', error);
          throw new Error(`Erreur de communication: ${error.message}`);
        }

        if (!result?.success) {
          console.error('Function returned error:', result);
          throw new Error(result?.error || 'Erreur inconnue lors de la création');
        }

        console.log('Restaurant and owner created successfully:', result);
        
        toast({
          title: "Succès",
          description: `Restaurant créé avec succès ! Identifiants : ${result.owner.username} / ${result.owner.temporary_password}`,
          duration: 8000,
        });
      }

      // Callbacks
      onSubmit?.(formData);
      onSuccess?.();
      onClose?.();
    } catch (error: any) {
      console.error('=== FORM SUBMISSION ERROR ===');
      console.error('Error details:', error);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      
      toast({
        title: "Erreur",
        description: error.message || "Impossible de sauvegarder le restaurant",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      console.log('=== FORM SUBMISSION END ===');
    }
  };

  const FormContent = () => (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Informations du restaurant */}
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
              <Label htmlFor="category">Catégorie *</Label>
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

            <div>
              <Label>Image du restaurant</Label>
              <ImageUpload
                value={formData.image_url}
                onChange={handleImageChange}
                placeholder="Téléchargez une image du restaurant"
                bucketName="restaurant-images"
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
                  min="0"
                  step="100"
                  placeholder="2500"
                />
              </div>
              <div>
                <Label htmlFor="minimum_order">Commande min (FCFA)</Label>
                <Input
                  id="minimum_order"
                  type="number"
                  value={formData.minimum_order}
                  onChange={(e) => handleInputChange('minimum_order', e.target.value)}
                  min="0"
                  step="100"
                  placeholder="15000"
                />
              </div>
              <div>
                <Label htmlFor="delivery_time">Temps livraison (min)</Label>
                <Input
                  id="delivery_time"
                  type="number"
                  value={formData.delivery_time}
                  onChange={(e) => handleInputChange('delivery_time', e.target.value)}
                  min="0"
                  step="5"
                  placeholder="30"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Informations du propriétaire - Pour nouveaux restaurants ou gestion des identifiants pour édition */}
        {!isEditing ? (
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
                      onChange={(e) => handleInputChange('owner_password', e.target.value)}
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
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Gestion des identifiants</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  Modifiez les identifiants de connexion du propriétaire du restaurant
                </p>
                {restaurant?.owner_id && (
                  <ChangeCredentials 
                    userId={restaurant.owner_id}
                    onSuccess={() => {
                      toast({
                        title: "Succès",
                        description: "Identifiants mis à jour avec succès",
                      });
                    }}
                  />
                )}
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

  // Si open est défini, rendre comme dialog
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

  // Sinon rendre normalement
  return <FormContent />;
};
