
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, MapPin, Phone, Mail, Edit, Package, Star, LogOut, Settings, ArrowLeft, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/hooks/useAuth';
import { useOrders } from '@/hooks/useOrders';
import { useLanguage } from '@/hooks/useLanguage';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const Profile = () => {
  const { user, profile, signOut } = useAuth();
  const { orders, loading: ordersLoading } = useOrders();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    whatsapp_number: ''
  });

  useEffect(() => {
    if (profile) {
      setProfileData({
        first_name: profile.first_name || '',
        last_name: profile.last_name || '',
        phone: profile.phone || '',
        whatsapp_number: profile.whatsapp_number || ''
      });
    }
  }, [profile]);

  const handleSave = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { error } = await supabase
        .from('profiles')
        .update(profileData)
        .eq('id', user.id);

      if (error) throw error;

      toast.success(t('message.updated'));
      setEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(t('message.error'));
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'preparing': return 'bg-orange-100 text-orange-800';
      case 'ready': return 'bg-purple-100 text-purple-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'En attente';
      case 'confirmed': return 'Confirmée';
      case 'preparing': return 'En préparation';
      case 'ready': return 'Prête';
      case 'delivered': return 'Livrée';
      case 'cancelled': return 'Annulée';
      default: return status;
    }
  };

  if (!user || !profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-delivery-orange mx-auto"></div>
          <p className="mt-4 text-gray-600">{t('message.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link to="/">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t('profile.backToHome')}
              </Button>
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">{t('profile.title')}</h1>
          </div>
          <div className="flex gap-2">
            {profile.user_type === 'admin' && (
              <Link to="/admin">
                <Button variant="outline">
                  <Settings className="h-4 w-4 mr-2" />
                  {t('profile.adminDashboard')}
                </Button>
              </Link>
            )}
            {profile.user_type === 'restaurant' && (
              <Link to="/restaurant-dashboard">
                <Button variant="outline">
                  <Settings className="h-4 w-4 mr-2" />
                  {t('profile.restaurantDashboard')}
                </Button>
              </Link>
            )}
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              {t('nav.logout')}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Informations personnelles */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  {t('profile.personalInfo')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {editing ? (
                  <>
                    <div>
                      <Label htmlFor="first_name">{t('profile.firstName')}</Label>
                      <Input
                        id="first_name"
                        value={profileData.first_name}
                        onChange={(e) => setProfileData(prev => ({ ...prev, first_name: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="last_name">{t('profile.lastName')}</Label>
                      <Input
                        id="last_name"
                        value={profileData.last_name}
                        onChange={(e) => setProfileData(prev => ({ ...prev, last_name: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">{t('profile.phone')}</Label>
                      <Input
                        id="phone"
                        value={profileData.phone}
                        onChange={(e) => setProfileData(prev => ({ ...prev, phone: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="whatsapp">{t('profile.whatsapp')}</Label>
                      <Input
                        id="whatsapp"
                        value={profileData.whatsapp_number}
                        onChange={(e) => setProfileData(prev => ({ ...prev, whatsapp_number: e.target.value }))}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={handleSave} disabled={loading} className="flex-1">
                        {loading ? t('message.saving') : t('button.save')}
                      </Button>
                      <Button variant="outline" onClick={() => setEditing(false)}>
                        {t('button.cancel')}
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-gray-600">{t('profile.firstName')} {t('profile.lastName')}</p>
                        <p className="font-medium">{profile.first_name} {profile.last_name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">{t('profile.username')}</p>
                        <p className="font-medium">@{profile.username}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Email</p>
                        <p className="font-medium">{user.email}</p>
                      </div>
                      {profile.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-gray-400" />
                          <span>{profile.phone}</span>
                        </div>
                      )}
                      {profile.whatsapp_number && (
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-green-600" />
                          <span>{profile.whatsapp_number}</span>
                        </div>
                      )}
                    </div>
                    <Button variant="outline" onClick={() => setEditing(true)} className="w-full">
                      <Edit className="h-4 w-4 mr-2" />
                      {t('profile.editInfo')}
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Sélecteur de langue */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  {t('profile.language')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-3">{t('profile.languageDesc')}</p>
                <Select value={language} onValueChange={(value: 'es' | 'fr') => setLanguage(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="es">Español</SelectItem>
                    <SelectItem value="fr">Français</SelectItem>
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
          </div>

          {/* Historique des commandes */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  {t('profile.orderHistory')} ({orders.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {ordersLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-delivery-orange mx-auto"></div>
                    <p className="mt-2 text-gray-600">{t('message.loading')}</p>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-8">
                    <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">{t('profile.noOrders')}</p>
                    <p className="text-sm text-gray-500 mb-4">{t('profile.noOrdersDesc')}</p>
                    <Link to="/restaurants">
                      <Button className="bg-delivery-orange hover:bg-delivery-orange-hover">
                        {t('profile.startOrdering')}
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div key={order.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-semibold">Commande #{order.id.slice(-6).toUpperCase()}</p>
                              <Badge className={getStatusColor(order.status)}>
                                {getStatusText(order.status)}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600">
                              {new Date(order.created_at).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'es-ES', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-lg text-delivery-orange">{order.total_amount} {t('unit.fcfa')}</p>
                            <p className="text-sm text-gray-600">
                              {order.delivery_type === 'delivery' ? 'Livraison' : 'À emporter'}
                            </p>
                          </div>
                        </div>

                        {order.restaurant && (
                          <div className="mb-3">
                            <p className="text-sm text-gray-600">Restaurant</p>
                            <p className="font-medium">{order.restaurant.name}</p>
                          </div>
                        )}

                        {order.order_items && order.order_items.length > 0 && (
                          <div className="mb-3">
                            <p className="text-sm text-gray-600 mb-1">Articles</p>
                            <div className="space-y-1">
                              {order.order_items.slice(0, 2).map((item) => (
                                <p key={item.id} className="text-sm">
                                  {item.quantity}x {item.menu_item?.name}
                                </p>
                              ))}
                              {order.order_items.length > 2 && (
                                <p className="text-sm text-gray-500">
                                  +{order.order_items.length - 2} autre(s) article(s)
                                </p>
                              )}
                            </div>
                          </div>
                        )}

                        <div className="flex gap-2">
                          <Link to={`/order-tracking/${order.id}`}>
                            <Button variant="outline" size="sm">
                              Suivre la commande
                            </Button>
                          </Link>
                          <Button variant="outline" size="sm">
                            <Star className="h-4 w-4 mr-1" />
                            Laisser un avis
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
