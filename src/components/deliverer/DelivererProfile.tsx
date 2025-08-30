
import React, { useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { User, Phone, MapPin, Truck, Save } from 'lucide-react';

interface DelivererProfileProps {
  deliverer: any;
  onUpdate: () => void;
}

export const DelivererProfile: React.FC<DelivererProfileProps> = ({ deliverer, onUpdate }) => {
  const { t, language, setLanguage } = useLanguage();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: deliverer.name || '',
    phone: deliverer.phone || '',
    whatsapp_number: deliverer.whatsapp_number || '',
    zone: deliverer.zone || '',
    vehicle: deliverer.vehicle || ''
  });
  const [updating, setUpdating] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setUpdating(true);
    try {
      const { error } = await supabase
        .from('deliverers')
        .update({
          ...formData,
          updated_at: new Date().toISOString()
        })
        .eq('id', deliverer.id);

      if (error) throw error;

      toast({
        title: t('common.success'),
        description: t('deliverer.profileUpdated')
      });

      onUpdate();
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: t('common.error'),
        description: t('deliverer.profileUpdateError'),
        variant: 'destructive'
      });
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Profile Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            {t('deliverer.profileInfo')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">{t('deliverer.fullName')}</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="phone">{t('deliverer.phoneNumber')}</Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="whatsapp">{t('deliverer.whatsappNumber')}</Label>
              <Input
                id="whatsapp"
                type="tel"
                value={formData.whatsapp_number}
                onChange={(e) => handleInputChange('whatsapp_number', e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="zone">{t('deliverer.zone')}</Label>
              <Select 
                value={formData.zone} 
                onValueChange={(value) => handleInputChange('zone', value)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder={t('deliverer.selectZone')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cocody">Cocody</SelectItem>
                  <SelectItem value="Plateau">Plateau</SelectItem>
                  <SelectItem value="Marcory">Marcory</SelectItem>
                  <SelectItem value="Treichville">Treichville</SelectItem>
                  <SelectItem value="Yopougon">Yopougon</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="vehicle">{t('deliverer.vehicle')}</Label>
              <Select 
                value={formData.vehicle} 
                onValueChange={(value) => handleInputChange('vehicle', value)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder={t('deliverer.selectVehicle')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Moto">{t('deliverer.motorcycle')}</SelectItem>
                  <SelectItem value="Voiture">{t('deliverer.car')}</SelectItem>
                  <SelectItem value="Scooter">{t('deliverer.scooter')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="flex justify-end">
            <Button 
              onClick={handleSave}
              disabled={updating}
              className="flex items-center gap-2"
            >
              <Save className="h-4 w-4" />
              {updating ? t('common.saving') : t('common.save')}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* App Settings */}
      <Card>
        <CardHeader>
          <CardTitle>{t('deliverer.appSettings')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="language">{t('deliverer.language')}</Label>
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fr">Français</SelectItem>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="es">Español</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Deliverer Stats Summary */}
      <Card>
        <CardHeader>
          <CardTitle>{t('deliverer.accountSummary')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-delivery-orange">{deliverer.rating}</div>
              <div className="text-sm text-gray-600">{t('deliverer.rating')}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-delivery-orange">{deliverer.deliveries_count}</div>
              <div className="text-sm text-gray-600">{t('deliverer.totalDeliveries')}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-delivery-orange">{deliverer.zone}</div>
              <div className="text-sm text-gray-600">{t('deliverer.currentZone')}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-delivery-orange">{deliverer.vehicle}</div>
              <div className="text-sm text-gray-600">{t('deliverer.vehicle')}</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
