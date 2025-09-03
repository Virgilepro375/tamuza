import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle } from 'lucide-react';

interface DelivererGuardProps {
  children: React.ReactNode;
}

export function DelivererGuard({ children }: DelivererGuardProps) {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user || !profile) {
    return (
      <Card className="max-w-md mx-auto mt-8">
        <CardHeader>
          <CardTitle className="text-center flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            Accès refusé
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <p className="text-muted-foreground">
            Vous devez être connecté en tant que livreur pour accéder à cette page.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (profile.user_type !== 'deliverer') {
    return (
      <Card className="max-w-md mx-auto mt-8">
        <CardHeader>
          <CardTitle className="text-center flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            Accès refusé
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <p className="text-muted-foreground">
            Cette section est réservée aux livreurs.
          </p>
        </CardContent>
      </Card>
    );
  }

  return <>{children}</>;
}