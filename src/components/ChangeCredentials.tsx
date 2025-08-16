import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Eye, EyeOff, Key } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useLanguage } from '@/hooks/useLanguage';

export const ChangeCredentials = () => {
  const { user, profile } = useAuth();
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });
  
  const [formData, setFormData] = useState({
    currentPassword: '',
    newUsername: profile?.username || '',
    newPassword: '',
    confirmPassword: ''
  });

  const togglePasswordVisibility = (field: 'current' | 'new' | 'confirm') => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const handleChangeCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user || !profile) {
      toast.error('Session non valide');
      return;
    }

    // Validation
    if (!formData.currentPassword) {
      toast.error('Le mot de passe actuel est requis');
      return;
    }

    if (!formData.newUsername.trim()) {
      toast.error('Le nouveau nom d\'utilisateur est requis');
      return;
    }

    if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
      toast.error('Les mots de passe ne correspondent pas');
      return;
    }

    if (formData.newPassword && formData.newPassword.length < 6) {
      toast.error('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    setLoading(true);

    try {
      // Re-authenticate with current credentials
      const currentEmail = user.email;
      if (!currentEmail) {
        throw new Error('Email utilisateur non trouvé');
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: currentEmail,
        password: formData.currentPassword,
      });

      if (signInError) {
        throw new Error('Mot de passe actuel incorrect');
      }

      // Update credentials via edge function
      const { data, error: updateError } = await supabase.functions.invoke(
        'update-user-credentials',
        {
          body: {
            targetUserId: user.id,
            newPassword: formData.newPassword || undefined,
            newEmail: formData.newUsername.includes('@') 
              ? formData.newUsername 
              : `${formData.newUsername}@fooddelivery.com`
          }
        }
      );

      if (updateError) {
        throw new Error(updateError.message || 'Erreur lors de la mise à jour des identifiants');
      }

      // Update profile if username changed
      if (formData.newUsername !== profile.username) {
        const { error: profileError } = await supabase
          .from('profiles')
          .update({ username: formData.newUsername })
          .eq('id', user.id);

        if (profileError) {
          console.error('Error updating profile:', profileError);
          toast.error('Identifiants mis à jour mais erreur lors de la mise à jour du profil');
        }
      }

      toast.success('Identifiants mis à jour avec succès');
      setIsOpen(false);
      setFormData({
        currentPassword: '',
        newUsername: profile?.username || '',
        newPassword: '',
        confirmPassword: ''
      });

      // If password was changed, user will need to sign in again
      if (formData.newPassword) {
        toast.info('Veuillez vous reconnecter avec vos nouveaux identifiants');
        await supabase.auth.signOut();
      }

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
        <CardTitle className="flex items-center gap-2">
          <Key className="h-5 w-5" />
          Changement des identifiants
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4">
          Modifiez votre nom d'utilisateur et votre mot de passe
        </p>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="w-full">
              <Key className="h-4 w-4 mr-2" />
              Modifier les identifiants
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Modifier les identifiants</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleChangeCredentials} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="current-password">Mot de passe actuel *</Label>
                <div className="relative">
                  <Input
                    id="current-password"
                    type={showPasswords.current ? "text" : "password"}
                    value={formData.currentPassword}
                    onChange={(e) => setFormData(prev => ({ ...prev, currentPassword: e.target.value }))}
                    placeholder="Entrez votre mot de passe actuel"
                    required
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
                    onClick={() => togglePasswordVisibility('current')}
                  >
                    {showPasswords.current ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="new-username">Nouveau nom d'utilisateur *</Label>
                <Input
                  id="new-username"
                  type="text"
                  value={formData.newUsername}
                  onChange={(e) => setFormData(prev => ({ ...prev, newUsername: e.target.value }))}
                  placeholder="Entrez le nouveau nom d'utilisateur"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="new-password">Nouveau mot de passe (optionnel)</Label>
                <div className="relative">
                  <Input
                    id="new-password"
                    type={showPasswords.new ? "text" : "password"}
                    value={formData.newPassword}
                    onChange={(e) => setFormData(prev => ({ ...prev, newPassword: e.target.value }))}
                    placeholder="Entrez le nouveau mot de passe"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
                    onClick={() => togglePasswordVisibility('new')}
                  >
                    {showPasswords.new ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              {formData.newPassword && (
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirmer le nouveau mot de passe</Label>
                  <div className="relative">
                    <Input
                      id="confirm-password"
                      type={showPasswords.confirm ? "text" : "password"}
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                      placeholder="Confirmez le nouveau mot de passe"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
                      onClick={() => togglePasswordVisibility('confirm')}
                    >
                      {showPasswords.confirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              )}

              <div className="bg-muted p-3 rounded text-sm">
                <p className="font-medium mb-1">Notes importantes :</p>
                <ul className="text-muted-foreground space-y-1 text-xs">
                  <li>• Le mot de passe actuel est requis pour valider les changements</li>
                  <li>• Si vous changez le mot de passe, vous devrez vous reconnecter</li>
                  <li>• Le nom d'utilisateur doit être unique</li>
                </ul>
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="submit" disabled={loading} className="flex-1">
                  {loading ? 'Modification...' : 'Modifier'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                  Annuler
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};