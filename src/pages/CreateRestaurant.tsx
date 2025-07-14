
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface Category {
  id: string;
  name: string;
  description: string | null;
}

const CreateRestaurant = () => {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    // Restaurant data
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
    
    // Owner data
    owner_username: '',
    owner_password: '',
    owner_first_name: '',
    owner_last_name: '',
    owner_phone: '',
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name');
      
      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error('Erreur lors du chargement des catégories');
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const generatePassword = () => {
    const password = Math.random().toString(36).slice(-8);
    setFormData(prev => ({ ...prev, owner_password: password }));
    toast.success('Mot de passe généré automatiquement');
  };

  const createRestaurantAccount = async () => {
    const restaurantEmail = `${formData.owner_username}@fooddelivery.local`;
    
    try {
      console.log('Creating restaurant account via Admin API...');
      
      // Utilisation de l'API Admin Supabase Auth
      const response = await fetch('https://lenrhkrapomlnccbbklg.supabase.co/auth/v1/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxlbnJoa3JhcG9tbG5jY2Jia2xnIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MTk4MDM3MiwiZXhwIjoyMDY3NTU2MzcyfQ.N_dLrOcOK_XHUPsOZKIYz4oZT4kgb8xJ9tEK5tIhN4I',
          'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxlbnJoa3JhcG9tbG5jY2Jia2xnIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MTk4MDM3MiwiZXhwIjoyMDY3NTU2MzcyfQ.N_dLrOcOK_XHUPsOZKIYz4oZT4kgb8xJ9tEK5tIhN4I'
        },
        body: JSON.stringify({
          email: restaurantEmail,
          password: formData.owner_password,
          user_metadata: {
            role: 'restaurant_manager',
            restaurant_name: formData.name,
            username: formData.owner_username,
            first_name: formData.owner_first_name,
            last_name: formData.owner_last_name,
            phone: formData.owner_phone
          },
          email_confirm: true
        })
      });

      const responseData = await response.json();
      console.log('Admin API Response:', response.status, responseData);

      if (response.status === 200 || response.status === 201) {
        console.log('✅ Compte restaurant créé avec succès');
        toast.success('✅ Compte restaurant créé avec succès');
        return responseData.user?.id;
      } else {
        console.error('❌ Erreur : compte non créé', responseData);
        
        // Gestion des erreurs spécifiques
        let errorMessage = 'Erreur inconnue';
        if (responseData.message) {
          errorMessage = responseData.message;
        } else if (responseData.error_description) {
          errorMessage = responseData.error_description;
        } else if (responseData.msg) {
          errorMessage = responseData.msg;
        }
        
        toast.error('❌ Erreur : compte non créé - ' + errorMessage);
        throw new Error(errorMessage);
      }
    } catch (error) {
      console.error('Erreur HTTP lors de la création du compte:', error);
      toast.error('❌ Erreur : compte non créé - ' + error.message);
      throw error;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || profile?.user_type !== 'admin') {
      toast.error('Seuls les administrateurs peuvent créer des restaurants');
      return;
    }

    // Validation
    const requiredFields = ['name', 'address', 'category_id', 'owner_username', 'owner_first_name', 'owner_last_name'];
    const missingFields = requiredFields.filter(field => !formData[field as keyof typeof formData]);
    
    if (missingFields.length > 0) {
      toast.error(`Veuillez remplir tous les champs obligatoires: ${missingFields.join(', ')}`);
      return;
    }

    if (!formData.owner_password) {
      generatePassword();
      return;
    }

    setLoading(true);
    try {
      // Créer le compte restaurant via Admin API
      const ownerId = await createRestaurantAccount();
      
      if (!ownerId) {
        throw new Error('Impossible de récupérer l\'ID du propriétaire');
      }

      console.log('Creating restaurant with owner ID:', ownerId);

      // Créer le profil dans la table profiles
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: ownerId,
          username: formData.owner_username,
          first_name: formData.owner_first_name,
          last_name: formData.owner_last_name,
          phone: formData.owner_phone || null,
          user_type: 'restaurant'
        });

      if (profileError && !profileError.message.includes('duplicate key')) {
        console.error('Error creating profile:', profileError);
        throw new Error('Erreur lors de la création du profil: ' + profileError.message);
      }

      // Maintenant créer le restaurant
      const { data: restaurantData, error: restaurantError } = await supabase
        .from('restaurants')
        .insert({
          name: formData.name,
          category_id: formData.category_id,
          address: formData.address,
          phone: formData.phone || null,
          email: formData.email || null,
          description: formData.description || null,
          image_url: formData.image_url || null,
          delivery_fee: parseFloat(formData.delivery_fee),
          minimum_order: parseFloat(formData.minimum_order),
          delivery_time: parseInt(formData.delivery_time),
          owner_id: ownerId,
          is_open: true,
        })
        .select()
        .single();

      if (restaurantError) {
        console.error('Error creating restaurant:', restaurantError);
        throw new Error('Erreur lors de la création du restaurant: ' + restaurantError.message);
      }

      console.log('Restaurant created successfully:', restaurantData);
      
      toast.success(
        `Restaurant créé avec succès ! 
        Identifiants du propriétaire : 
        Email : ${formData.owner_username}@fooddelivery.local
        Mot de passe : ${formData.owner_password}`,
        { duration: 10000 }
      );
      
      navigate('/admin/restaurants');
      
    } catch (error) {
      console.error('Error in handleSubmit:', error);
      toast.error(error.message || 'Erreur lors de la création du restaurant et du compte propriétaire');
    } finally {
      setLoading(false);
    }
  };

  if (!user || profile?.user_type !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Accès refusé</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">Seuls les administrateurs peuvent créer des restaurants.</p>
            <Button onClick={() => navigate('/')} className="w-full">
              Retour à l'accueil
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Créer un restaurant</h1>
          <p className="text-gray-600">Configurez le restaurant et créez le compte du propriétaire</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Informations du restaurant */}
          <Card>
            <CardHeader>
              <CardTitle>Informations du restaurant</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Nom du restaurant *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="Mon Restaurant"
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="category">Catégorie *</Label>
                  <Select value={formData.category_id} onValueChange={(value) => handleInputChange('category_id', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choisir une catégorie" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="address">Adresse *</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  placeholder="123 Rue de la Paix, Yaoundé"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="phone">Téléphone</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="+237 6XX XXX XXX"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="contact@monrestaurant.com"
                  />
                </div>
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
                <Label htmlFor="image_url">URL de l'image</Label>
                <Input
                  id="image_url"
                  value={formData.image_url}
                  onChange={(e) => handleInputChange('image_url', e.target.value)}
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                  <Label htmlFor="minimum_order">Commande minimum (FCFA)</Label>
                  <Input
                    id="minimum_order"
                    type="number"
                    value={formData.minimum_order}
                    onChange={(e) => handleInputChange('minimum_order', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="delivery_time">Temps de livraison (min)</Label>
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

          {/* Informations du propriétaire */}
          <Card>
            <CardHeader>
              <CardTitle>Informations du propriétaire/manager</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="owner_username">Nom d'utilisateur *</Label>
                <Input
                  id="owner_username"
                  value={formData.owner_username}
                  onChange={(e) => handleInputChange('owner_username', e.target.value)}
                  placeholder="restaurant_owner"
                  required
                />
                <p className="text-sm text-gray-600 mt-1">
                  L'email sera généré automatiquement : {formData.owner_username}@fooddelivery.local
                </p>
              </div>

              <div>
                <Label htmlFor="owner_password">Mot de passe temporaire</Label>
                <div className="flex gap-2">
                  <Input
                    id="owner_password"
                    type="text"
                    value={formData.owner_password}
                    onChange={(e) => handleInputChange('owner_password', e.target.value)}
                    placeholder="Généré automatiquement"
                  />
                  <Button type="button" variant="outline" onClick={generatePassword}>
                    Générer
                  </Button>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  Le propriétaire pourra changer ce mot de passe dans ses paramètres
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="owner_first_name">Prénom *</Label>
                  <Input
                    id="owner_first_name"
                    value={formData.owner_first_name}
                    onChange={(e) => handleInputChange('owner_first_name', e.target.value)}
                    placeholder="Jean"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="owner_last_name">Nom *</Label>
                  <Input
                    id="owner_last_name"
                    value={formData.owner_last_name}
                    onChange={(e) => handleInputChange('owner_last_name', e.target.value)}
                    placeholder="Dupont"
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="owner_phone">Téléphone</Label>
                <Input
                  id="owner_phone"
                  value={formData.owner_phone}
                  onChange={(e) => handleInputChange('owner_phone', e.target.value)}
                  placeholder="+237 6XX XXX XXX"
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/admin/restaurants')}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-delivery-orange hover:bg-delivery-orange-hover"
            >
              {loading ? 'Création...' : 'Créer le restaurant et le compte'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateRestaurant;
