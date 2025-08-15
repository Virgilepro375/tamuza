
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
    siteName: 'TAMUZA',
    siteDescription: 'La mejor plataforma de entrega de comida en tu área',
    adminEmail: 'admin@tamuza.com',
    supportPhone: '222 087 222',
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
          setSettings(prev => ({ ...prev, isLoading: false }));
          return;
        }

        const settingsMap: Record<string, any> = {};
        data?.forEach(item => {
          // Fixer le bug de parsing JSON - ne parser que si c'est vraiment du JSON
          try {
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
          isLoading: false
        });
      } catch (error) {
        console.error('Error fetching platform settings:', error);
        setSettings({
          siteName: 'TAMUZA',
          siteDescription: 'La mejor plataforma de entrega de comida en tu área',
          adminEmail: 'admin@tamuza.com',
          supportPhone: '222 087 222',
          isLoading: false
        });
      }
    };

    fetchSettings();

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
