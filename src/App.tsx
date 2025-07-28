
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { LanguageProvider } from '@/hooks/useLanguage';
import { CartProvider } from '@/hooks/useCart';

// Pages
import Index from './pages/Index';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Restaurants from './pages/Restaurants';
import RestaurantDetail from './pages/RestaurantDetail';
import Cart from './pages/Cart';
import OrderConfirmation from './pages/OrderConfirmation';
import OrderTracking from './pages/OrderTracking';
import CreateRestaurant from './pages/CreateRestaurant';
import RestaurantDashboard from './pages/RestaurantDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AdminRestaurants from './pages/AdminRestaurants';
import AdminOrders from './pages/AdminOrders';
import AdminCategories from './pages/AdminCategories';
import AdminClients from './pages/AdminClients';
import AdminSettings from './pages/AdminSettings';
import AdminAds from './pages/AdminAds';
import AdminDelivery from './pages/AdminDelivery';
import AdminPlanning from './pages/AdminPlanning';
import AdminSupport from './pages/AdminSupport';
import NotFound from './pages/NotFound';

const queryClient = new QueryClient();

// Composant pour gérer la redirection selon l'état d'authentification
const AppRoutes = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-delivery-orange"></div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Si l'utilisateur n'est pas connecté, rediriger vers login */}
      {!user && (
        <>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </>
      )}
      
      {/* Si l'utilisateur est connecté, routes normales */}
      {user && (
        <>
          <Route path="/" element={<Index />} />
          <Route path="/login" element={<Navigate to="/" replace />} />
          <Route path="/register" element={<Navigate to="/" replace />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/restaurants" element={<Restaurants />} />
          <Route path="/restaurant/:id" element={<RestaurantDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/order-confirmation" element={<OrderConfirmation />} />
          <Route path="/order-tracking/:orderId" element={<OrderTracking />} />
          <Route path="/create-restaurant" element={<CreateRestaurant />} />
          <Route path="/restaurant-dashboard" element={<RestaurantDashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/restaurants" element={<AdminRestaurants />} />
          <Route path="/admin/orders" element={<AdminOrders />} />
          <Route path="/admin/categories" element={<AdminCategories />} />
          <Route path="/admin/clients" element={<AdminClients />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
          <Route path="/admin/ads" element={<AdminAds />} />
          <Route path="/admin/delivery" element={<AdminDelivery />} />
          <Route path="/admin/planning" element={<AdminPlanning />} />
          <Route path="/admin/support" element={<AdminSupport />} />
          <Route path="*" element={<NotFound />} />
        </>
      )}
    </Routes>
  );
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <LanguageProvider>
          <CartProvider>
            <Router>
              <div className="min-h-screen bg-gray-50">
                <AppRoutes />
                <Toaster />
              </div>
            </Router>
          </CartProvider>
        </LanguageProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
