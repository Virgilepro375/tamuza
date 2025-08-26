
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useDefaultLanguage = () => {
  const [defaultLanguage, setDefaultLanguage] = useState<string>('es');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDefaultLanguage = async () => {
      try {
        const { data, error } = await supabase
          .from('platform_settings')
          .select('setting_value')
          .eq('setting_key', 'default_language')
          .maybeSingle();

        if (error) {
          console.error('Error loading default language:', error);
          setDefaultLanguage('es');
        } else if (!data) {
          // No default language set in platform_settings, use fallback
          setDefaultLanguage('es');
        } else {
          let language = 'es';
          try {
            if (typeof data.setting_value === 'string' && data.setting_value.startsWith('"')) {
              language = JSON.parse(data.setting_value);
            } else {
              language = String(data.setting_value);
            }
          } catch {
            language = String(data.setting_value) || 'es';
          }
          setDefaultLanguage(language);
        }
      } catch (error) {
        console.error('Error fetching default language:', error);
        setDefaultLanguage('es');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDefaultLanguage();
  }, []);

  return { defaultLanguage, isLoading };
};
