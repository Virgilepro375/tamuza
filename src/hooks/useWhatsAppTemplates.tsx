
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface WhatsAppTemplate {
  id: string;
  restaurant_id: string;
  template_name: string;
  template_content: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export const useWhatsAppTemplates = (restaurantId?: string) => {
  const [templates, setTemplates] = useState<WhatsAppTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (restaurantId) {
      fetchTemplates();
    }
  }, [restaurantId]);

  const fetchTemplates = async () => {
    try {
      const { data, error } = await supabase
        .from('whatsapp_templates')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .eq('is_active', true);

      if (error) throw error;
      setTemplates(data || []);
    } catch (error) {
      console.error('Error fetching templates:', error);
      toast.error('Error loading WhatsApp templates');
    } finally {
      setLoading(false);
    }
  };

  const getDefaultTemplate = () => {
    return templates.find(t => t.template_name === 'default') || templates[0];
  };

  const getTemplateByRestaurant = async (restaurantId: string) => {
    try {
      const { data, error } = await supabase
        .from('whatsapp_templates')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .eq('is_active', true)
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching restaurant template:', error);
        return null;
      }

      return data || null;
    } catch (error) {
      console.error('Error fetching restaurant template:', error);
      return null;
    }
  };

  const updateTemplate = async (templateId: string, content: string) => {
    try {
      const { error } = await supabase
        .from('whatsapp_templates')
        .update({ 
          template_content: content,
          updated_at: new Date().toISOString()
        })
        .eq('id', templateId);

      if (error) throw error;
      
      await fetchTemplates();
      toast.success('Template updated successfully');
    } catch (error) {
      console.error('Error updating template:', error);
      toast.error('Error updating template');
    }
  };

  return {
    templates,
    loading,
    getDefaultTemplate,
    getTemplateByRestaurant,
    updateTemplate,
    refetch: fetchTemplates
  };
};
