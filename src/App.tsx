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
import EditProfile from "./pages/EditProfile";
import Restaurants from "./pages/Restaurants";
import Restaurant from "./pages/Restaurant";
import NewRestaurant from "./pages/NewRestaurant";
import EditRestaurant from "./pages/EditRestaurant";
import NewProduct from "./pages/NewProduct";
import EditProduct from "./pages/EditProduct";
import Orders from "./pages/Orders";
import Order from "./pages/Order";
import NewOrder from "./pages/NewOrder";
import Admin from "./pages/Admin";
import AdminRestaurants from "./pages/AdminRestaurants";
import AdminRestaurant from "./pages/AdminRestaurant";
import AdminUsers from "./pages/AdminUsers";
import AdminUser from "./pages/AdminUser";
import AdminOrders from "./pages/AdminOrders";
import AdminOrder from "./pages/AdminOrder";
import AdminProducts from "./pages/AdminProducts";
import AdminProduct from "./pages/AdminProduct";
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
            <Route path="/profile/edit" element={<AuthGuard><EditProfile /></AuthGuard>} />
            <Route path="/restaurants" element={<Restaurants />} />
            <Route path="/restaurants/:id" element={<Restaurant />} />
            <Route path="/restaurants/new" element={<AuthGuard><NewRestaurant /></AuthGuard>} />
            <Route path="/restaurants/:id/edit" element={<AuthGuard><EditRestaurant /></AuthGuard>} />
            <Route path="/restaurants/:restaurantId/products/new" element={<AuthGuard><NewProduct /></AuthGuard>} />
            <Route path="/restaurants/:restaurantId/products/:productId/edit" element={<AuthGuard><EditProduct /></AuthGuard>} />
            <Route path="/orders" element={<AuthGuard><Orders /></AuthGuard>} />
            <Route path="/orders/:id" element={<AuthGuard><Order /></AuthGuard>} />
            <Route path="/orders/new" element={<AuthGuard><NewOrder /></AuthGuard>} />
            <Route path="/admin" element={<AdminGuard><Admin /></AdminGuard>} />
            <Route path="/admin/restaurants" element={<AdminGuard><AdminRestaurants /></AdminGuard>} />
            <Route path="/admin/restaurants/:id" element={<AdminGuard><AdminRestaurant /></AdminGuard>} />
            <Route path="/admin/users" element={<AdminGuard><AdminUsers /></AdminGuard>} />
            <Route path="/admin/users/:id" element={<AdminGuard><AdminUser /></AdminGuard>} />
            <Route path="/admin/orders" element={<AdminGuard><AdminOrders /></AdminGuard>} />
            <Route path="/admin/orders/:id" element={<AdminGuard><AdminOrder /></AdminGuard>} />
            <Route path="/admin/products" element={<AdminGuard><AdminProducts /></AdminGuard>} />
            <Route path="/admin/products/:id" element={<AdminGuard><AdminProduct /></AdminGuard>} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
