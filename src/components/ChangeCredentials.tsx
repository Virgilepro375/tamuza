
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
      toast.error(t('credentials.currentPasswordRequired'));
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
        toast.error(t('credentials.passwordMismatch'));
        return;
      }

      updates.password = credentialsData.newPassword;
      hasChanges = true;
    }

    if (!hasChanges) {
      toast.error(t('credentials.noChangesError'));
      return;
    }

    setLoading(true);
    try {
      // Vérifier d'abord l'ancien mot de passe en tentant une réauthentification
      const { data: currentUser } = await supabase.auth.getUser();
      if (!currentUser.user?.email) {
        throw new Error(t('credentials.userNotFound'));
      }

      const { error: reauthError } = await supabase.auth.signInWithPassword({
        email: currentUser.user.email,
        password: credentialsData.currentPassword,
      });

      if (reauthError) {
        toast.error(t('credentials.incorrectCurrentPassword'));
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

      let successMessage = t('credentials.changeSuccess');
      if (updates.email && updates.password) {
        successMessage = t('credentials.usernamePasswordChangeSuccess');
      } else if (updates.email) {
        successMessage = t('credentials.usernameChangeSuccess');
      } else if (updates.password) {
        successMessage = t('credentials.passwordChangeSuccess');
      }

      toast.success(successMessage);
      setIsChangingCredentials(false);
      setCredentialsData({ newUsername: '', currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      console.error('Error changing credentials:', error);
      toast.error(error.message || t('credentials.changeError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('credentials.title')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Dialog open={isChangingCredentials} onOpenChange={setIsChangingCredentials}>
          <DialogTrigger asChild>
            <Button variant="outline" className="flex items-center gap-2 w-full">
              <Key className="h-4 w-4" />
              {t('credentials.changeCredentials')}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('credentials.changeCredentials')}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="currentPassword">{t('credentials.currentPassword')} *</Label>
                <div className="relative">
                  <Input
                    id="currentPassword"
                    type={showPassword ? "text" : "password"}
                    value={credentialsData.currentPassword}
                    onChange={(e) => setCredentialsData({...credentialsData, currentPassword: e.target.value})}
                    className="pr-10"
                    placeholder={t('credentials.currentPasswordPlaceholder')}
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
                  {t('credentials.currentPasswordHelper')}
                </p>
              </div>

              <div>
                <Label htmlFor="newUsername">{t('credentials.newUsername')} ({t('credentials.optional')})</Label>
                <Input
                  id="newUsername"
                  type="text"
                  value={credentialsData.newUsername}
                  onChange={(e) => setCredentialsData({...credentialsData, newUsername: e.target.value})}
                  placeholder={t('credentials.newUsernamePlaceholder')}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {t('credentials.newUsernameHelper')}
                </p>
              </div>
              
              <div>
                <Label htmlFor="newPassword">{t('credentials.newPassword')} ({t('credentials.optional')})</Label>
                <div className="relative">
                  <Input
                    id="newPassword"
                    type={showPassword ? "text" : "password"}
                    value={credentialsData.newPassword}
                    onChange={(e) => setCredentialsData({...credentialsData, newPassword: e.target.value})}
                    className="pr-10"
                    placeholder={t('credentials.newPasswordPlaceholder')}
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
                  {t('credentials.newPasswordHelper')}
                </p>
              </div>
              
              {credentialsData.newPassword && (
                <div>
                  <Label htmlFor="confirmPassword">{t('credentials.confirmPassword')}</Label>
                  <Input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    value={credentialsData.confirmPassword}
                    onChange={(e) => setCredentialsData({...credentialsData, confirmPassword: e.target.value})}
                    placeholder={t('credentials.confirmPasswordPlaceholder')}
                  />
                </div>
              )}

              {credentialsData.newUsername && (
                <div className="text-sm text-gray-600 p-3 bg-blue-50 border border-blue-200 rounded">
                  {t('credentials.usernameChangeNote')}
                </div>
              )}
              
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsChangingCredentials(false)}>
                  {t('button.cancel')}
                </Button>
                <Button onClick={handleChangeCredentials} disabled={loading}>
                  {loading ? t('credentials.changing') : t('button.modify')}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
