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

    return new Promise((resolve) => {
      try {
        // For mobile devices and tablets, use specific strategies
        if (isMobile || isTablet || isTouchDevice) {
          console.log('Opening WhatsApp on mobile/tablet device');
          
          if (isIOS) {
            // iOS specific handling with better fallbacks
            const timeout = setTimeout(() => {
              console.log('iOS timeout reached, opening App Store');
              window.open('https://apps.apple.com/app/whatsapp-messenger/id310633997', '_blank');
              resolve(false);
            }, 3000);
            
            // Try to open WhatsApp directly
            window.location.href = whatsappUrl;
            
            // Listen for visibility change to detect successful opening
            const handleVisibilityChange = () => {
              if (document.visibilityState === 'hidden') {
                clearTimeout(timeout);
                document.removeEventListener('visibilitychange', handleVisibilityChange);
                resolve(true);
              }
            };
            
            document.addEventListener('visibilitychange', handleVisibilityChange);
            
            // Cleanup after timeout
            setTimeout(() => {
              document.removeEventListener('visibilitychange', handleVisibilityChange);
            }, 4000);
            
          } else if (isAndroid) {
            // Android specific handling with intent URL
            const intentUrl = whatsappUrl.replace('https://wa.me/', 'intent://send?phone=')
              .replace('?text=', '&text=') + '#Intent;scheme=whatsapp;package=com.whatsapp;end';
            
            console.log('Trying Android intent:', intentUrl);
            
            const timeout = setTimeout(() => {
              console.log('Android timeout, trying web version');
              window.location.href = whatsappUrl;
              resolve(true);
            }, 2000);
            
            try {
              window.location.href = intentUrl;
              
              // Check if we successfully opened WhatsApp
              const handleVisibilityChange = () => {
                if (document.visibilityState === 'hidden') {
                  clearTimeout(timeout);
                  document.removeEventListener('visibilitychange', handleVisibilityChange);
                  resolve(true);
                }
              };
              
              document.addEventListener('visibilitychange', handleVisibilityChange);
              
              setTimeout(() => {
                document.removeEventListener('visibilitychange', handleVisibilityChange);
              }, 3000);
              
            } catch (e) {
              console.log('Intent failed, using web version');
              clearTimeout(timeout);
              window.location.href = whatsappUrl;
              resolve(true);
            }
            
          } else {
            // Other mobile browsers - use direct navigation
            console.log('Using direct navigation for mobile browser');
            window.location.href = whatsappUrl;
            resolve(true);
          }
        } else {
          // Desktop: use window.open with fallbacks
          console.log('Opening WhatsApp on desktop');
          const newWindow = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
          
          if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
            console.log('Popup blocked, using direct navigation');
            window.location.href = whatsappUrl;
          }
          resolve(true);
        }
      } catch (error) {
        console.error('Error opening WhatsApp:', error);
        // Final fallback - always try direct navigation
        try {
          window.location.href = whatsappUrl;
          resolve(true);
        } catch (fallbackError) {
          console.error('All methods failed:', fallbackError);
          resolve(false);
        }
      }
    });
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
      
      // Show loading toast for better UX on mobile/tablet
      if (isMobile || isTablet || isTouchDevice) {
        toast.loading('Ouverture de WhatsApp...', { id: 'whatsapp-loading' });
      }
      
      // Open WhatsApp with device-specific method
      const success = await openWhatsAppOnDevice(whatsappUrl);
      
      // Dismiss loading toast
      if (isMobile || isTablet || isTouchDevice) {
        toast.dismiss('whatsapp-loading');
      }
      
      if (success) {
        toast.success('Redirection vers WhatsApp réussie');
      } else {
        toast.error('Impossible d\'ouvrir WhatsApp');
      }
      
      return success;
    } catch (error) {
      console.error('Error redirecting to WhatsApp:', error);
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
