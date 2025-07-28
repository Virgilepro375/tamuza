
import { useAuth } from './useAuth';

export const useUser = () => {
  const { user, session, loading } = useAuth();
  
  return {
    user,
    session,
    loading
  };
};
