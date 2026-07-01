import { supabase, isSupabaseConfigured } from './supabase';
import type {
  Product, Category, Supplier, Customer, Sale, SaleItem,
  Purchase, PurchaseItem, StockMovement, StoreSettings, PermissionKey
} from '../types';


const toCamelCase = (obj: any): any => {
  if (Array.isArray(obj)) {
    return obj.map(toCamelCase);
  } else if (obj !== null && typeof obj === 'object') {
    return Object.keys(obj).reduce((result, key) => {
      const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
      result[camelKey] = toCamelCase(obj[key]);
      return result;
    }, {} as any);
  }
  return obj;
};


const toSnakeCase = (obj: any): any => {
  if (Array.isArray(obj)) {
    return obj.map(toSnakeCase);
  } else if (obj !== null && typeof obj === 'object') {
    return Object.keys(obj).reduce((result, key) => {
      const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
      result[snakeKey] = toSnakeCase(obj[key]);
      return result;
    }, {} as any);
  }
  return obj;
};



export async function fetchProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured()) return [];
  
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error fetching products:', error);
    return [];
  }
  
  return toCamelCase(data) as Product[];
}

export async function createProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product | null> {
  if (!isSupabaseConfigured()) return null;
  
  const { data, error } = await supabase
    .from('products')
    .insert(toSnakeCase(product))
    .select()
    .single();
  
  if (error) {
    console.error('Error creating product:', error);
    return null;
  }
  
  return toCamelCase(data) as Product;
}

export async function updateProduct(id: string, updates: Partial<Product>): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  
  const { error } = await supabase
    .from('products')
    .update({ ...toSnakeCase(updates), updated_at: new Date().toISOString() })
    .eq('id', id);
  
  if (error) {
    console.error('Error updating product:', error);
    return false;
  }
  
  return true;
}

export async function deleteProduct(id: string): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  
  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error deleting product:', error);
    return false;
  }
  
  return true;
}



export async function fetchCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured()) return [];
  
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name');
  
  if (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
  
  return toCamelCase(data) as Category[];
}

export async function createCategory(category: Omit<Category, 'id'>): Promise<Category | null> {
  if (!isSupabaseConfigured()) return null;
  
  const { data, error } = await supabase
    .from('categories')
    .insert(toSnakeCase(category))
    .select()
    .single();
  
  if (error) {
    console.error('Error creating category:', error);
    return null;
  }
  
  return toCamelCase(data) as Category;
}

export async function deleteCategory(id: string): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  
  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error deleting category:', error);
    return false;
  }
  
  return true;
}



export async function fetchSuppliers(): Promise<Supplier[]> {
  if (!isSupabaseConfigured()) return [];
  
  const { data, error } = await supabase
    .from('suppliers')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error fetching suppliers:', error);
    return [];
  }
  
  return toCamelCase(data) as Supplier[];
}

export async function createSupplier(supplier: Omit<Supplier, 'id' | 'createdAt'>): Promise<Supplier | null> {
  if (!isSupabaseConfigured()) return null;
  
  const { data, error } = await supabase
    .from('suppliers')
    .insert(toSnakeCase(supplier))
    .select()
    .single();
  
  if (error) {
    console.error('Error creating supplier:', error);
    return null;
  }
  
  return toCamelCase(data) as Supplier;
}

export async function updateSupplier(id: string, updates: Partial<Supplier>): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  
  const { error } = await supabase
    .from('suppliers')
    .update(toSnakeCase(updates))
    .eq('id', id);
  
  if (error) {
    console.error('Error updating supplier:', error);
    return false;
  }
  
  return true;
}

export async function deleteSupplier(id: string): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  
  const { error } = await supabase
    .from('suppliers')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error deleting supplier:', error);
    return false;
  }
  
  return true;
}



export async function fetchCustomers(): Promise<Customer[]> {
  if (!isSupabaseConfigured()) return [];
  
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error fetching customers:', error);
    return [];
  }
  
  return toCamelCase(data) as Customer[];
}

export async function createCustomer(customer: Omit<Customer, 'id' | 'createdAt'>): Promise<Customer | null> {
  if (!isSupabaseConfigured()) return null;
  
  const { data, error } = await supabase
    .from('customers')
    .insert(toSnakeCase(customer))
    .select()
    .single();
  
  if (error) {
    console.error('Error creating customer:', error);
    return null;
  }
  
  return toCamelCase(data) as Customer;
}

