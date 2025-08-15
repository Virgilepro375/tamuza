
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface PlatformSettings {
  siteName: string;
  siteDescription: string;
  adminEmail: string;
  supportPhone: string;
  deliveryFee: string;
  minOrderAmount: string;
  maxDeliveryDistance: string;
  emailNotifications: boolean;
  smsNotifications: boolean;
  maintenanceMode: boolean;
  autoAcceptOrders: boolean;
  defaultLanguage: string;
}

export const usePlatformSettings = () => {
  const [settings, setSettings] = useState<PlatformSettings>({
    siteName: 'TAMUZA',
    siteDescription: 'La mejor plataforma de entrega de comida en tu área',
    adminEmail: 'admin@tamuza.com',
    supportPhone: '222 087 222',
    deliveryFee: '1500',
    minOrderAmount: '5000',
    maxDeliveryDistance: '10',
    emailNotifications: false,
    smsNotifications: false,
    maintenanceMode: false,
    autoAcceptOrders: false,
    defaultLanguage: 'es',
  });
  const [isLoading, setIsLoading] = useState(true);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('platform_settings')
        .select('setting_key, setting_value');

      if (error) throw error;

      const settingsMap: Record<string, any> = {};
      data?.forEach(item => {
        try {
          // Améliorer le parsing JSON pour éviter les erreurs
          if (typeof item.setting_value === 'string' && 
              (item.setting_value.startsWith('{') || item.setting_value.startsWith('[') || item.setting_value.startsWith('"'))) {
            settingsMap[item.setting_key] = JSON.parse(item.setting_value);
          } else {
            settingsMap[item.setting_key] = item.setting_value;
          }
        } catch {
          settingsMap[item.setting_key] = item.setting_value;
        }
      });

      setSettings({
        siteName: settingsMap.site_name || 'TAMUZA',
        siteDescription: settingsMap.site_description || 'La mejor plataforma de entrega de comida en tu área',
        adminEmail: settingsMap.admin_email || 'admin@tamuza.com',
        supportPhone: settingsMap.support_phone || '222 087 222',
        deliveryFee: settingsMap.delivery_fee || '1500',
        minOrderAmount: settingsMap.min_order_amount || '5000',
        maxDeliveryDistance: settingsMap.max_delivery_distance || '10',
        emailNotifications: settingsMap.email_notifications || false,
        smsNotifications: settingsMap.sms_notifications || false,
        maintenanceMode: settingsMap.maintenance_mode || false,
        autoAcceptOrders: settingsMap.auto_accept_orders || false,
        defaultLanguage: settingsMap.default_language || 'es',
      });
    } catch (error) {
      console.error('Error al cargar la configuración:', error);
      setSettings({
        siteName: 'TAMUZA',
        siteDescription: 'La mejor plataforma de entrega de comida en tu área',
        adminEmail: 'admin@tamuza.com',
        supportPhone: '222 087 222',
        deliveryFee: '1500',
        minOrderAmount: '5000',
        maxDeliveryDistance: '10',
        emailNotifications: false,
        smsNotifications: false,
        maintenanceMode: false,
        autoAcceptOrders: false,
        defaultLanguage: 'es',
      });
      toast.error('No se pudo cargar la configuración');
    } finally {
      setIsLoading(false);
    }
  };

  const updateSettings = async (newSettings: PlatformSettings) => {
    try {
      const updates = [
        { setting_key: 'site_name', setting_value: JSON.stringify(newSettings.siteName) },
        { setting_key: 'site_description', setting_value: JSON.stringify(newSettings.siteDescription) },
        { setting_key: 'admin_email', setting_value: JSON.stringify(newSettings.adminEmail) },
        { setting_key: 'support_phone', setting_value: JSON.stringify(newSettings.supportPhone) },
        { setting_key: 'delivery_fee', setting_value: JSON.stringify(newSettings.deliveryFee) },
        { setting_key: 'min_order_amount', setting_value: JSON.stringify(newSettings.minOrderAmount) },
        { setting_key: 'max_delivery_distance', setting_value: JSON.stringify(newSettings.maxDeliveryDistance) },
        { setting_key: 'email_notifications', setting_value: newSettings.emailNotifications },
        { setting_key: 'sms_notifications', setting_value: newSettings.smsNotifications },
        { setting_key: 'maintenance_mode', setting_value: newSettings.maintenanceMode },
        { setting_key: 'auto_accept_orders', setting_value: newSettings.autoAcceptOrders },
        { setting_key: 'default_language', setting_value: JSON.stringify(newSettings.defaultLanguage) },
      ];

      for (const update of updates) {
        const { error } = await supabase
          .from('platform_settings')
          .upsert([update], { 
            onConflict: 'setting_key',
            ignoreDuplicates: false 
          });

        if (error) throw error;
      }

      setSettings(newSettings);
      toast.success('Configuración guardada exitosamente');
    } catch (error) {
      console.error('Error al guardar la configuración:', error);
      toast.error('No se pudo guardar la configuración');
      throw error;
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  return {
    settings,
    isLoading,
    updateSettings,
    refetch: fetchSettings
  };
};
