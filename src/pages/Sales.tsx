import { useState, useRef } from 'react';
import { useStore } from '../store';
import Modal from '../components/Modal';
import { Search, Eye, Calendar, Printer } from 'lucide-react';
import type { Sale } from '../types';
import printReceipt from '../utils/printReceipt';

export default function Sales() {
  const { sales, settings } = useStore();
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const printRef = useRef<HTMLDivElement>(null);
  const sym = settings.currencySymbol;

  const filtered = sales.filter(s => {
    const matchSearch = s.receiptNo.toLowerCase().includes(search.toLowerCase()) ||
      (s.customerName || '').toLowerCase().includes(search.toLowerCase());
    const matchDate = !dateFilter || s.createdAt === dateFilter;
    return matchSearch && matchDate;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const totalSales = filtered.reduce((sum, s) => sum + s.total, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Sales History</h2>
          <p className="text-sm text-gray-500">{filtered.length} transactions • Total: {sym}{totalSales.toLocaleString()}</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search by receipt # or customer..." value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
        </div>
        <div className="relative">
          <Calendar size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="date" value={dateFilter} onChange={e => setDateFilter(e.target.value)}
            className="pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Receipt #</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Customer</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Items</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Payment</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Subtotal</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Tax</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Total</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="px-4 py-3 font-mono text-emerald-600 font-medium">{s.receiptNo}</td>
                  <td className="px-4 py-3 text-gray-700">{s.customerName || 'Walk-in'}</td>
                  <td className="px-4 py-3 text-center text-gray-500">{s.items.length}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize
                      ${s.paymentMethod === 'cash' ? 'bg-green-100 text-green-700' :
                        s.paymentMethod === 'card' ? 'bg-blue-100 text-blue-700' :
                        'bg-purple-100 text-purple-700'}`}>
                      {s.paymentMethod}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-gray-600">{sym}{s.subtotal.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right text-gray-500">{sym}{s.tax.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right font-semibold text-gray-800">{sym}{s.total.toLocaleString()}</td>
                  <td className="px-4 py-3 text-gray-500">{s.createdAt}</td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => setSelectedSale(s)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={9} className="px-4 py-12 text-center text-gray-400">No sales found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={!!selectedSale} onClose={() => setSelectedSale(null)} title={`Sale Details - ${selectedSale?.receiptNo}`} size="lg">
        {selectedSale && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">Customer:</span> <span className="font-medium">{selectedSale.customerName}</span></div>
              <div><span className="text-gray-500">Cashier:</span> <span className="font-medium">{selectedSale.cashierName}</span></div>
              <div><span className="text-gray-500">Payment:</span> <span className="font-medium capitalize">{selectedSale.paymentMethod}</span></div>
              <div><span className="text-gray-500">Date:</span> <span className="font-medium">{selectedSale.createdAt}</span></div>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-3 py-2 font-medium text-gray-600">Product</th>
                  <th className="text-right px-3 py-2 font-medium text-gray-600">Qty</th>
                  <th className="text-right px-3 py-2 font-medium text-gray-600">Price</th>
                  <th className="text-right px-3 py-2 font-medium text-gray-600">Total</th>
                </tr>
              </thead>
              <tbody>
                {selectedSale.items.map((item, i) => (
                  <tr key={i} className="border-b border-gray-50">
                    <td className="px-3 py-2 text-gray-800">{item.productName}</td>
                    <td className="px-3 py-2 text-right">{item.quantity}</td>
                    <td className="px-3 py-2 text-right">{sym}{item.unitPrice.toLocaleString()}</td>
                    <td className="px-3 py-2 text-right font-medium">{sym}{item.total.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="text-right text-sm space-y-1 pt-2 border-t">
              <p className="text-gray-500">Subtotal: {sym}{selectedSale.subtotal.toLocaleString()}</p>
              <p className="text-gray-500">Tax: {sym}{selectedSale.tax.toLocaleString()}</p>
              {selectedSale.discount > 0 && <p className="text-red-500">Discount: -{sym}{selectedSale.discount.toLocaleString()}</p>}
              <p className="text-lg font-bold text-gray-900">Total: {sym}{selectedSale.total.toLocaleString()}</p>
            </div>

            
            <div ref={printRef} className="hidden">
              <div className="header">
                <div className="store-name">{settings.storeName}</div>
                <div className="store-info">{settings.storeAddress}</div>
                <div className="store-info">{settings.storePhone}</div>
                {settings.storeEmail && <div className="store-info">{settings.storeEmail}</div>}
              </div>
              <div className="divider"></div>
              <div className="meta">
                <div>Receipt: {selectedSale.receiptNo}</div>
                <div>Date: {selectedSale.createdAt}</div>
                <div>Cashier: {selectedSale.cashierName}</div>
                <div>Customer: {selectedSale.customerName}</div>
                <div>Payment: {selectedSale.paymentMethod.charAt(0).toUpperCase() + selectedSale.paymentMethod.slice(1)}</div>
              </div>
              <div className="divider"></div>
              <div className="items">
                {selectedSale.items.map((item, i) => (
                  <div key={i} className="item">
                    <div className="item-name">{item.productName}</div>
                    <div className="item-row">
                      <span className="item-detail">{item.quantity} × {sym}{item.unitPrice.toLocaleString()}</span>
                      <span>{sym}{item.total.toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="divider"></div>
              <div className="totals">
                <div className="total-row">
                  <span>Subtotal</span>
                  <span>{sym}{selectedSale.subtotal.toLocaleString()}</span>
                </div>
                <div className="total-row">
                  <span>Tax ({settings.taxRate}%)</span>
                  <span>{sym}{selectedSale.tax.toLocaleString()}</span>
                </div>
                {selectedSale.discount > 0 && (
                  <div className="total-row discount">
                    <span>Discount</span>
                    <span>-{sym}{selectedSale.discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="total-row grand-total">
                  <span>TOTAL</span>
                  <span>{sym}{selectedSale.total.toLocaleString()}</span>
                </div>
              </div>
              <div className="divider"></div>
              <div className="footer">{settings.receiptFooter}</div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => { if (printRef.current) printReceipt(printRef.current); }}
                className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
              >
                <Printer size={16} /> Print Receipt
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
