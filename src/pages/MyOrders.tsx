
import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Package, Star, Calendar, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';
import { useOrders } from '@/hooks/useOrders';
import { useLanguage } from '@/hooks/useLanguage';

const ITEMS_PER_PAGE = 10;

const MyOrders = () => {
  const { orders, loading } = useOrders();
  const { t } = useLanguage();
  const navigate = useNavigate();
  
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [periodFilter, setPeriodFilter] = useState<string>('all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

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
      case 'pending': return t('orderStatus.pending');
      case 'confirmed': return t('orderStatus.confirmed');
      case 'preparing': return t('orderStatus.preparing');
      case 'ready': return t('orderStatus.ready');
      case 'delivered': return t('orderStatus.delivered');
      case 'cancelled': return t('orderStatus.cancelled');
      default: return status;
    }
  };

  const filteredOrders = useMemo(() => {
    let filtered = [...orders];

    // Filtrer par statut
    if (statusFilter !== 'all') {
      filtered = filtered.filter(order => order.status === statusFilter);
    }

    // Filtrer par période
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    switch (periodFilter) {
      case 'today':
        const todayEnd = new Date(today);
        todayEnd.setDate(todayEnd.getDate() + 1);
        filtered = filtered.filter(order => {
          const orderDate = new Date(order.created_at);
          return orderDate >= today && orderDate < todayEnd;
        });
        break;
      
      case 'week':
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - 7);
        filtered = filtered.filter(order => {
          const orderDate = new Date(order.created_at);
          return orderDate >= weekStart;
        });
        break;
      
      case 'month':
        const monthStart = new Date(today);
        monthStart.setMonth(today.getMonth() - 1);
        filtered = filtered.filter(order => {
          const orderDate = new Date(order.created_at);
          return orderDate >= monthStart;
        });
        break;
      
      case 'custom':
        if (customStartDate && customEndDate) {
          const startDate = new Date(customStartDate);
          const endDate = new Date(customEndDate);
          endDate.setHours(23, 59, 59, 999);
          filtered = filtered.filter(order => {
            const orderDate = new Date(order.created_at);
            return orderDate >= startDate && orderDate <= endDate;
          });
        }
        break;
    }

    return filtered;
  }, [orders, statusFilter, periodFilter, customStartDate, customEndDate]);

  // Pagination
  const totalPages = Math.ceil(filteredOrders.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedOrders = filteredOrders.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  if (loading) {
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
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => navigate('/profile')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('profile.back')}
            </Button>
            <h1 className="text-3xl font-bold text-gray-900">{t('profile.myOrders')}</h1>
          </div>
        </div>

        {/* Filtres */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filtros
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Estado</label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos los estados</SelectItem>
                    <SelectItem value="pending">{t('orderStatus.pending')}</SelectItem>
                    <SelectItem value="confirmed">{t('orderStatus.confirmed')}</SelectItem>
                    <SelectItem value="preparing">{t('orderStatus.preparing')}</SelectItem>
                    <SelectItem value="ready">{t('orderStatus.ready')}</SelectItem>
                    <SelectItem value="delivered">{t('orderStatus.delivered')}</SelectItem>
                    <SelectItem value="cancelled">{t('orderStatus.cancelled')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Período</label>
                <Select value={periodFilter} onValueChange={(value) => {
                  setPeriodFilter(value);
                  setCurrentPage(1);
                }}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="today">Hoy</SelectItem>
                    <SelectItem value="week">Esta semana</SelectItem>
                    <SelectItem value="month">Este mes</SelectItem>
                    <SelectItem value="custom">Período personalizado</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {periodFilter === 'custom' && (
                <>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Fecha inicio</label>
                    <Input
                      type="date"
                      value={customStartDate}
                      onChange={(e) => setCustomStartDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Fecha fin</label>
                    <Input
                      type="date"
                      value={customEndDate}
                      onChange={(e) => setCustomEndDate(e.target.value)}
                    />
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Resumen */}
        <div className="flex justify-between items-center mb-6">
          <p className="text-gray-600">
            Mostrando {paginatedOrders.length} de {filteredOrders.length} pedidos
          </p>
          <div className="flex gap-2">
            <Badge variant="outline">{orders.length} total</Badge>
            <Badge variant="outline">{filteredOrders.length} filtrados</Badge>
          </div>
        </div>

        {/* Lista de pedidos */}
        {paginatedOrders.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No se encontraron pedidos</h3>
              <p className="text-gray-600 mb-4">
                {filteredOrders.length === 0 && orders.length > 0 
                  ? 'No hay pedidos que coincidan con los filtros seleccionados.'
                  : 'Aún no has realizado ningún pedido.'
                }
              </p>
              {filteredOrders.length === 0 && orders.length === 0 && (
                <Link to="/restaurants">
                  <Button className="bg-delivery-orange hover:bg-delivery-orange-hover">
                    {t('profile.startOrdering')}
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {paginatedOrders.map((order) => (
              <Card key={order.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg">
                          {t('orderConfirmation.order')} #{order.id.slice(-6).toUpperCase()}
                        </h3>
                        <Badge className={getStatusColor(order.status)}>
                          {getStatusText(order.status)}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">
                        {new Date(order.created_at).toLocaleDateString('es-ES', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-xl text-delivery-orange">
                        {Math.round(Number(order.total_amount)).toLocaleString()} {t('unit.fcfa')}
                      </p>
                      <p className="text-sm text-gray-600">
                        {order.delivery_type === 'delivery' ? t('cart.delivery') : t('cart.pickup')}
                      </p>
                    </div>
                  </div>

                  {order.restaurant && (
                    <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm font-medium text-gray-700 mb-1">{t('restaurants.title')}</p>
                      <p className="font-semibold">{order.restaurant.name}</p>
                    </div>
                  )}

                  {order.order_items && order.order_items.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm font-medium text-gray-700 mb-2">Artículos pedidos:</p>
                      <div className="space-y-1">
                        {order.order_items.slice(0, 3).map((item, index) => (
                          <p key={index} className="text-sm text-gray-600">
                            {item.quantity}x {item.menu_item?.name || 'Artículo'} - {Math.round(Number(item.total_price)).toLocaleString()} FCFA
                          </p>
                        ))}
                        {order.order_items.length > 3 && (
                          <p className="text-sm text-gray-500">
                            +{order.order_items.length - 3} artículo(s) más
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-3">
                    <Link to={`/order-tracking/${order.id}`}>
                      <Button variant="outline" size="sm">
                        <Package className="h-4 w-4 mr-2" />
                        {t('orderConfirmation.trackOrder')}
                      </Button>
                    </Link>
                    <Button variant="outline" size="sm">
                      <Star className="h-4 w-4 mr-1" />
                      Dejar reseña
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious 
                        onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
                        className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                      />
                    </PaginationItem>
                    
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <PaginationItem key={page}>
                        <PaginationLink
                          onClick={() => handlePageChange(page)}
                          isActive={currentPage === page}
                          className="cursor-pointer"
                        >
                          {page}
                        </PaginationLink>
                      </PaginationItem>
                    ))}
                    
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
      </div>
    </div>
  );
};

export default MyOrders;
