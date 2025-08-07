import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Save, Upload, MapPin, Phone, Mail, Clock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useParams } from 'react-router-dom';
import { useLanguage } from '@/hooks/useLanguage';
import { toast } from 'sonner';
import { ImageUpload } from '@/components/ImageUpload';
import { PaymentMethodManager } from '@/components/PaymentMethodManager';

interface Restaurant {
  id: string;
  name: string;
  description: string | null;
  address: string;
  phone: string | null;
  email: string | null;
  image_url: string | null;
  is_open: boolean;
  delivery_fee: number;
  minimum_order: number;
  delivery_time: number;
  owner_id: string | null;
}

interface Schedule {
  id: string;
  day_of_week: number;
  open_time: string;
  close_time: string;
  is_open: boolean;
}

export function RestaurantProfile() {
  const { id: restaurantId } = useParams();
  const { user, profile } = useAuth();
  const { t } = useLanguage();
  const [isLoading, setIsLoading] = useState(false);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [ownerData, setOwnerData] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    email: ''
  });
  const [schedules, setSchedules] = useState<Schedule[]>([]);

  const dayNames = [
    'Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'
  ];

  const fetchRestaurantData = async () => {
    if (!restaurantId) return;

    try {
      const { data: restaurantData, error: restaurantError } = await supabase
        .from('restaurants')
        .select('*')
        .eq('id', restaurantId)
        .single();

      if (restaurantError) throw restaurantError;

      setRestaurant(restaurantData);

      // Charger les données du propriétaire
      if (restaurantData.owner_id) {
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', restaurantData.owner_id)
          .single();

        if (!profileError && profileData) {
          setOwnerData({
            first_name: profileData.first_name || '',
            last_name: profileData.last_name || '',
            phone: profileData.phone || '',
            email: '' // L'email n'est pas dans profiles
          });
        }
      }

      // Charger les horarios
      const { data: schedulesData, error: schedulesError } = await supabase
        .from('schedules')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('day_of_week');

      if (!schedulesError && schedulesData) {
        setSchedules(schedulesData);
      }

    } catch (error) {
      console.error('Erreur lors du cargamento:', error);
      toast.error(t('common.error'));
    }
  };

  useEffect(() => {
    fetchRestaurantData();
  }, [restaurantId]);

  const handleSaveRestaurant = async () => {
    if (!restaurant || !restaurantId) return;

    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('restaurants')
        .update({
          name: restaurant.name,
          description: restaurant.description,
          address: restaurant.address,
          phone: restaurant.phone,
          email: restaurant.email,
          delivery_fee: restaurant.delivery_fee,
          minimum_order: restaurant.minimum_order,
          delivery_time: restaurant.delivery_time,
          is_open: restaurant.is_open,
          updated_at: new Date().toISOString()
        })
        .eq('id', restaurantId);

      if (error) throw error;

      toast.success(t('restaurant.infoSaved'));
    } catch (error) {
      console.error('Error:', error);
      toast.error(t('restaurant.saveError'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveOwner = async () => {
    if (!restaurant?.owner_id) return;

    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          first_name: ownerData.first_name,
          last_name: ownerData.last_name,
          phone: ownerData.phone,
          updated_at: new Date().toISOString()
        })
        .eq('id', restaurant.owner_id);

      if (error) throw error;

      toast.success(t('restaurant.ownerSaved'));
    } catch (error) {
      console.error('Error:', error);
      toast.error(t('restaurant.saveError'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveSchedules = async () => {
    if (!restaurantId || schedules.length === 0) return;

    setIsLoading(true);
    try {
      for (const schedule of schedules) {
        const { error } = await supabase
          .from('schedules')
          .update({
            open_time: schedule.open_time,
            close_time: schedule.close_time,
            is_open: schedule.is_open,
            updated_at: new Date().toISOString()
          })
          .eq('id', schedule.id);

        if (error) throw error;
      }

      toast.success(t('restaurant.hoursSaved'));
    } catch (error) {
      console.error('Error:', error);
      toast.error(t('restaurant.hoursError'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageChange = async (imageUrl: string) => {
    if (!restaurantId) return;

    console.log('Updating restaurant image:', imageUrl);
    
    try {
      const { error } = await supabase
        .from('restaurants')
        .update({ 
          image_url: imageUrl,
          updated_at: new Date().toISOString()
        })
        .eq('id', restaurantId);

      if (error) {
        console.error('Error updating restaurant image:', error);
        throw error;
      }

      setRestaurant(prev => prev ? { ...prev, image_url: imageUrl } : null);
      toast.success('Image du restaurant mise à jour avec succès');
    } catch (error) {
      console.error('Error updating restaurant image:', error);
      toast.error('Erreur lors de la mise à jour de l\'image');
    }
  };

  if (!restaurant) {
    return <div>{t('common.loading')}</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{t('restaurant.configuration')}</h2>
        <p className="text-gray-600">{t('restaurant.configurationDesc')}</p>
      </div>

      <Tabs defaultValue="restaurant" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="restaurant">{t('navigation.restaurants')}</TabsTrigger>
          <TabsTrigger value="owner">{t('restaurant.owner')}</TabsTrigger>
          <TabsTrigger value="hours">{t('restaurant.hours')}</TabsTrigger>
          <TabsTrigger value="payments">Métodos de Pago</TabsTrigger>
        </TabsList>

        <TabsContent value="restaurant" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                {t('restaurant.information')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="restaurantName">{t('restaurant.restaurantName')}</Label>
                  <Input
                    id="restaurantName"
                    value={restaurant.name}
                    onChange={(e) => setRestaurant({...restaurant, name: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="restaurantPhone">{t('restaurant.phone')}</Label>
                  <Input
                    id="restaurantPhone"
                    value={restaurant.phone || ''}
                    onChange={(e) => setRestaurant({...restaurant, phone: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="restaurantDescription">{t('restaurant.description')}</Label>
                <Textarea
                  id="restaurantDescription"
                  value={restaurant.description || ''}
                  onChange={(e) => setRestaurant({...restaurant, description: e.target.value})}
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="restaurantAddress">{t('restaurant.fullAddress')}</Label>
                <Input
                  id="restaurantAddress"
                  value={restaurant.address}
                  onChange={(e) => setRestaurant({...restaurant, address: e.target.value})}
                />
              </div>

              <div>
                <Label htmlFor="restaurantEmail">{t('restaurant.email')}</Label>
                <Input
                  id="restaurantEmail"
                  type="email"
                  value={restaurant.email || ''}
                  onChange={(e) => setRestaurant({...restaurant, email: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="deliveryFee">{t('restaurant.deliveryFee')} (FCFA)</Label>
                  <Input
                    id="deliveryFee"
                    type="number"
                    step="0.01"
                    value={restaurant.delivery_fee}
                    onChange={(e) => setRestaurant({...restaurant, delivery_fee: parseFloat(e.target.value)})}
                  />
                </div>
                <div>
                  <Label htmlFor="minimumOrder">{t('restaurant.minimumOrder')} (FCFA)</Label>
                  <Input
                    id="minimumOrder"
                    type="number"
                    step="0.01"
                    value={restaurant.minimum_order}
                    onChange={(e) => setRestaurant({...restaurant, minimum_order: parseFloat(e.target.value)})}
                  />
                </div>
                <div>
                  <Label htmlFor="deliveryTime">{t('restaurant.deliveryTime')} (min)</Label>
                  <Input
                    id="deliveryTime"
                    type="number"
                    value={restaurant.delivery_time}
                    onChange={(e) => setRestaurant({...restaurant, delivery_time: parseInt(e.target.value)})}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="restaurantOpen">{t('restaurant.restaurantOpen')}</Label>
                  <p className="text-sm text-gray-600">{t('restaurant.openDesc')}</p>
                </div>
                <Switch
                  id="restaurantOpen"
                  checked={restaurant.is_open}
                  onCheckedChange={(checked) => setRestaurant({...restaurant, is_open: checked})}
                />
              </div>

              <div>
                <Label>Image du restaurant</Label>
                <ImageUpload
                  value={restaurant.image_url || ''}
                  onChange={handleImageChange}
                  placeholder="Sélectionner une image du restaurant"
                  bucketName="restaurant-images"
                />
              </div>

              <Button onClick={handleSaveRestaurant} disabled={isLoading}>
                <Save className="h-4 w-4 mr-2" />
                {isLoading ? t('restaurant.saving') : t('common.save')}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="owner" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="h-5 w-5" />
                {t('restaurant.ownerInfo')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">{t('restaurant.firstName')}</Label>
                  <Input
                    id="firstName"
                    value={ownerData.first_name}
                    onChange={(e) => setOwnerData({...ownerData, first_name: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">{t('restaurant.lastName')}</Label>
                  <Input
                    id="lastName"
                    value={ownerData.last_name}
                    onChange={(e) => setOwnerData({...ownerData, last_name: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="ownerPhone">{t('restaurant.phone')}</Label>
                <Input
                  id="ownerPhone"
                  value={ownerData.phone}
                  onChange={(e) => setOwnerData({...ownerData, phone: e.target.value})}
                />
              </div>

              <Button onClick={handleSaveOwner} disabled={isLoading}>
                <Save className="h-4 w-4 mr-2" />
                {isLoading ? t('restaurant.saving') : t('common.save')}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="hours" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                {t('restaurant.openingHours')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {schedules.map((schedule) => (
                <div key={schedule.id} className="flex items-center gap-4">
                  <div className="w-24">
                    <span className="text-sm font-medium">{dayNames[schedule.day_of_week]}</span>
                  </div>
                  <Switch
                    checked={schedule.is_open}
                    onCheckedChange={(checked) => {
                      setSchedules(schedules.map(s => 
                        s.id === schedule.id ? { ...s, is_open: checked } : s
                      ));
                    }}
                  />
                  {schedule.is_open && (
                    <>
                      <Input
                        type="time"
                        value={schedule.open_time}
                        onChange={(e) => {
                          setSchedules(schedules.map(s => 
                            s.id === schedule.id ? { ...s, open_time: e.target.value } : s
                          ));
                        }}
                        className="w-32"
                      />
                      <span className="text-sm text-gray-600">a</span>
                      <Input
                        type="time"
                        value={schedule.close_time}
                        onChange={(e) => {
                          setSchedules(schedules.map(s => 
                            s.id === schedule.id ? { ...s, close_time: e.target.value } : s
                          ));
                        }}
                        className="w-32"
                      />
                    </>
                  )}
                  {!schedule.is_open && (
                    <span className="text-sm text-gray-500">{t('restaurant.closed')}</span>
                  )}
                </div>
              ))}

              <Button onClick={handleSaveSchedules} disabled={isLoading}>
                <Save className="h-4 w-4 mr-2" />
                {isLoading ? t('restaurant.saving') : t('common.save')}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments" className="space-y-6">
          <PaymentMethodManager restaurantId={restaurantId!} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
