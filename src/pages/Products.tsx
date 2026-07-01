import { useState, useEffect, useRef, useCallback } from 'react';
import { useStore } from '../store';
import Modal from '../components/Modal';
import { Plus, Search, Edit, Trash2, Tag, Filter, ScanBarcode, RefreshCw, Check, X, Volume2 } from 'lucide-react';
import type { Product } from '../types';

export default function Products() {
  const { products, categories, addProduct, updateProduct, deleteProduct, addCategory, deleteCategory, settings, hasPermission } = useStore();
  const canAddEdit = hasPermission('add_edit_products');
  const canDelete = hasPermission('delete_products');
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showCatModal, setShowCatModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newCat, setNewCat] = useState({ name: '', description: '' });
  const [scanMode, setScanMode] = useState(false);
  const [scanFeedback, setScanFeedback] = useState<string | null>(null);
  const barcodeInputRef = useRef<HTMLInputElement>(null);
  const barcodeBufferRef = useRef<string>('');
  const lastKeyTimeRef = useRef<number>(0);
  const sym = settings.currencySymbol;

  const [form, setForm] = useState({
    name: '', category: categories[0]?.name || '', brand: '', costPrice: 0,
    sellingPrice: 0, quantity: 0, reorderLevel: 10, unit: 'pcs', description: '', expiryDate: '',
    barcode: '', sku: '',
  });

  const filtered = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode.includes(search);
    const matchCat = !filterCategory || p.category === filterCategory;
    return matchSearch && matchCat;
  });

  
  const generateBarcode = () => {
    const prefix = '890'; //
    const digits = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10)).join('');
    const base = prefix + digits;
    
    let sum = 0;
    for (let i = 0; i < 12; i++) {
      sum += parseInt(base[i]) * (i % 2 === 0 ? 1 : 3);
    }
    const checkDigit = (10 - (sum % 10)) % 10;
    return base + checkDigit;
  };

  
  const generateSKU = (category: string) => {
    const prefix = category.substring(0, 3).toUpperCase();
    return `${prefix}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
  };

  
  const playBeep = useCallback((success: boolean) => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      oscillator.frequency.value = success ? 1200 : 400;
      oscillator.type = 'sine';
      gainNode.gain.value = 0.1;
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.1);
    } catch (e) {}
  }, []);

  
  useEffect(() => {
    if (!scanMode || !showModal) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const currentTime = Date.now();
      const timeDiff = currentTime - lastKeyTimeRef.current;

      if (e.key === 'Enter' && barcodeBufferRef.current.length >= 3) {
        e.preventDefault();
        const scannedBarcode = barcodeBufferRef.current.trim();
        
        
        const existingProduct = products.find(p => p.barcode === scannedBarcode && p.id !== editingProduct?.id);
        if (existingProduct) {
          playBeep(false);
          setScanFeedback(`Barcode already used by: ${existingProduct.name}`);
          setTimeout(() => setScanFeedback(null), 3000);
        } else {
          playBeep(true);
          setForm(f => ({ ...f, barcode: scannedBarcode }));
          setScanFeedback(`Barcode captured: ${scannedBarcode}`);
          setScanMode(false);
          setTimeout(() => setScanFeedback(null), 2000);
        }
        barcodeBufferRef.current = '';
        return;
      }

      
      if (timeDiff > 100 && barcodeBufferRef.current.length > 0) {
        barcodeBufferRef.current = '';
      }

      
      if (e.key.length === 1 && /[a-zA-Z0-9\-]/.test(e.key)) {
        if (timeDiff < 50 || barcodeBufferRef.current.length === 0) {
          barcodeBufferRef.current += e.key;
        }
      }

      lastKeyTimeRef.current = currentTime;
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [scanMode, showModal, products, editingProduct, playBeep]);

  const openAdd = () => {
    setEditingProduct(null);
    const newBarcode = generateBarcode();
    const newSKU = generateSKU(categories[0]?.name || 'GEN');
    setForm({
      name: '', category: categories[0]?.name || '', brand: '', costPrice: 0,
      sellingPrice: 0, quantity: 0, reorderLevel: 10, unit: 'pcs', description: '', expiryDate: '',
      barcode: newBarcode, sku: newSKU,
    });
    setScanMode(false);
    setScanFeedback(null);
    setShowModal(true);
  };

  const openEdit = (p: Product) => {
    setEditingProduct(p);
    setForm({
      name: p.name, category: p.category, brand: p.brand, costPrice: p.costPrice,
      sellingPrice: p.sellingPrice, quantity: p.quantity, reorderLevel: p.reorderLevel,
      unit: p.unit, description: p.description, expiryDate: p.expiryDate || '',
      barcode: p.barcode, sku: p.sku,
    });
    setScanMode(false);
    setScanFeedback(null);
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    
    const existingProduct = products.find(p => p.barcode === form.barcode && p.id !== editingProduct?.id);
    if (existingProduct) {
      setScanFeedback(`Barcode already used by: ${existingProduct.name}`);
      playBeep(false);
      return;
    }

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        name: form.name,
        category: form.category,
        brand: form.brand,
        costPrice: form.costPrice,
        sellingPrice: form.sellingPrice,
        quantity: form.quantity,
        reorderLevel: form.reorderLevel,
        unit: form.unit,
        description: form.description,
        expiryDate: form.expiryDate,
        barcode: form.barcode,
        sku: form.sku,
      });
    } else {
      addProduct({
        name: form.name,
        category: form.category,
        brand: form.brand,
        costPrice: form.costPrice,
        sellingPrice: form.sellingPrice,
        quantity: form.quantity,
        reorderLevel: form.reorderLevel,
        unit: form.unit,
        description: form.description,
        expiryDate: form.expiryDate,
        barcode: form.barcode,
        sku: form.sku,
      });
    }
    setShowModal(false);
  };

  return (
    <div className="space-y-5">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Products</h2>
          <p className="text-sm text-gray-500">{products.length} total products</p>
        </div>
        <div className="flex gap-2">
          {canAddEdit && (
            <button onClick={() => setShowCatModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
              <Tag size={16} /> Categories
            </button>
          )}
          {canAddEdit && (
            <button onClick={openAdd}
              className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors">
              <Plus size={16} /> Add Product
            </button>
          )}
        </div>
      </div>

      
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search products by name, SKU, or barcode..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
          />
        </div>
        <div className="relative">
          <Filter size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
            className="pl-10 pr-8 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none appearance-none bg-white"
          >
            <option value="">All Categories</option>
            {categories.map(c => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Product</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">SKU</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Barcode</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Category</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Cost</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Price</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Stock</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-gray-800">{p.name}</p>
                      <p className="text-xs text-gray-400">{p.brand}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-gray-600 text-xs">{p.sku}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <ScanBarcode size={12} className="text-gray-400" />
                      <span className="font-mono text-gray-600 text-xs">{p.barcode}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-md text-xs">{p.category}</span>
                  </td>
                  <td className="px-4 py-3 text-right text-gray-600">{sym}{p.costPrice.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right font-semibold text-gray-800">{sym}{p.sellingPrice.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right font-semibold text-gray-800">{p.quantity} {p.unit}</td>
                  <td className="px-4 py-3 text-center">
                    {p.quantity === 0 ? (
                      <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">Out of Stock</span>
                    ) : p.quantity <= p.reorderLevel ? (
                      <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-medium">Low Stock</span>
                    ) : (
                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">In Stock</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {(canAddEdit || canDelete) ? (
                      <div className="flex items-center justify-center gap-1">
                        {canAddEdit && (
                          <button onClick={() => openEdit(p)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit product">
                            <Edit size={16} />
                          </button>
                        )}
                        {canDelete && (
                          <button onClick={() => deleteProduct(p.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete product">
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-gray-300 flex justify-center">—</span>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-gray-400">No products found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingProduct ? 'Edit Product' : 'Add New Product'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <ScanBarcode size={16} /> Product Identification
              </h4>
              {scanMode && (
                <div className="flex items-center gap-2 text-emerald-600 text-xs font-medium animate-pulse">
                  <Volume2 size={14} /> Listening for scanner...
                </div>
              )}
            </div>

            
            {scanFeedback && (
              <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm mb-3
                ${scanFeedback.includes('already') ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>
                {scanFeedback.includes('already') ? <X size={16} /> : <Check size={16} />}
                {scanFeedback}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Barcode *</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      ref={barcodeInputRef}
                      required
                      value={form.barcode}
                      onChange={e => setForm({ ...form, barcode: e.target.value })}
                      placeholder="Enter or scan barcode"
                      className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-mono
                        ${scanMode ? 'border-emerald-400 bg-emerald-50 ring-2 ring-emerald-200' : 'border-gray-300'}`}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setScanMode(!scanMode)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1
                      ${scanMode ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                    title="Scan barcode"
                  >
                    <ScanBarcode size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, barcode: generateBarcode() })}
                    className="px-3 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                    title="Generate random barcode"
                  >
                    <RefreshCw size={16} />
                  </button>
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  {scanMode ? 'Scan product barcode now...' : 'Click scan icon to capture from scanner'}
                </p>
              </div>

              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">SKU / Reference *</label>
                <div className="flex gap-2">
                  <input
                    required
                    value={form.sku}
                    onChange={e => setForm({ ...form, sku: e.target.value })}
                    placeholder="e.g., BEV-CC500"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, sku: generateSKU(form.category) })}
                    className="px-3 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                    title="Generate SKU"
                  >
                    <RefreshCw size={16} />
                  </button>
                </div>
                <p className="text-xs text-gray-400 mt-1">Unique reference number for the product</p>
              </div>
            </div>

            
            {scanMode && (
              <div className="mt-3 p-3 bg-emerald-100 rounded-lg border border-emerald-200">
                <p className="text-xs text-emerald-800 font-medium mb-1">📷 Scanner Ready</p>
                <ul className="text-xs text-emerald-700 space-y-0.5">
                  <li>• Point your barcode scanner at the product</li>
                  <li>• The barcode will be captured automatically</li>
                  <li>• Press ESC or click the scan button again to cancel</li>
                </ul>
              </div>
            )}
          </div>

          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
              <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
              <select required value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none">
                {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Brand</label>
              <input value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
              <select value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none">
                <option value="pcs">Pieces</option>
                <option value="bags">Bags</option>
                <option value="cartons">Cartons</option>
                <option value="kg">Kilograms</option>
                <option value="litres">Litres</option>
                <option value="packs">Packs</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cost Price *</label>
              <input type="number" required min="0" step="0.01" value={form.costPrice} onChange={e => setForm({ ...form, costPrice: +e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Selling Price *</label>
              <input type="number" required min="0" step="0.01" value={form.sellingPrice} onChange={e => setForm({ ...form, sellingPrice: +e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Initial Quantity</label>
              <input type="number" min="0" value={form.quantity} onChange={e => setForm({ ...form, quantity: +e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Reorder Level</label>
              <input type="number" min="0" value={form.reorderLevel} onChange={e => setForm({ ...form, reorderLevel: +e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
              <input type="date" value={form.expiryDate} onChange={e => setForm({ ...form, expiryDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
            <button type="submit"
              className="px-6 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700">
              {editingProduct ? 'Update Product' : 'Add Product'}
            </button>
          </div>
        </form>
      </Modal>

      
      <Modal isOpen={showCatModal} onClose={() => setShowCatModal(false)} title="Manage Categories">
        <div className="space-y-4">
          <div className="flex gap-2">
            <input placeholder="Category name" value={newCat.name} onChange={e => setNewCat({ ...newCat, name: e.target.value })}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
            <button onClick={() => {
              if (newCat.name) { addCategory(newCat); setNewCat({ name: '', description: '' }); }
            }} className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700">Add</button>
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {categories.map(c => (
              <div key={c.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-800">{c.name}</p>
                  <p className="text-xs text-gray-400">{c.description}</p>
                </div>
                <button onClick={() => deleteCategory(c.id)} className="text-red-400 hover:text-red-600">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
}
