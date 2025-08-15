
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
          .single();

        if (error) {
          console.error('Error loading default language:', error);
          setDefaultLanguage('es');
        } else {
          let language = 'es';
          try {
            // Convertir la valeur Json en string de manière sécurisée
            const settingValue = data.setting_value;
            if (typeof settingValue === 'string') {
              if (settingValue.startsWith('"') && settingValue.endsWith('"')) {
                language = JSON.parse(settingValue);
              } else {
                language = settingValue;
              }
            } else if (settingValue && typeof settingValue === 'object') {
              // Si c'est un objet, le convertir en string JSON puis le parser
              language = JSON.parse(JSON.stringify(settingValue));
            } else {
              // Pour tout autre type, convertir en string
              language = String(settingValue || 'es');
            }
          } catch {
            language = String(data.setting_value || 'es');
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
