export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  category: string;
  brand: string;
  costPrice: number;
  sellingPrice: number;
  quantity: number;
  reorderLevel: number;
  unit: string;
  description: string;
  expiryDate?: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface Supplier {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  contactPerson: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  balance: number;
  createdAt: string;
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  total: number;
}

export interface Sale {
  id: string;
  items: SaleItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'transfer' | 'mixed';
  customerId?: string;
  customerName?: string;
  cashierId: string;
  cashierName: string;
  createdAt: string;
  receiptNo: string;
}

export interface PurchaseItem {
  productId: string;
  productName: string;
  quantity: number;
  unitCost: number;
  total: number;
}

export interface Purchase {
  id: string;
  supplierId: string;
  supplierName: string;
  items: PurchaseItem[];
  totalAmount: number;
  status: 'pending' | 'received' | 'partial';
  reference: string;
  notes: string;
  createdAt: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: 'in' | 'out' | 'adjustment';
  quantity: number;
  previousQty: number;
  newQty: number;
  reason: string;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'cashier';
  isActive: boolean;
  createdAt: string;
}

export interface StoreSettings {
  storeName: string;
  storeAddress: string;
  storePhone: string;
  storeEmail: string;
  taxRate: number;
  currency: string;
  currencySymbol: string;
  receiptFooter: string;
}



export type PermissionKey =
  | 'dashboard'
  | 'pos'
  | 'view_products'
  | 'add_edit_products'
  | 'delete_products'
  | 'inventory'
  | 'view_sales'
  | 'purchases'
  | 'suppliers'
  | 'customers'
  | 'reports'
  | 'manage_users'
  | 'settings';

export interface PermissionDef {
  key: PermissionKey;
  label: string;
  description: string;
  group: string;
}

export type RolePermissions = Record<PermissionKey, boolean>;

export type AllRolePermissions = Record<'admin' | 'manager' | 'cashier', RolePermissions>;

export type PageType =
  | 'dashboard'
  | 'products'
  | 'inventory'
  | 'pos'
  | 'sales'
  | 'purchases'
  | 'suppliers'
  | 'customers'
  | 'reports'
  | 'users'
  | 'settings';
