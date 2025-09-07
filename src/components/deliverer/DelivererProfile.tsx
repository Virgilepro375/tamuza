import React, { useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { Deliverer } from '@/hooks/useDeliverers';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  User, 
  Phone, 
  MapPin, 
  Truck, 
  Star, 
  Edit3, 
  Save, 
  X,
  MessageSquare,
  Settings,
  Globe
} from 'lucide-react';
import { toast } from 'sonner';

interface DelivererProfileProps {
  deliverer: Deliverer;
}

export const DelivererProfile: React.FC<DelivererProfileProps> = ({ deliverer }) => {
  const { t, language, setLanguage } = useLanguage();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: deliverer.name,
    phone: deliverer.phone,
    whatsapp_number: deliverer.whatsapp_number,
    zone: deliverer.zone,
    vehicle: deliverer.vehicle
  });

  const vehicles = [
    { value: 'Moto', label: 'Moto' },
    { value: 'Vélo', label: 'Vélo' },
    { value: 'Scooter', label: 'Scooter' },
    { value: 'Voiture', label: 'Voiture' }
  ];

  const zones = [
    { value: 'Centre-ville', label: 'Centre-ville' },
    { value: 'Nord', label: 'Quartier Nord' },
    { value: 'Sud', label: 'Quartier Sud' },
    { value: 'Est', label: 'Quartier Est' },
    { value: 'Ouest', label: 'Quartier Ouest' }
  ];

  const languages = [
    { value: 'fr', label: 'Français' },
    { value: 'en', label: 'English' },
    { value: 'es', label: 'Español' }
  ];

  const handleSave = () => {
    // In a real app, this would make an API call to update the profile
    setIsEditing(false);
    toast.success(t('deliverer.stats.profileUpdated'));
  };

  const handleCancel = () => {
    setFormData({
      name: deliverer.name,
      phone: deliverer.phone,
      whatsapp_number: deliverer.whatsapp_number,
      zone: deliverer.zone,
      vehicle: deliverer.vehicle
    });
    setIsEditing(false);
  };

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                <User className="w-8 h-8 text-primary" />
              </div>
              <div>
                <CardTitle className="text-2xl">{deliverer.name}</CardTitle>
                <div className="flex items-center gap-4 mt-2">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    <span className="font-medium">{deliverer.rating.toFixed(1)}</span>
                  </div>
                  <Badge variant="outline">
                    {deliverer.deliveries_count} {t('deliverer.stats.deliveries')}
                  </Badge>
                </div>
              </div>
            </div>
            <Button
              variant={isEditing ? "outline" : "default"}
              onClick={() => setIsEditing(!isEditing)}
            >
              {isEditing ? <X className="w-4 h-4 mr-2" /> : <Edit3 className="w-4 h-4 mr-2" />}
              {isEditing ? t('deliverer.stats.cancel') : t('edit')}
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Personal Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            {t('deliverer.profile.personalInfo')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">{t('deliverer.profile.name')}</Label>
              {isEditing ? (
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({...prev, name: e.target.value}))}
                />
              ) : (
                <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-md">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <span>{deliverer.name}</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">{t('deliverer.profile.phone')}</Label>
              {isEditing ? (
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({...prev, phone: e.target.value}))}
                />
              ) : (
                <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-md">
                  <Phone className="w-4 h-4 text-muted-foreground" />
                  <span>{deliverer.phone}</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="whatsapp">{t('deliverer.profile.whatsapp')}</Label>
              {isEditing ? (
                <Input
                  id="whatsapp"
                  value={formData.whatsapp_number}
                  onChange={(e) => setFormData(prev => ({...prev, whatsapp_number: e.target.value}))}
                />
              ) : (
                <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-md">
                  <MessageSquare className="w-4 h-4 text-green-500" />
                  <span>{deliverer.whatsapp_number}</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="zone">{t('deliverer.profile.zone')}</Label>
              {isEditing ? (
                <Select
                  value={formData.zone}
                  onValueChange={(value) => setFormData(prev => ({...prev, zone: value}))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t('deliverer.stats.selectZone')} />
                  </SelectTrigger>
                  <SelectContent>
                    {zones.map(zone => (
                      <SelectItem key={zone.value} value={zone.value}>
                        {zone.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-md">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span>{deliverer.zone}</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="vehicle">{t('deliverer.profile.vehicle')}</Label>
              {isEditing ? (
                <Select
                  value={formData.vehicle}
                  onValueChange={(value) => setFormData(prev => ({...prev, vehicle: value}))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t('deliverer.stats.selectVehicle')} />
                  </SelectTrigger>
                  <SelectContent>
                    {vehicles.map(vehicle => (
                      <SelectItem key={vehicle.value} value={vehicle.value}>
                        {vehicle.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-md">
                  <Truck className="w-4 h-4 text-muted-foreground" />
                  <span>{deliverer.vehicle}</span>
                </div>
              )}
            </div>
          </div>

          {isEditing && (
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={handleCancel}>
                <X className="w-4 h-4 mr-2" />
                {t('cancel')}
              </Button>
              <Button onClick={handleSave}>
                <Save className="w-4 h-4 mr-2" />
                {t('save')}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            {t('deliverer.profile.settings')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="language">{t('deliverer.profile.language')}</Label>
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t('deliverer.stats.selectLanguage')} />
              </SelectTrigger>
              <SelectContent>
                {languages.map(lang => (
                  <SelectItem key={lang.value} value={lang.value}>
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4" />
                      {lang.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Separator />

          <div className="space-y-2">
            <h4 className="font-medium">{t('deliverer.stats.statistics')}</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">{t('deliverer.stats.memberSince')}:</span>
                <div className="font-medium">
                  {new Date(deliverer.created_at).toLocaleDateString('es-ES')}
                </div>
              </div>
              <div>
                <span className="text-muted-foreground">{t('deliverer.stats.lastUpdate')}:</span>
                <div className="font-medium">
                  {new Date(deliverer.updated_at).toLocaleDateString('es-ES')}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Earnings Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-500" />
            {t('deliverer.stats.earningsSummary')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {Math.round((deliverer.earnings_balance || 0) * 100).toLocaleString()}
              </div>
              <div className="text-sm text-muted-foreground">{t('deliverer.stats.fcfaThisMonth')}</div>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{deliverer.deliveries_count || 0}</div>
              <div className="text-sm text-muted-foreground">{t('deliverer.stats.deliveriesThisMonth')}</div>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {deliverer.deliveries_count > 0 
                  ? Math.round(((deliverer.earnings_balance || 0) * 100) / deliverer.deliveries_count).toLocaleString()
                  : 0
                }
              </div>
              <div className="text-sm text-muted-foreground">{t('deliverer.stats.fcfaPerDelivery')}</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};