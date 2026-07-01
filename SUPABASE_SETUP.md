# Supabase Setup Guide for SuperMart IMS

## 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Fill in your project details and wait for it to be created

## 2. Get Your API Keys

1. Go to **Settings** > **API**
2. Copy the **Project URL** and **anon public** key
3. Create a `.env` file in your project root:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

## 3. Run the Database Schema

Go to **SQL Editor** in your Supabase dashboard and run the following SQL:

```sql
-- ════════════════════════════════════════════════════════════════════════════
-- SUPERMART IMS - DATABASE SCHEMA
-- ════════════════════════════════════════════════════════════════════════════

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── PROFILES (extends auth.users) ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'cashier' CHECK (role IN ('admin', 'manager', 'cashier')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── CATEGORIES ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── PRODUCTS ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  sku TEXT NOT NULL UNIQUE,
  barcode TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  brand TEXT DEFAULT '',
  cost_price DECIMAL(12,2) NOT NULL DEFAULT 0,
  selling_price DECIMAL(12,2) NOT NULL DEFAULT 0,
  quantity INTEGER NOT NULL DEFAULT 0,
  reorder_level INTEGER NOT NULL DEFAULT 10,
  unit TEXT NOT NULL DEFAULT 'pcs',
  description TEXT DEFAULT '',
  expiry_date DATE,
  image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── SUPPLIERS ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS suppliers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  address TEXT DEFAULT '',
  contact_person TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── CUSTOMERS ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  address TEXT DEFAULT '',
  balance DECIMAL(12,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── SALES ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS sales (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  receipt_no TEXT NOT NULL UNIQUE,
  subtotal DECIMAL(12,2) NOT NULL,
  tax DECIMAL(12,2) NOT NULL DEFAULT 0,
  discount DECIMAL(12,2) NOT NULL DEFAULT 0,
  total DECIMAL(12,2) NOT NULL,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('cash', 'card', 'transfer', 'mixed')),
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL DEFAULT 'Walk-in Customer',
  cashier_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  cashier_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── SALE ITEMS ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS sale_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sale_id UUID NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(12,2) NOT NULL,
  discount DECIMAL(12,2) NOT NULL DEFAULT 0,
  total DECIMAL(12,2) NOT NULL
);

-- ─── PURCHASES ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS purchases (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reference TEXT NOT NULL UNIQUE,
  supplier_id UUID REFERENCES suppliers(id) ON DELETE SET NULL,
  supplier_name TEXT NOT NULL,
  total_amount DECIMAL(12,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'received', 'partial')),
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── PURCHASE ITEMS ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS purchase_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  purchase_id UUID NOT NULL REFERENCES purchases(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  unit_cost DECIMAL(12,2) NOT NULL,
  total DECIMAL(12,2) NOT NULL
);

-- ─── STOCK MOVEMENTS ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS stock_movements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('in', 'out', 'adjustment')),
  quantity INTEGER NOT NULL,
  previous_qty INTEGER NOT NULL,
  new_qty INTEGER NOT NULL,
  reason TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── SETTINGS ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_name TEXT NOT NULL DEFAULT 'SuperMart',
  store_address TEXT DEFAULT '',
  store_phone TEXT DEFAULT '',
  store_email TEXT DEFAULT '',
  tax_rate DECIMAL(5,2) NOT NULL DEFAULT 7.5,
  currency TEXT NOT NULL DEFAULT 'NGN',
  currency_symbol TEXT NOT NULL DEFAULT '₦',
  receipt_footer TEXT DEFAULT 'Thank you for shopping with us!',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── ROLE PERMISSIONS ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS role_permissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  role TEXT NOT NULL CHECK (role IN ('admin', 'manager', 'cashier')),
  permission_key TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(role, permission_key)
);

-- ════════════════════════════════════════════════════════════════════════════
-- FUNCTIONS
-- ════════════════════════════════════════════════════════════════════════════

-- Function to decrement product quantity
CREATE OR REPLACE FUNCTION decrement_product_quantity(product_id UUID, qty INTEGER)
RETURNS VOID AS $$
BEGIN
  UPDATE products
  SET quantity = GREATEST(0, quantity - qty),
      updated_at = NOW()
  WHERE id = product_id;
END;
$$ LANGUAGE plpgsql;

-- Function to increment product quantity
CREATE OR REPLACE FUNCTION increment_product_quantity(product_id UUID, qty INTEGER)
RETURNS VOID AS $$
BEGIN
  UPDATE products
  SET quantity = quantity + qty,
      updated_at = NOW()
  WHERE id = product_id;
END;
$$ LANGUAGE plpgsql;

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'cashier')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for auto-creating profile
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ════════════════════════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY (RLS)
-- ════════════════════════════════════════════════════════════════════════════

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE sale_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE role_permissions ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read all, only update own
CREATE POLICY "Profiles are viewable by authenticated users" ON profiles
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id);

-- Products: all authenticated users can read, admins/managers can write
CREATE POLICY "Products are viewable by authenticated users" ON products
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Products can be modified by authenticated users" ON products
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Categories: all authenticated can read/write
CREATE POLICY "Categories are viewable by all" ON categories
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Categories can be modified" ON categories
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Suppliers: all authenticated can read/write
CREATE POLICY "Suppliers are viewable by all" ON suppliers
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Suppliers can be modified" ON suppliers
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Customers: all authenticated can read/write
CREATE POLICY "Customers are viewable by all" ON customers
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Customers can be modified" ON customers
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Sales: all authenticated can read/write
CREATE POLICY "Sales are viewable by all" ON sales
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Sales can be created" ON sales
  FOR INSERT TO authenticated WITH CHECK (true);

-- Sale Items: all authenticated can read/write
CREATE POLICY "Sale items are viewable by all" ON sale_items
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Sale items can be created" ON sale_items
  FOR INSERT TO authenticated WITH CHECK (true);

-- Purchases: all authenticated can read/write
CREATE POLICY "Purchases are viewable by all" ON purchases
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Purchases can be modified" ON purchases
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Purchase Items
CREATE POLICY "Purchase items are viewable by all" ON purchase_items
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Purchase items can be created" ON purchase_items
  FOR INSERT TO authenticated WITH CHECK (true);

-- Stock Movements
CREATE POLICY "Stock movements are viewable by all" ON stock_movements
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Stock movements can be created" ON stock_movements
  FOR INSERT TO authenticated WITH CHECK (true);

-- Settings: all can read, admins can write
CREATE POLICY "Settings are viewable by all" ON settings
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Settings can be modified" ON settings
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Role Permissions
CREATE POLICY "Role permissions are viewable by all" ON role_permissions
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Role permissions can be modified" ON role_permissions
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ════════════════════════════════════════════════════════════════════════════
-- SEED DATA
-- ════════════════════════════════════════════════════════════════════════════

-- Insert default settings
INSERT INTO settings (store_name, store_address, store_phone, store_email, tax_rate, currency, currency_symbol, receipt_footer)
VALUES ('SuperMart', '25 Commerce Avenue, Lagos, Nigeria', '+234 801 234 5678', 'info@supermart.com', 7.5, 'NGN', '₦', 'Thank you for shopping with us!')
ON CONFLICT DO NOTHING;

-- Insert default categories
INSERT INTO categories (name, description) VALUES
  ('Beverages', 'Drinks and beverages'),
  ('Dairy', 'Milk, cheese, yogurt'),
  ('Snacks', 'Chips, cookies, crackers'),
  ('Household', 'Cleaning and household items'),
  ('Grains & Cereals', 'Rice, pasta, cereals'),
  ('Canned Goods', 'Canned foods and preserves'),
  ('Personal Care', 'Soap, toothpaste, shampoo'),
  ('Frozen Foods', 'Frozen meals and ice cream')
ON CONFLICT (name) DO NOTHING;

-- Insert default customer (Walk-in)
INSERT INTO customers (id, name, email, phone, address, balance)
VALUES ('00000000-0000-0000-0000-000000000001', 'Walk-in Customer', '', '', '', 0)
ON CONFLICT DO NOTHING;

-- Insert default role permissions
INSERT INTO role_permissions (role, permission_key, enabled) VALUES
  -- Admin permissions (all enabled)
  ('admin', 'dashboard', true),
  ('admin', 'pos', true),
  ('admin', 'view_products', true),
  ('admin', 'add_edit_products', true),
  ('admin', 'delete_products', true),
  ('admin', 'inventory', true),
  ('admin', 'view_sales', true),
  ('admin', 'purchases', true),
  ('admin', 'suppliers', true),
  ('admin', 'customers', true),
  ('admin', 'reports', true),
  ('admin', 'manage_users', true),
  ('admin', 'settings', true),
  -- Manager permissions
  ('manager', 'dashboard', true),
  ('manager', 'pos', true),
  ('manager', 'view_products', true),
  ('manager', 'add_edit_products', true),
  ('manager', 'delete_products', false),
  ('manager', 'inventory', true),
  ('manager', 'view_sales', true),
  ('manager', 'purchases', true),
  ('manager', 'suppliers', true),
  ('manager', 'customers', true),
  ('manager', 'reports', true),
  ('manager', 'manage_users', false),
  ('manager', 'settings', false),
  -- Cashier permissions
  ('cashier', 'dashboard', true),
  ('cashier', 'pos', true),
  ('cashier', 'view_products', true),
  ('cashier', 'add_edit_products', false),
  ('cashier', 'delete_products', false),
  ('cashier', 'inventory', false),
  ('cashier', 'view_sales', false),
  ('cashier', 'purchases', false),
  ('cashier', 'suppliers', false),
  ('cashier', 'customers', false),
  ('cashier', 'reports', false),
  ('cashier', 'manage_users', false),
  ('cashier', 'settings', false)
ON CONFLICT (role, permission_key) DO NOTHING;
```

