
export const generatePassword = (length: number = 12): string => {
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';
  
  const allChars = uppercase + lowercase + numbers + symbols;
  let password = '';
  
  // Ensure at least one character from each category
  password += uppercase[Math.floor(Math.random() * uppercase.length)];
  password += lowercase[Math.floor(Math.random() * lowercase.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];
  password += symbols[Math.floor(Math.random() * symbols.length)];
  
  // Fill the rest randomly
  for (let i = password.length; i < length; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)];
  }
  
  // Shuffle the password
  return password.split('').sort(() => Math.random() - 0.5).join('');
};

export const generateUsername = (firstName: string, lastName: string): string => {
  const firstPart = firstName.toLowerCase().replace(/[^a-z]/g, '').substring(0, 3);
  const lastPart = lastName.toLowerCase().replace(/[^a-z]/g, '').substring(0, 3);
  const randomNum = Math.floor(Math.random() * 999) + 1;
  
  return `${firstPart}${lastPart}${randomNum}`;
};

export const generateUsernameVariants = (firstName: string, lastName: string): string[] => {
  if (!firstName.trim() || !lastName.trim()) return [];
  
  const first = firstName.toLowerCase().replace(/[^a-z]/g, '');
  const last = lastName.toLowerCase().replace(/[^a-z]/g, '');
  const currentYear = new Date().getFullYear();
  
  const variants = [
    `${first}${last}`,
    `${first}_${last}`,
    `${first}-${last}`,
    `${first.charAt(0)}_${last}`,
    `${first}${last}${currentYear}`,
    `${first}_${last}_${currentYear}`,
    `${first}${last}123`,
    `${first}-${last}-${currentYear}`
  ];
  
  // Remove duplicates and filter out empty/invalid ones using the same pattern as authUtils
  return [...new Set(variants)].filter(variant => 
    variant.length >= 3 && variant.length <= 20 && /^[a-z0-9_-]+$/.test(variant)
  );
};
