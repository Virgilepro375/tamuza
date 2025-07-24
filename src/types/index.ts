
export interface Order {
  id: string;
  user_id: string;
  restaurant_id: string;
  total_amount: number;
  delivery_type: 'delivery' | 'pickup';
  delivery_address?: string;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Restaurant {
  id: string;
  name: string;
  category_id?: string;
  address: string;
  phone?: string;
  email?: string;
  description?: string; // Made optional to match database schema
  image_url?: string;
  delivery_fee: number;
  minimum_order: number;
  delivery_time: number;
  is_open: boolean;
  owner_id?: string;
  created_at: string;
  updated_at: string;
}

export interface RestaurantWithSchedule extends Restaurant {
  schedules?: Array<{
    day_of_week: number;
    open_time: string;
    close_time: string;
    is_open: boolean;
  }>;
}

export interface MenuItem {
  id: string;
  restaurant_id: string;
  name: string;
  description?: string;
  price: number;
  category?: string;
  image_url?: string;
  is_available: boolean;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  description?: string;  
  image_url?: string;
  created_at?: string;
}
