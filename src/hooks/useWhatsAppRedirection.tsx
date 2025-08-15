
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { formatWhatsAppNumber } from '@/utils/whatsappUtils';
import { useMobileDetection } from '@/hooks/useMobileDetection';

interface WhatsAppRedirectionData {
  orderId: string;
  restaurantId: string;
  customerPhone: string;
  restaurantWhatsApp: string;
  messageContent: string;
  userChoice: boolean;
}

export const useWhatsAppRedirection = () => {
  const [loading, setLoading] = useState(false);
  const { isMobile, isTablet, isIOS, isAndroid, isTouchDevice } = useMobileDetection();

  // Helper to replace both {{var}} and {var}
  const replaceVar = (template: string, key: string, value: string) => {
    const val = value ?? '';
    // double braces
    const reDouble = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
    // single braces
    const reSingle = new RegExp(`{\\s*${key}\\s*}`, 'g');
    return template.replace(reDouble, val).replace(reSingle, val);
  };

  const processTemplate = (template: string, data: any) => {
    let processed = template ?? '';

    // Replace template variables (support both {{var}} and {var})
    processed = replaceVar(processed, 'platformName', data.platformName || 'Food Delivery');
    processed = replaceVar(processed, 'customerName', data.customerName || 'Cliente');
    processed = replaceVar(processed, 'customerPhone', data.customerPhone || '');
    processed = replaceVar(processed, 'itemsList', data.itemsList || '');
    processed = replaceVar(processed, 'totalAmount', data.totalAmount || '0');
    processed = replaceVar(processed, 'paymentMethod', data.paymentMethod || 'Efectivo');
    processed = replaceVar(processed, 'deliveryInfo', data.deliveryInfo || 'Entrega a domicilio');

    // Handle conditional content for notes (Mustache-like) using double braces
    if (data.notes) {
      processed = processed.replace(/{{#notes}}(.*?){{\/notes}}/gs, '$1');
      processed = replaceVar(processed, 'notes', data.notes);
    } else {
      processed = processed.replace(/{{#notes}}(.*?){{\/notes}}/gs, '');
      // Also remove single-brace conditional blocks if ever used
      processed = processed.replace(/{#notes}(.*?){\/notes}/gs, '');
      // And replace bare {notes} / {{notes}} with empty
      processed = replaceVar(processed, 'notes', '');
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

  const openWhatsAppOnDevice = (whatsappUrl: string) => {
    console.log('Device info:', { isMobile, isTablet, isIOS, isAndroid, isTouchDevice });
    console.log('Opening WhatsApp URL:', whatsappUrl);

    try {
      // Détection mobile/tablette pour forcer l'ouverture dans l'app native
      if (isMobile || isTablet || isTouchDevice) {
        console.log('Opening WhatsApp on mobile/tablet device');
        
        // Sur mobile, utiliser _system pour forcer l'ouverture dans l'app native
        // et non dans un webview Lovable
        const newWindow = window.open(whatsappUrl, '_system', 'noopener,noreferrer');
        
        if (newWindow) {
          console.log('WhatsApp opened with _system target');
          return true;
        } else {
          // Fallback 1: Essayer avec _blank
          console.log('_system failed, trying _blank');
          const fallbackWindow = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
          
          if (fallbackWindow) {
            console.log('WhatsApp opened with _blank target');
            return true;
          } else {
            // Fallback 2: Redirection directe
            console.log('window.open blocked, using direct navigation');
            window.location.href = whatsappUrl;
            return true;
          }
        }
      } else {
        // Desktop: utiliser _blank pour ouvrir WhatsApp Web dans un nouvel onglet
        console.log('Opening WhatsApp Web on desktop');
        const newWindow = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
        
        if (newWindow) {
          console.log('WhatsApp Web opened successfully');
          return true;
        } else {
          // Si bloqué par popup blocker
          console.log('Popup blocked, using direct navigation');
          window.location.href = whatsappUrl;
          return true;
        }
      }
    } catch (error) {
      console.error('Error opening WhatsApp:', error);
      // Dernier recours : redirection directe
      try {
        console.log('Final fallback: direct navigation');
        window.location.href = whatsappUrl;
        return true;
      } catch (fallbackError) {
        console.error('All methods failed:', fallbackError);
        return false;
      }
    }
  };

  const redirectToWhatsApp = async (
    restaurantWhatsApp: string,
    message: string,
    userChoice: boolean = true
  ) => {
    setLoading(true);
    
    try {
      console.log('Redirecting to WhatsApp:', { 
        restaurantWhatsApp, 
        userChoice, 
        deviceType: isMobile ? 'mobile' : isTablet ? 'tablet' : 'desktop',
        isIOS,
        isAndroid,
        isTouchDevice
      });
      
      if (!userChoice) {
        console.log('User chose not to redirect to WhatsApp');
        return false;
      }

      // Format the WhatsApp number correctly (format international sans +)
      const formattedNumber = formatWhatsAppNumber(restaurantWhatsApp);
      console.log('Formatted WhatsApp number:', formattedNumber);
      
      // Validate formatted number
      if (!formattedNumber || formattedNumber.length < 9) {
        throw new Error('Número de WhatsApp inválido');
      }
      
      // Encode message for URL (éliminer espaces et caractères spéciaux)
      const encodedMessage = encodeURIComponent(message);
      
      // Create WhatsApp URL using official wa.me format (sans +, format international)
      const whatsappUrl = `https://wa.me/${formattedNumber}?text=${encodedMessage}`;
      console.log('Final WhatsApp URL:', whatsappUrl);
      
      // Show loading toast
      toast.loading('Ouverture de WhatsApp...');
      
      // Open WhatsApp with device-optimized method
      const success = openWhatsAppOnDevice(whatsappUrl);
      
      // Clear loading toast and show result
      setTimeout(() => {
        toast.dismiss();
        if (success) {
          toast.success('Redirection vers WhatsApp réussie');
        } else {
          toast.error('Impossible d\'ouvrir WhatsApp');
        }
      }, 1000);
      
      return success;
    } catch (error) {
      console.error('Error redirecting to WhatsApp:', error);
      toast.dismiss();
      toast.error('Erreur lors de la redirection vers WhatsApp: ' + (error as Error).message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    processTemplate,
    recordRedirection,
    redirectToWhatsApp,
    deviceInfo: {
      isMobile,
      isTablet,
      isIOS,
      isAndroid,
      isTouchDevice
    }
  };
};
