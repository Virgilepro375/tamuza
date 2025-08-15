import React, { useState } from 'react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Settings,
  Globe,
  Bell,
  Shield,
  Truck,
  Save,
  Languages
} from 'lucide-react';
import { toast } from 'sonner';
import { usePlatformSettings } from '@/hooks/usePlatformSettings';
import { useLanguage } from '@/hooks/useLanguage';
import { WhatsAppTemplateManager } from '@/components/WhatsAppTemplateManager';

const AdminSettings = () => {
  const { settings, isLoading, updateSettings } = usePlatformSettings();
  const { t, language, setLanguage } = useLanguage();
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(settings);

  React.useEffect(() => {
    setFormData(settings);
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateSettings(formData);
      toast.success(t('message.saved'));
    } catch (error) {
      toast.error(t('message.error'));
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (key: string, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const settingsGroups = [
    {
      title: t('settings.general'),
      icon: Globe,
      settings: [
        {
          key: 'siteName',
          label: t('settings.siteName'),
          type: 'text',
          description: 'El nombre mostrado en la plataforma'
        },
        {
          key: 'siteDescription',
          label: t('settings.siteDescription'),
          type: 'textarea',
          description: 'Descripción corta de la plataforma'
        },
        {
          key: 'adminEmail',
          label: t('settings.adminEmail'),
          type: 'email',
          description: 'Email para soporte al cliente'
        },
        {
          key: 'supportPhone',
          label: t('settings.supportPhone'),
          type: 'tel',
          description: 'Número para soporte al cliente'
        }
      ]
    },
    {
      title: t('settings.delivery'),
      icon: Truck,
      settings: [
        {
          key: 'deliveryFee',
          label: t('settings.deliveryFee'),
          type: 'text',
          description: 'Tarifa de entrega en FCFA'
        },
        {
          key: 'minOrderAmount',
          label: t('settings.minOrder'),
          type: 'text',
          description: 'Monto mínimo en FCFA'
        },
        {
          key: 'maxDeliveryDistance',
          label: t('settings.maxDistance'),
          type: 'text',
          description: 'Distancia en kilómetros'
        }
      ]
    },
    {
      title: t('settings.notifications'),
      icon: Bell,
      settings: [
        {
          key: 'emailNotifications',
          label: t('settings.emailNotifications'),
          type: 'boolean',
          description: 'Activar notificaciones por email'
        },
        {
          key: 'smsNotifications',
          label: t('settings.smsNotifications'),
          type: 'boolean',
          description: 'Activar notificaciones SMS'
        }
      ]
    },
    {
      title: t('settings.maintenance'),
      icon: Settings,
      settings: [
        {
          key: 'maintenanceMode',
          label: t('settings.maintenanceMode'),
          type: 'boolean',
          description: 'Activar modo mantenimiento'
        },
        {
          key: 'autoAcceptOrders',
          label: t('settings.autoAcceptOrders'),
          type: 'boolean',
          description: 'Aceptar automáticamente nuevos pedidos'
        }
      ]
    },
    {
      title: t('settings.language'),
      icon: Languages,
      settings: [
        {
          key: 'defaultLanguage',
          label: t('settings.defaultLanguage'),
          type: 'select',
          description: 'Idioma por defecto de la plataforma',
          options: [
            { value: 'es', label: 'Español' },
            { value: 'fr', label: 'Français' }
          ]
        }
      ]
    }
  ];

  const renderSettingInput = (setting: any) => {
    const currentValue = formData[setting.key];

    switch (setting.type) {
      case 'boolean':
        return (
          <div className="flex items-center space-x-2">
            <Switch
              checked={currentValue}
              onCheckedChange={(value) => handleInputChange(setting.key, value)}
              disabled={saving}
            />
            <Label>{currentValue ? 'Activado' : 'Desactivado'}</Label>
          </div>
        );

      case 'textarea':
        return (
          <Textarea
            value={currentValue}
            onChange={(e) => handleInputChange(setting.key, e.target.value)}
            disabled={saving}
            rows={3}
          />
        );

      case 'select':
        return (
          <Select
            value={currentValue}
            onValueChange={(value) => handleInputChange(setting.key, value)}
            disabled={saving}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {setting.options?.map((option: any) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      default:
        return (
          <Input
            type={setting.type}
            value={currentValue}
            onChange={(e) => handleInputChange(setting.key, e.target.value)}
            disabled={saving}
          />
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      
      <main className="flex-1 p-6">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Configuración de la plataforma</h1>
              <p className="text-gray-600">Configure los parámetros generales de su plataforma</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Label>Idioma:</Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="es">Español</SelectItem>
                    <SelectItem value="fr">Français</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Badge variant="outline" className="text-green-600 border-green-600">
                <Settings className="h-4 w-4 mr-1" />
                Operacional
              </Badge>
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-6">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader>
                    <div className="h-6 bg-gray-200 rounded w-1/4"></div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="h-4 bg-gray-200 rounded"></div>
                      <div className="h-10 bg-gray-200 rounded"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-6">
              {settingsGroups.map((group, groupIndex) => (
                <Card key={groupIndex}>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <group.icon className="h-5 w-5 mr-2 text-delivery-orange" />
                      {group.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {group.settings.map((setting, settingIndex) => (
                      <div key={settingIndex} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <Label className="text-sm font-medium">{setting.label}</Label>
                            <p className="text-xs text-gray-500 mt-1">{setting.description}</p>
                          </div>
                          <div className="w-64">
                            {renderSettingInput(setting)}
                          </div>
                        </div>
                        {settingIndex < group.settings.length - 1 && <Separator />}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ))}

              {/* Gestionnaire de templates WhatsApp */}
              <WhatsAppTemplateManager />

              {/* Save Button */}
              <div className="flex justify-end">
                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-delivery-orange hover:bg-delivery-orange-hover"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {saving ? 'Guardando...' : t('button.save')}
                </Button>
              </div>

              {/* System Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Shield className="h-5 w-5 mr-2 text-green-600" />
                    Estado del sistema
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">99.9%</div>
                      <div className="text-sm text-gray-600">Disponibilidad</div>
                    </div>
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">150ms</div>
                      <div className="text-sm text-gray-600">Tiempo de respuesta</div>
                    </div>
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">24/7</div>
                      <div className="text-sm text-gray-600">Soporte activo</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminSettings;
