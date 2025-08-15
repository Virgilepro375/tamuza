
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { MessageCircle, Plus, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface WhatsAppTemplate {
  id: string;
  template_name: string;
  template_content: string;
  is_active: boolean;
}

export const WhatsAppTemplateManager = () => {
  const [templates, setTemplates] = useState<WhatsAppTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    content: '',
    isActive: true
  });
  const [showNewTemplate, setShowNewTemplate] = useState(false);

  React.useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('whatsapp_templates')
        .select('*')
        .is('restaurant_id', null) // Templates globaux pour l'admin
        .order('template_name');

      if (error) throw error;
      setTemplates(data || []);
    } catch (error) {
      console.error('Error fetching templates:', error);
      toast.error('Error al cargar los templates');
    } finally {
      setLoading(false);
    }
  };

  const saveTemplate = async (template: WhatsAppTemplate) => {
    try {
      setSaving(template.id);
      const { error } = await supabase
        .from('whatsapp_templates')
        .update({
          template_content: template.template_content,
          is_active: template.is_active,
          updated_at: new Date().toISOString()
        })
        .eq('id', template.id);

      if (error) throw error;
      toast.success('Template guardado exitosamente');
    } catch (error) {
      console.error('Error saving template:', error);
      toast.error('Error al guardar el template');
    } finally {
      setSaving(null);
    }
  };

  const createTemplate = async () => {
    try {
      setSaving('new');
      const { error } = await supabase
        .from('whatsapp_templates')
        .insert({
          template_name: newTemplate.name,
          template_content: newTemplate.content,
          is_active: newTemplate.isActive,
          restaurant_id: null // Template global
        });

      if (error) throw error;
      
      setNewTemplate({ name: '', content: '', isActive: true });
      setShowNewTemplate(false);
      await fetchTemplates();
      toast.success('Template creado exitosamente');
    } catch (error) {
      console.error('Error creating template:', error);
      toast.error('Error al crear el template');
    } finally {
      setSaving(null);
    }
  };

  const deleteTemplate = async (templateId: string) => {
    try {
      const { error } = await supabase
        .from('whatsapp_templates')
        .delete()
        .eq('id', templateId);

      if (error) throw error;
      
      await fetchTemplates();
      toast.success('Template eliminado exitosamente');
    } catch (error) {
      console.error('Error deleting template:', error);
      toast.error('Error al eliminar el template');
    }
  };

  const updateTemplate = (id: string, field: string, value: any) => {
    setTemplates(prev => prev.map(template => 
      template.id === id ? { ...template, [field]: value } : template
    ));
  };

  const defaultTemplateContent = `🛒 Nuevo pedido desde {platformName}

📋 Pedido: {orderNumber}
📅 Fecha: ${new Date().toLocaleDateString('es-ES')}

👤 Cliente: {customerName}
📞 Teléfono: {customerPhone}

🍽️ Artículos pedidos:
{itemsList}

💰 Total: {totalAmount} FCFA
🚚 {deliveryInfo}
💳 Pago: {paymentMethod}

{notes}

Por favor, confirme la recepción de este pedido.
¡Gracias!`;

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <MessageCircle className="h-5 w-5 mr-2" />
            Templates WhatsApp
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-20 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center">
            <MessageCircle className="h-5 w-5 mr-2 text-green-600" />
            Templates WhatsApp
          </div>
          <Button
            onClick={() => setShowNewTemplate(true)}
            size="sm"
            className="bg-green-600 hover:bg-green-700"
          >
            <Plus className="h-4 w-4 mr-1" />
            Nuevo Template
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Información sobre variables disponibles */}
        <div className="p-4 bg-blue-50 rounded-lg">
          <h4 className="font-medium text-blue-800 mb-2">Variables disponibles:</h4>
          <div className="text-sm text-blue-700 space-y-1">
            <p><code>{'{platformName}'}</code> - Nombre de la plataforma</p>
            <p><code>{'{customerName}'}</code> - Nombre del cliente</p>
            <p><code>{'{customerPhone}'}</code> - Teléfono del cliente</p>
            <p><code>{'{orderNumber}'}</code> - Número de pedido</p>
            <p><code>{'{itemsList}'}</code> - Lista de artículos</p>
            <p><code>{'{totalAmount}'}</code> - Monto total</p>
            <p><code>{'{deliveryInfo}'}</code> - Información de entrega</p>
            <p><code>{'{paymentMethod}'}</code> - Método de pago</p>
            <p><code>{'{notes}'}</code> - Notas especiales</p>
          </div>
        </div>

        {/* Nuevo template */}
        {showNewTemplate && (
          <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg">
            <div className="space-y-4">
              <div>
                <Label htmlFor="newTemplateName">Nombre del template</Label>
                <Input
                  id="newTemplateName"
                  value={newTemplate.name}
                  onChange={(e) => setNewTemplate(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="ej: confirmacion_pedido, entrega_completada..."
                />
              </div>
              <div>
                <Label htmlFor="newTemplateContent">Contenido del mensaje</Label>
                <Textarea
                  id="newTemplateContent"
                  value={newTemplate.content}
                  onChange={(e) => setNewTemplate(prev => ({ ...prev, content: e.target.value }))}
                  placeholder={defaultTemplateContent}
                  rows={10}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={newTemplate.isActive}
                  onCheckedChange={(value) => setNewTemplate(prev => ({ ...prev, isActive: value }))}
                />
                <Label>Template activo</Label>
              </div>
              <div className="flex space-x-2">
                <Button
                  onClick={createTemplate}
                  disabled={!newTemplate.name || !newTemplate.content || saving === 'new'}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Save className="h-4 w-4 mr-1" />
                  {saving === 'new' ? 'Creando...' : 'Crear Template'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowNewTemplate(false);
                    setNewTemplate({ name: '', content: '', isActive: true });
                  }}
                >
                  Cancelar
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Templates existentes */}
        {templates.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <MessageCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>No hay templates configurados</p>
            <p className="text-sm">Crea el primer template para mensajes WhatsApp</p>
          </div>
        ) : (
          templates.map((template, index) => (
            <div key={template.id}>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <h4 className="font-medium">{template.template_name}</h4>
                    <Badge variant={template.is_active ? "default" : "secondary"}>
                      {template.is_active ? 'Activo' : 'Inactivo'}
                    </Badge>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={template.is_active}
                      onCheckedChange={(value) => updateTemplate(template.id, 'is_active', value)}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteTemplate(template.id)}
                      className="text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                
                <Textarea
                  value={template.template_content}
                  onChange={(e) => updateTemplate(template.id, 'template_content', e.target.value)}
                  rows={8}
                  className="font-mono text-sm"
                />
                
                <Button
                  onClick={() => saveTemplate(template)}
                  disabled={saving === template.id}
                  size="sm"
                  className="bg-delivery-orange hover:bg-delivery-orange-hover"
                >
                  <Save className="h-4 w-4 mr-1" />
                  {saving === template.id ? 'Guardando...' : 'Guardar Cambios'}
                </Button>
              </div>
              
              {index < templates.length - 1 && <Separator className="mt-6" />}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};
