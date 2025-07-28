
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface PlatformSettingsDisplay {
  siteName: string;
  siteDescription: string;
  adminEmail: string;
  supportPhone: string;
  isLoading: boolean;
}

export const usePlatformSettingsDisplay = () => {
  const [settings, setSettings] = useState<PlatformSettingsDisplay>({
    siteName: 'Food Delivery',
    siteDescription: 'Plataforma de entrega de comida',
    adminEmail: 'admin@fooddelivery.com',
    supportPhone: '+225 0123456789',
    isLoading: true
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data, error } = await supabase
          .from('platform_settings')
          .select('setting_key, setting_value')
          .in('setting_key', ['site_name', 'site_description', 'admin_email', 'support_phone']);

        if (error) {
          console.error('Error loading platform settings:', error);
          return;
        }

        const settingsMap: Record<string, any> = {};
        data?.forEach(item => {
          try {
            settingsMap[item.setting_key] = typeof item.setting_value === 'string' 
              ? JSON.parse(item.setting_value) 
              : item.setting_value;
          } catch {
            settingsMap[item.setting_key] = item.setting_value;
          }
        });

        setSettings({
          siteName: settingsMap.site_name || 'Food Delivery',
          siteDescription: settingsMap.site_description || 'Plataforma de entrega de comida',
          adminEmail: settingsMap.admin_email || 'admin@fooddelivery.com',
          supportPhone: settingsMap.support_phone || '+225 0123456789',
          isLoading: false
        });
      } catch (error) {
        console.error('Error fetching platform settings:', error);
        setSettings(prev => ({ ...prev, isLoading: false }));
      }
    };

    fetchSettings();

    // Écouter les changements en temps réel
    const channel = supabase
      .channel('platform-settings-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'platform_settings'
        },
        () => {
          fetchSettings();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return settings;
};
