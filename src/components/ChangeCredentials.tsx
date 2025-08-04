
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Eye, EyeOff, Key, Mail, Settings } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { validatePassword } from '@/utils/authUtils';
import { useLanguage } from '@/hooks/useLanguage';

export function ChangeCredentials() {
  const { t } = useLanguage();
  const [showPassword, setShowPassword] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isChangingEmail, setIsChangingEmail] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [newEmail, setNewEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChangePassword = async () => {
    const passwordValidation = validatePassword(passwordData.newPassword, t);
    
    if (!passwordValidation.isValid) {
      toast.error(passwordValidation.error);
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error(t('auth.passwordMismatch'));
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: passwordData.newPassword
      });

      if (error) throw error;

      toast.success(t('message.passwordChanged'));
      setIsChangingPassword(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      console.error('Error changing password:', error);
      toast.error(error.message || t('message.passwordChangeError'));
    } finally {
      setLoading(false);
    }
  };

  const handleChangeEmail = async () => {
    if (!newEmail || !newEmail.includes('@')) {
      toast.error(t('auth.invalidEmail'));
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        email: newEmail
      });

      if (error) throw error;

      toast.success(t('message.emailChanged'));
      setIsChangingEmail(false);
      setNewEmail('');
    } catch (error: any) {
      console.error('Error changing email:', error);
      toast.error(error.message || t('message.emailChangeError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('credentials.title')}</CardTitle>
      </CardHeader>
      <CardContent>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="w-full flex items-center justify-center gap-2">
              <Settings className="h-4 w-4" />
              {t('credentials.changeCredentials')}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-full">
            <DropdownMenuItem onClick={() => setIsChangingPassword(true)}>
              <Key className="h-4 w-4 mr-2" />
              {t('credentials.changePassword')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setIsChangingEmail(true)}>
              <Mail className="h-4 w-4 mr-2" />
              {t('credentials.changeEmail')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Password Change Dialog */}
        <Dialog open={isChangingPassword} onOpenChange={setIsChangingPassword}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('credentials.changePassword')}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="currentPassword">{t('credentials.currentPassword')}</Label>
                <div className="relative">
                  <Input
                    id="currentPassword"
                    type={showPassword ? "text" : "password"}
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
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
              <div>
                <Label htmlFor="newPassword">{t('credentials.newPassword')}</Label>
                <Input
                  id="newPassword"
                  type={showPassword ? "text" : "password"}
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {t('credentials.passwordRequirement')}
                </p>
              </div>
              <div>
                <Label htmlFor="confirmPassword">{t('credentials.confirmPassword')}</Label>
                <Input
                  id="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsChangingPassword(false)}>
                  {t('button.cancel')}
                </Button>
                <Button onClick={handleChangePassword} disabled={loading}>
                  {loading ? t('message.updating') : t('button.update')}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Email Change Dialog */}
        <Dialog open={isChangingEmail} onOpenChange={setIsChangingEmail}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('credentials.changeEmail')}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="newEmail">{t('credentials.newEmail')}</Label>
                <Input
                  id="newEmail"
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="nueva@email.com"
                />
              </div>
              <div className="text-sm text-gray-600">
                {t('credentials.emailConfirmation')}
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsChangingEmail(false)}>
                  {t('button.cancel')}
                </Button>
                <Button onClick={handleChangeEmail} disabled={loading}>
                  {loading ? t('message.updating') : t('button.update')}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
