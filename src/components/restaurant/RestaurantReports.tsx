
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, Download, Printer, TrendingUp, DollarSign, ShoppingCart, Users } from 'lucide-react';
import { useRestaurantStats } from '@/hooks/useRestaurantStats';
import { useLanguage } from '@/hooks/useLanguage';

interface ReportPeriod {
  startDate: string;
  endDate: string;
  period: 'day' | 'week' | 'month' | 'custom';
}

export const RestaurantReports = () => {
  const { id } = useParams();
  const { t } = useLanguage();
  const [reportPeriod, setReportPeriod] = useState<ReportPeriod>({
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    period: 'day'
  });

  const stats = useRestaurantStats(id || '');

  const handlePeriodChange = (period: 'day' | 'week' | 'month' | 'custom') => {
    const today = new Date();
    let startDate = new Date();
    
    switch (period) {
      case 'day':
        startDate = today;
        break;
      case 'week':
        startDate.setDate(today.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(today.getMonth() - 1);
        break;
      case 'custom':
        // Garder les dates actuelles
        return;
    }
    
    setReportPeriod({
      startDate: startDate.toISOString().split('T')[0],
      endDate: today.toISOString().split('T')[0],
      period
    });
  };

  const generatePDF = () => {
    const content = `
      ${t('restaurant.reports').toUpperCase()} - ${new Date().toLocaleDateString()}
      
      ${t('reports.detailedReport').toUpperCase()}: ${reportPeriod.startDate} - ${reportPeriod.endDate}
      
      ${t('stats.revenue').toUpperCase()}:
      - ${t('restaurant.totalRevenue')}: ${stats.totalRevenue.toLocaleString()} FCFA
      - ${t('restaurant.todayRevenue')}: ${stats.todayRevenue.toLocaleString()} FCFA
      - ${t('restaurant.totalOrders')}: ${stats.totalOrders}
      - ${t('restaurant.pendingOrders')}: ${stats.pendingOrders}
      - ${t('restaurant.averageBasket')}: ${Math.round(stats.averageBasket).toLocaleString()} FCFA
      - ${t('restaurant.activeClients')}: ${stats.activeClients}
    `;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte-restaurante-${reportPeriod.startDate}-${reportPeriod.endDate}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const printReport = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>${t('restaurant.reports')}</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .header { text-align: center; margin-bottom: 30px; }
              .stat { margin: 10px 0; padding: 10px; border-left: 4px solid #f59e0b; }
              .period { background-color: #f3f4f6; padding: 15px; margin: 20px 0; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>${t('restaurant.reports').toUpperCase()}</h1>
              <p>${new Date().toLocaleDateString()}</p>
            </div>
            <div class="period">
              <h3>${t('reports.detailedReport')}: ${reportPeriod.startDate} - ${reportPeriod.endDate}</h3>
            </div>
            <div class="stat">${t('restaurant.totalRevenue')}: ${stats.totalRevenue.toLocaleString()} FCFA</div>
            <div class="stat">${t('restaurant.todayRevenue')}: ${stats.todayRevenue.toLocaleString()} FCFA</div>
            <div class="stat">${t('restaurant.totalOrders')}: ${stats.totalOrders}</div>
            <div class="stat">${t('restaurant.pendingOrders')}: ${stats.pendingOrders}</div>
            <div class="stat">${t('restaurant.averageBasket')}: ${Math.round(stats.averageBasket).toLocaleString()} FCFA</div>
            <div class="stat">${t('restaurant.activeClients')}: ${stats.activeClients}</div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  if (stats.loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-delivery-orange mx-auto"></div>
          <p className="mt-2 text-gray-600">{t('reports.loadingReports')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filtres de période */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            {t('reports.periodFilters')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Select value={reportPeriod.period} onValueChange={(value: 'day' | 'week' | 'month' | 'custom') => handlePeriodChange(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="day">{t('reports.today')}</SelectItem>
                <SelectItem value="week">{t('reports.thisWeek')}</SelectItem>
                <SelectItem value="month">{t('reports.thisMonth')}</SelectItem>
                <SelectItem value="custom">{t('reports.customPeriod')}</SelectItem>
              </SelectContent>
            </Select>
            
            <Input
              type="date"
              value={reportPeriod.startDate}
              onChange={(e) => setReportPeriod(prev => ({ ...prev, startDate: e.target.value }))}
              disabled={reportPeriod.period !== 'custom'}
            />
            
            <Input
              type="date"
              value={reportPeriod.endDate}
              onChange={(e) => setReportPeriod(prev => ({ ...prev, endDate: e.target.value }))}
              disabled={reportPeriod.period !== 'custom'}
            />
            
            <div className="flex gap-2">
              <Button onClick={generatePDF} className="flex-1">
                <Download className="h-4 w-4 mr-2" />
                {t('reports.generatePDF')}
              </Button>
              <Button onClick={printReport} variant="outline" className="flex-1">
                <Printer className="h-4 w-4 mr-2" />
                {t('reports.print')}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Statistiques du rapport */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t('restaurant.totalRevenue')}</p>
                <p className="text-2xl font-bold">{stats.totalRevenue.toLocaleString()} FCFA</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t('restaurant.todayRevenue')}</p>
                <p className="text-2xl font-bold">{stats.todayRevenue.toLocaleString()} FCFA</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t('restaurant.totalOrders')}</p>
                <p className="text-2xl font-bold">{stats.totalOrders}</p>
                <p className="text-xs text-gray-500">{stats.pendingOrders} {t('restaurant.pendingOrders').toLowerCase()}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <ShoppingCart className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t('restaurant.activeClients')}</p>
                <p className="text-2xl font-bold">{stats.activeClients}</p>
                <p className="text-xs text-gray-500">{t('restaurant.averageBasket')}: {Math.round(stats.averageBasket)} FCFA</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Rapport détaillé */}
      <Card>
        <CardHeader>
          <CardTitle>{t('reports.detailedReport')} - {reportPeriod.startDate} al {reportPeriod.endDate}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="border-l-4 border-green-500 pl-4">
                <p className="font-medium">{t('reports.salesPerformance')}</p>
                <p className="text-sm text-gray-600">
                  {t('restaurant.totalRevenue')}: {stats.totalRevenue.toLocaleString()} FCFA
                </p>
                <p className="text-sm text-gray-600">
                  {t('restaurant.todayRevenue')}: {stats.todayRevenue.toLocaleString()} FCFA
                </p>
              </div>
              <div className="border-l-4 border-blue-500 pl-4">
                <p className="font-medium">{t('reports.orderActivity')}</p>
                <p className="text-sm text-gray-600">
                  {t('restaurant.totalOrders')}: {stats.totalOrders}
                </p>
                <p className="text-sm text-gray-600">
                  {t('restaurant.pendingOrders')}: {stats.pendingOrders}
                </p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="border-l-4 border-purple-500 pl-4">
                <p className="font-medium">{t('reports.clientAnalysis')}</p>
                <p className="text-sm text-gray-600">
                  {t('restaurant.activeClients')}: {stats.activeClients}
                </p>
                <p className="text-sm text-gray-600">
                  {t('restaurant.averageBasket')}: {Math.round(stats.averageBasket).toLocaleString()} FCFA
                </p>
              </div>
              <div className="border-l-4 border-orange-500 pl-4">
                <p className="font-medium">{t('reports.operationalEfficiency')}</p>
                <p className="text-sm text-gray-600">
                  {t('reports.pendingRate')}: {stats.totalOrders > 0 ? Math.round((stats.pendingOrders / stats.totalOrders) * 100) : 0}%
                </p>
                <p className="text-sm text-gray-600">
                  {t('reports.revenuePerClient')}: {stats.activeClients > 0 ? Math.round(stats.totalRevenue / stats.activeClients).toLocaleString() : 0} FCFA
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
