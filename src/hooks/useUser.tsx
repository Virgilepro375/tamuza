
import { useAuth } from './useAuth';

export const useUser = () => {
  const { user, session, loading, profile } = useAuth();
  
  const getDisplayName = () => {
    if (!profile) return '';
    
    // Priorité : first_name + last_name, sinon username
    if (profile.first_name) {
      return profile.last_name 
        ? `${profile.first_name} ${profile.last_name}` 
        : profile.first_name;
    }
    
    return profile.username || '';
  };
  
  return {
    user,
    session,
    loading,
    profile,
    displayName: getDisplayName()
  };
};
