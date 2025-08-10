
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { RestaurantLayout } from '@/components/restaurant/RestaurantLayout';
import { RestaurantOverview } from '@/components/restaurant/RestaurantOverview';
import { RestaurantMenu } from '@/components/restaurant/RestaurantMenu';
import { RestaurantOrders } from '@/components/restaurant/RestaurantOrders';
import { RestaurantReports } from '@/components/restaurant/RestaurantReports';
import { RestaurantReviews } from '@/components/restaurant/RestaurantReviews';
import { RestaurantProfile } from '@/components/restaurant/RestaurantProfile';

const RestaurantDashboard = () => {
  return (
    <RestaurantLayout>
      <Routes>
        <Route index element={<RestaurantOverview />} />
        <Route path="menu" element={<RestaurantMenu />} />
        <Route path="orders" element={<RestaurantOrders />} />
        <Route path="reports" element={<RestaurantReports />} />
        <Route path="reviews" element={<RestaurantReviews />} />
        <Route path="profile" element={<RestaurantProfile />} />
      </Routes>
    </RestaurantLayout>
  );
};

export default RestaurantDashboard;
