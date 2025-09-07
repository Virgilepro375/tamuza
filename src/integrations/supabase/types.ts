export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      advertisements: {
        Row: {
          budget: string
          created_at: string
          description: string | null
          end_date: string
          id: string
          image_url: string | null
          restaurant_name: string
          start_date: string
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          budget: string
          created_at?: string
          description?: string | null
          end_date: string
          id?: string
          image_url?: string | null
          restaurant_name: string
          start_date: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          budget?: string
          created_at?: string
          description?: string | null
          end_date?: string
          id?: string
          image_url?: string | null
          restaurant_name?: string
          start_date?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          image_url: string | null
          name: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          name: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          name?: string
        }
        Relationships: []
      }
      deliverer_earnings: {
        Row: {
          amount: number
          created_at: string | null
          deliverer_id: string | null
          description: string | null
          id: string
          order_id: string | null
          type: string
          updated_at: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          deliverer_id?: string | null
          description?: string | null
          id?: string
          order_id?: string | null
          type: string
          updated_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          deliverer_id?: string | null
          description?: string | null
          id?: string
          order_id?: string | null
          type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "deliverer_earnings_deliverer_id_fkey"
            columns: ["deliverer_id"]
            isOneToOne: false
            referencedRelation: "deliverers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliverer_earnings_deliverer_id_fkey"
            columns: ["deliverer_id"]
            isOneToOne: false
            referencedRelation: "deliverers_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliverer_earnings_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      deliverers: {
        Row: {
          bank_account_number: string | null
          birth_date: string | null
          created_at: string | null
          deliveries_count: number | null
          earnings_balance: number | null
          emergency_contact_name: string | null
          emergency_contact_phone: string | null
          first_name: string | null
          id: string
          identity_document_url: string | null
          is_available: boolean | null
          last_earnings_payout: string | null
          last_name: string | null
          license_document_url: string | null
          name: string
          phone: string
          profile_photo_url: string | null
          rating: number | null
          status: string | null
          total_earnings: number | null
          updated_at: string | null
          user_id: string | null
          username: string | null
          vehicle: string
          whatsapp_number: string
          zone: string
        }
        Insert: {
          bank_account_number?: string | null
          birth_date?: string | null
          created_at?: string | null
          deliveries_count?: number | null
          earnings_balance?: number | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          first_name?: string | null
          id?: string
          identity_document_url?: string | null
          is_available?: boolean | null
          last_earnings_payout?: string | null
          last_name?: string | null
          license_document_url?: string | null
          name: string
          phone: string
          profile_photo_url?: string | null
          rating?: number | null
          status?: string | null
          total_earnings?: number | null
          updated_at?: string | null
          user_id?: string | null
          username?: string | null
          vehicle?: string
          whatsapp_number: string
          zone: string
        }
        Update: {
          bank_account_number?: string | null
          birth_date?: string | null
          created_at?: string | null
          deliveries_count?: number | null
          earnings_balance?: number | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          first_name?: string | null
          id?: string
          identity_document_url?: string | null
          is_available?: boolean | null
          last_earnings_payout?: string | null
          last_name?: string | null
          license_document_url?: string | null
          name?: string
          phone?: string
          profile_photo_url?: string | null
          rating?: number | null
          status?: string | null
          total_earnings?: number | null
          updated_at?: string | null
          user_id?: string | null
          username?: string | null
          vehicle?: string
          whatsapp_number?: string
          zone?: string
        }
        Relationships: []
      }
      delivery_assignments: {
        Row: {
          accepted_at: string | null
          assigned_at: string | null
          completed_at: string | null
          created_at: string | null
          deliverer_id: string | null
          delivery_fee: number | null
          id: string
          notes: string | null
          order_id: string | null
          pickup_address: string | null
          rejected_at: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          accepted_at?: string | null
          assigned_at?: string | null
          completed_at?: string | null
          created_at?: string | null
          deliverer_id?: string | null
          delivery_fee?: number | null
          id?: string
          notes?: string | null
          order_id?: string | null
          pickup_address?: string | null
          rejected_at?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          accepted_at?: string | null
          assigned_at?: string | null
          completed_at?: string | null
          created_at?: string | null
          deliverer_id?: string | null
          delivery_fee?: number | null
          id?: string
          notes?: string | null
          order_id?: string | null
          pickup_address?: string | null
          rejected_at?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "delivery_assignments_deliverer_id_fkey"
            columns: ["deliverer_id"]
            isOneToOne: false
            referencedRelation: "deliverers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_assignments_deliverer_id_fkey"
            columns: ["deliverer_id"]
            isOneToOne: false
            referencedRelation: "deliverers_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_assignments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      menu_items: {
        Row: {
          category: string | null
          created_at: string | null
          description: string | null
          id: string
          image_url: string | null
          is_available: boolean | null
          name: string
          price: number
          restaurant_category_id: string | null
          restaurant_id: string | null
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_available?: boolean | null
          name: string
          price: number
          restaurant_category_id?: string | null
          restaurant_id?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_available?: boolean | null
          name?: string
          price?: number
          restaurant_category_id?: string | null
          restaurant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_menu_items_restaurant_category"
            columns: ["restaurant_category_id"]
            isOneToOne: false
            referencedRelation: "restaurant_menu_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "menu_items_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "menu_items_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants_public"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          id: string
          menu_item_id: string | null
          order_id: string | null
          quantity: number
          total_price: number
          unit_price: number
        }
        Insert: {
          id?: string
          menu_item_id?: string | null
          order_id?: string | null
          quantity?: number
          total_price: number
          unit_price: number
        }
        Update: {
          id?: string
          menu_item_id?: string | null
          order_id?: string | null
          quantity?: number
          total_price?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_menu_item_id_fkey"
            columns: ["menu_item_id"]
            isOneToOne: false
            referencedRelation: "menu_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          actual_delivery_time: string | null
          created_at: string | null
          deliverer_id: string | null
          delivery_address: string | null
          delivery_status: string | null
          delivery_type: string | null
          estimated_delivery_time: string | null
          id: string
          notes: string | null
          payment_method: string | null
          phone: string | null
          restaurant_id: string | null
          status: string | null
          total_amount: number
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          actual_delivery_time?: string | null
          created_at?: string | null
          deliverer_id?: string | null
          delivery_address?: string | null
          delivery_status?: string | null
          delivery_type?: string | null
          estimated_delivery_time?: string | null
          id?: string
          notes?: string | null
          payment_method?: string | null
          phone?: string | null
          restaurant_id?: string | null
          status?: string | null
          total_amount: number
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          actual_delivery_time?: string | null
          created_at?: string | null
          deliverer_id?: string | null
          delivery_address?: string | null
          delivery_status?: string | null
          delivery_type?: string | null
          estimated_delivery_time?: string | null
          id?: string
          notes?: string | null
          payment_method?: string | null
          phone?: string | null
          restaurant_id?: string | null
          status?: string | null
          total_amount?: number
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_deliverer_id_fkey"
            columns: ["deliverer_id"]
            isOneToOne: false
            referencedRelation: "deliverers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_deliverer_id_fkey"
            columns: ["deliverer_id"]
            isOneToOne: false
            referencedRelation: "deliverers_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_settings: {
        Row: {
          created_at: string
          id: string
          setting_key: string
          setting_value: Json
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          setting_key: string
          setting_value: Json
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          setting_key?: string
          setting_value?: Json
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string | null
          first_name: string | null
          id: string
          last_name: string | null
          phone: string | null
          updated_at: string | null
          user_type: string | null
          username: string | null
          whatsapp_number: string | null
        }
        Insert: {
          created_at?: string | null
          first_name?: string | null
          id: string
          last_name?: string | null
          phone?: string | null
          updated_at?: string | null
          user_type?: string | null
          username?: string | null
          whatsapp_number?: string | null
        }
        Update: {
          created_at?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          phone?: string | null
          updated_at?: string | null
          user_type?: string | null
          username?: string | null
          whatsapp_number?: string | null
        }
        Relationships: []
      }
      restaurant_menu_categories: {
        Row: {
          created_at: string
          description: string | null
          display_order: number | null
          id: string
          is_active: boolean | null
          name: string
          restaurant_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          name: string
          restaurant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          name?: string
          restaurant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_restaurant_menu_categories_restaurant"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_restaurant_menu_categories_restaurant"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants_public"
            referencedColumns: ["id"]
          },
        ]
      }
      restaurants: {
        Row: {
          address: string
          category_id: string | null
          created_at: string | null
          delivery_fee: number | null
          delivery_time: number | null
          description: string | null
          email: string | null
          id: string
          image_url: string | null
          is_open: boolean | null
          minimum_order: number | null
          name: string
          notification_preferences: Json | null
          owner_id: string | null
          payment_methods: Json | null
          phone: string | null
          updated_at: string | null
          whatsapp_auto_redirect: boolean | null
          whatsapp_enabled: boolean | null
          whatsapp_number: string | null
        }
        Insert: {
          address: string
          category_id?: string | null
          created_at?: string | null
          delivery_fee?: number | null
          delivery_time?: number | null
          description?: string | null
          email?: string | null
          id?: string
          image_url?: string | null
          is_open?: boolean | null
          minimum_order?: number | null
          name: string
          notification_preferences?: Json | null
          owner_id?: string | null
          payment_methods?: Json | null
          phone?: string | null
          updated_at?: string | null
          whatsapp_auto_redirect?: boolean | null
          whatsapp_enabled?: boolean | null
          whatsapp_number?: string | null
        }
        Update: {
          address?: string
          category_id?: string | null
          created_at?: string | null
          delivery_fee?: number | null
          delivery_time?: number | null
          description?: string | null
          email?: string | null
          id?: string
          image_url?: string | null
          is_open?: boolean | null
          minimum_order?: number | null
          name?: string
          notification_preferences?: Json | null
          owner_id?: string | null
          payment_methods?: Json | null
          phone?: string | null
          updated_at?: string | null
          whatsapp_auto_redirect?: boolean | null
          whatsapp_enabled?: boolean | null
          whatsapp_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "restaurants_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "restaurants_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          order_id: string | null
          rating: number
          restaurant_id: string
          restaurant_response: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          order_id?: string | null
          rating: number
          restaurant_id: string
          restaurant_response?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          order_id?: string | null
          rating?: number
          restaurant_id?: string
          restaurant_response?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants_public"
            referencedColumns: ["id"]
          },
        ]
      }
      schedules: {
        Row: {
          close_time: string
          created_at: string
          day_of_week: number
          id: string
          is_open: boolean
          open_time: string
          restaurant_id: string | null
          updated_at: string
        }
        Insert: {
          close_time: string
          created_at?: string
          day_of_week: number
          id?: string
          is_open?: boolean
          open_time: string
          restaurant_id?: string | null
          updated_at?: string
        }
        Update: {
          close_time?: string
          created_at?: string
          day_of_week?: number
          id?: string
          is_open?: boolean
          open_time?: string
          restaurant_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "schedules_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "schedules_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants_public"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          admin_response: string | null
          created_at: string
          id: string
          message: string
          priority: string
          status: string
          subject: string
          updated_at: string
          user_id: string
        }
        Insert: {
          admin_response?: string | null
          created_at?: string
          id?: string
          message: string
          priority?: string
          status?: string
          subject: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_response?: string | null
          created_at?: string
          id?: string
          message?: string
          priority?: string
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      whatsapp_notifications: {
        Row: {
          created_at: string
          delivered_at: string | null
          error_message: string | null
          id: string
          message_content: string
          read_at: string | null
          recipient_number: string
          recipient_type: string
          related_deliverer_id: string | null
          related_order_id: string | null
          sent_at: string | null
          status: string
          template_name: string
          updated_at: string
          whatsapp_message_id: string | null
        }
        Insert: {
          created_at?: string
          delivered_at?: string | null
          error_message?: string | null
          id?: string
          message_content: string
          read_at?: string | null
          recipient_number: string
          recipient_type: string
          related_deliverer_id?: string | null
          related_order_id?: string | null
          sent_at?: string | null
          status?: string
          template_name: string
          updated_at?: string
          whatsapp_message_id?: string | null
        }
        Update: {
          created_at?: string
          delivered_at?: string | null
          error_message?: string | null
          id?: string
          message_content?: string
          read_at?: string | null
          recipient_number?: string
          recipient_type?: string
          related_deliverer_id?: string | null
          related_order_id?: string | null
          sent_at?: string | null
          status?: string
          template_name?: string
          updated_at?: string
          whatsapp_message_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_notifications_related_deliverer_id_fkey"
            columns: ["related_deliverer_id"]
            isOneToOne: false
            referencedRelation: "deliverers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_notifications_related_deliverer_id_fkey"
            columns: ["related_deliverer_id"]
            isOneToOne: false
            referencedRelation: "deliverers_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_notifications_related_order_id_fkey"
            columns: ["related_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_redirections: {
        Row: {
          created_at: string | null
          customer_phone: string | null
          id: string
          message_content: string | null
          order_id: string | null
          redirected_at: string | null
          restaurant_id: string | null
          restaurant_whatsapp: string | null
          user_choice: boolean | null
        }
        Insert: {
          created_at?: string | null
          customer_phone?: string | null
          id?: string
          message_content?: string | null
          order_id?: string | null
          redirected_at?: string | null
          restaurant_id?: string | null
          restaurant_whatsapp?: string | null
          user_choice?: boolean | null
        }
        Update: {
          created_at?: string | null
          customer_phone?: string | null
          id?: string
          message_content?: string | null
          order_id?: string | null
          redirected_at?: string | null
          restaurant_id?: string | null
          restaurant_whatsapp?: string | null
          user_choice?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_redirections_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_redirections_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_redirections_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants_public"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_templates: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          restaurant_id: string | null
          template_content: string
          template_name: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          restaurant_id?: string | null
          template_content: string
          template_name?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          restaurant_id?: string | null
          template_content?: string
          template_name?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_templates_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_templates_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants_public"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      deliverers_public: {
        Row: {
          created_at: string | null
          deliveries_count: number | null
          id: string | null
          is_available: boolean | null
          rating: number | null
          status: string | null
          updated_at: string | null
          vehicle: string | null
          zone: string | null
        }
        Insert: {
          created_at?: string | null
          deliveries_count?: number | null
          id?: string | null
          is_available?: boolean | null
          rating?: number | null
          status?: string | null
          updated_at?: string | null
          vehicle?: string | null
          zone?: string | null
        }
        Update: {
          created_at?: string | null
          deliveries_count?: number | null
          id?: string | null
          is_available?: boolean | null
          rating?: number | null
          status?: string | null
          updated_at?: string | null
          vehicle?: string | null
          zone?: string | null
        }
        Relationships: []
      }
      restaurants_public: {
        Row: {
          address: string | null
          category_id: string | null
          created_at: string | null
          delivery_fee: number | null
          delivery_time: number | null
          description: string | null
          id: string | null
          image_url: string | null
          is_open: boolean | null
          minimum_order: number | null
          name: string | null
          payment_methods: Json | null
          updated_at: string | null
          whatsapp_auto_redirect: boolean | null
          whatsapp_enabled: boolean | null
        }
        Insert: {
          address?: string | null
          category_id?: string | null
          created_at?: string | null
          delivery_fee?: number | null
          delivery_time?: number | null
          description?: string | null
          id?: string | null
          image_url?: string | null
          is_open?: boolean | null
          minimum_order?: number | null
          name?: string | null
          payment_methods?: Json | null
          updated_at?: string | null
          whatsapp_auto_redirect?: boolean | null
          whatsapp_enabled?: boolean | null
        }
        Update: {
          address?: string | null
          category_id?: string | null
          created_at?: string | null
          delivery_fee?: number | null
          delivery_time?: number | null
          description?: string | null
          id?: string | null
          image_url?: string | null
          is_open?: boolean | null
          minimum_order?: number | null
          name?: string | null
          payment_methods?: Json | null
          updated_at?: string | null
          whatsapp_auto_redirect?: boolean | null
          whatsapp_enabled?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "restaurants_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      assign_deliverer_to_order: {
        Args: { delivery_zone?: string; order_id_param: string }
        Returns: string
      }
      can_deliverer_view_menu_item: {
        Args: { p_menu_item_id: string }
        Returns: boolean
      }
      can_deliverer_view_order: {
        Args: { p_order_id: string }
        Returns: boolean
      }
      can_deliverer_view_profile: {
        Args: { p_profile_id: string }
        Returns: boolean
      }
      can_deliverer_view_restaurant: {
        Args: { p_restaurant_id: string }
        Returns: boolean
      }
      clean_old_whatsapp_logs: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      create_restaurant_user: {
        Args: {
          p_first_name: string
          p_last_name: string
          p_password: string
          p_phone: string
          p_username: string
        }
        Returns: string
      }
      get_current_deliverer_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      increment_deliverer_count: {
        Args: { deliverer_id: string }
        Returns: undefined
      }
      is_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_deliverer: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
