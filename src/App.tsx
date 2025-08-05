
import React from 'react';
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthGuard } from "@/components/AuthGuard";

import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import MyOrders from "./pages/MyOrders";
import Restaurants from "./pages/Restaurants";
import RestaurantDetail from "./pages/RestaurantDetail";
import Cart from "./pages/Cart";
import OrderConfirmation from "./pages/OrderConfirmation";
import OrderTracking from "./pages/OrderTracking";
import CreateRestaurant from "./pages/CreateRestaurant";
import RestaurantDashboard from "./pages/RestaurantDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import AdminRestaurants from "./pages/AdminRestaurants";
import AdminOrders from "./pages/AdminOrders";
import AdminClients from "./pages/AdminClients";
import AdminDelivery from "./pages/AdminDelivery";
import AdminSupport from "./pages/AdminSupport";
import AdminSettings from "./pages/AdminSettings";
import AdminCategories from "./pages/AdminCategories";
import AdminAds from "./pages/AdminAds";
import AdminPlanning from "./pages/AdminPlanning";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/restaurants" element={<Restaurants />} />
          <Route path="/restaurant/:id" element={<RestaurantDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route
            path="/profile"
            element={
              <AuthGuard>
                <Profile />
              </AuthGuard>
            }
          />
          <Route
            path="/my-orders"
            element={
              <AuthGuard>
                <MyOrders />
              </AuthGuard>
            }
          />
          <Route
            path="/order-confirmation/:orderId"
            element={
              <AuthGuard>
                <OrderConfirmation />
              </AuthGuard>
            }
          />
          <Route
            path="/order-tracking/:orderId"
            element={
              <AuthGuard>
                <OrderTracking />
              </AuthGuard>
            }
          />
          <Route
            path="/create-restaurant"
            element={
              <AuthGuard>
                <CreateRestaurant />
              </AuthGuard>
            }
          />
          <Route
            path="/restaurant-dashboard"
            element={
              <AuthGuard>
                <RestaurantDashboard />
              </AuthGuard>
            }
          />
          <Route
            path="/restaurant-dashboard/:id"
            element={
              <AuthGuard>
                <RestaurantDashboard />
              </AuthGuard>
            }
          />
          
          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <AuthGuard>
                <AdminDashboard />
              </AuthGuard>
            }
          />
          <Route
            path="/admin/restaurants"
            element={
              <AuthGuard>
                <AdminRestaurants />
              </AuthGuard>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <AuthGuard>
                <AdminOrders />
              </AuthGuard>
            }
          />
          <Route
            path="/admin/clients"
            element={
              <AuthGuard>
                <AdminClients />
              </AuthGuard>
            }
          />
          <Route
            path="/admin/delivery"
            element={
              <AuthGuard>
                <AdminDelivery />
              </AuthGuard>
            }
          />
          <Route
            path="/admin/support"
            element={
              <AuthGuard>
                <AdminSupport />
              </AuthGuard>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <AuthGuard>
                <AdminSettings />
              </AuthGuard>
            }
          />
          <Route
            path="/admin/categories"
            element={
              <AuthGuard>
                <AdminCategories />
              </AuthGuard>
            }
          />
          <Route
            path="/admin/ads"
            element={
              <AuthGuard>
                <AdminAds />
              </AuthGuard>
            }
          />
          <Route
            path="/admin/planning"
            element={
              <AuthGuard>
                <AdminPlanning />
              </AuthGuard>
            }
          />
          
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
