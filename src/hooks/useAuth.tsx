
import { useState, useEffect, createContext, useContext } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signIn: (username: string, password: string) => Promise<{ error: any }>;
  signUp: (username: string, password: string, firstName?: string, lastName?: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('Auth state changed:', event, session);
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (username: string, password: string) => {
    try {
      // Dans Supabase, nous devons utiliser l'email pour la connexion
      // Nous allons d'abord chercher l'email basé sur le nom d'utilisateur
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', username)
        .single();

      if (profileError || !profile) {
        return { error: { message: 'Nom d\'utilisateur ou mot de passe incorrect' } };
      }

      // Récupérer l'email de l'utilisateur depuis auth.users
      const { data: authUser, error: authError } = await supabase.auth.admin.getUserById(profile.id);
      
      if (authError || !authUser.user?.email) {
        // Fallback: essayer avec le nom d'utilisateur comme email
        const { error } = await supabase.auth.signInWithPassword({
          email: `${username}@fooddelivery.local`,
          password,
        });
        return { error };
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: authUser.user.email,
        password,
      });

      return { error };
    } catch (error) {
      console.error('Sign in error:', error);
      return { error: { message: 'Erreur lors de la connexion' } };
    }
  };

  const signUp = async (username: string, password: string, firstName?: string, lastName?: string) => {
    try {
      const redirectUrl = `${window.location.origin}/`;
      
      const { error } = await supabase.auth.signUp({
        email: `${username}@fooddelivery.local`,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            username,
            first_name: firstName,
            last_name: lastName,
          }
        }
      });

      return { error };
    } catch (error) {
      console.error('Sign up error:', error);
      return { error: { message: 'Erreur lors de l\'inscription' } };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const value = {
    user,
    session,
    loading,
    signIn,
    signUp,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
