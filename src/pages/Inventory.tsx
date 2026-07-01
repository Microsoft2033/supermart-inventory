import { useState } from 'react';
import { useStore } from '../store';
import Modal from '../components/Modal';
import { ArrowDownToLine, ArrowUpFromLine, RefreshCw, Search, History } from 'lucide-react';
import type { Product } from '../types';

export default function Inventory() {
  const { products, stockMovements, addStockMovement, settings } = useStore();
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [movementType, setMovementType] = useState<'in' | 'out' | 'adjustment'>('in');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [qty, setQty] = useState(0);
  const [reason, setReason] = useState('');
  const [activeTab, setActiveTab] = useState<'stock' | 'history'>('stock');
  const sym = settings.currencySymbol;

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase())
  );

  const openMovement = (type: 'in' | 'out' | 'adjustment', product?: Product) => {
    setMovementType(type);
    setSelectedProduct(product || null);
    setQty(0);
    setReason('');
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || qty <= 0) return;

    let newQty = selectedProduct.quantity;
    if (movementType === 'in') newQty += qty;
    else if (movementType === 'out') newQty = Math.max(0, newQty - qty);
    else newQty = qty; 

    addStockMovement({
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      type: movementType,
      quantity: movementType === 'adjustment' ? Math.abs(qty - selectedProduct.quantity) : qty,
      previousQty: selectedProduct.quantity,
      newQty,
      reason: reason || `Manual ${movementType}`,
    });
    setShowModal(false);
  };

  const sortedMovements = [...stockMovements].sort((a, b) =>
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Inventory Management</h2>
          <p className="text-sm text-gray-500">Track and manage your stock levels</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => openMovement('in')}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors">
            <ArrowDownToLine size={16} /> Stock In
          </button>
          <button onClick={() => openMovement('out')}
            className="flex items-center gap-2 px-4 py-2.5 bg-amber-600 text-white rounded-lg text-sm font-medium hover:bg-amber-700 transition-colors">
            <ArrowUpFromLine size={16} /> Stock Out
          </button>
          <button onClick={() => openMovement('adjustment')}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
            <RefreshCw size={16} /> Adjust
          </button>
        </div>
      </div>

      
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        <button onClick={() => setActiveTab('stock')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'stock' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          Stock Levels
        </button>
        <button onClick={() => setActiveTab('history')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${activeTab === 'history' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          <History size={14} /> Movement History
        </button>
      </div>

      {activeTab === 'stock' ? (
        <>
          <div className="relative max-w-md">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
          </div>

          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Product</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">SKU</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600">In Stock</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600">Reorder Level</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600">Value (Cost)</th>
                    <th className="text-center px-4 py-3 font-medium text-gray-600">Status</th>
                    <th className="text-center px-4 py-3 font-medium text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(p => (
                    <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                      <td className="px-4 py-3 font-medium text-gray-800">{p.name}</td>
                      <td className="px-4 py-3 font-mono text-gray-600 text-xs">{p.sku}</td>
                      <td className="px-4 py-3 text-right font-bold text-gray-800">{p.quantity} {p.unit}</td>
                      <td className="px-4 py-3 text-right text-gray-500">{p.reorderLevel} {p.unit}</td>
                      <td className="px-4 py-3 text-right text-gray-600">{sym}{(p.costPrice * p.quantity).toLocaleString()}</td>
                      <td className="px-4 py-3 text-center">
                        {p.quantity === 0 ? (
                          <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">Out of Stock</span>
                        ) : p.quantity <= p.reorderLevel ? (
                          <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-medium">Low Stock</span>
                        ) : (
                          <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">Healthy</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button onClick={() => openMovement('in', p)} className="p-1.5 text-emerald-500 hover:bg-emerald-50 rounded-lg text-xs font-medium" title="Stock In">
                            <ArrowDownToLine size={16} />
                          </button>
                          <button onClick={() => openMovement('out', p)} className="p-1.5 text-amber-500 hover:bg-amber-50 rounded-lg text-xs font-medium" title="Stock Out">
                            <ArrowUpFromLine size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Product</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-600">Type</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Qty</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Before</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">After</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Reason</th>
                </tr>
              </thead>
              <tbody>
                {sortedMovements.map(m => (
                  <tr key={m.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                    <td className="px-4 py-3 text-gray-500">{m.createdAt}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">{m.productName}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize
                        ${m.type === 'in' ? 'bg-green-100 text-green-700' :
                          m.type === 'out' ? 'bg-red-100 text-red-700' :
                          'bg-blue-100 text-blue-700'}`}>
                        {m.type === 'in' ? 'Stock In' : m.type === 'out' ? 'Stock Out' : 'Adjustment'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">{m.quantity}</td>
                    <td className="px-4 py-3 text-right text-gray-500">{m.previousQty}</td>
                    <td className="px-4 py-3 text-right text-gray-800 font-medium">{m.newQty}</td>
                    <td className="px-4 py-3 text-gray-500">{m.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      
      <Modal isOpen={showModal} onClose={() => setShowModal(false)}
        title={`Stock ${movementType === 'in' ? 'In' : movementType === 'out' ? 'Out' : 'Adjustment'}`}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Product *</label>
            <select
              required
              value={selectedProduct?.id || ''}
              onChange={e => setSelectedProduct(products.find(p => p.id === e.target.value) || null)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            >
              <option value="">Select product</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>{p.name} (Current: {p.quantity})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {movementType === 'adjustment' ? 'New Quantity *' : 'Quantity *'}
            </label>
            <input type="number" required min={movementType === 'adjustment' ? 0 : 1} value={qty}
              onChange={e => setQty(+e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
            <input value={reason} onChange={e => setReason(e.target.value)}
              placeholder="e.g., Damaged goods, Recount, etc."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
          </div>
          {selectedProduct && (
            <div className="bg-gray-50 rounded-lg p-3 text-sm">
              <p className="text-gray-500">Current stock: <strong className="text-gray-800">{selectedProduct.quantity} {selectedProduct.unit}</strong></p>
              {qty > 0 && (
                <p className="text-gray-500 mt-1">After {movementType}: <strong className="text-emerald-600">
                  {movementType === 'in' ? selectedProduct.quantity + qty :
                   movementType === 'out' ? Math.max(0, selectedProduct.quantity - qty) :
                   qty} {selectedProduct.unit}
                </strong></p>
              )}
            </div>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
            <button type="submit"
              className={`px-6 py-2 text-white rounded-lg text-sm font-medium
                ${movementType === 'in' ? 'bg-emerald-600 hover:bg-emerald-700' :
                  movementType === 'out' ? 'bg-amber-600 hover:bg-amber-700' :
                  'bg-blue-600 hover:bg-blue-700'}`}>
              Confirm {movementType === 'in' ? 'Stock In' : movementType === 'out' ? 'Stock Out' : 'Adjustment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
