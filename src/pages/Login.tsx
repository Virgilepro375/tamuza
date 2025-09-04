
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Lock, LogIn, User, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/hooks/useLanguage';
import { validateUsername, validatePassword } from '@/utils/authUtils';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const { signIn, user, profile } = useAuth();
  const { toast } = useToast();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [nextParam, setNextParam] = useState<string | null>(null);

  useEffect(() => {
    const initialUsername = searchParams.get('username');
    const next = searchParams.get('next');
    if (initialUsername) setUsername(initialUsername.toLowerCase());
    if (next) setNextParam(next);
  }, [searchParams]);

  useEffect(() => {
    if (user && profile && !loading) {
      console.log('User authenticated, redirecting based on user_type:', profile.user_type);
      
      let redirectPath = nextParam || '/';
      
      switch (profile.user_type) {
        case 'admin':
          redirectPath = '/admin/dashboard';
          break;
        case 'restaurant':
          redirectPath = '/restaurant-dashboard';
          break;
        case 'deliverer':
          redirectPath = '/deliverer-dashboard';
          break;
        case 'client':
        default:
          redirectPath = nextParam || '/';
          break;
      }
      
      console.log('Redirecting to:', redirectPath);
      navigate(redirectPath, { replace: true });
    }
  }, [user, profile, loading, nextParam, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const usernameValidation = validateUsername(username);
    const passwordValidation = validatePassword(password);

    if (!usernameValidation.isValid) {
      toast({
        title: t('error.title'),
        description: usernameValidation.error,
        variant: "destructive"
      });
      return;
    }

    if (!passwordValidation.isValid) {
      toast({
        title: t('error.title'),
        description: passwordValidation.error,
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    setIsConnecting(true);

    try {
      const { error } = await signIn(username, password);
      
      if (error) {
        let errorMessage = t('login.errorDefault');
        
        if (error.message?.includes('Invalid login credentials')) {
          errorMessage = t('login.invalidCredentials');
        } else if (error.message?.includes('Too many requests')) {
          errorMessage = t('login.tooManyRequests');
        }
        
        toast({
          title: t('error.title'),
          description: errorMessage,
          variant: "destructive"
        });
        setIsConnecting(false);
        } else {
          toast({
            title: t('login.successTitle'),
            description: t('login.successMessage')
          });
          // Remove the setTimeout and let the useEffect handle redirection
        }
    } catch (error) {
      toast({
        title: t('error.title'),
        description: t('login.errorDefault'),
        variant: "destructive"
      });
      setIsConnecting(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex items-center mb-4">
            <Link to="/">
              <Button variant="ghost" className="mr-2">
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t('profile.back')}
              </Button>
            </Link>
          </div>
          <CardTitle className="text-2xl font-bold text-center">{t('login.title')}</CardTitle>
          <p className="text-gray-600 text-center">
            {t('login.description')}
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">{t('profile.username')} *</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="username"
                  type="text"
                  placeholder={t('auth.usernamePlaceholder')}
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase())}
                  className="pl-10"
                  required
                  disabled={loading}
                  autoComplete="username"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">{t('login.password')} *</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10"
                  required
                  disabled={loading}
                  autoComplete="current-password"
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

            <Button 
              type="submit" 
              className={`w-full bg-delivery-orange hover:bg-delivery-orange-hover transition-all duration-300 ${
                isConnecting ? 'animate-pulse scale-105' : ''
              }`}
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {isConnecting ? t('login.connecting') : t('loading')}
                </div>
              ) : (
                <>
                  {t('login.submit')}
                  <LogIn className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600">
              {t('login.noAccount')}{' '}
              <Link 
                to="/register" 
                className="text-delivery-orange hover:underline animate-pulse font-semibold"
                style={{
                  animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
                }}
              >
                {t('login.register')}
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
