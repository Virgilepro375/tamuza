
import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, LogIn } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface AdminGuardProps {
  children: React.ReactNode;
}

export function AdminGuard({ children }: AdminGuardProps) {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-delivery-orange"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <Card className="max-w-md mx-auto mt-8">
        <CardHeader>
          <CardTitle className="text-center flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Accès administrateur requis
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-gray-600">
            Vous devez être connecté en tant qu'administrateur pour accéder à cette section
          </p>
          <Button onClick={() => navigate('/login')} className="flex items-center gap-2">
            <LogIn className="h-4 w-4" />
            Se connecter
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!profile || profile.user_type !== 'admin') {
    return (
      <Card className="max-w-md mx-auto mt-8">
        <CardHeader>
          <CardTitle className="text-center flex items-center gap-2 text-red-600">
            <Shield className="h-5 w-5" />
            Accès refusé
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-gray-600">
            Vous n'avez pas les permissions administrateur nécessaires pour accéder à cette section
          </p>
          <Button variant="outline" onClick={() => navigate('/')}>
            Retour à l'accueil
          </Button>
        </CardContent>
      </Card>
    );
  }

  return <>{children}</>;
}
