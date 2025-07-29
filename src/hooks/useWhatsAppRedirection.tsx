
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { formatWhatsAppNumber } from '@/utils/whatsappUtils';
import { usePlatformSettingsDisplay } from '@/hooks/usePlatformSettingsDisplay';

interface WhatsAppRedirectionData {
  orderId: string;
  restaurantId: string;
  customerPhone: string;
  restaurantWhatsApp: string;
  messageContent: string;
  userChoice: boolean;
}

// Détection mobile pour optimiser l'ouverture WhatsApp
const isMobileDevice = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
         ('ontouchstart' in window) ||
         (navigator.maxTouchPoints > 0);
};

export const useWhatsAppRedirection = () => {
  const [loading, setLoading] = useState(false);
  const { siteName } = usePlatformSettingsDisplay();

  const processTemplate = (template: string, data: any) => {
    let processed = template;
    
    // Replace template variables - utiliser le nom de plateforme dynamique
    processed = processed.replace(/{{platformName}}/g, data.platformName || siteName || 'Food Delivery');
    processed = processed.replace(/{{customerName}}/g, data.customerName || 'Cliente');
    processed = processed.replace(/{{customerPhone}}/g, data.customerPhone || '');
    processed = processed.replace(/{{itemsList}}/g, data.itemsList || '');
    processed = processed.replace(/{{totalAmount}}/g, data.totalAmount || '0');
    processed = processed.replace(/{{paymentMethod}}/g, data.paymentMethod || 'Efectivo');
    processed = processed.replace(/{{deliveryInfo}}/g, data.deliveryInfo || 'Entrega a domicilio');
    
    // Handle conditional content
    if (data.notes) {
      processed = processed.replace(/{{#notes}}(.*?){{\/notes}}/gs, '$1');
      processed = processed.replace(/{{notes}}/g, data.notes);
    } else {
      processed = processed.replace(/{{#notes}}(.*?){{\/notes}}/gs, '');
    }
    
    return processed;
  };

  const recordRedirection = async (data: WhatsAppRedirectionData) => {
    try {
      console.log('Recording WhatsApp redirection:', data);
      
      const { error } = await supabase
        .from('whatsapp_redirections')
        .insert({
          order_id: data.orderId,
          restaurant_id: data.restaurantId,
          customer_phone: data.customerPhone,
          restaurant_whatsapp: data.restaurantWhatsApp,
          message_content: data.messageContent,
          user_choice: data.userChoice,
          redirected_at: new Date().toISOString()
        });

      if (error) {
        console.error('Error recording redirection:', error);
        throw error;
      }
      
      console.log('WhatsApp redirection recorded successfully');
    } catch (error) {
      console.error('Error recording redirection:', error);
      throw error;
    }
  };

  const redirectToWhatsApp = async (
    restaurantWhatsApp: string,
    message: string,
    userChoice: boolean = true
  ) => {
    setLoading(true);
    
    try {
      console.log('Redirecting to WhatsApp:', { restaurantWhatsApp, userChoice, isMobile: isMobileDevice() });
      
      if (!userChoice) {
        console.log('User chose not to redirect to WhatsApp');
        return false;
      }

      // Format the WhatsApp number correctly for Equatorial Guinea
      const formattedNumber = formatWhatsAppNumber(restaurantWhatsApp);
      console.log('Formatted WhatsApp number:', formattedNumber);
      
      // Encode message for URL
      const encodedMessage = encodeURIComponent(message);
      
      // Create WhatsApp URL
      const whatsappUrl = `https://wa.me/${formattedNumber}?text=${encodedMessage}`;
      console.log('WhatsApp URL:', whatsappUrl);
      
      // Optimisation pour mobile : utiliser location.href au lieu de window.open
      if (isMobileDevice()) {
        console.log('Opening WhatsApp on mobile device...');
        // Sur mobile, utiliser window.location.href pour une meilleure compatibilité
        window.location.href = whatsappUrl;
        
        // Fallback après un petit délai pour revenir à l'app si WhatsApp n'est pas installé
        setTimeout(() => {
          // Si l'utilisateur est encore sur la page après 3 secondes, 
          // c'est que WhatsApp ne s'est pas ouvert correctement
          if (document.hasFocus()) {
            toast.error('WhatsApp no se pudo abrir. ¿Tienes WhatsApp instalado?');
          }
        }, 3000);
      } else {
        // Sur desktop, utiliser window.open
        console.log('Opening WhatsApp on desktop...');
        const newWindow = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
        
        // Vérifier si la fenêtre s'est ouverte correctement
        if (!newWindow || newWindow.closed) {
          toast.error('El popup fue bloqueado. Por favor, permite ventanas emergentes e intenta de nuevo.');
          return false;
        }
      }
      
      return true;
    } catch (error) {
      console.error('Error redirecting to WhatsApp:', error);
      toast.error('Error al redirigir a WhatsApp: ' + (error as Error).message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    processTemplate,
    recordRedirection,
    redirectToWhatsApp
  };
};
