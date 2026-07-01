// Database types matching Supabase schema
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          name: string;
          role: 'admin' | 'manager' | 'cashier';
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
      };
      products: {
        Row: {
          id: string;
          name: string;
          sku: string;
          barcode: string;
          category: string;
          brand: string;
          cost_price: number;
          selling_price: number;
          quantity: number;
          reorder_level: number;
          unit: string;
          description: string;
          expiry_date: string | null;
          image_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['products']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['products']['Insert']>;
      };
      categories: {
        Row: {
          id: string;
          name: string;
          description: string;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['categories']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['categories']['Insert']>;
      };
      suppliers: {
        Row: {
          id: string;
          name: string;
          email: string;
          phone: string;
          address: string;
          contact_person: string;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['suppliers']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['suppliers']['Insert']>;
      };
      customers: {
        Row: {
          id: string;
          name: string;
          email: string;
          phone: string;
          address: string;
          balance: number;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['customers']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['customers']['Insert']>;
      };
      sales: {
        Row: {
          id: string;
          receipt_no: string;
          subtotal: number;
          tax: number;
          discount: number;
          total: number;
          payment_method: 'cash' | 'card' | 'transfer' | 'mixed';
          customer_id: string | null;
          customer_name: string;
          cashier_id: string;
          cashier_name: string;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['sales']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['sales']['Insert']>;
      };
      sale_items: {
        Row: {
          id: string;
          sale_id: string;
          product_id: string;
          product_name: string;
          quantity: number;
          unit_price: number;
          discount: number;
          total: number;
        };
        Insert: Omit<Database['public']['Tables']['sale_items']['Row'], 'id'>;
        Update: Partial<Database['public']['Tables']['sale_items']['Insert']>;
      };
      purchases: {
        Row: {
          id: string;
          reference: string;
          supplier_id: string;
          supplier_name: string;
          total_amount: number;
          status: 'pending' | 'received' | 'partial';
          notes: string;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['purchases']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['purchases']['Insert']>;
      };
      purchase_items: {
        Row: {
          id: string;
          purchase_id: string;
          product_id: string;
          product_name: string;
          quantity: number;
          unit_cost: number;
          total: number;
        };
        Insert: Omit<Database['public']['Tables']['purchase_items']['Row'], 'id'>;
        Update: Partial<Database['public']['Tables']['purchase_items']['Insert']>;
      };
      stock_movements: {
        Row: {
          id: string;
          product_id: string;
          product_name: string;
          type: 'in' | 'out' | 'adjustment';
          quantity: number;
          previous_qty: number;
          new_qty: number;
          reason: string;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['stock_movements']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['stock_movements']['Insert']>;
      };
      settings: {
        Row: {
          id: string;
          store_name: string;
          store_address: string;
          store_phone: string;
          store_email: string;
          tax_rate: number;
          currency: string;
          currency_symbol: string;
          receipt_footer: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['settings']['Row'], 'id' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['settings']['Insert']>;
      };
      role_permissions: {
        Row: {
          id: string;
          role: 'admin' | 'manager' | 'cashier';
          permission_key: string;
          enabled: boolean;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['role_permissions']['Row'], 'id' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['role_permissions']['Insert']>;
      };
    };
  };
}
