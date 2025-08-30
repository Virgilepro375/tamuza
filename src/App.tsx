import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthGuard } from '@/components/AuthGuard';
import Index from '@/pages/Index';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Profile from '@/pages/Profile';
import OrderConfirmation from '@/pages/OrderConfirmation';
import OrderTracking from '@/pages/OrderTracking';
import AdminDelivery from '@/pages/AdminDelivery';
import DelivererDashboard from '@/pages/DelivererDashboard';

function App() {
  const queryClient = new QueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Toaster />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<AuthGuard><Profile /></AuthGuard>} />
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
