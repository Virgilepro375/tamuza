
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Eye, EyeOff, Key } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { validatePassword, validateUsername, generateEmailFromUsername } from '@/utils/authUtils';
import { useLanguage } from '@/hooks/useLanguage';

export function ChangeCredentials() {
  const { t } = useLanguage();
  const [showPassword, setShowPassword] = useState(false);
  const [isChangingCredentials, setIsChangingCredentials] = useState(false);
  const [credentialsData, setCredentialsData] = useState({
    newUsername: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChangeCredentials = async () => {
    // Validation du mot de passe actuel requis
    if (!credentialsData.currentPassword) {
      toast.error(t('profile.currentPasswordRequired') || 'Le mot de passe actuel est requis');
      return;
    }

    let hasChanges = false;
    const updates: any = {};

    // Validation du nom d'utilisateur si fourni
    if (credentialsData.newUsername) {
      const usernameValidation = validateUsername(credentialsData.newUsername, t);
      
      if (!usernameValidation.isValid) {
        toast.error(usernameValidation.error);
        return;
      }

      updates.email = generateEmailFromUsername(credentialsData.newUsername);
      hasChanges = true;
    }

    // Validation du nouveau mot de passe si fourni
    if (credentialsData.newPassword) {
      const passwordValidation = validatePassword(credentialsData.newPassword, t);
      
      if (!passwordValidation.isValid) {
        toast.error(passwordValidation.error);
        return;
      }

      if (credentialsData.newPassword !== credentialsData.confirmPassword) {
        toast.error(t('profile.passwordMismatch') || 'Les mots de passe ne correspondent pas');
        return;
      }

      updates.password = credentialsData.newPassword;
      hasChanges = true;
    }

    if (!hasChanges) {
      toast.error(t('profile.noChangesError') || 'Veuillez modifier au moins un champ');
      return;
    }

    setLoading(true);
    try {
      // Vérifier d'abord l'ancien mot de passe en tentant une réauthentification
      const { data: currentUser } = await supabase.auth.getUser();
      if (!currentUser.user?.email) {
        throw new Error(t('profile.userNotFound') || 'Utilisateur non trouvé');
      }

      const { error: reauthError } = await supabase.auth.signInWithPassword({
        email: currentUser.user.email,
        password: credentialsData.currentPassword,
      });

      if (reauthError) {
        toast.error(t('profile.incorrectCurrentPassword') || 'Mot de passe actuel incorrect');
        return;
      }

      // Procéder aux modifications
      const { error } = await supabase.auth.updateUser(updates);

      if (error) throw error;

      // Mettre à jour le profil si le nom d'utilisateur change
      if (credentialsData.newUsername && currentUser.user) {
        const { error: profileError } = await supabase
          .from('profiles')
          .update({ username: credentialsData.newUsername })
          .eq('id', currentUser.user.id);

        if (profileError) {
          console.error('Error updating profile username:', profileError);
        }
      }

      let successMessage = t('profile.changeSuccess') || 'Identifiants modifiés avec succès';
      if (updates.email && updates.password) {
        successMessage = t('profile.usernamePasswordChangeSuccess') || 'Nom d\'utilisateur et mot de passe modifiés avec succès';
      } else if (updates.email) {
        successMessage = t('profile.usernameChangeSuccess') || 'Nom d\'utilisateur modifié avec succès';
      } else if (updates.password) {
        successMessage = t('profile.passwordChangeSuccess') || 'Mot de passe modifié avec succès';
      }

      toast.success(successMessage);
      setIsChangingCredentials(false);
      setCredentialsData({ newUsername: '', currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      console.error('Error changing credentials:', error);
      toast.error(error.message || t('profile.changeError') || 'Erreur lors de la modification des identifiants');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('profile.credentialsManagement') || 'Gestion des Identifiants'}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Dialog open={isChangingCredentials} onOpenChange={setIsChangingCredentials}>
          <DialogTrigger asChild>
            <Button variant="outline" className="flex items-center gap-2 w-full">
              <Key className="h-4 w-4" />
              {t('profile.changeCredentials') || 'Changer les identifiants'}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('profile.changeCredentials') || 'Changer les identifiants'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="currentPassword">{t('profile.currentPassword') || 'Mot de passe actuel'} *</Label>
                <div className="relative">
                  <Input
                    id="currentPassword"
                    type={showPassword ? "text" : "password"}
                    value={credentialsData.currentPassword}
                    onChange={(e) => setCredentialsData({...credentialsData, currentPassword: e.target.value})}
                    className="pr-10"
                    placeholder={t('profile.currentPasswordPlaceholder') || 'Saisissez votre mot de passe actuel'}
                    required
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
                  {t('profile.currentPasswordHelper') || 'Requis pour valider les modifications'}
                </p>
              </div>

              <div>
                <Label htmlFor="newUsername">{t('profile.newUsername') || 'Nouveau nom d\'utilisateur'} ({t('profile.optional') || 'optionnel'})</Label>
                <Input
                  id="newUsername"
                  type="text"
                  value={credentialsData.newUsername}
                  onChange={(e) => setCredentialsData({...credentialsData, newUsername: e.target.value})}
                  placeholder={t('profile.newUsernamePlaceholder') || 'nouveau_nom_utilisateur'}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {t('profile.newUsernameHelper') || 'Laissez vide si vous ne souhaitez pas changer le nom d\'utilisateur'}
                </p>
              </div>
              
              <div>
                <Label htmlFor="newPassword">{t('profile.newPassword') || 'Nouveau mot de passe'} ({t('profile.optional') || 'optionnel'})</Label>
                <div className="relative">
                  <Input
                    id="newPassword"
                    type={showPassword ? "text" : "password"}
                    value={credentialsData.newPassword}
                    onChange={(e) => setCredentialsData({...credentialsData, newPassword: e.target.value})}
                    className="pr-10"
                    placeholder={t('profile.newPasswordPlaceholder') || 'Nouveau mot de passe'}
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
                  {t('profile.newPasswordHelper') || 'Le mot de passe doit contenir au moins 6 caractères. Laissez vide si vous ne souhaitez pas le changer'}
                </p>
              </div>
              
              {credentialsData.newPassword && (
                <div>
                  <Label htmlFor="confirmPassword">{t('profile.confirmPassword') || 'Confirmer le nouveau mot de passe'}</Label>
                  <Input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    value={credentialsData.confirmPassword}
                    onChange={(e) => setCredentialsData({...credentialsData, confirmPassword: e.target.value})}
                    placeholder={t('profile.confirmPasswordPlaceholder') || 'Confirmer le mot de passe'}
                  />
                </div>
              )}

              {credentialsData.newUsername && (
                <div className="text-sm text-gray-600 p-3 bg-blue-50 border border-blue-200 rounded">
                  {t('profile.usernameChangeNote') || 'Le changement de nom d\'utilisateur nécessitera une nouvelle connexion.'}
                </div>
              )}
              
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsChangingCredentials(false)}>
                  {t('button.cancel') || 'Annuler'}
                </Button>
                <Button onClick={handleChangeCredentials} disabled={loading}>
                  {loading ? (t('profile.changing') || 'Modification...') : (t('button.modify') || 'Modifier')}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
