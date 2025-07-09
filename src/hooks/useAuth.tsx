
import { useState, useEffect, createContext, useContext } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

interface UserProfile {
  id: string;
  username: string | null;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  user_type: 'client' | 'restaurant' | 'admin';
  created_at: string;
  updated_at: string;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  loading: boolean;
  signIn: (username: string, password: string) => Promise<{ error: any }>;
  signUp: (username: string, password: string, firstName?: string, lastName?: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      
      if (error) {
        console.error('Error fetching profile:', error);
        
        // Si le profil n'existe pas, on le crée automatiquement
        if (error.code === 'PGRST116') {
          console.log('Profile not found, creating default profile...');
          
          // Récupérer les données utilisateur depuis auth
          const { data: { user: authUser } } = await supabase.auth.getUser();
          
          if (authUser) {
            const defaultProfile = {
              id: userId,
              username: authUser.user_metadata?.username || authUser.email?.split('@')[0] || 'user',
              first_name: authUser.user_metadata?.first_name || null,
              last_name: authUser.user_metadata?.last_name || null,
              phone: null,
              user_type: authUser.email === 'admin@fooddelivery.com' ? 'admin' : 'client'
            };

            const { data: newProfile, error: insertError } = await supabase
              .from('profiles')
              .insert([defaultProfile])
              .select()
              .single();

            if (insertError) {
              console.error('Error creating profile:', insertError);
              return null;
            }

            console.log('Profile created successfully:', newProfile);
            return newProfile as UserProfile;
          }
        }
        
        return null;
      }
      
      // Type assertion pour s'assurer que user_type est du bon type
      const typedProfile: UserProfile = {
        ...data,
        user_type: (data.user_type as 'client' | 'restaurant' | 'admin') || 'client'
      };
      
      return typedProfile;
    } catch (error) {
      console.error('Error fetching profile:', error);
      return null;
    }
  };

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session);
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          // Fetch user profile
          setTimeout(async () => {
            const userProfile = await fetchProfile(session.user.id);
            setProfile(userProfile);
          }, 0);
        } else {
          setProfile(null);
        }
        
        setLoading(false);
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        const userProfile = await fetchProfile(session.user.id);
        setProfile(userProfile);
      }
      
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (username: string, password: string) => {
    try {
      // Pour l'admin, on utilise l'email directement
      if (username === 'admin') {
        const { error } = await supabase.auth.signInWithPassword({
          email: 'admin@fooddelivery.com',
          password,
        });
        return { error };
      }

      // Pour les autres utilisateurs, on utilise l'email généré
      const { error } = await supabase.auth.signInWithPassword({
        email: `${username}@fooddelivery.local`,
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
    profile,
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
