import { useState } from 'react';
import { useStore } from '../store';
import { Save, Store, DollarSign, Receipt, Database, CheckCircle } from 'lucide-react';

export default function Settings() {
  const { settings, updateSettings } = useStore();
  const [form, setForm] = useState({ ...settings });
  const [saved, setSaved] = useState(false);
  const [activeSection, setActiveSection] = useState('store');

  const handleSave = () => {
    updateSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const sections = [
    { id: 'store', label: 'Store Information', icon: <Store size={18} /> },
    { id: 'tax', label: 'Tax & Currency', icon: <DollarSign size={18} /> },
    { id: 'receipt', label: 'Receipt Settings', icon: <Receipt size={18} /> },
    { id: 'system', label: 'System', icon: <Database size={18} /> },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">System Settings</h2>
          <p className="text-sm text-gray-500">Configure your store preferences</p>
        </div>
        <button onClick={handleSave}
          className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors">
          {saved ? <CheckCircle size={16} /> : <Save size={16} />}
          {saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>

      <div className="flex gap-5">
        
        <div className="w-56 flex-shrink-0">
          <nav className="space-y-1">
            {sections.map(s => (
              <button
                key={s.id}
                onClick={() => setActiveSection(s.id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors
                  ${activeSection === s.id ? 'bg-emerald-50 text-emerald-700' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                {s.icon} {s.label}
              </button>
            ))}
          </nav>
        </div>

        
        <div className="flex-1 bg-white rounded-xl border border-gray-200 p-6">
          {activeSection === 'store' && (
            <div className="space-y-5">
              <h3 className="text-lg font-semibold text-gray-800">Store Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Store Name</label>
                  <input value={form.storeName} onChange={e => setForm({ ...form, storeName: e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Store Phone</label>
                  <input value={form.storePhone} onChange={e => setForm({ ...form, storePhone: e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Store Address</label>
                  <input value={form.storeAddress} onChange={e => setForm({ ...form, storeAddress: e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Store Email</label>
                  <input type="email" value={form.storeEmail} onChange={e => setForm({ ...form, storeEmail: e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>
              </div>
            </div>
          )}

          {activeSection === 'tax' && (
            <div className="space-y-5">
              <h3 className="text-lg font-semibold text-gray-800">Tax & Currency Settings</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tax Rate (%)</label>
                  <input type="number" min="0" max="100" step="0.1" value={form.taxRate}
                    onChange={e => setForm({ ...form, taxRate: +e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
                  <p className="text-xs text-gray-400 mt-1">Applied to all sales automatically</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Currency Code</label>
                  <select value={form.currency} onChange={e => {
                    const symbols: Record<string, string> = { NGN: '₦', USD: '$', GBP: '£', EUR: '€', KES: 'KSh', GHS: 'GH₵' };
                    setForm({ ...form, currency: e.target.value, currencySymbol: symbols[e.target.value] || '$' });
                  }}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
                    <option value="NGN">NGN - Nigerian Naira (₦)</option>
                    <option value="USD">USD - US Dollar ($)</option>
                    <option value="GBP">GBP - British Pound (£)</option>
                    <option value="EUR">EUR - Euro (€)</option>
                    <option value="KES">KES - Kenyan Shilling (KSh)</option>
                    <option value="GHS">GHS - Ghanaian Cedi (GH₵)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Currency Symbol</label>
                  <input value={form.currencySymbol} onChange={e => setForm({ ...form, currencySymbol: e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>
              </div>
            </div>
          )}

          {activeSection === 'receipt' && (
            <div className="space-y-5">
              <h3 className="text-lg font-semibold text-gray-800">Receipt Customization</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Receipt Footer Message</label>
                <textarea value={form.receiptFooter} onChange={e => setForm({ ...form, receiptFooter: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
                <p className="text-xs text-gray-400 mt-1">Shown at the bottom of every receipt</p>
              </div>

              
              <div className="bg-gray-50 rounded-lg p-6">
                <h4 className="text-sm font-medium text-gray-600 mb-3">Receipt Preview</h4>
                <div className="bg-white border border-gray-200 rounded-lg p-4 max-w-xs mx-auto text-center">
                  <p className="font-bold">{form.storeName}</p>
                  <p className="text-xs text-gray-500">{form.storeAddress}</p>
                  <p className="text-xs text-gray-500">{form.storePhone}</p>
                  <div className="border-t border-dashed border-gray-300 my-3" />
                  <div className="text-xs text-left space-y-1">
                    <div className="flex justify-between"><span>Sample Item × 2</span><span>{form.currencySymbol}400</span></div>
                    <div className="flex justify-between"><span>Another Item × 1</span><span>{form.currencySymbol}250</span></div>
                  </div>
                  <div className="border-t border-dashed border-gray-300 my-3" />
                  <div className="text-xs space-y-1">
                    <div className="flex justify-between"><span>Subtotal</span><span>{form.currencySymbol}650</span></div>
                    <div className="flex justify-between"><span>Tax ({form.taxRate}%)</span><span>{form.currencySymbol}{(650 * form.taxRate / 100).toFixed(2)}</span></div>
                    <div className="flex justify-between font-bold text-sm pt-1 border-t border-dashed border-gray-300">
                      <span>Total</span><span>{form.currencySymbol}{(650 + 650 * form.taxRate / 100).toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="border-t border-dashed border-gray-300 my-3" />
                  <p className="text-xs text-gray-500">{form.receiptFooter}</p>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'system' && (
            <div className="space-y-5">
              <h3 className="text-lg font-semibold text-gray-800">System Information</h3>
              <div className="bg-gray-50 rounded-lg p-5 space-y-3">
                <div className="flex justify-between py-2 border-b border-gray-200">
                  <span className="text-sm text-gray-600">Application</span>
                  <span className="text-sm font-medium text-gray-800">SuperMart IMS v1.0</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-200">
                  <span className="text-sm text-gray-600">Developer</span>
                  <span className="text-sm font-medium text-gray-800">Microsoft Tech</span>
                </div>
                
                
              </div>

              
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
