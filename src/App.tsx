
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { useEffect } from "react";
import { initializeAdmin } from "@/services/adminInit";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Restaurants from "./pages/Restaurants";
import RestaurantDetail from "./pages/RestaurantDetail";
import CreateRestaurant from "./pages/CreateRestaurant";
import MyOrders from "./pages/MyOrders";
import Cart from "./pages/Cart";
import OrderConfirmation from "./pages/OrderConfirmation";
import OrderTracking from "./pages/OrderTracking";
import RestaurantDashboard from "./pages/RestaurantDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import AdminRestaurants from "./pages/AdminRestaurants";
import AdminOrders from "./pages/AdminOrders";
import AdminCategories from "./pages/AdminCategories";
import AdminAds from "./pages/AdminAds";
import AdminClients from "./pages/AdminClients";
import AdminDelivery from "./pages/AdminDelivery";
import AdminSupport from "./pages/AdminSupport";
import AdminPlanning from "./pages/AdminPlanning";
import AdminSettings from "./pages/AdminSettings";
import { AuthGuard } from "./components/AuthGuard";
import { AdminGuard } from "./components/AdminGuard";

const queryClient = new QueryClient();

// Composant pour initialiser l'admin
const AdminInitializer = () => {
  useEffect(() => {
    const initAdmin = async () => {
      try {
        console.log('Initializing admin user...');
        const result = await initializeAdmin();
        if (result) {
          console.log('Admin initialization completed successfully');
        } else {
          console.warn('Admin initialization failed or admin already exists');
        }
      } catch (error) {
        console.error('Error during admin initialization:', error);
      }
    };

    initAdmin();
  }, []);

  return null; // Ce composant ne rend rien
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <AdminInitializer />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/profile" element={<AuthGuard><Profile /></AuthGuard>} />
            <Route path="/restaurants" element={<Restaurants />} />
            <Route path="/restaurants/:id" element={<RestaurantDetail />} />
            <Route path="/create-restaurant" element={<AuthGuard><CreateRestaurant /></AuthGuard>} />
            <Route path="/restaurant-dashboard" element={<AuthGuard><RestaurantDashboard /></AuthGuard>} />
            <Route path="/restaurant-dashboard/:id" element={<AuthGuard><RestaurantDashboard /></AuthGuard>} />
            <Route path="/orders" element={<AuthGuard><MyOrders /></AuthGuard>} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/order-confirmation" element={<AuthGuard><OrderConfirmation /></AuthGuard>} />
            <Route path="/order-tracking/:id" element={<AuthGuard><OrderTracking /></AuthGuard>} />
            <Route path="/admin" element={<AdminGuard><AdminDashboard /></AdminGuard>} />
            <Route path="/admin/restaurants" element={<AdminGuard><AdminRestaurants /></AdminGuard>} />
            <Route path="/admin/orders" element={<AdminGuard><AdminOrders /></AdminGuard>} />
            <Route path="/admin/categories" element={<AdminGuard><AdminCategories /></AdminGuard>} />
            <Route path="/admin/ads" element={<AdminGuard><AdminAds /></AdminGuard>} />
            <Route path="/admin/clients" element={<AdminGuard><AdminClients /></AdminGuard>} />
            <Route path="/admin/delivery" element={<AdminGuard><AdminDelivery /></AdminGuard>} />
            <Route path="/admin/support" element={<AdminGuard><AdminSupport /></AdminGuard>} />
            <Route path="/admin/planning" element={<AdminGuard><AdminPlanning /></AdminGuard>} />
            <Route path="/admin/settings" element={<AdminGuard><AdminSettings /></AdminGuard>} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
