import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { QueryClient, QueryClientProvider } from 'react-query';
import { AuthGuard } from '@/components/AuthGuard';
import { Home } from '@/pages/Home';
import { Login } from '@/pages/Login';
import { Register } from '@/pages/Register';
import { Profile } from '@/pages/Profile';
import { RestaurantDashboard } from '@/pages/RestaurantDashboard';
import { RestaurantMenu } from '@/pages/RestaurantMenu';
import { RestaurantOrders } from '@/pages/RestaurantOrders';
import { RestaurantReviews } from '@/pages/RestaurantReviews';
import { RestaurantReports } from '@/pages/RestaurantReports';
import { RestaurantProfile } from '@/pages/RestaurantProfile';
import { OrderConfirmation } from '@/pages/OrderConfirmation';
import { OrderTracking } from '@/pages/OrderTracking';
import AdminDelivery from '@/pages/AdminDelivery';
import DelivererDashboard from '@/pages/DelivererDashboard';

function App() {
  const queryClient = new QueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Toaster />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<AuthGuard><Profile /></AuthGuard>} />
          <Route path="/restaurant" element={<AuthGuard><RestaurantDashboard /></AuthGuard>} />
          <Route path="/restaurant/menu" element={<AuthGuard><RestaurantMenu /></AuthGuard>} />
          <Route path="/restaurant/orders" element={<AuthGuard><RestaurantOrders /></AuthGuard>} />
          <Route path="/restaurant/reviews" element={<AuthGuard><RestaurantReviews /></AuthGuard>} />
          <Route path="/restaurant/reports" element={<AuthGuard><RestaurantReports /></AuthGuard>} />
          <Route path="/restaurant/profile" element={<AuthGuard><RestaurantProfile /></AuthGuard>} />
          <Route path="/order-confirmation/:orderId" element={<AuthGuard><OrderConfirmation /></AuthGuard>} />
          <Route path="/order-tracking/:orderId" element={<AuthGuard><OrderTracking /></AuthGuard>} />
          <Route path="/admin/delivery" element={<AdminDelivery />} />
          
          <Route path="/deliverer" element={<DelivererDashboard />} />
          
        </Routes>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
