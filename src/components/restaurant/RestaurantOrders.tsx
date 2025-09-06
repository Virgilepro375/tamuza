
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Clock, Phone, CheckCircle, XCircle, MapPin, User, Calendar, Filter } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { OrderSearch } from './OrderSearch';

interface RestaurantOrder {
  id: string;
  total_amount: number;
  delivery_type: 'delivery' | 'pickup';
  delivery_address?: string;
  status: string;
  notes?: string;
  created_at: string;
  phone?: string;
  profiles?: {
    first_name?: string;
    last_name?: string;
    phone?: string;
    whatsapp_number?: string;
  };
  order_items?: {
    id: string;
    quantity: number;
    unit_price: number;
    total_price: number;
    menu_item?: {
      name: string;
    };
  }[];
  delivery_assignments?: {
    id: string;
    status: string;
    assigned_at: string;
    accepted_at?: string;
    completed_at?: string;
    deliverers?: {
      id: string;
      name: string;
      phone: string;
      whatsapp_number?: string;
      vehicle: string;
      zone: string;
      rating: number;
    };
  }[];
}

const ITEMS_PER_PAGE = 10;

const getStatusColor = (status: string) => {
  switch (status) {
    case 'pending': return 'bg-orange-100 text-orange-800';
    case 'confirmed': return 'bg-blue-100 text-blue-800';
    case 'preparing': return 'bg-yellow-100 text-yellow-800';
    case 'ready': return 'bg-green-100 text-green-800';
    case 'delivered': return 'bg-gray-100 text-gray-800';
    case 'cancelled': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'pending': return 'Pendiente';
    case 'confirmed': return 'Confirmado';
    case 'preparing': return 'Preparando';
    case 'ready': return 'Listo';
    case 'delivered': return 'Entregado';
    case 'cancelled': return 'Cancelado';
    default: return status;
  }
};

