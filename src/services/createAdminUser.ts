
// This file has been deprecated for security reasons.
// Use secureAdminInit.ts instead which generates secure random passwords
// and follows security best practices.

export const createAdminUser = async () => {
  console.warn('⚠️  createAdminUser is deprecated for security reasons. Use initializeSecureAdmin instead.');
  return { 
    success: false, 
    error: 'This function has been deprecated for security reasons. Use the secure admin initialization instead.' 
  };
};
