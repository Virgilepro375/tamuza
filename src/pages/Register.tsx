
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, UserPlus, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/hooks/useLanguage';
import { UsernameInput } from '@/components/UsernameInput';
import { validateUsername, validatePassword } from '@/utils/authUtils';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    firstName: '',
    lastName: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isUsernameValid, setIsUsernameValid] = useState(false);
  const [isUsernameAvailable, setIsUsernameAvailable] = useState(false);
  const { signUp, user } = useAuth();
  const { toast } = useToast();
  const { t } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleUsernameChange = (username: string) => {
    setFormData({
      ...formData,
      username
    });
  };

  const handleUsernameValidation = (isValid: boolean, isAvailable: boolean) => {
    setIsUsernameValid(isValid);
    setIsUsernameAvailable(isAvailable);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('Form submission started', {
      username: formData.username,
      isUsernameValid,
      isUsernameAvailable,
      passwordLength: formData.password.length,
      passwordsMatch: formData.password === formData.confirmPassword
    });
    
    const usernameValidation = validateUsername(formData.username);
    const passwordValidation = validatePassword(formData.password);
    
    if (!usernameValidation.isValid) {
      console.log('Username validation failed:', usernameValidation.error);
      toast({
        title: t('auth.registerError'),
        description: usernameValidation.error,
        variant: "destructive"
      });
      return;
    }

    if (!isUsernameAvailable) {
      console.log('Username not available');
      toast({
        title: t('auth.registerError'),
        description: "Ce nom d'utilisateur est déjà pris",
        variant: "destructive"
      });
      return;
    }

    if (!passwordValidation.isValid) {
      toast({
        title: t('message.error'),
        description: passwordValidation.error,
        variant: "destructive"
      });
      return;
    }
    
    if (formData.password !== formData.confirmPassword) {
      toast({
        title: t('message.error'),
        description: t('password.mismatch'),
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      console.log('Starting user registration with:', {
        username: formData.username,
        firstName: formData.firstName,
        lastName: formData.lastName,
        passwordLength: formData.password.length
      });

      const { error } = await signUp(
        formData.email,
        formData.password,
        formData.username,
        formData.firstName,
        formData.lastName
      );
      
      console.log('Registration result:', { error: error?.message });
      
      if (error) {
        console.error('Registration error details:', error);
        let errorMessage = t('auth.registerError');
        
        if (error.message?.includes('duplicate key value violates unique constraint')) {
          errorMessage = "Ce nom d'utilisateur est déjà pris";
        } else if (error.message?.includes('Password should be at least 6 characters')) {
          errorMessage = t('password.minLength');
        } else if (error.message?.includes('User already registered')) {
          errorMessage = "Cet utilisateur est déjà enregistré";
        } else if (error.message?.includes('signup_disabled')) {
          errorMessage = "L'inscription est actuellement désactivée";
        } else {
          errorMessage = `Erreur d'inscription: ${error.message}`;
        }
        
        toast({
          title: t('auth.registerError'),
          description: errorMessage,
          variant: "destructive"
        });
      } else {
        console.log('Registration successful, redirecting to login');
        toast({
          title: t('auth.registerSuccess'),
          description: t('message.created')
        });
        navigate('/login');
      }
    } catch (error) {
      console.error('Unexpected registration error:', error);
      toast({
        title: t('message.error'),
        description: `Erreur inattendue: ${error instanceof Error ? error.message : 'Erreur inconnue'}`,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = formData.email &&
                     isUsernameValid && 
                     isUsernameAvailable &&
                     formData.password.length >= 6 && 
                     formData.password === formData.confirmPassword;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex items-center mb-4">
            <Link to="/">
              <Button variant="ghost" className="mr-2">
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t('auth.backToHome')}
              </Button>
            </Link>
          </div>
          <CardTitle className="text-2xl font-bold text-center">{t('auth.register')}</CardTitle>
          <p className="text-gray-600 text-center">
            {t('auth.registerDesc')}
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">{t('auth.email')} *</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="exemple@email.com"
                value={formData.email}
                onChange={handleChange}
                disabled={loading}
                autoComplete="email"
                required
              />
            </div>

            <UsernameInput
              value={formData.username}
              onChange={handleUsernameChange}
              onValidationChange={handleUsernameValidation}
              disabled={loading}
              showEmailPreview={false}
            />

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">{t('auth.firstName')}</Label>
                <Input
                  id="firstName"
                  name="firstName"
                  type="text"
                  placeholder={t('auth.firstName')}
                  value={formData.firstName}
                  onChange={handleChange}
                  disabled={loading}
                  autoComplete="given-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">{t('auth.lastName')}</Label>
                <Input
                  id="lastName"
                  name="lastName"
                  type="text"
                  placeholder={t('auth.lastName')}
                  value={formData.lastName}
                  onChange={handleChange}
                  disabled={loading}
                  autoComplete="family-name"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">{t('auth.password')} *</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  className="pl-10 pr-10"
                  required
                  disabled={loading}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <p className="text-xs text-gray-500">
                {t('password.minLength')}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">{t('auth.confirmPassword')} *</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="pl-10 pr-10"
                  required
                  disabled={loading}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full bg-delivery-orange hover:bg-delivery-orange-hover"
              disabled={loading || !isFormValid}
            >
              {loading ? t('message.loading') : t('auth.register')}
              <UserPlus className="ml-2 h-4 w-4" />
            </Button>
          </form>

          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600">
              {t('auth.hasAccount')}{' '}
              <Link to="/login" className="text-delivery-orange hover:underline">
                {t('auth.login')}
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Register;