export async function updateCustomer(id: string, updates: Partial<Customer>): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  
  const { error } = await supabase
    .from('customers')
    .update(toSnakeCase(updates))
    .eq('id', id);
  
  if (error) {
    console.error('Error updating customer:', error);
    return false;
  }
  
  return true;
}

export async function deleteCustomer(id: string): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  
  const { error } = await supabase
    .from('customers')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error deleting customer:', error);
    return false;
  }
  
  return true;
}



export async function fetchSales(): Promise<Sale[]> {
  if (!isSupabaseConfigured()) return [];
  
  const { data: salesData, error: salesError } = await supabase
    .from('sales')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (salesError) {
    console.error('Error fetching sales:', salesError);
    return [];
  }
  
  
  const sales: Sale[] = [];
  for (const sale of salesData) {
    const { data: itemsData } = await supabase
      .from('sale_items')
      .select('*')
      .eq('sale_id', sale.id);
    
    sales.push({
      ...toCamelCase(sale),
      items: itemsData ? toCamelCase(itemsData) : [],
    });
  }
  
  return sales;
}

export async function createSale(
  sale: Omit<Sale, 'id' | 'receiptNo' | 'createdAt'>,
  items: SaleItem[]
): Promise<Sale | null> {
  if (!isSupabaseConfigured()) return null;
  
  const receiptNo = `RCP-${Date.now().toString(36).toUpperCase()}`;
  
  
  const { data: saleData, error: saleError } = await supabase
    .from('sales')
    .insert({
      receipt_no: receiptNo,
      subtotal: sale.subtotal,
      tax: sale.tax,
      discount: sale.discount,
      total: sale.total,
      payment_method: sale.paymentMethod,
      customer_id: sale.customerId || null,
      customer_name: sale.customerName || 'Walk-in Customer',
      cashier_id: sale.cashierId,
      cashier_name: sale.cashierName,
    })
    .select()
    .single();
  
  if (saleError) {
    console.error('Error creating sale:', saleError);
    return null;
  }
  
  
  const saleItems = items.map(item => ({
    sale_id: saleData.id,
    product_id: item.productId,
    product_name: item.productName,
    quantity: item.quantity,
    unit_price: item.unitPrice,
    discount: item.discount,
    total: item.total,
  }));
  
  const { error: itemsError } = await supabase
    .from('sale_items')
    .insert(saleItems);
  
  if (itemsError) {
    console.error('Error creating sale items:', itemsError);
  }
  
  
  for (const item of items) {
    await supabase.rpc('decrement_product_quantity', {
      product_id: item.productId,
      qty: item.quantity,
    });
  }
  
  return {
    ...toCamelCase(saleData),
    items,
  } as Sale;
}


export async function fetchPurchases(): Promise<Purchase[]> {
  if (!isSupabaseConfigured()) return [];
  
  const { data: purchasesData, error } = await supabase
    .from('purchases')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error fetching purchases:', error);
    return [];
  }
  
  
  const purchases: Purchase[] = [];
  for (const purchase of purchasesData) {
    const { data: itemsData } = await supabase
      .from('purchase_items')
      .select('*')
      .eq('purchase_id', purchase.id);
    
    purchases.push({
      ...toCamelCase(purchase),
      items: itemsData ? toCamelCase(itemsData) : [],
    });
  }
  
  return purchases;
}

export async function createPurchase(
  purchase: Omit<Purchase, 'id' | 'reference' | 'createdAt'>,
  items: PurchaseItem[]
): Promise<Purchase | null> {
  if (!isSupabaseConfigured()) return null;
  
  const reference = `PO-${Date.now().toString(36).toUpperCase()}`;
  
  const { data: purchaseData, error } = await supabase
    .from('purchases')
    .insert({
      reference,
      supplier_id: purchase.supplierId,
      supplier_name: purchase.supplierName,
      total_amount: purchase.totalAmount,
      status: purchase.status,
      notes: purchase.notes,
    })
    .select()
    .single();
  
  if (error) {
    console.error('Error creating purchase:', error);
    return null;
  }
  
  
  const purchaseItems = items.map(item => ({
    purchase_id: purchaseData.id,
    product_id: item.productId,
    product_name: item.productName,
    quantity: item.quantity,
    unit_cost: item.unitCost,
    total: item.total,
  }));
  
  await supabase.from('purchase_items').insert(purchaseItems);
  
  
  if (purchase.status === 'received') {
    for (const item of items) {
      await supabase.rpc('increment_product_quantity', {
        product_id: item.productId,
        qty: item.quantity,
      });
    }
  }
  
  return {
    ...toCamelCase(purchaseData),
    items,
  } as Purchase;
}



