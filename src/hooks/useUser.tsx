
import { useAuth } from './useAuth';

export const useUser = () => {
  const { user, session, isLoading } = useAuth();
  
  return {
    user,
    session,
    isLoading
  };
};
