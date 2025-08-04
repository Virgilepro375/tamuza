export const USERNAME_RULES = {
  MIN_LENGTH: 3,
  MAX_LENGTH: 20,
  PATTERN: /^[a-z0-9_-]+$/,
  DOMAIN: '@fooddelivery.local'
};

export const PASSWORD_RULES = {
  MIN_LENGTH: 6,
  MAX_LENGTH: 50
};

export interface UsernameValidation {
  isValid: boolean;
  error?: string;
}

export interface PasswordValidation {
  isValid: boolean;
  error?: string;
}

export const validateUsername = (username: string, t?: (key: string, options?: any) => string): UsernameValidation => {
  if (!username) {
    return { 
      isValid: false, 
      error: t ? t('username.required') : "Le nom d'utilisateur est requis"
    };
  }

  if (username.length < USERNAME_RULES.MIN_LENGTH) {
    return { 
      isValid: false, 
      error: t ? t('username.minLength', { minLength: USERNAME_RULES.MIN_LENGTH }) : `Le nom d'utilisateur doit contenir au moins ${USERNAME_RULES.MIN_LENGTH} caractères`
    };
  }

  if (username.length > USERNAME_RULES.MAX_LENGTH) {
    return { 
      isValid: false, 
      error: t ? t('username.maxLength', { maxLength: USERNAME_RULES.MAX_LENGTH }) : `Le nom d'utilisateur ne peut pas dépasser ${USERNAME_RULES.MAX_LENGTH} caractères`
    };
  }

  if (!USERNAME_RULES.PATTERN.test(username)) {
    return { 
      isValid: false, 
      error: t ? t('username.invalidPattern') : "Seules les lettres minuscules, chiffres, tirets (-) et underscores (_) sont autorisés"
    };
  }

  return { isValid: true };
};

export const validatePassword = (password: string, t?: (key: string) => string): PasswordValidation => {
  if (!password) {
    return { 
      isValid: false, 
      error: t ? t('password.new') : "Le mot de passe est requis"
    };
  }

  if (password.length < PASSWORD_RULES.MIN_LENGTH) {
    return { 
      isValid: false, 
      error: t ? t('password.minLength') : `Le mot de passe doit contenir au moins ${PASSWORD_RULES.MIN_LENGTH} caractères`
    };
  }

  if (password.length > PASSWORD_RULES.MAX_LENGTH) {
    return { 
      isValid: false, 
      error: t ? t('password.maxLength') : `Le mot de passe ne peut pas dépasser ${PASSWORD_RULES.MAX_LENGTH} caractères`
    };
  }

  return { isValid: true };
};

export const generateEmailFromUsername = (username: string): string => {
  return `${username.toLowerCase()}${USERNAME_RULES.DOMAIN}`;
};

export const extractUsernameFromEmail = (email: string): string | null => {
  if (email.endsWith(USERNAME_RULES.DOMAIN)) {
    return email.replace(USERNAME_RULES.DOMAIN, '');
  }
  return null;
};