export async function fetchStockMovements(): Promise<StockMovement[]> {
  if (!isSupabaseConfigured()) return [];
  
  const { data, error } = await supabase
    .from('stock_movements')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error fetching stock movements:', error);
    return [];
  }
  
  return toCamelCase(data) as StockMovement[];
}

export async function createStockMovement(
  movement: Omit<StockMovement, 'id' | 'createdAt'>
): Promise<StockMovement | null> {
  if (!isSupabaseConfigured()) return null;
  
  const { data, error } = await supabase
    .from('stock_movements')
    .insert(toSnakeCase(movement))
    .select()
    .single();
  
  if (error) {
    console.error('Error creating stock movement:', error);
    return null;
  }
  
  
  await supabase
    .from('products')
    .update({ quantity: movement.newQty, updated_at: new Date().toISOString() })
    .eq('id', movement.productId);
  
  return toCamelCase(data) as StockMovement;
}



export async function fetchSettings(): Promise<StoreSettings | null> {
  if (!isSupabaseConfigured()) return null;
  
  const { data, error } = await supabase
    .from('settings')
    .select('*')
    .single();
  
  if (error) {
    console.error('Error fetching settings:', error);
    return null;
  }
  
  return toCamelCase(data) as StoreSettings;
}

export async function updateSettings(settings: Partial<StoreSettings>): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  
  
  const { data: current } = await supabase.from('settings').select('id').single();
  
  if (current) {
    const { error } = await supabase
      .from('settings')
      .update({ ...toSnakeCase(settings), updated_at: new Date().toISOString() })
      .eq('id', current.id);
    
    if (error) {
      console.error('Error updating settings:', error);
      return false;
    }
  }
  
  return true;
}



export async function fetchRolePermissions(): Promise<Record<string, Record<string, boolean>>> {
  if (!isSupabaseConfigured()) return {};
  
  const { data, error } = await supabase
    .from('role_permissions')
    .select('*');
  
  if (error) {
    console.error('Error fetching role permissions:', error);
    return {};
  }
  
  
  const permissions: Record<string, Record<string, boolean>> = {
    admin: {},
    manager: {},
    cashier: {},
  };
  
  data.forEach((row: any) => {
    if (permissions[row.role]) {
      permissions[row.role][row.permission_key] = row.enabled;
    }
  });
  
  return permissions;
}

export async function updateRolePermission(
  role: 'admin' | 'manager' | 'cashier',
  permissionKey: PermissionKey,
  enabled: boolean
): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  
  const { error } = await supabase
    .from('role_permissions')
    .upsert({
      role,
      permission_key: permissionKey,
      enabled,
      updated_at: new Date().toISOString(),
    }, {
      onConflict: 'role,permission_key',
    });
  
  if (error) {
    console.error('Error updating role permission:', error);
    return false;
  }
  
  return true;
}


export async function fetchUsers() {
  if (!isSupabaseConfigured()) return [];
  
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error fetching users:', error);
    return [];
  }
  
  return data.map((u: any) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    isActive: u.is_active,
    createdAt: u.created_at?.split('T')[0] || '',
  }));
}

export async function updateUserProfile(id: string, updates: any): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  
  const { error } = await supabase
    .from('profiles')
    .update({
      name: updates.name,
      role: updates.role,
      is_active: updates.isActive,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);
  
  if (error) {
    console.error('Error updating user profile:', error);
    return false;
  }
  
  return true;
}

export async function deleteUserProfile(id: string): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  
  
  const { error } = await supabase
    .from('profiles')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error deleting user profile:', error);
    return false;
  }
  
  return true;
}
