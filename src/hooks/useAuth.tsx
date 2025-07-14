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

  const createProfileIfMissing = async (userId: string, userMetadata: any = {}) => {
    try {
      console.log('Checking if profile exists for user:', userId);
      
      // First check if profile already exists
      const { data: existingProfile, error: checkError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (checkError && checkError.code !== 'PGRST116') {
        console.error('Error checking existing profile:', checkError);
        return null;
      }

      if (existingProfile) {
        console.log('Profile already exists:', existingProfile);
        return existingProfile;
      }

      // Profile doesn't exist, create it
      console.log('Creating new profile for user:', userId);
      const { data: newProfile, error: createError } = await supabase
        .from('profiles')
        .insert({
          id: userId,
          username: userMetadata.username || null,
          first_name: userMetadata.first_name || null,
          last_name: userMetadata.last_name || null,
          user_type: 'client'
        })
        .select()
        .single();

      if (createError) {
        console.error('Error creating profile:', createError);
        return null;
      }

      console.log('Profile created successfully:', newProfile);
      return newProfile;
    } catch (error) {
      console.error('Error in createProfileIfMissing:', error);
      return null;
    }
  };

  const fetchProfile = async (userId: string, retryCount = 0): Promise<UserProfile | null> => {
    try {
      console.log('Fetching profile for user:', userId, 'Retry count:', retryCount);
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      
      if (error) {
        console.error('Error fetching profile:', error);
        
        // Si le profil n'existe pas, essayons de le créer
        if (error.code === 'PGRST116') {
          console.log('Profile not found, attempting to create...');
          const newProfile = await createProfileIfMissing(userId);
          if (newProfile) {
            const typedProfile: UserProfile = {
              ...newProfile,
              user_type: (newProfile.user_type as 'client' | 'restaurant' | 'admin') || 'client'
            };
            return typedProfile;
          }
        }
        
        // Si c'est une erreur de JWT expiré et qu'on n'a pas encore fait de retry
        if (error.code === 'PGRST301' && retryCount === 0) {
          console.log('JWT expired, attempting to refresh session...');
          const { data: { session: refreshedSession }, error: refreshError } = await supabase.auth.getSession();
          
          if (refreshError) {
            console.error('Error refreshing session:', refreshError);
            return null;
          }
          
          if (refreshedSession) {
            console.log('Session refreshed successfully, retrying profile fetch...');
            return fetchProfile(userId, retryCount + 1);
          }
        }
        
        return null;
      }
      
      console.log('Profile fetched successfully:', data);
      
      const typedProfile: UserProfile = {
        ...data,
        user_type: (data.user_type as 'client' | 'restaurant' | 'admin') || 'client'
      };
      
      return typedProfile;
    } catch (error) {
      console.error('Error in fetchProfile:', error);
      return null;
    }
  };

  const refreshSessionAndProfile = async () => {
    try {
      console.log('Refreshing session and profile...');
      
      const { data: { session: currentSession }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Error getting session:', error);
        setSession(null);
        setUser(null);
        setProfile(null);
        return;
      }

      console.log('Current session:', currentSession?.user?.email || 'No session');
      
      setSession(currentSession);
      setUser(currentSession?.user ?? null);
      
      if (currentSession?.user) {
        const userProfile = await fetchProfile(currentSession.user.id);
        setProfile(userProfile);
      } else {
        setProfile(null);
      }
    } catch (error) {
      console.error('Error refreshing session and profile:', error);
      setSession(null);
      setUser(null);
      setProfile(null);
    }
  };

  useEffect(() => {
    let mounted = true;

    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.email);
        
        if (!mounted) return;
        
        setSession(session);
        setUser(session?.user ?? null);
        
        if (event === 'SIGNED_OUT' || !session) {
          setProfile(null);
          setLoading(false);
          return;
        }
        
        if (event === 'TOKEN_REFRESHED') {
          console.log('Token refreshed, updating profile...');
        }
        
        if (session?.user) {
          // Use setTimeout to avoid potential recursion issues
          setTimeout(async () => {
            if (!mounted) return;
            
            const userProfile = await fetchProfile(session.user.id);
            if (mounted) {
              setProfile(userProfile);
              setLoading(false);
            }
          }, 100);
        } else {
          setLoading(false);
        }
      }
    );

    // Initial session check
    refreshSessionAndProfile().finally(() => {
      if (mounted) {
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (username: string, password: string) => {
    try {
      setLoading(true);
      
      console.log('Attempting to sign in with username:', username);
      
      let email: string;
      
      // Pour l'admin, on utilise l'email spécial
      if (username === 'admin') {
        email = 'admin@fooddelivery.com';
      } else {
        // Pour tous les autres utilisateurs, on essaie d'abord avec @temp.local (pour les comptes créés via le formulaire)
        // puis avec @fooddelivery.local (pour les comptes créés manuellement)
        email = `${username}@temp.local`;
      }
      
      console.log('Using email for login:', email);
      
      let { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      // Si la connexion échoue avec @temp.local, essayons avec @fooddelivery.local
      if (error && username !== 'admin') {
        console.log('First attempt failed, trying with @fooddelivery.local');
        email = `${username}@fooddelivery.local`;
        console.log('Using email for login (second attempt):', email);
        
        const secondAttempt = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        
        data = secondAttempt.data;
        error = secondAttempt.error;
      }

      if (error) {
        console.error('Sign in error:', error);
        return { error };
      }
      
      console.log('Sign in successful:', data.user?.email);
      
      return { error: null };
    } catch (error) {
      console.error('Sign in error:', error);
      return { error: { message: 'Erreur lors de la connexion' } };
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (username: string, password: string, firstName?: string, lastName?: string) => {
    try {
      setLoading(true);
      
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
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      console.log('Signing out user...');
      
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error('Error signing out:', error);
        throw error;
      }
      
      console.log('Successfully signed out');
      
      // L'état sera géré par onAuthStateChange
      
    } catch (error) {
      console.error('Sign out error:', error);
      // En cas d'erreur, forcer la réinitialisation
      setSession(null);
      setUser(null);
      setProfile(null);
      setLoading(false);
    }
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
