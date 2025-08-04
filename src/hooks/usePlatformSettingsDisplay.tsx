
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
    siteName: 'Delivero',
    siteDescription: 'La mejor plataforma de entrega de comida en tu área',
    adminEmail: 'admin@delivero.com',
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
          // Utiliser les valeurs par défaut si erreur
          setSettings(prev => ({ ...prev, isLoading: false }));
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
          siteName: settingsMap.site_name || 'Delivero',
          siteDescription: settingsMap.site_description || 'La mejor plataforma de entrega de comida en tu área',
          adminEmail: settingsMap.admin_email || 'admin@delivero.com',
          supportPhone: settingsMap.support_phone || '222 087 222',
          isLoading: false
        });
      } catch (error) {
        console.error('Error fetching platform settings:', error);
        // En cas d'erreur, utiliser les valeurs par défaut Delivero
        setSettings({
          siteName: 'Delivero',
          siteDescription: 'La mejor plataforma de entrega de comida en tu área',
          adminEmail: 'admin@delivero.com',
          supportPhone: '222 087 222',
          isLoading: false
        });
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
