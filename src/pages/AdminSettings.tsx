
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
  CreditCard,
  Bell,
  Shield,
  Mail,
  Phone,
  MessageSquare,
  Truck,
  Clock,
  DollarSign,
  Save,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';
import { usePlatformSettings } from '@/hooks/usePlatformSettings';

const AdminSettings = () => {
  const { settings, loading, updateSetting } = usePlatformSettings();
  const [saving, setSaving] = useState(false);

  const handleSave = async (key: string, value: any) => {
    setSaving(true);
    try {
      await updateSetting(key, value);
      toast.success('Paramètre mis à jour avec succès');
    } catch (error) {
      toast.error('Erreur lors de la mise à jour');
    } finally {
      setSaving(false);
    }
  };

  const settingsGroups = [
    {
      title: 'Paramètres généraux',
      icon: Globe,
      settings: [
        {
          key: 'platform_name',
          label: 'Nom de la plateforme',
          type: 'text',
          defaultValue: 'FoodDelivery',
          description: 'Le nom affiché sur la plateforme'
        },
        {
          key: 'platform_description',
          label: 'Description',
          type: 'textarea',
          defaultValue: 'Plateforme de livraison de nourriture',
          description: 'Description courte de la plateforme'
        },
        {
          key: 'support_email',
          label: 'Email de support',
          type: 'email',
          defaultValue: 'support@fooddelivery.com',
          description: 'Email pour le support client'
        },
        {
          key: 'support_phone',
          label: 'Téléphone de support',
          type: 'tel',
          defaultValue: '+225 0123456789',
          description: 'Numéro pour le support client'
        }
      ]
    },
    {
      title: 'Livraison',
      icon: Truck,
      settings: [
        {
          key: 'default_delivery_fee',
          label: 'Frais de livraison par défaut',
          type: 'number',
          defaultValue: 2.50,
          description: 'Frais de livraison en FCFA'
        },
        {
          key: 'minimum_order_amount',
          label: 'Montant minimum de commande',
          type: 'number',
          defaultValue: 15.00,
          description: 'Montant minimum en FCFA'
        },
        {
          key: 'default_delivery_time',
          label: 'Temps de livraison estimé',
          type: 'number',
          defaultValue: 30,
          description: 'Temps en minutes'
        },
        {
          key: 'delivery_zones',
          label: 'Zones de livraison',
          type: 'textarea',
          defaultValue: 'Cocody, Plateau, Marcory, Treichville',
          description: 'Zones séparées par des virgules'
        }
      ]
    },
    {
      title: 'Notifications',
      icon: Bell,
      settings: [
        {
          key: 'whatsapp_notifications',
          label: 'Notifications WhatsApp',
          type: 'boolean',
          defaultValue: true,
          description: 'Activer les notifications WhatsApp'
        },
        {
          key: 'email_notifications',
          label: 'Notifications Email',
          type: 'boolean',
          defaultValue: false,
          description: 'Activer les notifications par email'
        },
        {
          key: 'sms_notifications',
          label: 'Notifications SMS',
          type: 'boolean',
          defaultValue: false,
          description: 'Activer les notifications SMS'
        }
      ]
    },
    {
      title: 'Paiements',
      icon: CreditCard,
      settings: [
        {
          key: 'payment_methods',
          label: 'Méthodes de paiement',
          type: 'select',
          options: ['cash', 'mobile_money', 'card', 'all'],
          defaultValue: 'all',
          description: 'Méthodes de paiement acceptées'
        },
        {
          key: 'commission_rate',
          label: 'Taux de commission (%)',
          type: 'number',
          defaultValue: 10,
          description: 'Commission prélevée sur les restaurants'
        }
      ]
    },
    {
      title: 'Maintenance',
      icon: Settings,
      settings: [
        {
          key: 'maintenance_mode',
          label: 'Mode maintenance',
          type: 'boolean',
          defaultValue: false,
          description: 'Activer le mode maintenance'
        },
        {
          key: 'maintenance_message',
          label: 'Message de maintenance',
          type: 'textarea',
          defaultValue: 'La plateforme est temporairement indisponible pour maintenance.',
          description: 'Message affiché en mode maintenance'
        }
      ]
    }
  ];

  const renderSettingInput = (setting: any) => {
    const currentValue = settings?.[setting.key] || setting.defaultValue;

    switch (setting.type) {
      case 'boolean':
        return (
          <div className="flex items-center space-x-2">
            <Switch
              checked={currentValue}
              onCheckedChange={(value) => handleSave(setting.key, value)}
              disabled={saving}
            />
            <Label>{currentValue ? 'Activé' : 'Désactivé'}</Label>
          </div>
        );

      case 'select':
        return (
          <Select
            value={currentValue}
            onValueChange={(value) => handleSave(setting.key, value)}
            disabled={saving}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {setting.options?.map((option: string) => (
                <SelectItem key={option} value={option}>
                  {option === 'all' ? 'Toutes' : option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case 'textarea':
        return (
          <div className="space-y-2">
            <Textarea
              value={currentValue}
              onChange={(e) => {
                // Auto-save on blur for textarea
              }}
              onBlur={(e) => handleSave(setting.key, e.target.value)}
              disabled={saving}
              rows={3}
            />
          </div>
        );

      default:
        return (
          <Input
            type={setting.type}
            value={currentValue}
            onChange={(e) => {
              // Auto-save on blur for inputs
            }}
            onBlur={(e) => {
              const value = setting.type === 'number' 
                ? parseFloat(e.target.value) || setting.defaultValue
                : e.target.value;
              handleSave(setting.key, value);
            }}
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
              <h1 className="text-3xl font-bold text-gray-900">Paramètres de la plateforme</h1>
              <p className="text-gray-600">Configurez les paramètres généraux de votre plateforme</p>
            </div>
            <Badge variant="outline" className="text-green-600 border-green-600">
              <Settings className="h-4 w-4 mr-1" />
              Opérationnel
            </Badge>
          </div>

          {loading ? (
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

              {/* System Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Shield className="h-5 w-5 mr-2 text-green-600" />
                    État du système
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">99.9%</div>
                      <div className="text-sm text-gray-600">Disponibilité</div>
                    </div>
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">150ms</div>
                      <div className="text-sm text-gray-600">Temps de réponse</div>
                    </div>
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">24/7</div>
                      <div className="text-sm text-gray-600">Support actif</div>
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
