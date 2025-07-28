
export const validateWhatsAppNumber = (number: string): boolean => {
  // Remove all non-digit characters
  const cleanNumber = number.replace(/\D/g, '');
  
  // Check if it's a valid Senegal number (8 or 9 digits) or international format
  if (cleanNumber.length === 8 || cleanNumber.length === 9) {
    return true;
  }
  
  // Check if it's international format (starting with country code)
  if (cleanNumber.length >= 10 && cleanNumber.length <= 15) {
    return true;
  }
  
  return false;
};

export const formatWhatsAppNumber = (number: string): string => {
  const cleanNumber = number.replace(/\D/g, '');
  
  // If it's a local Senegal number, add country code
  if (cleanNumber.length === 8 || cleanNumber.length === 9) {
    return `221${cleanNumber}`;
  }
  
  // If it already has country code, return as is
  return cleanNumber;
};

export const createWhatsAppUrl = (number: string, message: string): string => {
  const formattedNumber = formatWhatsAppNumber(number);
  const encodedMessage = encodeURIComponent(message);
  
  return `https://wa.me/${formattedNumber}?text=${encodedMessage}`;
};
