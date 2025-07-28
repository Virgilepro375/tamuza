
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
    return true;
  }
  
  // Numéro avec code pays (12 chiffres commençant par 240)
  if (cleanNumber.length === 12 && cleanNumber.startsWith('240')) {
    return true;
  }
  
  // Numéro avec + (13 chiffres après nettoyage, commençant par 240)
  if (cleanNumber.length === 13 && cleanNumber.startsWith('240')) {
    return true;
  }
  
  return false;
};

export const formatWhatsAppNumber = (number: string): string => {
  const cleanNumber = number.replace(/\D/g, '');
  
  // Si c'est un numéro local (9 chiffres), ajouter le code pays
  if (cleanNumber.length === 9) {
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
  
  // Par défaut, retourner le numéro nettoyé
  return cleanNumber;
};

export const createWhatsAppUrl = (number: string, message: string): string => {
  const formattedNumber = formatWhatsAppNumber(number);
  const encodedMessage = encodeURIComponent(message);
  
  return `https://wa.me/${formattedNumber}?text=${encodedMessage}`;
};
