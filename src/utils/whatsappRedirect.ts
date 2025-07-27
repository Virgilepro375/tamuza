
export interface WhatsAppOrderData {
  customerName: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  totalAmount: number;
  deliveryAddress?: string;
  deliveryType: 'delivery' | 'pickup';
  platformName?: string;
}

export const generateWhatsAppMessage = (orderData: WhatsAppOrderData): string => {
  const { customerName, items, totalAmount, deliveryAddress, deliveryType, platformName = 'Food Delivery' } = orderData;
  
  // Construire la liste des articles
  const itemsList = items.map(item => 
    `${item.quantity}x ${item.name} (${item.price * item.quantity} FCFA)`
  ).join('\n');

  // Construire le message
  let message = `Bonjour, je viens de passer une commande sur ${platformName}.\n\n`;
  message += `👤 Client : ${customerName}\n`;
  message += `🛒 Commande :\n${itemsList}\n\n`;
  message += `💰 Total : ${totalAmount.toLocaleString('fr-FR')} FCFA\n`;
  
  if (deliveryType === 'delivery' && deliveryAddress) {
    message += `📍 Livraison : ${deliveryAddress}\n`;
  } else if (deliveryType === 'pickup') {
    message += `📍 Type : À emporter\n`;
  }
  
  message += `\nMerci de confirmer la commande ! 🙏`;
  
  return message;
};

export const redirectToWhatsApp = (whatsappNumber: string, message: string): void => {
  // Nettoyer le numéro de téléphone (supprimer espaces, tirets, etc.)
  const cleanNumber = whatsappNumber.replace(/[\s\-\(\)]/g, '');
  
  // Encoder le message pour l'URL
  const encodedMessage = encodeURIComponent(message);
  
  // Construire l'URL WhatsApp
  const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodedMessage}`;
  
  // Rediriger vers WhatsApp
  window.open(whatsappUrl, '_blank');
};
