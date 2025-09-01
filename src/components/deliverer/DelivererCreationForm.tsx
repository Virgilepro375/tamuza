import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { ImageUpload } from '@/components/ImageUpload';
import { createDelivererUser } from '@/services/createDelivererUser';
import { generatePassword } from '@/utils/passwordGenerator';
import { 
  User, 
  Phone, 
  MapPin, 
  Truck, 
  Calendar, 
  FileText,
  CreditCard,
  Shield,
  Eye,
  EyeOff
} from 'lucide-react';

interface DelivererCreationFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export const DelivererCreationForm: React.FC<DelivererCreationFormProps> = ({
  onSuccess,
  onCancel
}) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    // Informations personnelles
    first_name: '',
    last_name: '',
    username: '',
    password: generatePassword(),
    confirm_password: '',
    phone: '',
    whatsapp_number: '',
    birth_date: '',
    
    // Informations professionnelles
    zone: '',
    vehicle: '',
    
    // Contact d'urgence
    emergency_contact_name: '',
    emergency_contact_phone: '',
    
    // Informations bancaires
    bank_account_number: '',
    
    // Documents et photos
    profile_photo_url: '',
    identity_document_url: '',
    license_document_url: ''
  });

  const [step, setStep] = useState(1);
  const totalSteps = 4;

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Auto-fill confirm password
    if (field === 'password') {
      setFormData(prev => ({ ...prev, confirm_password: value }));
    }
  };

  const validateStep = (stepNumber: number) => {
    switch (stepNumber) {
      case 1:
        return formData.first_name && formData.last_name && formData.username && 
               formData.password && formData.password === formData.confirm_password;
      case 2:
        return formData.phone && formData.whatsapp_number && formData.birth_date;
      case 3:
        return formData.zone && formData.vehicle;
      case 4:
        return true; // Documents optionnels
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(prev => prev + 1);
    } else {
      toast({
        title: "Informations manquantes",
        description: "Veuillez remplir tous les champs requis",
        variant: "destructive"
      });
    }
  };

  const handlePrevious = () => {
    setStep(prev => prev - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep(step)) {
      toast({
        title: "Informations manquantes",
        description: "Veuillez remplir tous les champs requis",
        variant: "destructive"
      });
      return;
    }

    try {
      setLoading(true);

      // 1. Créer le compte utilisateur
      const userId = await createDelivererUser(
        formData.username,
        formData.password,
        formData.first_name,
        formData.last_name,
        formData.phone
      );

      // 2. Mettre à jour le profil avec le type livreur
      await supabase
        .from('profiles')
        .update({ user_type: 'deliverer' })
        .eq('id', userId);

      // 3. Créer le profil livreur
      const { error: delivererError } = await supabase
        .from('deliverers')
        .insert([{
          user_id: userId,
          name: `${formData.first_name} ${formData.last_name}`,
          first_name: formData.first_name,
          last_name: formData.last_name,
          username: formData.username,
          phone: formData.phone,
          whatsapp_number: formData.whatsapp_number,
          birth_date: formData.birth_date,
          zone: formData.zone,
          vehicle: formData.vehicle,
          emergency_contact_name: formData.emergency_contact_name || null,
          emergency_contact_phone: formData.emergency_contact_phone || null,
          bank_account_number: formData.bank_account_number || null,
          profile_photo_url: formData.profile_photo_url || null,
          identity_document_url: formData.identity_document_url || null,
          license_document_url: formData.license_document_url || null,
          rating: 5.0,
          deliveries_count: 0,
          earnings_balance: 0.00,
          total_earnings: 0.00,
          status: 'offline',
          is_available: true
        }]);

      if (delivererError) throw delivererError;

      toast({
        title: "Succès",
        description: `Livreur ${formData.first_name} ${formData.last_name} créé avec succès`,
      });

      onSuccess();
      
    } catch (error) {
      console.error('Erreur lors de la création du livreur:', error);
      toast({
        title: "Erreur",
        description: "Impossible de créer le compte livreur",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const generateNewPassword = () => {
    const newPassword = generatePassword();
    updateField('password', newPassword);
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <User className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold">Informations de connexion</h3>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="first_name">Prénom *</Label>
                <Input
                  id="first_name"
                  placeholder="Ahmed"
                  value={formData.first_name}
                  onChange={(e) => updateField('first_name', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="last_name">Nom *</Label>
                <Input
                  id="last_name"
                  placeholder="Kone"
                  value={formData.last_name}
                  onChange={(e) => updateField('last_name', e.target.value)}
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="username">Nom d'utilisateur *</Label>
              <Input
                id="username"
                placeholder="ahmed.kone"
                value={formData.username}
                onChange={(e) => updateField('username', e.target.value.toLowerCase())}
              />
            </div>
            
            <div>
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Mot de passe *</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={generateNewPassword}
                >
                  Générer
                </Button>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) => updateField('password', e.target.value)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-2 top-1/2 -translate-y-1/2"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </Button>
              </div>
            </div>
            
            <div>
              <Label htmlFor="confirm_password">Confirmer le mot de passe *</Label>
              <Input
                id="confirm_password"
                type="password"
                value={formData.confirm_password}
                onChange={(e) => updateField('confirm_password', e.target.value)}
                className={formData.password !== formData.confirm_password ? 'border-red-500' : ''}
              />
              {formData.password !== formData.confirm_password && formData.confirm_password && (
                <p className="text-sm text-red-500 mt-1">Les mots de passe ne correspondent pas</p>
              )}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <Phone className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold">Informations de contact</h3>
            </div>
            
            <div>
              <Label htmlFor="phone">Téléphone *</Label>
              <Input
                id="phone"
                placeholder="+225 07 12 34 56 78"
                value={formData.phone}
                onChange={(e) => updateField('phone', e.target.value)}
              />
            </div>
            
            <div>
              <Label htmlFor="whatsapp_number">WhatsApp *</Label>
              <Input
                id="whatsapp_number"
                placeholder="+225 07 12 34 56 78"
                value={formData.whatsapp_number}
                onChange={(e) => updateField('whatsapp_number', e.target.value)}
              />
            </div>
            
            <div>
              <Label htmlFor="birth_date">Date de naissance *</Label>
              <Input
                id="birth_date"
                type="date"
                value={formData.birth_date}
                onChange={(e) => updateField('birth_date', e.target.value)}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="emergency_contact_name">Contact d'urgence</Label>
                <Input
                  id="emergency_contact_name"
                  placeholder="Nom du contact"
                  value={formData.emergency_contact_name}
                  onChange={(e) => updateField('emergency_contact_name', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="emergency_contact_phone">Téléphone d'urgence</Label>
                <Input
                  id="emergency_contact_phone"
                  placeholder="+225 07 12 34 56 78"
                  value={formData.emergency_contact_phone}
                  onChange={(e) => updateField('emergency_contact_phone', e.target.value)}
                />
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <Truck className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold">Informations de livraison</h3>
            </div>
            
            <div>
              <Label htmlFor="zone">Zone de livraison *</Label>
              <Select value={formData.zone} onValueChange={(value) => updateField('zone', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner une zone" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cocody">Cocody</SelectItem>
                  <SelectItem value="Plateau">Plateau</SelectItem>
                  <SelectItem value="Marcory">Marcory</SelectItem>
                  <SelectItem value="Treichville">Treichville</SelectItem>
                  <SelectItem value="Yopougon">Yopougon</SelectItem>
                  <SelectItem value="Abobo">Abobo</SelectItem>
                  <SelectItem value="Adjame">Adjame</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="vehicle">Véhicule *</Label>
              <Select value={formData.vehicle} onValueChange={(value) => updateField('vehicle', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un véhicule" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Moto">🏍️ Moto</SelectItem>
                  <SelectItem value="Scooter">🛵 Scooter</SelectItem>
                  <SelectItem value="Vélo">🚴 Vélo</SelectItem>
                  <SelectItem value="Voiture">🚗 Voiture</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="bank_account_number">Numéro de compte bancaire</Label>
              <Input
                id="bank_account_number"
                placeholder="CI05 A 12345 67890123456789 10"
                value={formData.bank_account_number}
                onChange={(e) => updateField('bank_account_number', e.target.value)}
              />
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold">Documents et photo</h3>
            </div>
            
            <div>
              <Label>Photo de profil</Label>
              <ImageUpload
                bucketName="deliverer-photos"
                onChange={(url) => updateField('profile_photo_url', url)}
                value={formData.profile_photo_url}
              />
            </div>
            
            <div>
              <Label>Carte d'identité</Label>
              <ImageUpload
                bucketName="deliverer-documents"
                onChange={(url) => updateField('identity_document_url', url)}
                value={formData.identity_document_url}
              />
            </div>
            
            <div>
              <Label>Permis de conduire</Label>
              <ImageUpload
                bucketName="deliverer-documents"
                onChange={(url) => updateField('license_document_url', url)}
                value={formData.license_document_url}
              />
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-start gap-2">
                <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-800">Informations importantes</h4>
                  <ul className="text-sm text-blue-700 mt-1 space-y-1">
                    <li>• Le livreur recevra ses identifiants par SMS</li>
                    <li>• Il peut télécharger l'app livreur et se connecter</li>
                    <li>• Les documents sont stockés de manière sécurisée</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Créer un nouveau livreur</span>
          <span className="text-sm font-normal text-muted-foreground">
            Étape {step} sur {totalSteps}
          </span>
        </CardTitle>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-primary h-2 rounded-full transition-all duration-300"
            style={{ width: `${(step / totalSteps) * 100}%` }}
          />
        </div>
      </CardHeader>
      
      <CardContent>
        {renderStep()}
        
        <div className="flex justify-between mt-6">
          <Button
            variant="outline"
            onClick={step === 1 ? onCancel : handlePrevious}
            disabled={loading}
          >
            {step === 1 ? 'Annuler' : 'Précédent'}
          </Button>
          
          {step < totalSteps ? (
            <Button onClick={handleNext} disabled={!validateStep(step)}>
              Suivant
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={loading}>
              {loading ? 'Création...' : 'Créer le livreur'}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};