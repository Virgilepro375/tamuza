import React from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { Deliverer } from '@/hooks/useDeliverers';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  DollarSign, 
  Package, 
  Star, 
  TrendingUp, 
  Calendar,
  Wallet,
  Target,
  Clock
} from 'lucide-react';

interface DelivererStatsProps {
  deliverer: Deliverer;
}

export const DelivererStats: React.FC<DelivererStatsProps> = ({ deliverer }) => {
  const { t } = useLanguage();

  // Mock stats data - in a real app, this would come from API
  const stats = {
    todayEarnings: 25000,
    todayDeliveries: 8,
    weeklyEarnings: 156000,
    monthlyDeliveries: 89,
    completionRate: 98.5,
    averageDeliveryTime: 22,
    totalEarnings: 450000,
    currentBalance: 78000
  };

  const StatCard: React.FC<{
    title: string;
    value: string | number;
    icon: React.ReactNode;
    color: string;
    subtitle?: string;
    badge?: string;
  }> = ({ title, value, icon, color, subtitle, badge }) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <div className={`p-2 rounded-lg ${color}`}>
                {icon}
              </div>
              {badge && (
                <Badge variant="secondary" className="text-xs">
                  {badge}
                </Badge>
              )}
            </div>
            <h3 className="text-2xl font-bold mb-1">{value}</h3>
            <p className="text-sm text-muted-foreground">{title}</p>
            {subtitle && (
              <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Today's Performance */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Performance d'aujourd'hui</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title={t('deliverer.stats.todayEarnings')}
            value={`${stats.todayEarnings.toLocaleString()} FCFA`}
            icon={<DollarSign className="w-5 h-5 text-white" />}
            color="bg-green-500"
            subtitle="8 livraisons"
          />
          
          <StatCard
            title={t('deliverer.stats.todayDeliveries')}
            value={stats.todayDeliveries}
            icon={<Package className="w-5 h-5 text-white" />}
            color="bg-blue-500"
            subtitle="Moyenne: 3.1 FCFA/livraison"
          />
          
          <StatCard
            title="Temps moyen"
            value={`${stats.averageDeliveryTime} min`}
            icon={<Clock className="w-5 h-5 text-white" />}
            color="bg-purple-500"
            subtitle="Très bon timing!"
            badge="Excellent"
          />
          
          <StatCard
            title={t('deliverer.stats.completionRate')}
            value={`${stats.completionRate}%`}
            icon={<Target className="w-5 h-5 text-white" />}
            color="bg-orange-500"
            subtitle="97/98 commandes"
          />
        </div>
      </div>

      {/* Overall Performance */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Performance globale</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard
            title={t('deliverer.stats.weeklyEarnings')}
            value={`${stats.weeklyEarnings.toLocaleString()} FCFA`}
            icon={<TrendingUp className="w-5 h-5 text-white" />}
            color="bg-emerald-500"
            subtitle="Cette semaine"
          />
          
          <StatCard
            title={t('deliverer.stats.totalDeliveries')}
            value={deliverer.deliveries_count}
            icon={<Package className="w-5 h-5 text-white" />}
            color="bg-indigo-500"
            subtitle="Depuis le début"
          />
          
          <StatCard
            title={t('deliverer.stats.averageRating')}
            value={deliverer.rating.toFixed(1)}
            icon={<Star className="w-5 h-5 text-white" />}
            color="bg-yellow-500"
            subtitle="Sur 156 évaluations"
          />
        </div>
      </div>

      {/* Earnings & Balance */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Finances</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wallet className="w-5 h-5 text-green-500" />
                {t('deliverer.stats.balance')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600 mb-2">
                {stats.currentBalance.toLocaleString()} FCFA
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Disponible pour retrait
              </p>
              <div className="flex gap-2">
                <button className="flex-1 bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-600 transition-colors">
                  Retirer
                </button>
                <button className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
                  Historique
                </button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-500" />
                Gains totaux
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {stats.totalEarnings.toLocaleString()} FCFA
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Depuis votre inscription
              </p>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Ce mois:</span>
                  <span className="font-medium">89,500 FCFA</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Mois dernier:</span>
                  <span className="font-medium">124,300 FCFA</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};