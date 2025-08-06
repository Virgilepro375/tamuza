
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AdminStats } from '@/components/dashboard/AdminStats';
import { RecentActivity } from '@/components/dashboard/RecentActivity';
import { usePlatformSettingsDisplay } from '@/hooks/usePlatformSettingsDisplay';
import { useAuth } from '@/hooks/useAuth';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { siteName } = usePlatformSettingsDisplay();
  const { profile } = useAuth();

  const getDisplayName = () => {
    if (profile?.first_name) {
      return profile.first_name;
    }
    return profile?.username || 'Admin';
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-gray-900">Panel de administración - {siteName}</h1>
              <div className="flex items-center space-x-4">
                <Badge variant="destructive" className="bg-red-500">
                  9
                </Badge>
                <span className="text-sm text-gray-600">
                  Bienvenido, <span className="font-medium">{getDisplayName()}</span>
                </span>
                <Button variant="outline" size="sm" onClick={() => navigate('/')}>
                  Volver al inicio
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="p-6">
          {/* Stats Cards */}
          <div className="mb-8">
            <AdminStats />
          </div>

          {/* Recent Activity */}
          <RecentActivity />
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
