import { useState, useRef, useEffect, useCallback } from 'react';
import { useStore } from '../store';
import {
  Search, Plus, Minus, Trash2, ShoppingBag, CreditCard,
  Banknote, ArrowRightLeft, Printer, X, Check, ScanBarcode, Volume2, VolumeX
} from 'lucide-react';
import printReceipt from '../utils/printReceipt';

export default function POS() {
  const {
    products, cart, addToCart, removeFromCart, updateCartItemQty,
    clearCart, addSale, currentUser,
    customers, settings
  } = useStore();
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState('cust-1');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'transfer'>('cash');
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastSale, setLastSale] = useState<any>(null);
  const [saleDiscount, setSaleDiscount] = useState(0);
  const [scannerActive, setScannerActive] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [lastScannedProduct, setLastScannedProduct] = useState<string | null>(null);
  const [scanFeedback, setScanFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  
  const [lastAddedProduct, setLastAddedProduct] = useState<string | null>(null);

  const receiptRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const cartEndRef = useRef<HTMLDivElement>(null);
  const barcodeBufferRef = useRef<string>('');
  const lastKeyTimeRef = useRef<number>(0);
  const sym = settings.currencySymbol;

  // Barcode scanner detection
  // Scanners typically input characters very fast (< 50ms between keystrokes) and end with Enter
  const BARCODE_SCAN_THRESHOLD = 50; // milliseconds between keystrokes
  const BARCODE_MIN_LENGTH = 3; // minimum barcode length

  // Play beep sound for scan feedback
  const playBeep = useCallback((success: boolean) => {
    if (!soundEnabled) return;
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
      oscillator.stop(audioContext.currentTime + (success ? 0.1 : 0.3));
    } catch (e) {
      // Audio not supported
    }
  }, [soundEnabled]);

  // Wrapper: adds product to cart, tracks it, and scrolls into view
  const handleAddToCart = useCallback((product: typeof products[0]) => {
    addToCart(product);
    setLastAddedProduct(product.id);
    setLastScannedProduct(product.id);
    setTimeout(() => {
      setLastScannedProduct(null);
    }, 500);
    setTimeout(() => {
      cartEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 50);
  }, [addToCart]);

  // Handle barcode scan
  const handleBarcodeScan = useCallback((barcode: string) => {
    const trimmedBarcode = barcode.trim();
    if (trimmedBarcode.length < BARCODE_MIN_LENGTH) return;

    // Find product by barcode, SKU, or partial match
    const product = products.find(p => 
      p.barcode === trimmedBarcode || 
      p.sku.toLowerCase() === trimmedBarcode.toLowerCase() ||
      p.barcode.includes(trimmedBarcode)
    );

    if (product) {
      if (product.quantity <= 0) {
        playBeep(false);
        setScanFeedback({ type: 'error', message: `${product.name} is out of stock!` });
      } else {
        const inCart = cart.find(i => i.productId === product.id);
        if (inCart && inCart.quantity >= product.quantity) {
          playBeep(false);
          setScanFeedback({ type: 'error', message: `Max quantity reached for ${product.name}` });
        } else {
          handleAddToCart(product);
          playBeep(true);
          setScanFeedback({ type: 'success', message: `Added: ${product.name}` });
        }
      }
    } else {
      playBeep(false);
      setScanFeedback({ type: 'error', message: `Product not found: ${trimmedBarcode}` });
    }

    // Clear feedback after 2 seconds
    setTimeout(() => setScanFeedback(null), 2000);
  }, [products, cart, handleAddToCart, playBeep]);

  // Global keyboard listener for barcode scanner
  useEffect(() => {
    if (!scannerActive) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const currentTime = Date.now();
      const timeDiff = currentTime - lastKeyTimeRef.current;
      
      // If Enter is pressed and we have a buffer
      if (e.key === 'Enter' && barcodeBufferRef.current.length >= BARCODE_MIN_LENGTH) {
        e.preventDefault();
        handleBarcodeScan(barcodeBufferRef.current);
        barcodeBufferRef.current = '';
        return;
      }

      // If typing is slow, it's manual input - clear buffer
      if (timeDiff > 100 && barcodeBufferRef.current.length > 0) {
        barcodeBufferRef.current = '';
      }

      // Add character to buffer if it's alphanumeric
      if (e.key.length === 1 && /[a-zA-Z0-9\-]/.test(e.key)) {
        // Only capture if typing is fast (scanner) or buffer is empty
        if (timeDiff < BARCODE_SCAN_THRESHOLD || barcodeBufferRef.current.length === 0) {
          barcodeBufferRef.current += e.key;
        }
      }

      lastKeyTimeRef.current = currentTime;
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [scannerActive, handleBarcodeScan]);

  // Manual barcode/SKU search
  const handleManualSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && search.trim()) {
      e.preventDefault();
      
      // Try exact match first (barcode or SKU)
      let product = products.find(p => 
        p.barcode === search.trim() || 
        p.sku.toLowerCase() === search.trim().toLowerCase()
      );
      
      // If no exact match, try partial barcode match
      if (!product) {
        product = products.find(p => p.barcode.includes(search.trim()));
      }

      if (product) {
        if (product.quantity <= 0) {
          setScanFeedback({ type: 'error', message: `${product.name} is out of stock!` });
          playBeep(false);
        } else {
          const inCart = cart.find(i => i.productId === product!.id);
          if (inCart && inCart.quantity >= product.quantity) {
            setScanFeedback({ type: 'error', message: `Max quantity reached for ${product.name}` });
            playBeep(false);
          } else {
            handleAddToCart(product);
            playBeep(true);
            setScanFeedback({ type: 'success', message: `Added: ${product.name}` });
            setSearch('');
          }
        }
        setTimeout(() => setScanFeedback(null), 2000);
      }
    }
  };

  const availableProducts = products.filter(p =>
    p.quantity > 0 && (
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode.includes(search) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
    )
  );

  const subtotal = cart.reduce((sum, i) => sum + i.total, 0);
  const tax = subtotal * (settings.taxRate / 100);
  const total = subtotal + tax - saleDiscount;

  // Auto-scroll cart to last added item when cart changes
  useEffect(() => {
    if (lastAddedProduct && cartEndRef.current) {
      cartEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [cart, lastAddedProduct]);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    const customer = customers.find(c => c.id === selectedCustomer);

    const saleData = {
      items: cart,
      subtotal,
      tax,
      discount: saleDiscount,
      total,
      paymentMethod,
      customerId: selectedCustomer,
      customerName: customer?.name || 'Walk-in Customer',
      cashierId: currentUser.id,
      cashierName: currentUser.name,
    };

    addSale(saleData);
    setLastSale({ ...saleData, createdAt: new Date().toISOString().split('T')[0] });
    setShowReceipt(true);
    clearCart();
    setSaleDiscount(0);
    setLastAddedProduct(null);
  };

  return (
    <div className="flex gap-5 h-[calc(100vh-8rem)]">
      {/* Product Search & Grid */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Scanner Status & Search */}
        <div className="mb-4 space-y-3">
          {/* Scanner Controls */}
          <div className="flex items-center justify-between bg-slate-800 rounded-xl px-4 py-3">
            <div className="flex items-center gap-3">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium
                ${scannerActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-600/20 text-gray-400'}`}>
                <ScanBarcode size={18} className={scannerActive ? 'animate-pulse' : ''} />
                {scannerActive ? 'Scanner Active' : 'Scanner Off'}
              </div>
              <button
                onClick={() => setScannerActive(!scannerActive)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors
                  ${scannerActive ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30' : 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'}`}
              >
                {scannerActive ? 'Disable' : 'Enable'}
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={`p-2 rounded-lg transition-colors ${soundEnabled ? 'text-emerald-400 hover:bg-emerald-500/20' : 'text-gray-400 hover:bg-gray-600/20'}`}
                title={soundEnabled ? 'Sound On' : 'Sound Off'}
              >
                {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
              </button>
              <span className="text-xs text-gray-400">
                Scan barcode or type & press Enter
              </span>
            </div>
          </div>

          {/* Scan Feedback */}
          {scanFeedback && (
            <div className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium animate-pulse
              ${scanFeedback.type === 'success' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' : 'bg-red-100 text-red-700 border border-red-200'}`}>
              {scanFeedback.type === 'success' ? <Check size={18} /> : <X size={18} />}
              {scanFeedback.message}
            </div>
          )}

          {/* Search Input */}
          <div className="relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search by product name, barcode, or SKU... (Press Enter to add)"
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={handleManualSearch}
              className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Product List */}
        <div className="flex-1 overflow-auto bg-white rounded-xl border border-gray-200">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200 sticky top-0 z-10">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Product</th>
                <th className="text-left px-3 py-3 font-medium text-gray-600">SKU</th>
                <th className="text-left px-3 py-3 font-medium text-gray-600 hidden lg:table-cell">Barcode</th>
                <th className="text-left px-3 py-3 font-medium text-gray-600">Category</th>
                <th className="text-right px-3 py-3 font-medium text-gray-600">Price</th>
                <th className="text-right px-3 py-3 font-medium text-gray-600">Stock</th>
                <th className="text-center px-3 py-3 font-medium text-gray-600 w-20">Add</th>
              </tr>
            </thead>
            <tbody>
              {availableProducts.map(p => {
                const inCart = cart.find(i => i.productId === p.id);
                const isJustScanned = lastScannedProduct === p.id;
                const atMax = !!(inCart && inCart.quantity >= p.quantity);
                return (
                  <tr
                    key={p.id}
                    onClick={() => {
                      if (atMax) return;
                      handleAddToCart(p);
                      playBeep(true);
                    }}
                    className={`border-b border-gray-50 cursor-pointer transition-colors
                      ${isJustScanned ? 'bg-emerald-100 ring-1 ring-inset ring-emerald-400' :
                        inCart ? 'bg-emerald-50' : 'hover:bg-gray-50'}`}
                  >
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0
                          ${inCart ? 'bg-emerald-200 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                          {inCart ? (
                            <span className="text-xs font-bold">{inCart.quantity}</span>
                          ) : (
                            <ShoppingBag size={14} />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-800 truncate">{p.name}</p>
                          <p className="text-xs text-gray-400 truncate">{p.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="font-mono text-xs text-gray-500">{p.sku}</span>
                    </td>
                    <td className="px-3 py-2.5 hidden lg:table-cell">
                      <span className="font-mono text-xs text-gray-400 flex items-center gap-1">
                        <ScanBarcode size={11} className="flex-shrink-0" /> {p.barcode}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">{p.category}</span>
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <span className="font-semibold text-emerald-600">{sym}{p.sellingPrice.toLocaleString()}</span>
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <span className={`text-xs font-medium px-1.5 py-0.5 rounded
                        ${p.quantity <= p.reorderLevel ? 'bg-amber-100 text-amber-700' : 'text-gray-600'}`}>
                        {p.quantity} {p.unit}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (atMax) return;
                          handleAddToCart(p);
                          playBeep(true);
                        }}
                        disabled={atMax}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors
                          ${atMax ? 'bg-gray-100 text-gray-300 cursor-not-allowed' : 'bg-emerald-600 text-white hover:bg-emerald-700'}`}
                      >
                        <Plus size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {availableProducts.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-16 text-center text-gray-400">
                    <ShoppingBag size={40} className="mx-auto mb-2 opacity-30" />
                    <p>No products found</p>
                    <p className="text-sm mt-1">Try searching by name, barcode, or SKU</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cart */}
      <div className="w-96 bg-white rounded-xl border border-gray-200 flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">Current Sale</h3>
            {cart.length > 0 && (
              <button onClick={clearCart} className="text-xs text-red-500 hover:text-red-700 font-medium">
                Clear All
              </button>
            )}
          </div>
          <select value={selectedCustomer} onChange={e => setSelectedCustomer(e.target.value)}
            className="w-full mt-2 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
            {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-auto p-4 space-y-2" style={{ scrollBehavior: 'smooth' }}>
          {cart.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <ScanBarcode size={40} className="mx-auto mb-2 opacity-30" />
              <p className="text-sm">Cart is empty</p>
              <p className="text-xs mt-1">Scan a barcode or search to add products</p>
            </div>
          ) : (
            <>
              {cart.map((item, index) => {
                const product = products.find(p => p.id === item.productId);
                const isActive = lastAddedProduct === item.productId;
                const isLast = index === cart.length - 1;
                return (
                  <div
                    key={item.productId}
                    ref={isLast ? cartEndRef : undefined}
                    className={`flex gap-3 p-3 rounded-xl border-2 transition-all
                      ${isActive
                        ? 'bg-emerald-50 border-emerald-400 shadow-md shadow-emerald-100'
                        : 'bg-gray-50 border-transparent'}`}
                  >
                    {/* Active indicator */}
                    <div className={`w-1 self-stretch rounded-full flex-shrink-0
                      ${isActive ? 'bg-emerald-500' : 'bg-transparent'}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className={`text-sm font-medium truncate ${isActive ? 'text-emerald-800' : 'text-gray-800'}`}>{item.productName}</p>
                        {isActive && (
                          <span className="flex-shrink-0 px-1.5 py-0.5 bg-emerald-500 text-white text-[9px] font-bold rounded uppercase tracking-wider">
                            Latest
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">{sym}{item.unitPrice.toLocaleString()} × {item.quantity}</p>
                      {item.discount > 0 && (
                        <p className="text-xs text-red-500">-{sym}{item.discount.toLocaleString()} discount</p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <p className={`text-sm font-bold ${isActive ? 'text-emerald-700' : 'text-gray-800'}`}>{sym}{item.total.toLocaleString()}</p>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => item.quantity > 1 ? updateCartItemQty(item.productId, item.quantity - 1) : removeFromCart(item.productId)}
                          className="w-7 h-7 flex items-center justify-center rounded-md bg-white border border-gray-200 text-gray-500 hover:bg-red-50 hover:text-red-500 hover:border-red-200">
                          {item.quantity === 1 ? <Trash2 size={12} /> : <Minus size={12} />}
                        </button>
                        <span className={`w-8 text-center text-sm font-bold ${isActive ? 'text-emerald-700' : 'text-gray-700'}`}>{item.quantity}</span>
                        <button
                          onClick={() => {
                            if (product && item.quantity < product.quantity) {
                              updateCartItemQty(item.productId, item.quantity + 1);
                            }
                          }}
                          className="w-7 h-7 flex items-center justify-center rounded-md bg-white border border-gray-200 text-gray-500 hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200">
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* Totals & Checkout */}
        {cart.length > 0 && (
          <div className="p-4 border-t border-gray-100 space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal</span>
                <span>{sym}{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Tax ({settings.taxRate}%)</span>
                <span>{sym}{tax.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-gray-500">
                <span>Discount</span>
                <input
                  type="number"
                  min="0"
                  value={saleDiscount}
                  onChange={e => setSaleDiscount(+e.target.value)}
                  className="w-24 text-right px-2 py-1 border border-gray-200 rounded text-sm outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t border-gray-200">
                <span>Total</span>
                <span>{sym}{total.toLocaleString()}</span>
              </div>
            </div>

            {/* Payment Method */}
            <div className="grid grid-cols-3 gap-2">
              {([
                { method: 'cash' as const, icon: <Banknote size={16} />, label: 'Cash' },
                { method: 'card' as const, icon: <CreditCard size={16} />, label: 'Card' },
                { method: 'transfer' as const, icon: <ArrowRightLeft size={16} />, label: 'Transfer' },
              ]).map(({ method, icon, label }) => (
                <button
                  key={method}
                  onClick={() => setPaymentMethod(method)}
                  className={`flex flex-col items-center gap-1 py-2 rounded-lg text-xs font-medium border transition-colors
                    ${paymentMethod === method
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                      : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'}`}
                >
                  {icon}
                  {label}
                </button>
              ))}
            </div>

            <button
              onClick={handleCheckout}
              className="w-full py-3 bg-emerald-600 text-white rounded-xl font-semibold text-sm hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
            >
              <Check size={18} />
              Complete Sale • {sym}{total.toLocaleString()}
            </button>
          </div>
        )}
      </div>

      
      {showReceipt && lastSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowReceipt(false)} />
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-sm max-h-[90vh] flex flex-col">
            
            <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-gray-100 flex-shrink-0">
              <h3 className="text-sm font-semibold text-gray-800">Receipt Preview</h3>
              <button onClick={() => setShowReceipt(false)}
                className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <div className="text-center mb-4">
                <h3 className="text-lg font-bold">{settings.storeName}</h3>
                <p className="text-xs text-gray-500">{settings.storeAddress}</p>
                <p className="text-xs text-gray-500">{settings.storePhone}</p>
                <div className="border-t border-dashed border-gray-300 mt-3 pt-3">
                  <p className="text-xs text-gray-500">Date: {lastSale.createdAt}</p>
                  <p className="text-xs text-gray-500">Cashier: {lastSale.cashierName}</p>
                  <p className="text-xs text-gray-500">Customer: {lastSale.customerName}</p>
                </div>
              </div>
              <div className="border-t border-dashed border-gray-300 py-3 space-y-2">
                {lastSale.items.map((item: any, i: number) => (
                  <div key={i} className="flex justify-between text-xs">
                    <div>
                      <p className="font-medium">{item.productName}</p>
                      <p className="text-gray-400">{item.quantity} × {sym}{item.unitPrice}</p>
                    </div>
                    <span className="font-medium">{sym}{item.total.toLocaleString()}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-dashed border-gray-300 pt-3 space-y-1">
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Subtotal</span><span>{sym}{lastSale.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Tax ({settings.taxRate}%)</span><span>{sym}{lastSale.tax.toLocaleString()}</span>
                </div>
                {lastSale.discount > 0 && (
                  <div className="flex justify-between text-xs text-red-500">
                    <span>Discount</span><span>-{sym}{lastSale.discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-bold pt-1 border-t border-dashed border-gray-300">
                  <span>Total</span><span>{sym}{lastSale.total.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-xs text-gray-500 capitalize">
                  <span>Payment</span><span>{lastSale.paymentMethod}</span>
                </div>
              </div>
              <div className="text-center mt-4 pt-3 border-t border-dashed border-gray-300">
                <p className="text-xs text-gray-500">{settings.receiptFooter}</p>
              </div>
            </div>
            
            <div ref={receiptRef} className="hidden">
              <div className="header">
                <div className="store-name">{settings.storeName}</div>
                <div className="store-info">{settings.storeAddress}</div>
                <div className="store-info">{settings.storePhone}</div>
                {settings.storeEmail && <div className="store-info">{settings.storeEmail}</div>}
              </div>
              <div className="divider"></div>
              <div className="meta">
                <div>Date: {lastSale.createdAt}</div>
                <div>Cashier: {lastSale.cashierName}</div>
                <div>Customer: {lastSale.customerName}</div>
                <div>Payment: {lastSale.paymentMethod.charAt(0).toUpperCase() + lastSale.paymentMethod.slice(1)}</div>
              </div>
              <div className="divider"></div>
              <div className="items">
                {lastSale.items.map((item: any, i: number) => (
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
                  <span>{sym}{lastSale.subtotal.toLocaleString()}</span>
                </div>
                <div className="total-row">
                  <span>Tax ({settings.taxRate}%)</span>
                  <span>{sym}{lastSale.tax.toLocaleString()}</span>
                </div>
                {lastSale.discount > 0 && (
                  <div className="total-row discount">
                    <span>Discount</span>
                    <span>-{sym}{lastSale.discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="total-row grand-total">
                  <span>TOTAL</span>
                  <span>{sym}{lastSale.total.toLocaleString()}</span>
                </div>
              </div>
              <div className="divider"></div>
              <div className="footer">{settings.receiptFooter}</div>
            </div>
            
            <div className="px-6 py-4 border-t border-gray-100 flex gap-2 flex-shrink-0">
              <button onClick={() => setShowReceipt(false)}
                className="flex-1 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
                Close
              </button>
              <button onClick={() => { if (receiptRef.current) printReceipt(receiptRef.current); }}
                className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 flex items-center justify-center gap-2">
                <Printer size={16} /> Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
