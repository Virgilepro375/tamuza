import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Save, X, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { UsernameInput } from '@/components/UsernameInput';
import { validateUsername, generateEmailFromUsername } from '@/utils/authUtils';
import { generatePassword } from '@/utils/passwordGenerator';
import { ImageUpload } from '@/components/ImageUpload';
import { Category } from '@/types';

interface SimpleRestaurantFormProps {
  categories: Category[];
  onSuccess: () => void;
  onCancel: () => void;
}

export const SimpleRestaurantForm: React.FC<SimpleRestaurantFormProps> = ({
  categories,
  onSuccess,
  onCancel,
}) => {
  const [restaurantData, setRestaurantData] = useState({
    name: '',
    address: '',
    phone: '',
    email: '',
    description: '',
    categoryId: '',
    deliveryTime: 30,
    minimumOrder: 10,
    deliveryFee: 2,
    imageUrl: ''
  });
  const [managerData, setManagerData] = useState({
    username: '',
    firstName: '',
    lastName: '',
    phone: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [usernameChecking, setUsernameChecking] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState<'available' | 'taken' | 'checking' | null>(null);

  const generateNewPassword = () => {
    const newPassword = generatePassword();
    setManagerData(prev => ({ ...prev, password: newPassword }));
    toast.success('Nouveau mot de passe généré');
  };

  const checkUsernameAvailability = async (username: string) => {
    if (!username.trim()) {
      setUsernameStatus(null);
      return;
    }

    const validation = validateUsername(username);
    if (!validation.isValid) {
      setUsernameStatus(null);
      return;
    }

    setUsernameChecking(true);
    setUsernameStatus('checking');

    try {
      const email = generateEmailFromUsername(username);
      
      // Vérifier d'abord dans la table profiles (plus fiable)
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('id, username')
        .eq('username', username)
        .maybeSingle();

      if (profileError) {
        console.warn('Error checking profile:', profileError);
        setUsernameStatus(null);
        return;
      }

      if (profileData) {
        setUsernameStatus('taken');
        return;
      }

      // Vérification secondaire dans auth.users si nécessaire
      try {
        const { data: authData, error: authError } = await supabase.auth.admin.listUsers();
        
        if (authError) {
          console.warn('Could not check auth users:', authError);
          // Considérer comme disponible si on ne peut pas vérifier
          setUsernameStatus('available');
          return;
        }

        // Vérifier si l'email existe parmi les utilisateurs avec une vérification de type plus sûre
        const userExists = authData.users.some((user: any) => {
          return user && typeof user.email === 'string' && user.email === email;
        });
        
        setUsernameStatus(userExists ? 'taken' : 'available');
        
      } catch (authCheckError) {
        console.warn('Auth check failed:', authCheckError);
        // Si la vérification auth échoue, considérer comme disponible
        setUsernameStatus('available');
      }
      
    } catch (error) {
      console.error('Error checking username:', error);
      setUsernameStatus(null);
    } finally {
      setUsernameChecking(false);
    }
  };

  const handleManagerChange = (field: string, value: string) => {
    setManagerData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleUsernameChange = (username: string) => {
    setManagerData(prev => ({
      ...prev,
      username
    }));
    
    // Vérifier la disponibilité avec un délai
    const timeoutId = setTimeout(() => {
      checkUsernameAvailability(username);
    }, 500);

    return () => clearTimeout(timeoutId);
  };

  const handleImageChange = (imageUrl: string) => {
    setRestaurantData(prev => ({
      ...prev,
      imageUrl
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation du nom d'utilisateur
    const usernameValidation = validateUsername(managerData.username);
    if (!usernameValidation.isValid) {
      toast.error(`Nom d'utilisateur invalide: ${usernameValidation.error}`);
      return;
    }

    // Vérifier si le nom d'utilisateur est disponible
    if (usernameStatus === 'taken') {
      toast.error('Ce nom d\'utilisateur est déjà pris. Veuillez en choisir un autre.');
      return;
    }

    if (!restaurantData.name.trim()) {
      toast.error('Le nom du restaurant est requis');
      return;
    }

    if (!restaurantData.address.trim()) {
      toast.error('L\'adresse du restaurant est requise');
      return;
    }

    if (!restaurantData.categoryId) {
      toast.error('La catégorie du restaurant est requise');
      return;
    }

    if (!managerData.firstName.trim() || !managerData.lastName.trim()) {
      toast.error('Le prénom et le nom du manager sont requis');
      return;
    }

    if (!managerData.password) {
      toast.error('Un mot de passe est requis pour le compte manager');
      return;
    }

    setLoading(true);

    try {
      console.log('Creating restaurant and manager account...');
      
      // Générer l'email à partir du username
      const managerEmail = generateEmailFromUsername(managerData.username);
      
      // Appeler la fonction Supabase corrigée pour créer le restaurant avec son manager
      const { data, error } = await supabase.rpc('create_restaurant_user', {
        p_username: managerData.username,
        p_password: managerData.password,
        p_first_name: managerData.firstName,
        p_last_name: managerData.lastName,
        p_phone: managerData.phone
      });

      if (error) {
        console.error('Error creating restaurant user:', error);
        
        // Gestion spécifique des erreurs de contrainte unique
        if (error.message?.includes('duplicate key') || error.message?.includes('unique constraint')) {
          toast.error('Ce nom d\'utilisateur est déjà utilisé. Veuillez en choisir un autre.');
          setUsernameStatus('taken');
          setLoading(false);
          return;
        }
        
        throw error;
      }

      const managerId = data;
      console.log('Manager created with ID:', managerId);

      // Vérifier si un restaurant existe déjà pour cet utilisateur
      const { data: existingRestaurant, error: checkError } = await supabase
        .from('restaurants')
        .select('id, name')
        .eq('owner_id', managerId)
        .maybeSingle();

      if (checkError) {
        console.error('Error checking existing restaurant:', checkError);
        throw checkError;
      }

      if (existingRestaurant) {
        // Restaurant existe déjà, proposer une mise à jour
        const confirmUpdate = confirm(
          `Un restaurant "${existingRestaurant.name}" existe déjà pour cet utilisateur. Voulez-vous le mettre à jour avec les nouvelles informations ?`
        );

        if (confirmUpdate) {
          // Mettre à jour le restaurant existant
          const { data: updatedRestaurant, error: updateError } = await supabase
            .from('restaurants')
            .update({
              name: restaurantData.name,
              address: restaurantData.address,
              phone: restaurantData.phone,
              email: managerEmail,
              description: restaurantData.description,
              category_id: restaurantData.categoryId,
              delivery_time: restaurantData.deliveryTime,
              minimum_order: restaurantData.minimumOrder,
              delivery_fee: restaurantData.deliveryFee,
              image_url: restaurantData.imageUrl || null
            })
            .eq('id', existingRestaurant.id)
            .select()
            .single();

          if (updateError) {
            console.error('Error updating restaurant:', updateError);
            throw updateError;
          }

          console.log('Restaurant updated:', updatedRestaurant);
          toast.success('Restaurant mis à jour avec succès!');
        } else {
          toast.error('Création annulée. Le restaurant existe déjà.');
          setLoading(false);
          return;
        }
      } else {
        // Créer un nouveau restaurant
        const { data: restaurant, error: restaurantError } = await supabase
          .from('restaurants')
          .insert({
            name: restaurantData.name,
            address: restaurantData.address,
            phone: restaurantData.phone,
            email: managerEmail,
            description: restaurantData.description,
            category_id: restaurantData.categoryId,
            owner_id: managerId,
            delivery_time: restaurantData.deliveryTime,
            minimum_order: restaurantData.minimumOrder,
            delivery_fee: restaurantData.deliveryFee,
            image_url: restaurantData.imageUrl || null
          })
          .select()
          .single();

        if (restaurantError) {
          console.error('Error creating restaurant:', restaurantError);
          throw restaurantError;
        }

        console.log('Restaurant created:', restaurant);
        toast.success('Restaurant et compte manager créés avec succès!');
      }

      onSuccess();

    } catch (error: any) {
      console.error('Error in form submission:', error);
      
      // Gestion améliorée des erreurs
      if (error.message?.includes('duplicate key') || error.message?.includes('unique constraint')) {
        toast.error('Une erreur de contrainte unique s\'est produite. Veuillez réessayer avec des informations différentes.');
      } else if (error.message?.includes('permission denied') || error.message?.includes('RLS')) {
        toast.error('Erreur de permissions. Assurez-vous d\'être connecté en tant qu\'administrateur.');
      } else {
        toast.error(error.message || 'Erreur lors de la création du restaurant');
      }
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = validateUsername(managerData.username).isValid &&
                     managerData.firstName.trim() &&
                     managerData.lastName.trim() &&
                     managerData.password &&
                     restaurantData.name.trim() &&
                     restaurantData.address.trim() &&
                     restaurantData.categoryId &&
                     usernameStatus !== 'taken';

  const getUsernameStatusIcon = () => {
    if (usernameChecking || usernameStatus === 'checking') {
      return <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-delivery-orange"></div>;
    }
    if (usernameStatus === 'available') {
      return <CheckCircle className="h-4 w-4 text-green-600" />;
    }
    if (usernameStatus === 'taken') {
      return <AlertCircle className="h-4 w-4 text-red-600" />;
    }
    return null;
  };

  const getUsernameStatusMessage = () => {
    if (usernameStatus === 'available') {
      return <span className="text-sm text-green-600">Nom d'utilisateur disponible</span>;
    }
    if (usernameStatus === 'taken') {
      return <span className="text-sm text-red-600">Ce nom d'utilisateur est déjà pris</span>;
    }
    if (usernameChecking || usernameStatus === 'checking') {
      return <span className="text-sm text-gray-500">Vérification en cours...</span>;
    }
    return null;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          onClick={onCancel}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour
        </Button>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
          >
            <X className="h-4 w-4 mr-2" />
            Annuler
          </Button>
          <Button
            type="submit"
            disabled={loading || !isFormValid}
            className="bg-delivery-orange hover:bg-delivery-orange-hover"
          >
            <Save className="h-4 w-4 mr-2" />
            {loading ? 'Création...' : 'Créer le restaurant'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Informations du Manager */}
        <Card>
          <CardHeader>
            <CardTitle>Compte Manager</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="managerUsername">Nom d'utilisateur *</Label>
              <div className="relative">
                <Input
                  id="managerUsername"
                  value={managerData.username}
                  onChange={(e) => handleUsernameChange(e.target.value)}
                  placeholder="Nom d'utilisateur unique"
                  disabled={loading}
                  required
                  className={`pr-10 ${
                    usernameStatus === 'taken' ? 'border-red-500' :
                    usernameStatus === 'available' ? 'border-green-500' : ''
                  }`}
                />
                <div className="absolute right-3 top-3">
                  {getUsernameStatusIcon()}
                </div>
              </div>
              {getUsernameStatusMessage()}
              <p className="text-xs text-gray-500">
                Email généré: {managerData.username ? generateEmailFromUsername(managerData.username) : 'username@fooddelivery.local'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="managerFirstName">Prénom *</Label>
                <Input
                  id="managerFirstName"
                  value={managerData.firstName}
                  onChange={(e) => handleManagerChange('firstName', e.target.value)}
                  placeholder="Prénom du manager"
                  disabled={loading}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="managerLastName">Nom *</Label>
                <Input
                  id="managerLastName"
                  value={managerData.lastName}
                  onChange={(e) => handleManagerChange('lastName', e.target.value)}
                  placeholder="Nom du manager"
                  disabled={loading}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="managerPhone">Téléphone</Label>
              <Input
                id="managerPhone"
                value={managerData.phone}
                onChange={(e) => handleManagerChange('phone', e.target.value)}
                placeholder="Numéro de téléphone"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="managerPassword">Mot de passe *</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={generateNewPassword}
                  disabled={loading}
                >
                  Générer
                </Button>
              </div>
              <div className="relative">
                <Input
                  id="managerPassword"
                  type={showPassword ? "text" : "password"}
                  value={managerData.password}
                  onChange={(e) => handleManagerChange('password', e.target.value)}
                  placeholder="Mot de passe du compte"
                  disabled={loading}
                  required
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Informations du Restaurant */}
        <Card>
          <CardHeader>
            <CardTitle>Informations du Restaurant</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="restaurantName">Nom du restaurant *</Label>
              <Input
                id="restaurantName"
                value={restaurantData.name}
                onChange={(e) => setRestaurantData({ ...restaurantData, name: e.target.value })}
                placeholder="Nom du restaurant"
                disabled={loading}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Image du restaurant</Label>
              <ImageUpload
                value={restaurantData.imageUrl}
                onChange={handleImageChange}
                bucketName="restaurant-images"
                placeholder="Sélectionner une image du restaurant"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="restaurantAddress">Adresse *</Label>
              <Input
                id="restaurantAddress"
                value={restaurantData.address}
                onChange={(e) => setRestaurantData({ ...restaurantData, address: e.target.value })}
                placeholder="Adresse du restaurant"
                disabled={loading}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="restaurantPhone">Téléphone</Label>
              <Input
                id="restaurantPhone"
                value={restaurantData.phone}
                onChange={(e) => setRestaurantData({ ...restaurantData, phone: e.target.value })}
                placeholder="Numéro de téléphone du restaurant"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="restaurantDescription">Description</Label>
              <Textarea
                id="restaurantDescription"
                value={restaurantData.description}
                onChange={(e) => setRestaurantData({ ...restaurantData, description: e.target.value })}
                placeholder="Description du restaurant"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="restaurantCategory">Catégorie *</Label>
              <Select onValueChange={(value) => setRestaurantData({ ...restaurantData, categoryId: value })}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Sélectionner une catégorie" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>{category.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="deliveryTime">Temps de livraison (min)</Label>
                <Input
                  id="deliveryTime"
                  type="number"
                  value={restaurantData.deliveryTime}
                  onChange={(e) => setRestaurantData({ ...restaurantData, deliveryTime: parseInt(e.target.value) })}
                  placeholder="Temps de livraison"
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="minimumOrder">Commande minimale (€)</Label>
                <Input
                  id="minimumOrder"
                  type="number"
                  value={restaurantData.minimumOrder}
                  onChange={(e) => setRestaurantData({ ...restaurantData, minimumOrder: parseFloat(e.target.value) })}
                  placeholder="Commande minimale"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="deliveryFee">Frais de livraison (€)</Label>
              <Input
                id="deliveryFee"
                type="number"
                value={restaurantData.deliveryFee}
                onChange={(e) => setRestaurantData({ ...restaurantData, deliveryFee: parseFloat(e.target.value) })}
                placeholder="Frais de livraison"
                disabled={loading}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </form>
  );
};
