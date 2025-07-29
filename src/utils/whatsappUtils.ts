
export const validateWhatsAppNumber = (number: string): boolean => {
  // Remove all non-digit characters
  const cleanNumber = number.replace(/\D/g, '');
  
  // Check if it's a valid Equatorial Guinea number
  // Formats acceptés:
  // - 9 chiffres (numéro local): XXXXXXXXX
  // - 12 chiffres avec code pays: 240XXXXXXXXX
  // - 13 chiffres avec + et code pays: +240XXXXXXXXX (sera nettoyé en 12 chiffres)
  
  // Numéro local (9 chiffres)
  if (cleanNumber.length === 9) {
    return /^[67]\d{8}$/.test(cleanNumber); // Must start with 6 or 7
  }
  
  // Numéro avec code pays (12 chiffres commençant par 240)
  if (cleanNumber.length === 12 && cleanNumber.startsWith('240')) {
    return /^240[67]\d{8}$/.test(cleanNumber);
  }
  
  // Numéro avec + (13 chiffres après nettoyage, commençant par 240)
  if (cleanNumber.length === 13 && cleanNumber.startsWith('240')) {
    return /^240[67]\d{8}$/.test(cleanNumber.substring(1));
  }
  
  return false;
};

export const formatWhatsAppNumber = (number: string): string => {
  if (!number) return '';
  
  const cleanNumber = number.replace(/\D/g, '');
  
  // Si c'est un numéro local (9 chiffres), ajouter le code pays
  if (cleanNumber.length === 9 && /^[67]/.test(cleanNumber)) {
    return `240${cleanNumber}`;
  }
  
  // Si c'est déjà formaté avec le code pays, retourner tel quel
  if (cleanNumber.length === 12 && cleanNumber.startsWith('240')) {
    return cleanNumber;
  }
  
  // Si c'est 13 chiffres (avec +), retourner les 12 derniers
  if (cleanNumber.length === 13 && cleanNumber.startsWith('240')) {
    return cleanNumber.substring(1);
  }
  
  // For international numbers, try to detect and format
  if (cleanNumber.length > 9) {
    return cleanNumber;
  }
  
  // Par défaut, retourner le numéro nettoyé
  return cleanNumber;
};

export const createWhatsAppUrl = (number: string, message: string): string => {
  const formattedNumber = formatWhatsAppNumber(number);
  
  if (!validateWhatsAppNumber(number)) {
    console.warn('Invalid WhatsApp number:', number);
  }
  
  const encodedMessage = encodeURIComponent(message);
  
  return `https://wa.me/${formattedNumber}?text=${encodedMessage}`;
};

export const getWhatsAppDeepLink = (number: string, message: string): string => {
  const formattedNumber = formatWhatsAppNumber(number);
  const encodedMessage = encodeURIComponent(message);
  
  return `whatsapp://send?phone=${formattedNumber}&text=${encodedMessage}`;
};
