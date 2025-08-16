
export const formatCurrency = (amount: number, language: string = 'fr'): string => {
  const locale = language === 'fr' ? 'fr-FR' : language === 'es' ? 'es-ES' : 'en-US';
  const currency = language === 'fr' ? 'EUR' : language === 'es' ? 'EUR' : 'USD';
  
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
  }).format(amount);
};