export function RestaurantOrders() {
  const { id } = useParams();
  const [selectedOrder, setSelectedOrder] = useState<RestaurantOrder | null>(null);
  const [orders, setOrders] = useState<RestaurantOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [dateFilter, setDateFilter] = useState<'today' | 'week' | 'month' | 'all'>('all');

  const fetchOrders = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      console.log('Récupération des commandes pour le restaurant:', id);
      
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          profiles:user_id(first_name, last_name, phone, whatsapp_number),
          order_items(
            id,
            quantity,
            unit_price,
            total_price,
            menu_item:menu_items(name)
          ),
          delivery_assignments(
            id,
            status,
            assigned_at,
            accepted_at,
            completed_at,
            deliverers(
              id,
              name,
              phone,
              whatsapp_number,
              vehicle,
              zone,
              rating
            )
          )
        `)
        .eq('restaurant_id', id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erreur lors de la récupération des commandes:', error);
        throw error;
      }

      console.log('Commandes du restaurant récupérées:', data);
      console.log('Exemple de données ordre:', data?.[0]);
      console.log('Exemple de profil client:', data?.[0]?.profiles);
      console.log('Exemple d\'articles:', data?.[0]?.order_items);
      console.log('Exemple d\'assignation:', data?.[0]?.delivery_assignments);
      setOrders((data || []) as RestaurantOrder[]);
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Error al cargar los pedidos');
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      console.log('Mise à jour du statut de la commande:', orderId, 'vers:', newStatus);
      
      const { error } = await supabase
        .from('orders')
        .update({ 
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', orderId);

      if (error) {
        console.error('Erreur lors de la mise à jour du statut:', error);
        throw error;
      }

      // Si le statut passe à "confirmed", assigner automatiquement un livreur
      if (newStatus === 'confirmed') {
        console.log('Assignation automatique d\'un livreur pour la commande:', orderId);
        
        try {
          const { data: assignedDelivererId, error: assignError } = await supabase
            .rpc('assign_deliverer_to_order', { 
              order_id_param: orderId 
            });

          if (assignError) {
            console.error('Erreur lors de l\'assignation du livreur:', assignError);
            toast.error('Commande confirmée, mais aucun livreur disponible');
          } else if (assignedDelivererId) {
            console.log('Livreur assigné avec succès:', assignedDelivererId);
            toast.success('Commande confirmée et assignée à un livreur');
          } else {
            console.log('Aucun livreur disponible pour le moment');
            toast.success('Commande confirmée (aucun livreur disponible actuellement)');
          }
        } catch (assignmentError) {
          console.error('Erreur inattendue lors de l\'assignation:', assignmentError);
          toast.error('Commande confirmée, mais erreur d\'assignation');
        }
      } else {
        toast.success('Estado del pedido actualizado');
      }

      setSelectedOrder(null);
      fetchOrders();
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Error al actualizar el estado');
    }
  };

  // Fonction de filtrage des commandes
  const filterOrders = (ordersList: RestaurantOrder[]) => {
    let filtered = ordersList;

    // Filtre par terme de recherche
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase().trim();
      filtered = filtered.filter(order => {
        const orderNumber = order.id.slice(-6).toUpperCase();
        if (orderNumber.includes(searchLower.toUpperCase())) return true;

        const customerName = `${order.profiles?.first_name || ''} ${order.profiles?.last_name || ''}`.trim().toLowerCase();
        if (customerName.includes(searchLower)) return true;

        const address = (order.delivery_address || '').toLowerCase();
        if (address.includes(searchLower)) return true;

        const phone = (order.profiles?.phone || '').toLowerCase();
        if (phone.includes(searchLower)) return true;

        const hasItemMatch = order.order_items?.some(item => 
          (item.menu_item?.name || '').toLowerCase().includes(searchLower)
        );
        if (hasItemMatch) return true;

        return false;
      });
    }

    // Filtre par date
    if (dateFilter !== 'all') {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      
      filtered = filtered.filter(order => {
        const orderDate = new Date(order.created_at);
        
        switch (dateFilter) {
          case 'today':
            return orderDate >= today;
          case 'week':
            const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
            return orderDate >= weekAgo;
          case 'month':
            const monthAgo = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());
            return orderDate >= monthAgo;
          default:
            return true;
        }
      });
    }

    return filtered;
  };

  // Pagination logic
  const paginateOrders = (ordersList: RestaurantOrder[]) => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return ordersList.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  };

  const getTotalPages = (ordersList: RestaurantOrder[]) => {
    return Math.ceil(ordersList.length / ITEMS_PER_PAGE);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  useEffect(() => {
    fetchOrders();
  }, [id]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, dateFilter]);

  // Écouter les mises à jour en temps réel
  useEffect(() => {
    if (!id) return;

    const channel = supabase
      .channel('orders-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `restaurant_id=eq.${id}`
        },
        (payload) => {
          console.log('Mise à jour des commandes en temps réel:', payload);
          fetchOrders();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-delivery-orange mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando pedidos...</p>
        </div>
      </div>
    );
  }

  // Apply filtering and pagination
  const filteredOrders = filterOrders(orders);
  const pendingOrders = filterOrders(orders.filter(order => order.status === 'pending'));
  const preparingOrders = filterOrders(orders.filter(order => order.status === 'preparing' || order.status === 'confirmed'));
  const readyOrders = filterOrders(orders.filter(order => order.status === 'ready'));
  const allOrdersPaginated = paginateOrders(filteredOrders);

  // Calculate pagination info for "Todos" tab
  const totalPages = getTotalPages(filteredOrders);

  return (
    <div className="space-y-6">
      {/* Header - Suppression du bouton "Ver todos los pedidos" */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Gestión de Pedidos</h2>
          <p className="text-gray-600">Gestiona tus pedidos en tiempo real</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="text-orange-600">
            {orders.filter(o => o.status === 'pending').length} pendientes
          </Badge>
          <Badge variant="outline" className="text-blue-600">
            {orders.filter(o => ['preparing', 'confirmed'].includes(o.status)).length} en preparación
          </Badge>
          <Badge variant="outline" className="text-green-600">
            {orders.filter(o => o.status === 'ready').length} listos
          </Badge>
        </div>
      </div>

      {/* Search Bar */}
      <OrderSearch 
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
      />

      <Tabs defaultValue="pending" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="pending">Pendientes ({pendingOrders.length})</TabsTrigger>
          <TabsTrigger value="preparing">Preparando ({preparingOrders.length})</TabsTrigger>
          <TabsTrigger value="ready">Listos ({readyOrders.length})</TabsTrigger>
          <TabsTrigger value="all">Todos ({filteredOrders.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {pendingOrders.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              {searchTerm ? 'No se encontraron pedidos pendientes' : 'No hay pedidos pendientes'}
            </p>
          ) : (
            pendingOrders.map((order) => (
              <OrderCard key={order.id} order={order} onSelect={setSelectedOrder} updateStatus={updateOrderStatus} />
            ))
          )}
        </TabsContent>

        <TabsContent value="preparing" className="space-y-4">
          {preparingOrders.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              {searchTerm ? 'No se encontraron pedidos en preparación' : 'No hay pedidos en preparación'}
            </p>
          ) : (
            preparingOrders.map((order) => (
              <OrderCard key={order.id} order={order} onSelect={setSelectedOrder} updateStatus={updateOrderStatus} />
            ))
          )}
        </TabsContent>

        <TabsContent value="ready" className="space-y-4">
          {readyOrders.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              {searchTerm ? 'No se encontraron pedidos listos' : 'No hay pedidos listos'}
            </p>
          ) : (
            readyOrders.map((order) => (
              <OrderCard key={order.id} order={order} onSelect={setSelectedOrder} updateStatus={updateOrderStatus} />
            ))
          )}
        </TabsContent>

        <TabsContent value="all" className="space-y-4">
          {/* Filtres temporels pour l'onglet Todos */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Filtros temporales
                </CardTitle>
                <Select value={dateFilter} onValueChange={(value: 'today' | 'week' | 'month' | 'all') => setDateFilter(value)}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos los períodos</SelectItem>
                    <SelectItem value="today">Hoy</SelectItem>
                    <SelectItem value="week">Esta semana</SelectItem>
                    <SelectItem value="month">Este mes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {searchTerm && (
                <p className="text-sm text-gray-600">
                  Mostrando resultados para: "{searchTerm}"
                </p>
              )}
            </CardHeader>
            <CardContent>
              {allOrdersPaginated.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  {searchTerm || dateFilter !== 'all' ? 'No se encontraron pedidos con los filtros aplicados' : 'No hay pedidos'}
                </p>
              ) : (
                <div className="space-y-4">
                  {allOrdersPaginated.map((order) => (
                    <OrderCard key={order.id} order={order} onSelect={setSelectedOrder} updateStatus={updateOrderStatus} />
                  ))}
                  
                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="mt-6">
                      <div className="flex justify-between items-center mb-4">
                        <p className="text-sm text-gray-600">
                          Mostrando {(currentPage - 1) * ITEMS_PER_PAGE + 1} - {Math.min(currentPage * ITEMS_PER_PAGE, filteredOrders.length)} de {filteredOrders.length} pedidos
                        </p>
                        <p className="text-sm text-gray-600">
                          Página {currentPage} de {totalPages}
                        </p>
                      </div>
                      <Pagination>
                        <PaginationContent>
                          <PaginationItem>
                            <PaginationPrevious 
                              onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
                              className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                            />
                          </PaginationItem>
                          
                          {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                            let pageNumber;
                            if (totalPages <= 5) {
                              pageNumber = i + 1;
                            } else if (currentPage <= 3) {
                              pageNumber = i + 1;
                            } else if (currentPage >= totalPages - 2) {
                              pageNumber = totalPages - 4 + i;
                            } else {
                              pageNumber = currentPage - 2 + i;
                            }
                            
                            return (
                              <PaginationItem key={pageNumber}>
                                <PaginationLink
                                  onClick={() => handlePageChange(pageNumber)}
                                  isActive={currentPage === pageNumber}
                                  className="cursor-pointer"
                                >
                                  {pageNumber}
                                </PaginationLink>
                              </PaginationItem>
                            );
                          })}
                          
                          <PaginationItem>
                            <PaginationNext 
                              onClick={() => currentPage < totalPages && handlePageChange(currentPage + 1)}
                              className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                            />
                          </PaginationItem>
                        </PaginationContent>
                      </Pagination>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Order Detail Modal */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Pedido #{selectedOrder?.id.slice(-6).toUpperCase()}</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">Información del cliente</h4>
                  <div className="flex items-center gap-2 mb-1">
                    <User className="h-4 w-4 text-gray-400" />
                    <span className="text-sm">
                      {selectedOrder.profiles?.first_name || 'Nombre'} {selectedOrder.profiles?.last_name || 'Apellido'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mb-1">
                    <Phone className="h-4 w-4 text-gray-400" />
                    <span className="text-sm">
                      {selectedOrder.profiles?.phone || selectedOrder.profiles?.whatsapp_number || selectedOrder.phone || 'No disponible'}
                    </span>
                  </div>
                  {selectedOrder.delivery_address && (
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span className="text-sm">{selectedOrder.delivery_address}</span>
                    </div>
                  )}
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Detalles del pedido</h4>
                  <p className="text-sm">Pedido el: {new Date(selectedOrder.created_at).toLocaleString('es-ES')}</p>
                  <p className="text-sm">Tipo: {selectedOrder.delivery_type === 'delivery' ? 'Entrega' : 'Recoger'}</p>
                  <Badge className={getStatusColor(selectedOrder.status)}>
                    {getStatusText(selectedOrder.status)}
                  </Badge>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Artículos pedidos</h4>
                <div className="space-y-2">
                  {selectedOrder.order_items?.map((item, index) => (
                    <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <span className="text-sm">{item.quantity}x {item.menu_item?.name || 'Artículo desconocido'}</span>
                      <span className="text-sm font-medium">{item.total_price} FCFA</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center pt-2 border-t">
                  <span className="font-semibold">Total</span>
                  <span className="font-semibold">{selectedOrder.total_amount} FCFA</span>
                </div>
              </div>

              {selectedOrder.notes && (
                <div>
                  <h4 className="font-semibold mb-2">Notas</h4>
                  <p className="text-sm text-gray-600">{selectedOrder.notes}</p>
                </div>
              )}

              <div className="flex gap-2">
                {selectedOrder.profiles?.phone && (
                  <Button variant="outline" className="flex-1">
                    <Phone className="h-4 w-4 mr-2" />
                    Llamar cliente
                  </Button>
                )}
                
                {selectedOrder.status === 'pending' && (
                  <>
                    <Button 
                      variant="outline" 
                      className="text-red-600"
                      onClick={() => updateOrderStatus(selectedOrder.id, 'cancelled')}
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Rechazar
                    </Button>
                    <Button onClick={() => updateOrderStatus(selectedOrder.id, 'confirmed')}>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Aceptar
                    </Button>
                  </>
                )}
                
                {selectedOrder.status === 'confirmed' && (
                  <Button onClick={() => updateOrderStatus(selectedOrder.id, 'preparing')}>
                    Comenzar preparación
                  </Button>
                )}
                
                {selectedOrder.status === 'preparing' && (
                  <Button onClick={() => updateOrderStatus(selectedOrder.id, 'ready')}>
                    Marcar como listo
                  </Button>
                )}
                
                {selectedOrder.status === 'ready' && selectedOrder.delivery_type === 'delivery' && (
                  <Button onClick={() => updateOrderStatus(selectedOrder.id, 'delivered')}>
                    Marcar como entregado
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function OrderCard({ 
  order, 
  onSelect, 
  updateStatus 
}: { 
  order: RestaurantOrder; 
  onSelect: (order: RestaurantOrder) => void;
  updateStatus: (orderId: string, status: string) => void;
}) {
  const customerName = order.profiles?.first_name || order.profiles?.last_name 
    ? `${order.profiles.first_name || ''} ${order.profiles.last_name || ''}`.trim()
    : 'Cliente';

  const deliveryAssignment = order.delivery_assignments?.[0];
  const deliverer = deliveryAssignment?.deliverers;

  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => onSelect(order)}>
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3">
          <div>
            <h3 className="font-semibold">Pedido #{order.id.slice(-6).toUpperCase()}</h3>
            <p className="text-sm text-gray-600">{customerName}</p>
          </div>
          <div className="text-right">
            <Badge className={getStatusColor(order.status)}>
              {getStatusText(order.status)}
            </Badge>
            <p className="text-sm font-semibold mt-1">{order.total_amount} FCFA</p>
          </div>
        </div>

        {/* Información del livreur si está asignado */}
        {deliveryAssignment && deliverer && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-sm font-medium text-blue-800">
                Livreur assigné: {deliverer.name}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs text-blue-700">
              <div>📱 {deliverer.phone}</div>
              <div>🏍️ {deliverer.vehicle}</div>
              <div>📍 Zone: {deliverer.zone}</div>
              <div>⭐ {deliverer.rating}/5</div>
            </div>
            <div className="mt-2 text-xs">
              <span className={`px-2 py-1 rounded-full text-white ${
                deliveryAssignment.status === 'accepted' ? 'bg-green-500' : 
                deliveryAssignment.status === 'assigned' ? 'bg-orange-500' : 
                'bg-gray-500'
              }`}>
                {deliveryAssignment.status === 'accepted' ? 'Accepté' :
                 deliveryAssignment.status === 'assigned' ? 'Assigné' :
                 deliveryAssignment.status}
              </span>
              {deliveryAssignment.accepted_at && (
                <span className="ml-2 text-gray-600">
                  Accepté: {new Date(deliveryAssignment.accepted_at).toLocaleTimeString('es-ES', { 
                    hour: '2-digit', 
                    minute: '2-digit'
                  })}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {new Date(order.created_at).toLocaleTimeString('es-ES', { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </div>
          <div className="flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            {order.delivery_type === 'delivery' ? 'Entrega' : 'Recoger'}
          </div>
        </div>

        <div className="text-sm">
          <p className="font-medium mb-1">Artículos:</p>
          <p className="text-gray-600">
            {order.order_items?.slice(0, 2).map(item => `${item.quantity}x ${item.menu_item?.name || 'Artículo'}`).join(', ')}
            {order.order_items && order.order_items.length > 2 && '...'}
          </p>
        </div>

        {order.status === 'pending' && (
          <div className="flex gap-2 mt-3" onClick={(e) => e.stopPropagation()}>
            <Button 
              size="sm" 
              variant="outline" 
              className="text-red-600"
              onClick={() => updateStatus(order.id, 'cancelled')}
            >
              Rechazar
            </Button>
            <Button 
              size="sm"
              onClick={() => updateStatus(order.id, 'confirmed')}
            >
              Aceptar
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
