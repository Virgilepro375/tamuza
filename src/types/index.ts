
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
  description?: string;
  image_url?: string;
  delivery_fee: number;
  minimum_order: number;
  delivery_time: number;
  is_open: boolean;
  owner_id?: string;
  created_at: string;
  updated_at: string;
}

export interface MenuItem {
  id: string;
  restaurant_id: string;
  name: string;
  description?: string;
  price: number;
  category?: string; // This matches the database column
  restaurant_category_id?: string; // New field for restaurant-specific categories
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

export interface RestaurantMenuCategory {
  id: string;
  restaurant_id: string;
  name: string;
  description?: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
