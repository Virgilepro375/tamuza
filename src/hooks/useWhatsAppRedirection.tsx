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

  const processTemplate = (template: string, data: any) => {
    let processed = template;
    
    // Replace template variables
    processed = processed.replace(/{{platformName}}/g, data.platformName || 'Food Delivery');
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

  const openWhatsAppOnDevice = (whatsappUrl: string) => {
    console.log('Device info:', { isMobile, isTablet, isIOS, isAndroid, isTouchDevice });
    console.log('Opening WhatsApp URL:', whatsappUrl);

    try {
      if (isMobile || isTouchDevice) {
        // On mobile devices, use window.location.href for better compatibility
        if (isIOS) {
          // iOS specific handling
          const timeout = setTimeout(() => {
            // Fallback if WhatsApp is not installed
            window.open('https://apps.apple.com/app/whatsapp-messenger/id310633997', '_blank');
          }, 2500);
          
          window.location.href = whatsappUrl;
          
          // Clear timeout if page doesn't change (WhatsApp opened successfully)
          const handleVisibilityChange = () => {
            if (document.visibilityState === 'hidden') {
              clearTimeout(timeout);
            }
          };
          
          document.addEventListener('visibilitychange', handleVisibilityChange);
          setTimeout(() => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
          }, 3000);
        } else if (isAndroid) {
          // Android specific handling
          const intent = whatsappUrl.replace('https://wa.me/', 'whatsapp://send?phone=');
          
          const timeout = setTimeout(() => {
            // Fallback to web version or Play Store
            window.location.href = whatsappUrl;
          }, 1500);
          
          try {
            window.location.href = intent;
          } catch (e) {
            clearTimeout(timeout);
            window.location.href = whatsappUrl;
          }
          
          // Clear timeout if app opened successfully
          const handleVisibilityChange = () => {
            if (document.visibilityState === 'hidden') {
              clearTimeout(timeout);
            }
          };
          
          document.addEventListener('visibilitychange', handleVisibilityChange);
          setTimeout(() => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
          }, 2000);
        } else {
          // Other mobile browsers
          window.location.href = whatsappUrl;
        }
      } else {
        // Desktop: use window.open
        const newWindow = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
        if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
          // Popup blocked, try direct navigation
          window.location.href = whatsappUrl;
        }
      }
      
      return true;
    } catch (error) {
      console.error('Error opening WhatsApp:', error);
      // Final fallback
      try {
        window.open(whatsappUrl, '_blank');
        return true;
      } catch (fallbackError) {
        console.error('Fallback failed:', fallbackError);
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
      console.log('Redirecting to WhatsApp:', { restaurantWhatsApp, userChoice, deviceType: isMobile ? 'mobile' : isTablet ? 'tablet' : 'desktop' });
      
      if (!userChoice) {
        console.log('User chose not to redirect to WhatsApp');
        return false;
      }

      // Format the WhatsApp number correctly
      const formattedNumber = formatWhatsAppNumber(restaurantWhatsApp);
      console.log('Formatted WhatsApp number:', formattedNumber);
      
      // Validate formatted number
      if (!formattedNumber || formattedNumber.length < 9) {
        throw new Error('Número de WhatsApp inválido');
      }
      
      // Encode message for URL
      const encodedMessage = encodeURIComponent(message);
      
      // Create WhatsApp URL
      const whatsappUrl = `https://wa.me/${formattedNumber}?text=${encodedMessage}`;
      
      // Open WhatsApp with device-specific method
      const success = openWhatsAppOnDevice(whatsappUrl);
      
      if (success) {
        toast.success('Redirecting to WhatsApp...');
      }
      
      return success;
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
