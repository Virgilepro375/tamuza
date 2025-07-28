
export const validateWhatsAppNumber = (number: string): boolean => {
  // Remove all non-digit characters
  const cleanNumber = number.replace(/\D/g, '');
  
  // Check if it's a valid Equatorial Guinea number
  // Equatorial Guinea: +240 followed by 9 digits
  if (cleanNumber.length === 9 && cleanNumber.startsWith('240')) {
    return true;
  }
  
  // Check if it's a local number (without country code)
  if (cleanNumber.length === 9 && !cleanNumber.startsWith('240')) {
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
  
  // If it's a local Equatorial Guinea number (9 digits without country code), add country code
  if (cleanNumber.length === 9 && !cleanNumber.startsWith('240')) {
    return `240${cleanNumber}`;
  }
  
  // If it already has country code, return as is
  return cleanNumber;
};

export const createWhatsAppUrl = (number: string, message: string): string => {
  const formattedNumber = formatWhatsAppNumber(number);
  const encodedMessage = encodeURIComponent(message);
  
  return `https://wa.me/${formattedNumber}?text=${encodedMessage}`;
};
