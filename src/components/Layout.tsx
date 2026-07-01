import { useStore } from '../store';
import {
  LayoutDashboard, Package, Warehouse, ShoppingCart, Receipt,
  TruckIcon, Users, UserCog, Settings, BarChart3, Menu, LogOut,
  ChevronLeft, Store
} from 'lucide-react';
import type { PageType, PermissionKey } from '../types';

const navItems: { page: PageType; label: string; icon: React.ReactNode; permission: PermissionKey }[] = [
  { page: 'dashboard', label: 'Dashboard',      icon: <LayoutDashboard size={20} />, permission: 'dashboard' },
  { page: 'pos',       label: 'Point of Sale',  icon: <ShoppingCart size={20} />,    permission: 'pos' },
  { page: 'products',  label: 'Products',       icon: <Package size={20} />,         permission: 'view_products' },
  { page: 'inventory', label: 'Inventory',      icon: <Warehouse size={20} />,       permission: 'inventory' },
  { page: 'sales',     label: 'Sales',          icon: <Receipt size={20} />,         permission: 'view_sales' },
  { page: 'purchases', label: 'Purchases',      icon: <TruckIcon size={20} />,       permission: 'purchases' },
  { page: 'suppliers', label: 'Suppliers',      icon: <Users size={20} />,           permission: 'suppliers' },
  { page: 'customers', label: 'Customers',      icon: <UserCog size={20} />,         permission: 'customers' },
  { page: 'reports',   label: 'Reports',        icon: <BarChart3 size={20} />,       permission: 'reports' },
  { page: 'users',     label: 'Users',          icon: <Users size={20} />,           permission: 'manage_users' },
  { page: 'settings',  label: 'Settings',       icon: <Settings size={20} />,        permission: 'settings' },
];

interface LayoutProps {
  children: React.ReactNode;
  onLogout?: () => void;
}

export default function Layout({ children, onLogout }: LayoutProps) {
  const { currentPage, setCurrentPage, sidebarOpen, toggleSidebar, currentUser, logout, settings, hasPermission } = useStore();

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      logout();
    }
  };

  
  const visibleNav = navItems.filter(item => hasPermission(item.permission));

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      
      <aside className={`${sidebarOpen ? 'w-64' : 'w-16'} bg-gradient-to-b from-slate-900 to-slate-800 text-white flex flex-col transition-all duration-300 flex-shrink-0`}>
       
        <div className={`flex items-center ${sidebarOpen ? 'px-5' : 'px-3 justify-center'} h-16 border-b border-slate-700`}>
          <Store size={28} className="text-emerald-400 flex-shrink-0" />
          {sidebarOpen && <span className="ml-3 text-lg font-bold tracking-wide">{settings.storeName}</span>}
        </div>

        
        <nav className="flex-1 py-4 overflow-y-auto">
          {visibleNav.map(({ page, label, icon }) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`w-full flex items-center ${sidebarOpen ? 'px-5' : 'px-0 justify-center'} py-3 text-sm transition-colors
                ${currentPage === page
                  ? 'bg-emerald-600/20 text-emerald-400 border-r-3 border-emerald-400'
                  : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
                }`}
              title={label}
            >
              <span className="flex-shrink-0">{icon}</span>
              {sidebarOpen && <span className="ml-3">{label}</span>}
            </button>
          ))}
        </nav>

        
        <button
          onClick={toggleSidebar}
          className="flex items-center justify-center py-3 border-t border-slate-700 hover:bg-slate-700/50 text-slate-400 hover:text-white transition-colors"
        >
          <ChevronLeft size={20} className={`transition-transform ${!sidebarOpen ? 'rotate-180' : ''}`} />
          {sidebarOpen && <span className="ml-2 text-sm">Collapse</span>}
        </button>
      </aside>

      
      <div className="flex-1 flex flex-col overflow-hidden">
        
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 flex-shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={toggleSidebar} className="lg:hidden text-gray-600 hover:text-gray-800">
              <Menu size={24} />
            </button>
            <h1 className="text-lg font-semibold text-gray-800 capitalize">
              {currentPage === 'pos' ? 'Point of Sale' : currentPage}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-800">{currentUser.name}</p>
              <p className="text-xs text-gray-500 capitalize">{currentUser.role}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold text-sm">
              {currentUser.name.charAt(0)}
            </div>
            <button
              onClick={handleLogout}
              className="text-gray-400 hover:text-red-500 transition-colors"
              title="Logout"
            >
              <LogOut size={20} />
            </button>
          </div>
        </header>

        
        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
