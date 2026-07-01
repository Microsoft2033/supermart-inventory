import { useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { useStore } from './store';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Inventory from './pages/Inventory';
import POS from './pages/POS';
import Sales from './pages/Sales';
import Purchases from './pages/Purchases';
import Suppliers from './pages/Suppliers';
import Customers from './pages/Customers';
import Reports from './pages/Reports';
import Users from './pages/Users';
import Settings from './pages/Settings';
import { ShieldAlert, Loader2 } from 'lucide-react';
import type { PageType, PermissionKey } from './types';

const pagePermissionMap: Record<PageType, PermissionKey> = {
  dashboard: 'dashboard',
  pos: 'pos',
  products: 'view_products',
  inventory: 'inventory',
  sales: 'view_sales',
  purchases: 'purchases',
  suppliers: 'suppliers',
  customers: 'customers',
  reports: 'reports',
  users: 'manage_users',
  settings: 'settings',
};

function AccessDenied() {
  const { setCurrentPage, hasPermission } = useStore();
  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-8">
      <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mb-6">
        <ShieldAlert size={40} className="text-red-500" />
      </div>
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Access Denied</h2>
      <p className="text-gray-500 mb-6 max-w-md">
        You don't have permission to access this page. Please contact your administrator to update your role permissions.
      </p>
      {hasPermission('dashboard') && (
        <button
          onClick={() => setCurrentPage('dashboard')}
          className="px-6 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
        >
          Go to Dashboard
        </button>
      )}
      {!hasPermission('dashboard') && hasPermission('pos') && (
        <button
          onClick={() => setCurrentPage('pos')}
          className="px-6 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
        >
          Go to Point of Sale
        </button>
      )}
    </div>
  );
}

function AppContent() {
  const { currentPage, hasPermission } = useStore();

  const requiredPermission = pagePermissionMap[currentPage];
  if (!hasPermission(requiredPermission)) {
    return <AccessDenied />;
  }

  switch (currentPage) {
    case 'dashboard': return <Dashboard />;
    case 'products': return <Products />;
    case 'inventory': return <Inventory />;
    case 'pos': return <POS />;
    case 'sales': return <Sales />;
    case 'purchases': return <Purchases />;
    case 'suppliers': return <Suppliers />;
    case 'customers': return <Customers />;
    case 'reports': return <Reports />;
    case 'users': return <Users />;
    case 'settings': return <Settings />;
    default: return <Dashboard />;
  }
}

function AuthenticatedApp() {
  const { user, profile, loading, isConfigured, signOut } = useAuth();
  const { isLoggedIn, setCurrentUser, logout: localLogout } = useStore();

  // Sync Supabase user to local store when profile is available
  useEffect(() => {
    if (isConfigured && profile) {
      setCurrentUser({
        id: profile.id,
        name: profile.name,
        email: profile.email,
        role: profile.role,
        isActive: profile.is_active,
        createdAt: profile.created_at?.split('T')[0] || '',
      });
    }
  }, [isConfigured, profile, setCurrentUser]);

  const handleLogout = async () => {
    if (isConfigured) {
      await signOut();
    }
    localLogout();
  };

  // Show loading only when Supabase is configured and still loading
  if (isConfigured && loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 size={40} className="text-emerald-600 animate-spin" />
          <p className="text-gray-500 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  
  const isAuthenticated = isConfigured ? !!user : isLoggedIn;

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <Layout onLogout={handleLogout}>
      <AppContent />
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AuthenticatedApp />
    </AuthProvider>
  );
}
