import { useState } from 'react';
import { useStore } from '../store';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { Calendar, TrendingUp, DollarSign, Package, ShoppingCart, FileText } from 'lucide-react';

type ReportTab = 'sales' | 'purchases' | 'profit' | 'inventory' | 'products';

export default function Reports() {
  const { sales, purchases, products, settings } = useStore();
  const [activeTab, setActiveTab] = useState<ReportTab>('sales');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const sym = settings.currencySymbol;

  const filterByDate = <T extends { createdAt: string }>(items: T[]) => {
    return items.filter(i => {
      if (dateFrom && i.createdAt < dateFrom) return false;
      if (dateTo && i.createdAt > dateTo) return false;
      return true;
    });
  };

  const filteredSales = filterByDate(sales);
  const filteredPurchases = filterByDate(purchases);

  const tabs: { id: ReportTab; label: string; icon: React.ReactNode }[] = [
    { id: 'sales', label: 'Sales Report', icon: <TrendingUp size={16} /> },
    { id: 'purchases', label: 'Purchase Report', icon: <ShoppingCart size={16} /> },
    { id: 'profit', label: 'Profit & Loss', icon: <DollarSign size={16} /> },
    { id: 'inventory', label: 'Inventory Valuation', icon: <Package size={16} /> },
    { id: 'products', label: 'Best Sellers', icon: <FileText size={16} /> },
  ];

  
  const salesByDate: Record<string, number> = {};
  filteredSales.forEach(s => {
    salesByDate[s.createdAt] = (salesByDate[s.createdAt] || 0) + s.total;
  });
  const salesChartData = Object.entries(salesByDate)
    .map(([date, amount]) => ({ date, amount }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const totalSalesAmount = filteredSales.reduce((sum, s) => sum + s.total, 0);
  const totalTax = filteredSales.reduce((sum, s) => sum + s.tax, 0);
  const totalDiscount = filteredSales.reduce((sum, s) => sum + s.discount, 0);
  const avgSale = filteredSales.length > 0 ? totalSalesAmount / filteredSales.length : 0;

  
  const totalPurchaseAmount = filteredPurchases.reduce((sum, p) => sum + p.totalAmount, 0);

  
  const totalCostOfGoods = filteredSales.reduce((sum, s) => {
    return sum + s.items.reduce((iSum, item) => {
      const product = products.find(p => p.id === item.productId);
      return iSum + (product ? product.costPrice * item.quantity : 0);
    }, 0);
  }, 0);
  const grossProfit = totalSalesAmount - totalCostOfGoods;
  const netProfit = grossProfit - totalTax;
  const profitMargin = totalSalesAmount > 0 ? (grossProfit / totalSalesAmount * 100) : 0;

  
  const totalCostValue = products.reduce((sum, p) => sum + p.costPrice * p.quantity, 0);
  const totalRetailValue = products.reduce((sum, p) => sum + p.sellingPrice * p.quantity, 0);
  const potentialProfit = totalRetailValue - totalCostValue;

  const categoryBreakdown: Record<string, { count: number; costValue: number; retailValue: number }> = {};
  products.forEach(p => {
    if (!categoryBreakdown[p.category]) {
      categoryBreakdown[p.category] = { count: 0, costValue: 0, retailValue: 0 };
    }
    categoryBreakdown[p.category].count += p.quantity;
    categoryBreakdown[p.category].costValue += p.costPrice * p.quantity;
    categoryBreakdown[p.category].retailValue += p.sellingPrice * p.quantity;
  });

  
  const productSalesMap: Record<string, { name: string; qty: number; revenue: number; profit: number }> = {};
  filteredSales.forEach(s => {
    s.items.forEach(item => {
      if (!productSalesMap[item.productId]) {
        const product = products.find(p => p.id === item.productId);
        productSalesMap[item.productId] = { name: item.productName, qty: 0, revenue: 0, profit: 0 };
        if (product) {
          productSalesMap[item.productId].profit = 0;
        }
      }
      const product = products.find(p => p.id === item.productId);
      productSalesMap[item.productId].qty += item.quantity;
      productSalesMap[item.productId].revenue += item.total;
      if (product) {
        productSalesMap[item.productId].profit += (item.unitPrice - product.costPrice) * item.quantity;
      }
    });
  });
  const bestSellers = Object.values(productSalesMap).sort((a, b) => b.revenue - a.revenue);

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316'];

  
  const paymentBreakdown: Record<string, number> = {};
  filteredSales.forEach(s => {
    paymentBreakdown[s.paymentMethod] = (paymentBreakdown[s.paymentMethod] || 0) + s.total;
  });
  const paymentData = Object.entries(paymentBreakdown).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1), value
  }));

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Reports</h2>
          <p className="text-sm text-gray-500">Business analytics and reporting</p>
        </div>
        <div className="flex items-center gap-2">
          <Calendar size={16} className="text-gray-400" />
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500" />
          <span className="text-gray-400">to</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500" />
        </div>
      </div>

      
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg overflow-x-auto">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap
              ${activeTab === t.id ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      
      {activeTab === 'sales' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <StatCard label="Total Sales" value={`${sym}${totalSalesAmount.toLocaleString()}`} sub={`${filteredSales.length} transactions`} color="emerald" />
            <StatCard label="Average Sale" value={`${sym}${avgSale.toFixed(0)}`} sub="per transaction" color="blue" />
            <StatCard label="Total Tax" value={`${sym}${totalTax.toLocaleString()}`} sub={`${settings.taxRate}% rate`} color="amber" />
            <StatCard label="Discounts Given" value={`${sym}${totalDiscount.toLocaleString()}`} sub="total discounts" color="red" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">Sales Over Time</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={salesChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(value: unknown) => `${sym}${Number(value).toLocaleString()}`} />
                  <Bar dataKey="amount" fill="#10b981" radius={[6, 6, 0, 0]} name="Sales" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">Payment Methods</h3>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={paymentData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value"
                    label={({ name, percent }: any) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`} labelLine={false}>
                    {paymentData.map((_, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(value: unknown) => `${sym}${Number(value).toLocaleString()}`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      
      {activeTab === 'purchases' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard label="Total Purchases" value={`${sym}${totalPurchaseAmount.toLocaleString()}`} sub={`${filteredPurchases.length} orders`} color="blue" />
            <StatCard label="Received" value={filteredPurchases.filter(p => p.status === 'received').length.toString()} sub="orders received" color="emerald" />
            <StatCard label="Pending" value={filteredPurchases.filter(p => p.status === 'pending').length.toString()} sub="orders pending" color="amber" />
          </div>
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Reference</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Supplier</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600">Amount</th>
                    <th className="text-center px-4 py-3 font-medium text-gray-600">Status</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPurchases.map(p => (
                    <tr key={p.id} className="border-b border-gray-50">
                      <td className="px-4 py-3 font-mono text-blue-600">{p.reference}</td>
                      <td className="px-4 py-3">{p.supplierName}</td>
                      <td className="px-4 py-3 text-right font-semibold">{sym}{p.totalAmount.toLocaleString()}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize
                          ${p.status === 'received' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500">{p.createdAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      
      {activeTab === 'profit' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <StatCard label="Total Revenue" value={`${sym}${totalSalesAmount.toLocaleString()}`} sub="all sales" color="emerald" />
            <StatCard label="Cost of Goods" value={`${sym}${totalCostOfGoods.toLocaleString()}`} sub="cost basis" color="red" />
            <StatCard label="Gross Profit" value={`${sym}${grossProfit.toLocaleString()}`} sub={`${profitMargin.toFixed(1)}% margin`} color="blue" />
            <StatCard label="Net Profit" value={`${sym}${netProfit.toLocaleString()}`} sub="after tax" color="violet" />
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-6">Profit & Loss Summary</h3>
            <div className="space-y-3 max-w-lg">
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">Total Revenue</span>
                <span className="font-semibold text-green-600">{sym}{totalSalesAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100 pl-4">
                <span className="text-gray-500">Less: Cost of Goods Sold</span>
                <span className="text-red-600">({sym}{totalCostOfGoods.toLocaleString()})</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200 font-semibold">
                <span className="text-gray-800">Gross Profit</span>
                <span className={grossProfit >= 0 ? 'text-green-600' : 'text-red-600'}>{sym}{grossProfit.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100 pl-4">
                <span className="text-gray-500">Less: Tax Collected</span>
                <span className="text-red-600">({sym}{totalTax.toLocaleString()})</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100 pl-4">
                <span className="text-gray-500">Less: Discounts</span>
                <span className="text-red-600">({sym}{totalDiscount.toLocaleString()})</span>
              </div>
              <div className="flex justify-between py-3 text-lg font-bold">
                <span className="text-gray-900">Net Profit</span>
                <span className={netProfit >= 0 ? 'text-green-600' : 'text-red-600'}>{sym}{netProfit.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      
      {activeTab === 'inventory' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard label="Cost Value" value={`${sym}${totalCostValue.toLocaleString()}`} sub="total at cost" color="blue" />
            <StatCard label="Retail Value" value={`${sym}${totalRetailValue.toLocaleString()}`} sub="total at selling price" color="emerald" />
            <StatCard label="Potential Profit" value={`${sym}${potentialProfit.toLocaleString()}`} sub="if all sold at retail" color="violet" />
          </div>
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Category</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600">Total Items</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600">Cost Value</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600">Retail Value</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600">Potential Profit</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(categoryBreakdown).map(([cat, data]) => (
                    <tr key={cat} className="border-b border-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-800">{cat}</td>
                      <td className="px-4 py-3 text-right">{data.count}</td>
                      <td className="px-4 py-3 text-right">{sym}{data.costValue.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right">{sym}{data.retailValue.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right font-semibold text-green-600">{sym}{(data.retailValue - data.costValue).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50">
                  <tr className="font-bold">
                    <td className="px-4 py-3">Total</td>
                    <td className="px-4 py-3 text-right">{products.reduce((s, p) => s + p.quantity, 0)}</td>
                    <td className="px-4 py-3 text-right">{sym}{totalCostValue.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right">{sym}{totalRetailValue.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-green-600">{sym}{potentialProfit.toLocaleString()}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}

      
      {activeTab === 'products' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">Revenue by Product</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={bestSellers.slice(0, 8)} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(value: unknown) => `${sym}${Number(value).toLocaleString()}`} />
                  <Bar dataKey="revenue" fill="#10b981" radius={[0, 6, 6, 0]} name="Revenue" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="p-5 border-b border-gray-100">
                <h3 className="text-sm font-semibold text-gray-800">Top Selling Products</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-4 py-2 font-medium text-gray-600">#</th>
                      <th className="text-left px-4 py-2 font-medium text-gray-600">Product</th>
                      <th className="text-right px-4 py-2 font-medium text-gray-600">Qty Sold</th>
                      <th className="text-right px-4 py-2 font-medium text-gray-600">Revenue</th>
                      <th className="text-right px-4 py-2 font-medium text-gray-600">Profit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bestSellers.map((p, i) => (
                      <tr key={i} className="border-b border-gray-50">
                        <td className="px-4 py-2.5">
                          <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center justify-center">
                            {i + 1}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 font-medium text-gray-800">{p.name}</td>
                        <td className="px-4 py-2.5 text-right">{p.qty}</td>
                        <td className="px-4 py-2.5 text-right font-semibold">{sym}{p.revenue.toLocaleString()}</td>
                        <td className="px-4 py-2.5 text-right font-semibold text-green-600">{sym}{p.profit.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
  const colorMap: Record<string, string> = {
    emerald: 'bg-emerald-50 border-emerald-100',
    blue: 'bg-blue-50 border-blue-100',
    amber: 'bg-amber-50 border-amber-100',
    red: 'bg-red-50 border-red-100',
    violet: 'bg-violet-50 border-violet-100',
  };
  return (
    <div className={`rounded-xl border p-4 ${colorMap[color] || colorMap.emerald}`}>
      <p className="text-xs text-gray-500 font-medium mb-1">{label}</p>
      <p className="text-xl font-bold text-gray-900">{value}</p>
      <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
    </div>
  );
}
