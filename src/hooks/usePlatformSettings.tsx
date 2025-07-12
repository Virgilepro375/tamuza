
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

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
}

export const usePlatformSettings = () => {
  const [settings, setSettings] = useState<PlatformSettings>({
    siteName: '',
    siteDescription: '',
    adminEmail: '',
    supportPhone: '',
    deliveryFee: '',
    minOrderAmount: '',
    maxDeliveryDistance: '',
    emailNotifications: false,
    smsNotifications: false,
    maintenanceMode: false,
    autoAcceptOrders: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('platform_settings')
        .select('setting_key, setting_value');

      if (error) throw error;

      const settingsMap: Record<string, any> = {};
      data?.forEach(item => {
        settingsMap[item.setting_key] = item.setting_value;
      });

      setSettings({
        siteName: settingsMap.site_name || '',
        siteDescription: settingsMap.site_description || '',
        adminEmail: settingsMap.admin_email || '',
        supportPhone: settingsMap.support_phone || '',
        deliveryFee: settingsMap.delivery_fee || '',
        minOrderAmount: settingsMap.min_order_amount || '',
        maxDeliveryDistance: settingsMap.max_delivery_distance || '',
        emailNotifications: settingsMap.email_notifications || false,
        smsNotifications: settingsMap.sms_notifications || false,
        maintenanceMode: settingsMap.maintenance_mode || false,
        autoAcceptOrders: settingsMap.auto_accept_orders || false,
      });
    } catch (error) {
      console.error('Erreur lors du chargement des paramètres:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les paramètres",
        variant: "destructive",
      });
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
      toast({
        title: "Succès",
        description: "Paramètres sauvegardés avec succès",
      });
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des paramètres:', error);
      toast({
        title: "Erreur",
        description: "Impossible de sauvegarder les paramètres",
        variant: "destructive",
      });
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
