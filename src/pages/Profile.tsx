
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, MapPin, Phone, Mail, Calendar, ShoppingBag, Settings, Store } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { Order } from '@/types';
import { supabase } from '@/integrations/supabase/client';

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'pending': return 'En attente';
    case 'confirmed': return 'Confirmée';
    case 'preparing': return 'En préparation';
    case 'ready': return 'Prêt';
    case 'delivered': return 'Livrée';
    case 'cancelled': return 'Annulée';
    default: return 'Inconnu';
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'pending': return 'bg-gray-100 text-gray-800';
    case 'confirmed': return 'bg-blue-100 text-blue-800';
    case 'preparing': return 'bg-yellow-100 text-yellow-800';
    case 'ready': return 'bg-purple-100 text-purple-800';
    case 'delivered': return 'bg-green-100 text-green-800';
    case 'cancelled': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const Profile = () => {
  const navigate = useNavigate();
  const { user, profile, signOut, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('info');
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      if (user) {
        try {
          const { data, error } = await supabase
            .from('orders')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

          if (error) {
            console.error('Error fetching orders:', error);
          } else {
            const typedOrders: Order[] = (data || []).map(order => ({
              ...order,
              delivery_type: (order.delivery_type as 'delivery' | 'pickup') || 'delivery',
              status: (order.status as 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled') || 'pending'
            }));
            setOrders(typedOrders);
          }
        } catch (error) {
          console.error('Error fetching orders:', error);
        } finally {
          setOrdersLoading(false);
        }
      } else {
        setOrdersLoading(false);
      }
    };

    if (user && profile) {
      fetchOrders();
    } else {
      setOrdersLoading(false);
    }
  }, [user, profile]);

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-delivery-orange"></div>
      </div>
    );
  }

  // Vérifier si l'utilisateur est connecté mais n'a pas de profil
  if (user && !profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Profil en cours de création</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">Votre profil est en cours de création. Veuillez patienter...</p>
            <Button 
              onClick={() => window.location.reload()} 
              className="w-full bg-delivery-orange hover:bg-delivery-orange-hover"
            >
              Actualiser la page
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Vérifier si l'utilisateur n'est pas connecté
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Connexion requise</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">Vous devez être connecté pour accéder à cette page.</p>
            <Link to="/login">
              <Button className="w-full bg-delivery-orange hover:bg-delivery-orange-hover">
                Se connecter
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center mb-6">
          <Link to="/">
            <Button variant="outline" className="mr-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour à l'accueil
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">Mon Profil</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <Card className="lg:col-span-1">
            <CardContent className="p-6">
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-delivery-orange rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="h-8 w-8 text-white" />
                </div>
                <h2 className="text-xl font-semibold">
                  {profile?.first_name} {profile?.last_name}
                </h2>
                <p className="text-gray-600">@{profile?.username}</p>
                <Badge className={`mt-2 ${
                  profile?.user_type === 'admin' ? 'bg-red-100 text-red-800' :
                  profile?.user_type === 'restaurant' ? 'bg-blue-100 text-blue-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {profile?.user_type === 'admin' ? 'Administrateur' :
                   profile?.user_type === 'restaurant' ? 'Restaurateur' : 'Client'}
                </Badge>
              </div>

              <nav className="space-y-2">
                <Button
                  variant={activeTab === 'info' ? 'default' : 'ghost'}
                  className="w-full justify-start"
                  onClick={() => setActiveTab('info')}
                >
                  <User className="h-4 w-4 mr-2" />
                  Mes informations
                </Button>
                <Button
                  variant={activeTab === 'orders' ? 'default' : 'ghost'}
                  className="w-full justify-start"
                  onClick={() => setActiveTab('orders')}
                >
                  <ShoppingBag className="h-4 w-4 mr-2" />
                  Mes commandes
                </Button>
                
                {/* Bouton Administration pour les admins */}
                {profile?.user_type === 'admin' && (
                  <Link to="/admin">
                    <Button variant="ghost" className="w-full justify-start">
                      <Settings className="h-4 w-4 mr-2" />
                      Administration
                    </Button>
                  </Link>
                )}

                {/* Bouton Gérer mon restaurant pour les restaurateurs */}
                {profile?.user_type === 'restaurant' && (
                  <Link to="/restaurant-dashboard">
                    <Button variant="ghost" className="w-full justify-start">
                      <Store className="h-4 w-4 mr-2" />
                      Gérer mon restaurant
                    </Button>
                  </Link>
                )}

                <Button
                  variant="ghost"
                  className="w-full justify-start text-red-600 hover:text-red-700"
                  onClick={handleLogout}
                >
                  Déconnexion
                </Button>
              </nav>
            </CardContent>
          </Card>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {activeTab === 'info' && (
              <Card>
                <CardHeader>
                  <CardTitle>Mes informations personnelles</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center space-x-3">
                      <User className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="font-medium">Nom complet</p>
                        <p className="text-sm text-gray-600">
                          {profile?.first_name || 'Non renseigné'} {profile?.last_name || ''}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <Mail className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="font-medium">Email</p>
                        <p className="text-sm text-gray-600">{user?.email}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <Phone className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="font-medium">Téléphone</p>
                        <p className="text-sm text-gray-600">{profile?.phone || 'Non renseigné'}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <Calendar className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="font-medium">Membre depuis</p>
                        <p className="text-sm text-gray-600">
                          {profile?.created_at ? new Date(profile.created_at).toLocaleDateString('fr-FR') : 'Non disponible'}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <Button className="bg-delivery-orange hover:bg-delivery-orange-hover">
                    Modifier mes informations
                  </Button>
                </CardContent>
              </Card>
            )}

            {activeTab === 'orders' && (
              <Card>
                <CardHeader>
                  <CardTitle>Historique des commandes</CardTitle>
                </CardHeader>
                <CardContent>
                  {ordersLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-delivery-orange mx-auto"></div>
                      <p className="text-gray-600 mt-2">Chargement des commandes...</p>
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="text-center py-8">
                      <ShoppingBag className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 mb-4">Aucune commande pour le moment</p>
                      <Link to="/restaurants">
                        <Button className="bg-delivery-orange hover:bg-delivery-orange-hover">
                          Découvrir les restaurants
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {orders.map((order) => (
                        <div key={order.id} className="border rounded-lg p-4">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <p className="font-semibold">Commande #{order.id.slice(-6)}</p>
                              <p className="text-sm text-gray-600">
                                {new Date(order.created_at).toLocaleDateString('fr-FR')} à{' '}
                                {new Date(order.created_at).toLocaleTimeString('fr-FR', { 
                                  hour: '2-digit', 
                                  minute: '2-digit' 
                                })}
                              </p>
                            </div>
                            <Badge className={getStatusColor(order.status)}>
                              {getStatusLabel(order.status)}
                            </Badge>
                          </div>
                          
                          <div className="flex justify-between items-center">
                            <p className="text-delivery-orange font-bold">
                              {order.total_amount} FCFA
                            </p>
                            <div className="space-x-2">
                              <Link to={`/order-tracking/${order.id}`}>
                                <Button variant="outline" size="sm">
                                  Suivre ma commande
                                </Button>
                              </Link>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
