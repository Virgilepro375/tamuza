
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { LanguageProvider } from "@/hooks/useLanguage";
import Index from "./pages/Index";
import Restaurants from "./pages/Restaurants";
import Cart from "./pages/Cart";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import RestaurantDetail from "./pages/RestaurantDetail";
import AdminDashboard from "./pages/AdminDashboard";
import AdminRestaurants from "./pages/AdminRestaurants";
import AdminCategories from "./pages/AdminCategories";
import AdminAds from "./pages/AdminAds";
import AdminClients from "./pages/AdminClients";
import AdminDelivery from "./pages/AdminDelivery";
import AdminOrders from "./pages/AdminOrders";
import AdminSupport from "./pages/AdminSupport";
import AdminPlanning from "./pages/AdminPlanning";
import AdminSettings from "./pages/AdminSettings";
import RestaurantDashboard from "./pages/RestaurantDashboard";
import CreateRestaurant from "./pages/CreateRestaurant";
import OrderConfirmation from "./pages/OrderConfirmation";
import OrderTracking from "./pages/OrderTracking";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/restaurants" element={<Restaurants />} />
              <Route path="/restaurant/:id" element={<RestaurantDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/order-confirmation/:orderId" element={<OrderConfirmation />} />
              <Route path="/order-tracking/:orderId" element={<OrderTracking />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/restaurants" element={<AdminRestaurants />} />
              <Route path="/admin/categories" element={<AdminCategories />} />
              <Route path="/admin/ads" element={<AdminAds />} />
              <Route path="/admin/clients" element={<AdminClients />} />
              <Route path="/admin/delivery" element={<AdminDelivery />} />
              <Route path="/admin/orders" element={<AdminOrders />} />
              <Route path="/admin/support" element={<AdminSupport />} />
              <Route path="/admin/planning" element={<AdminPlanning />} />
              <Route path="/admin/settings" element={<AdminSettings />} />
              <Route path="/restaurant-dashboard" element={<RestaurantDashboard />} />
              <Route path="/restaurant-dashboard/:id" element={<RestaurantDashboard />} />
              <Route path="/create-restaurant" element={<CreateRestaurant />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;
