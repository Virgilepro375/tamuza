
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useDefaultLanguage = () => {
  const [defaultLanguage, setDefaultLanguage] = useState<string>('fr');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDefaultLanguage = async () => {
      try {
        const { data, error } = await supabase
          .from('platform_settings')
          .select('value')
          .eq('key', 'default_language')
          .single();

        if (error) {
          console.error('Error fetching default language:', error);
          return;
        }

        // Safe type checking for Json type
        if (data?.value && typeof data.value === 'string') {
          setDefaultLanguage(data.value);
        } else if (data?.value && typeof data.value === 'object' && 'language' in data.value) {
          const langValue = (data.value as any).language;
          if (typeof langValue === 'string') {
            setDefaultLanguage(langValue);
          }
        }
      } catch (error) {
        console.error('Error fetching default language:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDefaultLanguage();
  }, []);

  return { defaultLanguage, loading };
};
