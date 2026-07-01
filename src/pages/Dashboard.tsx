import { useStore } from '../store';
import {
  DollarSign, Package, ShoppingCart, TrendingUp,
  AlertTriangle, ArrowUpRight, ArrowDownRight, Clock
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';

export default function Dashboard() {
  const { products, sales, purchases, customers, settings } = useStore();
  const sym = settings.currencySymbol;

  const today = new Date().toISOString().split('T')[0];
  const todaySales = sales.filter(s => s.createdAt === today);
  const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
  const todayRevenue = todaySales.reduce((sum, s) => sum + s.total, 0);
  const totalProducts = products.length;
  const lowStockProducts = products.filter(p => p.quantity <= p.reorderLevel);
  const outOfStock = products.filter(p => p.quantity === 0);
  const totalInventoryValue = products.reduce((sum, p) => sum + (p.costPrice * p.quantity), 0);
  const totalRetailValue = products.reduce((sum, p) => sum + (p.sellingPrice * p.quantity), 0);
  const totalPurchases = purchases.reduce((sum, p) => sum + p.totalAmount, 0);
  const totalCost = sales.reduce((sum, s) => {
    return sum + s.items.reduce((iSum, item) => {
      const product = products.find(p => p.id === item.productId);
      return iSum + (product ? product.costPrice * item.quantity : 0);
    }, 0);
  }, 0);
  const grossProfit = totalRevenue - totalCost;

  
  const salesByCategory: Record<string, number> = {};
  sales.forEach(s => {
    s.items.forEach(item => {
      const product = products.find(p => p.id === item.productId);
      if (product) {
        salesByCategory[product.category] = (salesByCategory[product.category] || 0) + item.total;
      }
    });
  });
  const categoryData = Object.entries(salesByCategory).map(([name, value]) => ({ name, value }));

  
  const salesTrend = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date(Date.now() - i * 86400000);
    const dateStr = date.toISOString().split('T')[0];
    const dayName = date.toLocaleDateString('en', { weekday: 'short' });
    const daySales = sales.filter(s => s.createdAt === dateStr);
    const revenue = daySales.reduce((sum, s) => sum + s.total, 0);
    const count = daySales.length;
    salesTrend.push({ day: dayName, revenue, transactions: count });
  }

  
  const productSales: Record<string, { name: string; qty: number; revenue: number }> = {};
  sales.forEach(s => {
    s.items.forEach(item => {
      if (!productSales[item.productId]) {
        productSales[item.productId] = { name: item.productName, qty: 0, revenue: 0 };
      }
      productSales[item.productId].qty += item.quantity;
      productSales[item.productId].revenue += item.total;
    });
  });
  const topProducts = Object.values(productSales)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316'];

  
  const paymentMethods: Record<string, number> = {};
  sales.forEach(s => {
    paymentMethods[s.paymentMethod] = (paymentMethods[s.paymentMethod] || 0) + s.total;
  });
  const paymentData = Object.entries(paymentMethods).map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }));

  return (
    <div className="space-y-6">
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <SummaryCard
          title="Today's Sales"
          value={`${sym}${todayRevenue.toLocaleString()}`}
          subtitle={`${todaySales.length} transactions`}
          icon={<DollarSign size={24} />}
          color="emerald"
          trend={todaySales.length > 0 ? 'up' : undefined}
        />
        <SummaryCard
          title="Total Revenue"
          value={`${sym}${totalRevenue.toLocaleString()}`}
          subtitle={`${sales.length} total sales`}
          icon={<TrendingUp size={24} />}
          color="blue"
          trend="up"
        />
        <SummaryCard
          title="Total Products"
          value={totalProducts.toString()}
          subtitle={`${lowStockProducts.length} low stock`}
          icon={<Package size={24} />}
          color="violet"
        />
        <SummaryCard
          title="Inventory Value"
          value={`${sym}${totalInventoryValue.toLocaleString()}`}
          subtitle={`Retail: ${sym}${totalRetailValue.toLocaleString()}`}
          icon={<ShoppingCart size={24} />}
          color="amber"
        />
      </div>

      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-1">
            <p className="text-sm text-gray-500 font-medium">Gross Profit</p>
            <div className="p-2 rounded-lg bg-green-50">
              <ArrowUpRight size={18} className="text-green-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{sym}{grossProfit.toLocaleString()}</p>
          <p className="text-xs text-gray-400 mt-1">From all sales</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-1">
            <p className="text-sm text-gray-500 font-medium">Total Purchases</p>
            <div className="p-2 rounded-lg bg-red-50">
              <ArrowDownRight size={18} className="text-red-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{sym}{totalPurchases.toLocaleString()}</p>
          <p className="text-xs text-gray-400 mt-1">{purchases.length} purchase orders</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-1">
            <p className="text-sm text-gray-500 font-medium">Customers</p>
            <div className="p-2 rounded-lg bg-blue-50">
              <Package size={18} className="text-blue-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{customers.length}</p>
          <p className="text-xs text-gray-400 mt-1">{outOfStock.length} products out of stock</p>
        </div>
      </div>

      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-800 mb-4">Sales Trend (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={salesTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value: unknown) => `${sym}${Number(value).toLocaleString()}`} />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2.5} dot={{ fill: '#10b981', r: 4 }} name="Revenue" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-800 mb-4">Sales by Category</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={90}
                dataKey="value"
                label={({ name, percent }: any) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {categoryData.map((_, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: unknown) => `${sym}${Number(value).toLocaleString()}`} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        <div className="lg:col-span-1 bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-800 mb-4">Top Selling Products</h3>
          <div className="space-y-3">
            {topProducts.map((p, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{p.name}</p>
                    <p className="text-xs text-gray-400">{p.qty} units sold</p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-gray-700">{sym}{p.revenue.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-800 mb-4">Payment Methods</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={paymentData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value: unknown) => `${sym}${Number(value).toLocaleString()}`} />
              <Bar dataKey="value" fill="#3b82f6" radius={[6, 6, 0, 0]} name="Amount" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <AlertTriangle size={16} className="text-amber-500" />
            Low Stock Alerts
          </h3>
          <div className="space-y-2 max-h-56 overflow-y-auto">
            {lowStockProducts.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-6">All stock levels are healthy</p>
            ) : (
              lowStockProducts.map(p => (
                <div key={p.id} className={`flex items-center justify-between p-3 rounded-lg ${p.quantity === 0 ? 'bg-red-50' : 'bg-amber-50'}`}>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{p.name}</p>
                    <p className="text-xs text-gray-500">Reorder: {p.reorderLevel} {p.unit}</p>
                  </div>
                  <span className={`text-sm font-bold ${p.quantity === 0 ? 'text-red-600' : 'text-amber-600'}`}>
                    {p.quantity} {p.unit}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-sm font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Clock size={16} className="text-gray-400" />
          Recent Transactions
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100">
                <th className="pb-3 font-medium">Receipt #</th>
                <th className="pb-3 font-medium">Customer</th>
                <th className="pb-3 font-medium">Items</th>
                <th className="pb-3 font-medium">Payment</th>
                <th className="pb-3 font-medium">Amount</th>
                <th className="pb-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {sales.slice(-5).reverse().map(s => (
                <tr key={s.id} className="border-b border-gray-50 last:border-0">
                  <td className="py-3 font-mono text-emerald-600 font-medium">{s.receiptNo}</td>
                  <td className="py-3 text-gray-700">{s.customerName || 'Walk-in'}</td>
                  <td className="py-3 text-gray-500">{s.items.length} item(s)</td>
                  <td className="py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize
                      ${s.paymentMethod === 'cash' ? 'bg-green-100 text-green-700' :
                        s.paymentMethod === 'card' ? 'bg-blue-100 text-blue-700' :
                        'bg-purple-100 text-purple-700'}`}>
                      {s.paymentMethod}
                    </span>
                  </td>
                  <td className="py-3 font-semibold text-gray-800">{sym}{s.total.toLocaleString()}</td>
                  <td className="py-3 text-gray-500">{s.createdAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ title, value, subtitle, icon, color, trend }: {
  title: string; value: string; subtitle: string;
  icon: React.ReactNode; color: string; trend?: 'up' | 'down';
}) {
  const colors: Record<string, { bg: string; icon: string; border: string }> = {
    emerald: { bg: 'bg-emerald-50', icon: 'text-emerald-600', border: 'border-emerald-100' },
    blue: { bg: 'bg-blue-50', icon: 'text-blue-600', border: 'border-blue-100' },
    violet: { bg: 'bg-violet-50', icon: 'text-violet-600', border: 'border-violet-100' },
    amber: { bg: 'bg-amber-50', icon: 'text-amber-600', border: 'border-amber-100' },
  };
  const c = colors[color] || colors.emerald;

  return (
    <div className={`bg-white rounded-xl border ${c.border} p-5 hover:shadow-md transition-shadow`}>
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <div className={`p-2.5 rounded-xl ${c.bg}`}>
          <span className={c.icon}>{icon}</span>
        </div>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <div className="flex items-center gap-1 mt-1">
        {trend === 'up' && <ArrowUpRight size={14} className="text-emerald-500" />}
        {trend === 'down' && <ArrowDownRight size={14} className="text-red-500" />}
        <p className="text-xs text-gray-400">{subtitle}</p>
      </div>
    </div>
  );
}
