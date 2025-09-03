
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/sonner';
import { Suspense } from 'react';
import Index from '@/pages/Index';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Restaurants from '@/pages/Restaurants';
import RestaurantDetail from '@/pages/RestaurantDetail';
import Cart from '@/pages/Cart';
import Profile from '@/pages/Profile';
import MyOrders from '@/pages/MyOrders';
import OrderConfirmation from '@/pages/OrderConfirmation';
import OrderTracking from '@/pages/OrderTracking';
import AdminDashboard from '@/pages/AdminDashboard';
import AdminRestaurants from '@/pages/AdminRestaurants';
import AdminOrders from '@/pages/AdminOrders';
import AdminClients from '@/pages/AdminClients';
import AdminCategories from '@/pages/AdminCategories';
import AdminDelivery from '@/pages/AdminDelivery';
import AdminAds from '@/pages/AdminAds';
import AdminSettings from '@/pages/AdminSettings';
import AdminSupport from '@/pages/AdminSupport';
import AdminPlanning from '@/pages/AdminPlanning';
import RestaurantDashboard from '@/pages/RestaurantDashboard';
import CreateRestaurant from '@/pages/CreateRestaurant';
import NotFound from '@/pages/NotFound';
import DelivererDashboard from '@/pages/DelivererDashboard';
import { AuthGuard } from '@/components/AuthGuard';
import { AdminGuard } from '@/components/AdminGuard';
import './App.css';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
        <Router>
          <div className="min-h-screen bg-background">
            <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/restaurants" element={<Restaurants />} />
            <Route path="/restaurant/:id" element={<RestaurantDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/profile" element={<AuthGuard><Profile /></AuthGuard>} />
            <Route path="/my-orders" element={<AuthGuard><MyOrders /></AuthGuard>} />
            <Route path="/order-confirmation/:orderId" element={<AuthGuard><OrderConfirmation /></AuthGuard>} />
            <Route path="/order-tracking/:orderId" element={<AuthGuard><OrderTracking /></AuthGuard>} />
            
            {/* Admin Routes */}
            <Route path="/admin" element={<AdminGuard><AdminDashboard /></AdminGuard>} />
            <Route path="/admin/restaurants" element={<AdminGuard><AdminRestaurants /></AdminGuard>} />
            <Route path="/admin/orders" element={<AdminGuard><AdminOrders /></AdminGuard>} />
            <Route path="/admin/clients" element={<AdminGuard><AdminClients /></AdminGuard>} />
            <Route path="/admin/categories" element={<AdminGuard><AdminCategories /></AdminGuard>} />
            <Route path="/admin/delivery" element={<AdminGuard><AdminDelivery /></AdminGuard>} />
            <Route path="/admin/ads" element={<AdminGuard><AdminAds /></AdminGuard>} />
            <Route path="/admin/settings" element={<AdminGuard><AdminSettings /></AdminGuard>} />
            <Route path="/admin/support" element={<AdminGuard><AdminSupport /></AdminGuard>} />
            <Route path="/admin/planning" element={<AdminGuard><AdminPlanning /></AdminGuard>} />
            
            {/* Restaurant Routes - Ajout des deux routes */}
            <Route path="/restaurant-dashboard" element={<AuthGuard><RestaurantDashboard /></AuthGuard>} />
            <Route path="/restaurant-dashboard/:id" element={<AuthGuard><RestaurantDashboard /></AuthGuard>} />
            <Route path="/create-restaurant" element={<AuthGuard><CreateRestaurant /></AuthGuard>} />
            
            {/* Deliverer Routes */}
            <Route path="/deliverer-dashboard" element={<AuthGuard><DelivererDashboard /></AuthGuard>} />
            
            <Route path="*" element={<NotFound />} />
          </Routes>
          <Toaster />
        </div>
      </Router>
      </Suspense>
    </QueryClientProvider>
  );
}

export default App;
