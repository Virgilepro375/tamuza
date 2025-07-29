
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
  paymentMethod?: 'cash' | 'mobile_money' | 'card';
  notes?: string;
  platformName?: string;
}

export const generateWhatsAppMessage = (orderData: WhatsAppOrderData): string => {
  const { 
    customerName, 
    items, 
    totalAmount, 
    deliveryAddress, 
    deliveryType, 
    paymentMethod,
    notes,
    platformName = 'Food Delivery' 
  } = orderData;
  
  // Construir la lista de artículos
  const itemsList = items.map(item => 
    `${item.quantity}x ${item.name} (${item.price * item.quantity} FCFA)`
  ).join('\n');

  // Construir el mensaje usando el nombre de plataforma dinámico
  let message = `¡Hola! He realizado un pedido en ${platformName}.\n\n`;
  message += `👤 Cliente: ${customerName}\n`;
  message += `🛒 Pedido:\n${itemsList}\n\n`;
  message += `💰 Total: ${totalAmount.toLocaleString('es-ES')} FCFA\n`;
  
  if (paymentMethod) {
    const paymentText = paymentMethod === 'cash' ? 'Efectivo' : 
                       paymentMethod === 'mobile_money' ? 'Mobile Money' : 'Tarjeta';
    message += `💳 Método de pago: ${paymentText}\n`;
  }
  
  if (deliveryType === 'delivery' && deliveryAddress) {
    message += `📍 Entrega: ${deliveryAddress}\n`;
  } else if (deliveryType === 'pickup') {
    message += `📍 Tipo: Para llevar\n`;
  }
  
  // Incluir instrucciones especiales si existen
  if (notes && notes.trim()) {
    message += `📝 Instrucciones especiales: ${notes}\n`;
  }
  
  message += `\n¡Gracias por confirmar el pedido! 🙏`;
  
  return message;
};

// Détection mobile améliorée
const isMobileDevice = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
         ('ontouchstart' in window) ||
         (navigator.maxTouchPoints > 0);
};

export const redirectToWhatsApp = (whatsappNumber: string, message: string): void => {
  // Limpiar el número de teléfono (eliminar espacios, guiones, etc.)
  const cleanNumber = whatsappNumber.replace(/[\s\-\(\)]/g, '');
  
  // Codificar el mensaje para la URL
  const encodedMessage = encodeURIComponent(message);
  
  // Construir la URL de WhatsApp
  const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodedMessage}`;
  
  console.log('WhatsApp URL:', whatsappUrl);
  console.log('Is mobile device:', isMobileDevice());
  
  // Optimisation pour mobile
  if (isMobileDevice()) {
    // Sur mobile, utiliser location.href pour une meilleure compatibilité
    window.location.href = whatsappUrl;
  } else {
    // Sur desktop, utiliser window.open
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  }
};
