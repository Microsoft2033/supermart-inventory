import { useState } from 'react';
import { useStore } from '../store';
import Modal from '../components/Modal';
import { Plus, Search, Eye, Trash2 } from 'lucide-react';
import type { PurchaseItem } from '../types';

export default function Purchases() {
  const { purchases, addPurchase, suppliers, products, settings } = useStore();
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showDetail, setShowDetail] = useState<string | null>(null);
  const sym = settings.currencySymbol;

  const [form, setForm] = useState({
    supplierId: suppliers[0]?.id || '',
    notes: '',
    status: 'received' as 'pending' | 'received',
  });
  const [items, setItems] = useState<PurchaseItem[]>([]);
  const [itemForm, setItemForm] = useState({ productId: '', quantity: 0, unitCost: 0 });

  const filtered = purchases.filter(p =>
    p.reference.toLowerCase().includes(search.toLowerCase()) ||
    p.supplierName.toLowerCase().includes(search.toLowerCase())
  ).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const addItem = () => {
    const product = products.find(p => p.id === itemForm.productId);
    if (!product || itemForm.quantity <= 0) return;
    setItems([...items, {
      productId: product.id,
      productName: product.name,
      quantity: itemForm.quantity,
      unitCost: itemForm.unitCost || product.costPrice,
      total: itemForm.quantity * (itemForm.unitCost || product.costPrice),
    }]);
    setItemForm({ productId: '', quantity: 0, unitCost: 0 });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    const supplier = suppliers.find(s => s.id === form.supplierId);
    addPurchase({
      supplierId: form.supplierId,
      supplierName: supplier?.name || '',
      items,
      totalAmount: items.reduce((sum, i) => sum + i.total, 0),
      status: form.status,
      notes: form.notes,
    });
    setShowModal(false);
    setItems([]);
    setForm({ supplierId: suppliers[0]?.id || '', notes: '', status: 'received' });
  };

  const selectedPurchase = showDetail ? purchases.find(p => p.id === showDetail) : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Purchase Orders</h2>
          <p className="text-sm text-gray-500">{purchases.length} total orders</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700">
          <Plus size={16} /> New Purchase
        </button>
      </div>

      <div className="relative max-w-md">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input type="text" placeholder="Search purchases..." value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Reference</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Supplier</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Items</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Total</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="px-4 py-3 font-mono text-blue-600 font-medium">{p.reference}</td>
                  <td className="px-4 py-3 text-gray-700">{p.supplierName}</td>
                  <td className="px-4 py-3 text-center text-gray-500">{p.items.length}</td>
                  <td className="px-4 py-3 text-right font-semibold text-gray-800">{sym}{p.totalAmount.toLocaleString()}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize
                      ${p.status === 'received' ? 'bg-green-100 text-green-700' :
                        p.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                        'bg-blue-100 text-blue-700'}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{p.createdAt}</td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => setShowDetail(p.id)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-400">No purchases found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="New Purchase Order" size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Supplier *</label>
              <select required value={form.supplierId} onChange={e => setForm({ ...form, supplierId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
                <option value="received">Received</option>
                <option value="pending">Pending</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
          </div>

          <div className="bg-gray-50 rounded-lg p-4 space-y-3">
            <h4 className="text-sm font-semibold text-gray-700">Add Items</h4>
            <div className="flex gap-2 items-end">
              <div className="flex-1">
                <label className="block text-xs text-gray-500 mb-1">Product</label>
                <select value={itemForm.productId} onChange={e => {
                  const p = products.find(pr => pr.id === e.target.value);
                  setItemForm({ ...itemForm, productId: e.target.value, unitCost: p?.costPrice || 0 });
                }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none">
                  <option value="">Select product</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="w-24">
                <label className="block text-xs text-gray-500 mb-1">Qty</label>
                <input type="number" min="1" value={itemForm.quantity}
                  onChange={e => setItemForm({ ...itemForm, quantity: +e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" />
              </div>
              <div className="w-28">
                <label className="block text-xs text-gray-500 mb-1">Unit Cost</label>
                <input type="number" min="0" value={itemForm.unitCost}
                  onChange={e => setItemForm({ ...itemForm, unitCost: +e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" />
              </div>
              <button type="button" onClick={addItem}
                className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
                <Plus size={16} />
              </button>
            </div>

            {items.length > 0 && (
              <div className="space-y-2">
                {items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-2 bg-white rounded-lg">
                    <div>
                      <p className="text-sm font-medium">{item.productName}</p>
                      <p className="text-xs text-gray-400">{item.quantity} × {sym}{item.unitCost}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{sym}{item.total.toLocaleString()}</span>
                      <button type="button" onClick={() => setItems(items.filter((_, idx) => idx !== i))}
                        className="text-red-400 hover:text-red-600"><Trash2 size={14} /></button>
                    </div>
                  </div>
                ))}
                <div className="text-right font-bold text-sm pt-2 border-t">
                  Total: {sym}{items.reduce((sum, i) => sum + i.total, 0).toLocaleString()}
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={items.length === 0}
              className="px-6 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 disabled:opacity-50">
              Create Purchase
            </button>
          </div>
        </form>
      </Modal>

      
      <Modal isOpen={!!selectedPurchase} onClose={() => setShowDetail(null)} title={`Purchase - ${selectedPurchase?.reference}`} size="lg">
        {selectedPurchase && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">Supplier:</span> <span className="font-medium">{selectedPurchase.supplierName}</span></div>
              <div><span className="text-gray-500">Status:</span> <span className="font-medium capitalize">{selectedPurchase.status}</span></div>
              <div><span className="text-gray-500">Date:</span> <span className="font-medium">{selectedPurchase.createdAt}</span></div>
              <div><span className="text-gray-500">Notes:</span> <span className="font-medium">{selectedPurchase.notes || '-'}</span></div>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-3 py-2 font-medium text-gray-600">Product</th>
                  <th className="text-right px-3 py-2 font-medium text-gray-600">Qty</th>
                  <th className="text-right px-3 py-2 font-medium text-gray-600">Unit Cost</th>
                  <th className="text-right px-3 py-2 font-medium text-gray-600">Total</th>
                </tr>
              </thead>
              <tbody>
                {selectedPurchase.items.map((item, i) => (
                  <tr key={i} className="border-b border-gray-50">
                    <td className="px-3 py-2">{item.productName}</td>
                    <td className="px-3 py-2 text-right">{item.quantity}</td>
                    <td className="px-3 py-2 text-right">{sym}{item.unitCost.toLocaleString()}</td>
                    <td className="px-3 py-2 text-right font-medium">{sym}{item.total.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="text-right font-bold text-lg">Total: {sym}{selectedPurchase.totalAmount.toLocaleString()}</div>
          </div>
        )}
      </Modal>
    </div>
  );
}
