
import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ImageUpload } from './ImageUpload';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { generatePassword, generateUsername } from '@/utils/passwordGenerator';
import { Copy, RefreshCw } from 'lucide-react';

interface Category {
  id: string;
  name: string;
}

interface SimpleRestaurantFormProps {
  categories: Category[];
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const SimpleRestaurantForm = ({ 
  categories, 
  onSuccess, 
  onCancel 
}: SimpleRestaurantFormProps) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    // Restaurant info
    name: '',
    category_id: '',
    address: '',
    phone: '',
    email: '',
    description: '',
    image_url: '',
    delivery_fee: '2500',
    minimum_order: '15000',
    delivery_time: '30',
    
    // Manager info
    manager_first_name: '',
    manager_last_name: '',
    manager_phone: '',
    manager_username: '',
    manager_password: '',
  });

  const handleInputChange = useCallback((field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleImageChange = useCallback((imageUrl: string) => {
    console.log('Image URL changed:', imageUrl);
    setFormData(prev => ({ ...prev, image_url: imageUrl }));
  }, []);

  const generateCredentials = useCallback(() => {
    if (!formData.manager_first_name || !formData.manager_last_name) {
      toast.error('Veuillez d\'abord saisir le prénom et le nom du manager');
      return;
    }

    const username = generateUsername(formData.manager_first_name, formData.manager_last_name);
    const password = generatePassword();
    
    setFormData(prev => ({
      ...prev,
      manager_username: username,
      manager_password: password
    }));
  }, [formData.manager_first_name, formData.manager_last_name]);

  const copyToClipboard = useCallback((text: string, type: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${type} copié dans le presse-papiers`);
  }, []);

  const validateForm = () => {
    const errors: string[] = [];

    if (!formData.name.trim()) {
      errors.push('Le nom du restaurant est requis');
    }

    if (!formData.address.trim()) {
      errors.push('L\'adresse est requise');
    }

    if (!formData.category_id) {
      errors.push('Veuillez sélectionner une catégorie');
    }

    if (!formData.manager_first_name.trim()) {
      errors.push('Le prénom du manager est requis');
    }

    if (!formData.manager_last_name.trim()) {
      errors.push('Le nom du manager est requis');
    }

    if (!formData.manager_username.trim()) {
      errors.push('Le nom d\'utilisateur est requis');
    }

    if (!formData.manager_password.trim()) {
      errors.push('Le mot de passe est requis');
    }

    // Validation des champs numériques
    const deliveryFee = parseFloat(formData.delivery_fee);
    if (isNaN(deliveryFee) || deliveryFee < 0) {
      errors.push('Les frais de livraison doivent être un nombre positif');
    }

    const minimumOrder = parseFloat(formData.minimum_order);
    if (isNaN(minimumOrder) || minimumOrder < 0) {
      errors.push('La commande minimum doit être un nombre positif');
    }

    const deliveryTime = parseInt(formData.delivery_time);
    if (isNaN(deliveryTime) || deliveryTime < 0) {
      errors.push('Le temps de livraison doit être un nombre positif');
    }

    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('=== SIMPLE FORM SUBMISSION START ===');
    console.log('Form data:', formData);

    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      console.log('Validation failed:', validationErrors);
      toast.error(validationErrors.join(', '));
      return;
    }

    setLoading(true);

    try {
      let managerId: string;
      const managerEmail = `${formData.manager_username}@temp.local`;

      // D'abord, vérifier si l'utilisateur existe déjà
      console.log('Checking if user exists with email:', managerEmail);
      
      // Essayer de créer le compte utilisateur
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: managerEmail,
        password: formData.manager_password,
        options: {
          data: {
            username: formData.manager_username,
            first_name: formData.manager_first_name,
            last_name: formData.manager_last_name,
          }
        }
      });

      if (authError) {
        console.log('Auth error details:', authError);
        
        // Si l'utilisateur existe déjà, essayer de le récupérer
        if (authError.message.includes('User already registered') || authError.message.includes('already registered')) {
          console.log('User already exists, trying to find existing user...');
          
          // Générer un nouveau nom d'utilisateur unique
          const timestamp = Date.now().toString().slice(-4);
          const newUsername = `${formData.manager_username}_${timestamp}`;
          const newEmail = `${newUsername}@temp.local`;
          
          console.log('Trying with new username:', newUsername);
          
          // Essayer avec le nouveau nom d'utilisateur
          const { data: newAuthData, error: newAuthError } = await supabase.auth.signUp({
            email: newEmail,
            password: formData.manager_password,
            options: {
              data: {
                username: newUsername,
                first_name: formData.manager_first_name,
                last_name: formData.manager_last_name,
              }
            }
          });

          if (newAuthError) {
            console.error('Failed to create user with new username:', newAuthError);
            throw new Error(`Erreur lors de la création du compte manager: ${newAuthError.message}`);
          }

          managerId = newAuthData.user?.id;
          if (!managerId) {
            throw new Error('Impossible de récupérer l\'ID du manager');
          }

          // Mettre à jour le nom d'utilisateur dans le formulaire
          setFormData(prev => ({
            ...prev,
            manager_username: newUsername
          }));

          console.log('Created user with new username:', newUsername, 'ID:', managerId);
        } else {
          throw new Error(`Erreur lors de la création du compte manager: ${authError.message}`);
        }
      } else {
        managerId = authData.user?.id;
        if (!managerId) {
          throw new Error('Impossible de récupérer l\'ID du manager');
        }
        console.log('Created new user with ID:', managerId);
      }

      // Étape 2: Créer le profil dans la table profiles
      console.log('Creating profile for manager ID:', managerId);
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: managerId,
          username: formData.manager_username,
          first_name: formData.manager_first_name,
          last_name: formData.manager_last_name,
          phone: formData.manager_phone || null,
          user_type: 'restaurant'
        });

      if (profileError) {
        console.error('Profile error:', profileError);
        // Si le profil existe déjà, on continue quand même
        if (!profileError.message.includes('duplicate key')) {
          throw new Error(`Erreur lors de la création du profil: ${profileError.message}`);
        } else {
          console.log('Profile already exists, continuing...');
        }
      }

      // Étape 3: Créer le restaurant
      console.log('Creating restaurant with owner ID:', managerId);
      const { data: restaurantData, error: restaurantError } = await supabase
        .from('restaurants')
        .insert({
          name: formData.name.trim(),
          category_id: formData.category_id || null,
          address: formData.address.trim(),
          phone: formData.phone.trim() || null,
          email: formData.email.trim() || null,
          description: formData.description.trim() || null,
          image_url: formData.image_url || null,
          delivery_fee: parseFloat(formData.delivery_fee),
          minimum_order: parseFloat(formData.minimum_order),
          delivery_time: parseInt(formData.delivery_time),
          is_open: true,
          owner_id: managerId
        })
        .select();

      if (restaurantError) {
        console.error('Restaurant error:', restaurantError);
        throw new Error(`Erreur lors de la création du restaurant: ${restaurantError.message}`);
      }

      console.log('Restaurant created successfully:', restaurantData);
      
      toast.success(`Restaurant créé avec succès ! Identifiants: ${formData.manager_username} / ${formData.manager_password}`, {
        duration: 8000,
      });
      onSuccess?.();
      
    } catch (error: any) {
      console.error('=== SIMPLE FORM SUBMISSION ERROR ===');
      console.error('Error details:', error);
      
      toast.error(error.message || 'Erreur lors de la création du restaurant');
    } finally {
      setLoading(false);
      console.log('=== SIMPLE FORM SUBMISSION END ===');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-6xl">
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
                placeholder="Ex: +241 01 23 45 67"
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
                  {categories.map((category) => (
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
                  required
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
                  required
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
                  required
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Informations du manager */}
        <Card>
          <CardHeader>
            <CardTitle>Manager du restaurant</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="manager_first_name">Prénom *</Label>
              <Input
                id="manager_first_name"
                value={formData.manager_first_name}
                onChange={(e) => handleInputChange('manager_first_name', e.target.value)}
                placeholder="Ex: Jean"
                required
              />
            </div>

            <div>
              <Label htmlFor="manager_last_name">Nom *</Label>
              <Input
                id="manager_last_name"
                value={formData.manager_last_name}
                onChange={(e) => handleInputChange('manager_last_name', e.target.value)}
                placeholder="Ex: Dupont"
                required
              />
            </div>

            <div>
              <Label htmlFor="manager_phone">Téléphone</Label>
              <Input
                id="manager_phone"
                value={formData.manager_phone}
                onChange={(e) => handleInputChange('manager_phone', e.target.value)}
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
                  disabled={!formData.manager_first_name || !formData.manager_last_name}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Générer
                </Button>
              </div>

              <div>
                <Label htmlFor="manager_username">Nom d'utilisateur</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="manager_username"
                    value={formData.manager_username}
                    onChange={(e) => handleInputChange('manager_username', e.target.value)}
                    placeholder="Nom d'utilisateur généré"
                    readOnly
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(formData.manager_username, 'Nom d\'utilisateur')}
                    disabled={!formData.manager_username}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div>
                <Label htmlFor="manager_password">Mot de passe</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="manager_password"
                    type="text"
                    value={formData.manager_password}
                    onChange={(e) => handleInputChange('manager_password', e.target.value)}
                    placeholder="Mot de passe généré"
                    readOnly
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(formData.manager_password, 'Mot de passe')}
                    disabled={!formData.manager_password}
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
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Annuler
          </Button>
        )}
        <Button 
          type="submit" 
          disabled={loading} 
          className="bg-delivery-orange hover:bg-delivery-orange-hover"
        >
          {loading ? 'Création...' : 'Créer le restaurant'}
        </Button>
      </div>
    </form>
  );
};