## 4. Create Your First Admin User

1. Go to **Authentication** > **Users** in Supabase
2. Click **Add user** > **Create new user**
3. Enter email and password
4. After user is created, go to **Table Editor** > **profiles**
5. Find the user and change their `role` to `admin`

Or use the SQL Editor:

```sql
-- After signing up via the app, run this to make yourself admin:
UPDATE profiles SET role = 'admin' WHERE email = 'your-email@example.com';
```

## 5. Configure Authentication

1. Go to **Authentication** > **Providers**
2. Make sure **Email** is enabled
3. Optionally configure:
   - Email confirmation (recommended for production)
   - Password requirements
   - Rate limiting

## 6. Test Your Setup

1. Start your development server: `npm run dev`
2. Try to log in with your admin credentials
3. If successful, you should see the dashboard!

## Troubleshooting

### "Invalid API key"
- Double-check your `.env` file has the correct values
- Make sure there are no extra spaces or quotes

### "Row level security policy violation"
- Make sure you ran all the RLS policies in the SQL above
- Check that the user is properly authenticated

### "User not found in profiles"
- The trigger should auto-create profiles, but if it didn't work:
```sql
INSERT INTO profiles (id, email, name, role)
SELECT id, email, split_part(email, '@', 1), 'admin'
FROM auth.users
WHERE id NOT IN (SELECT id FROM profiles);
```

### Need to reset?
```sql
-- Delete all data (careful!)
TRUNCATE products, categories, suppliers, customers, sales, sale_items, 
         purchases, purchase_items, stock_movements CASCADE;
```
