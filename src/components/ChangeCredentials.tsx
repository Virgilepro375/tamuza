
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Eye, EyeOff, Key } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { validatePassword } from '@/utils/authUtils';

export function ChangeCredentials() {
  const [showPassword, setShowPassword] = useState(false);
  const [isChangingCredentials, setIsChangingCredentials] = useState(false);
  const [credentialsData, setCredentialsData] = useState({
    newEmail: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChangeCredentials = async () => {
    let hasChanges = false;
    const updates: any = {};

    // Validation de l'email si fourni
    if (credentialsData.newEmail) {
      if (!credentialsData.newEmail.includes('@')) {
        toast.error('Veuillez entrer une adresse email valide');
        return;
      }
      updates.email = credentialsData.newEmail;
      hasChanges = true;
    }

    // Validation du mot de passe si fourni
    if (credentialsData.newPassword) {
      const passwordValidation = validatePassword(credentialsData.newPassword);
      
      if (!passwordValidation.isValid) {
        toast.error(passwordValidation.error);
        return;
      }

      if (credentialsData.newPassword !== credentialsData.confirmPassword) {
        toast.error('Les mots de passe ne correspondent pas');
        return;
      }

      updates.password = credentialsData.newPassword;
      hasChanges = true;
    }

    if (!hasChanges) {
      toast.error('Veuillez remplir au moins un champ à modifier');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser(updates);

      if (error) throw error;

      let successMessage = 'Identifiants modifiés avec succès';
      if (updates.email && updates.password) {
        successMessage = 'Email et mot de passe modifiés avec succès';
      } else if (updates.email) {
        successMessage = 'Email modifié avec succès. Vérifiez votre nouvelle adresse email pour confirmer le changement.';
      } else if (updates.password) {
        successMessage = 'Mot de passe modifié avec succès';
      }

      toast.success(successMessage);
      setIsChangingCredentials(false);
      setCredentialsData({ newEmail: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      console.error('Error changing credentials:', error);
      toast.error(error.message || 'Erreur lors de la modification des identifiants');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Gestion des Identifiants</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Dialog open={isChangingCredentials} onOpenChange={setIsChangingCredentials}>
          <DialogTrigger asChild>
            <Button variant="outline" className="flex items-center gap-2 w-full">
              <Key className="h-4 w-4" />
              Changer les identifiants
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Changer les identifiants</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="newEmail">Nouvelle adresse email (optionnel)</Label>
                <Input
                  id="newEmail"
                  type="email"
                  value={credentialsData.newEmail}
                  onChange={(e) => setCredentialsData({...credentialsData, newEmail: e.target.value})}
                  placeholder="nouvelle@email.com"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Laissez vide si vous ne souhaitez pas changer l'email
                </p>
              </div>
              
              <div>
                <Label htmlFor="newPassword">Nouveau mot de passe (optionnel)</Label>
                <div className="relative">
                  <Input
                    id="newPassword"
                    type={showPassword ? "text" : "password"}
                    value={credentialsData.newPassword}
                    onChange={(e) => setCredentialsData({...credentialsData, newPassword: e.target.value})}
                    className="pr-10"
                    placeholder="Nouveau mot de passe"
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
                  Le mot de passe doit contenir au moins 6 caractères. Laissez vide si vous ne souhaitez pas le changer
                </p>
              </div>
              
              {credentialsData.newPassword && (
                <div>
                  <Label htmlFor="confirmPassword">Confirmer le nouveau mot de passe</Label>
                  <Input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    value={credentialsData.confirmPassword}
                    onChange={(e) => setCredentialsData({...credentialsData, confirmPassword: e.target.value})}
                    placeholder="Confirmer le mot de passe"
                  />
                </div>
              )}

              {credentialsData.newEmail && (
                <div className="text-sm text-gray-600 p-3 bg-blue-50 border border-blue-200 rounded">
                  Un email de confirmation sera envoyé à votre nouvelle adresse.
                </div>
              )}
              
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsChangingCredentials(false)}>
                  Annuler
                </Button>
                <Button onClick={handleChangeCredentials} disabled={loading}>
                  {loading ? 'Modification...' : 'Modifier'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
