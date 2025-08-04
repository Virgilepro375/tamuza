
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Eye, EyeOff, RefreshCw, Key } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { validatePassword } from '@/utils/authUtils';
import { generatePassword } from '@/utils/passwordGenerator';

interface RestaurantCredentialsManagerProps {
  ownerId: string;
  onSuccess?: () => void;
}

export function RestaurantCredentialsManager({ ownerId, onSuccess }: RestaurantCredentialsManagerProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [passwordData, setPasswordData] = useState({
    newPassword: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);

  const generateNewPassword = () => {
    const newPassword = generatePassword();
    setPasswordData({
      newPassword,
      confirmPassword: newPassword
    });
    toast.success('Nouveau mot de passe généré');
  };

  const handleResetPassword = async () => {
    const passwordValidation = validatePassword(passwordData.newPassword);
    
    if (!passwordValidation.isValid) {
      toast.error(passwordValidation.error);
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Les mots de passe ne correspondent pas');
      return;
    }

    setLoading(true);
    try {
      console.log('Calling update-user-credentials function for user:', ownerId);
      
      const { data, error } = await supabase.functions.invoke('update-user-credentials', {
        body: {
          targetUserId: ownerId,
          newPassword: passwordData.newPassword
        }
      });

      if (error) {
        console.error('Error calling function:', error);
        throw error;
      }

      if (!data?.success) {
        console.error('Function returned error:', data);
        throw new Error(data?.error || 'Erreur inconnue');
      }

      toast.success('Mot de passe réinitialisé avec succès');
      setIsResetting(false);
      setPasswordData({ newPassword: '', confirmPassword: '' });
      onSuccess?.();
    } catch (error: any) {
      console.error('Error resetting password:', error);
      toast.error(error.message || 'Erreur lors de la réinitialisation du mot de passe');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Gestion des Identifiants Restaurant</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm text-gray-600">
          Réinitialisez le mot de passe du propriétaire du restaurant
        </div>
        
        <Dialog open={isResetting} onOpenChange={setIsResetting}>
          <DialogTrigger asChild>
            <Button variant="outline" className="flex items-center gap-2">
              <Key className="h-4 w-4" />
              Réinitialiser le mot de passe
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Réinitialiser le mot de passe</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label htmlFor="newPassword">Nouveau mot de passe</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={generateNewPassword}
                    disabled={loading}
                  >
                    <RefreshCw className="h-4 w-4 mr-1" />
                    Générer
                  </Button>
                </div>
                <div className="relative">
                  <Input
                    id="newPassword"
                    type={showPassword ? "text" : "password"}
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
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
                <p className="text-xs text-gray-500 mt-1">
                  Le mot de passe doit contenir au moins 6 caractères
                </p>
              </div>
              
              <div>
                <Label htmlFor="confirmPassword">Confirmer le mot de passe</Label>
                <Input
                  id="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                />
              </div>

              {passwordData.newPassword && (
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded">
                  <p className="text-sm text-yellow-800">
                    <strong>Attention :</strong> Communiquez ce nouveau mot de passe au propriétaire du restaurant car il sera nécessaire pour sa prochaine connexion.
                  </p>
                  <p className="text-xs text-yellow-600 mt-1">
                    Mot de passe : <code className="bg-yellow-100 px-1 rounded">{passwordData.newPassword}</code>
                  </p>
                </div>
              )}
              
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsResetting(false)}>
                  Annuler
                </Button>
                <Button onClick={handleResetPassword} disabled={loading || !passwordData.newPassword}>
                  {loading ? 'Réinitialisation...' : 'Réinitialiser'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
