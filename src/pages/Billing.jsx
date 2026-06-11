import React, { useState, useRef, useEffect } from 'react';
import {
  Search, Plus, Minus, Trash2, Receipt, Printer, X, ShoppingCart, Check, FileText,
  User, CreditCard, ScanBarcode
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Billing({ products, customers, onGenerateBill, onUpdateProductStock, onAddActivity, onAddStockHistory, settings }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [billGenerated, setBillGenerated] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerSearch, setCustomerSearch] = useState('');
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  const [paymentMode, setPaymentMode] = useState('cash');
  const [searchMode, setSearchMode] = useState('keyword');
  const searchRef = useRef(null);
  const customerDropdownRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (customerDropdownRef.current && !customerDropdownRef.current.contains(e.target)) {
        setShowCustomerDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) { setSearchResults([]); setSelectedIndex(-1); return; }
    const q = searchQuery.toLowerCase().trim();
    const results = products.filter((p) => {
      if (searchMode === 'barcode') return (p.barcode || '').toLowerCase().includes(q);
      return p.keyword.toLowerCase().includes(q) || p.name.toLowerCase().includes(q);
    }).slice(0, 8);
    setSearchResults(results);
    setSelectedIndex(results.length > 0 ? 0 : -1);
  }, [searchQuery, products, searchMode]);

  const handleSearchKeyDown = (e) => {
    if (searchResults.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < searchResults.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : searchResults.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < searchResults.length) {
        addToCart(searchResults[selectedIndex]);
      }
    }
  };

  const filteredCustomers = (customers || []).filter(c =>
    c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
    (c.mobile || '').includes(customerSearch)
  ).slice(0, 5);

  const addToCart = (product) => {
    if (product.stock <= 0) { toast.error('Out of stock'); return; }
    const existing = cart.find((item) => item.id === product.id);
    if (existing) {
      if (existing.quantity >= product.stock) { toast.error('Exceeds stock'); return; }
      setCart(cart.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
    setSearchQuery('');
    setSearchResults([]);
    setSelectedIndex(-1);
    toast.success(`${product.name} added`, { position: 'bottom-right' });
    searchRef.current?.focus();
  };

  const updateQuantity = (id, delta) => {
    setCart(cart.map((item) => {
      if (item.id !== id) return item;
      const newQty = item.quantity + delta;
      if (newQty <= 0) return null;
      const product = products.find((p) => p.id === id);
      if (product && newQty > product.stock) { toast.error('Exceeds stock'); return item; }
      return { ...item, quantity: newQty };
    }).filter(Boolean));
  };

  const removeItem = (id) => setCart(cart.filter((item) => item.id !== id));
  const clearCart = () => { setCart([]); setDiscount(0); setBillGenerated(null); setSelectedCustomer(null); setPaymentMode('cash'); };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const taxAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity * (item.tax || 0)) / 100, 0);
  const discountAmount = (subtotal * discount) / 100;
  const grandTotal = subtotal + taxAmount - discountAmount;

  const currencySymbol = settings?.currency === 'USD' ? '$' : settings?.currency === 'AED' ? 'د.إ' : '₹';

  const generateBill = () => {
    if (cart.length === 0) { toast.error('Cart is empty'); return; }
    const now = new Date();
    const prefix = settings?.invoicePrefix || 'BILL';
    const billNumber = `${prefix}-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${String(Math.floor(Math.random() * 999) + 1).padStart(3, '0')}`;

    const bill = {
      billNumber, date: now.toISOString(),
      customerId: selectedCustomer?.id || null, customerName: selectedCustomer?.name || 'Walk-in Customer',
      paymentStatus: paymentMode === 'credit' ? 'credit' : 'paid',
      paidAmount: paymentMode === 'credit' ? 0 : Math.round(grandTotal * 100) / 100,
      items: cart.map((item) => ({
        productId: item.id, name: item.name, keyword: item.keyword,
        quantity: item.quantity, unitPrice: item.price, tax: item.tax || 0,
        total: item.price * item.quantity,
      })),
      subtotal: Math.round(subtotal * 100) / 100, tax: Math.round(taxAmount * 100) / 100, discount: Math.round(discountAmount * 100) / 100, total: Math.round(grandTotal * 100) / 100,
    };

    cart.forEach((item) => {
      const newStock = item.stock - item.quantity;
      onUpdateProductStock(item.id, newStock);
      onAddStockHistory?.({ productId: item.id, productName: item.name, action: 'sold', previousStock: item.stock, newStock, timestamp: now.toISOString() });
    });

    onGenerateBill(bill);
    onAddActivity?.({ action: 'Bill Generated', module: 'Billing', details: billNumber, timestamp: now.toISOString() });
    setBillGenerated(bill);
    toast.success('Bill generated successfully!', { icon: '🧾' });
  };

  const printBill = () => {
    if (!billGenerated) return;
    const bName = settings?.businessName || 'Smart Billing System';
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html><head><title>${billGenerated.billNumber}</title><style>
        body { font-family: 'Segoe UI', sans-serif; padding: 30px; max-width: 420px; margin: 0 auto; color: #333; }
        h1 { text-align: center; font-size: 18px; margin-bottom: 4px; }
        .sub { text-align: center; font-size: 11px; color: #666; margin-bottom: 20px; }
        .info { font-size: 12px; margin-bottom: 12px; }
        table { width: 100%; border-collapse: collapse; margin: 12px 0; }
        th, td { padding: 7px 4px; text-align: left; font-size: 12px; border-bottom: 1px solid #eee; }
        th { font-weight: 600; border-bottom: 2px solid #333; }
        .summary div { display: flex; justify-content: space-between; padding: 3px 0; font-size: 12px; }
        .grand-total { font-size: 15px; font-weight: bold; border-top: 2px solid #333; padding-top: 8px; margin-top: 6px; }
        .footer { text-align: center; margin-top: 30px; font-size: 10px; color: #999; }
      </style></head><body>
      <h1>${bName}</h1>
      <div class="sub">${settings?.address || ''}<br>${settings?.phone || ''}</div>
      <div class="info"><strong>Bill:</strong> ${billGenerated.billNumber}<br><strong>Customer:</strong> ${billGenerated.customerName}</div>
      <table><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead><tbody>
      ${billGenerated.items.map((i) => `<tr><td>${i.name}</td><td>${i.quantity}</td><td>${currencySymbol}${i.unitPrice}</td><td>${currencySymbol}${i.total}</td></tr>`).join('')}
      </tbody></table>
      <div class="summary">
        <div><span>Subtotal</span><span>${currencySymbol}${billGenerated.subtotal}</span></div>
        <div><span>Tax</span><span>${currencySymbol}${billGenerated.tax}</span></div>
        <div class="grand-total"><span>Grand Total</span><span>${currencySymbol}${billGenerated.total}</span></div>
      </div>
      <div class="footer">Thank you for your purchase!</div></body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col lg:flex-row gap-6 animate-fadeIn">
      {/* Left: Search Area */}
      <div className="flex-1 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="page-title">Billing</h1>
            <p className="page-subtitle">Fast keyboard-optimized checkout</p>
          </div>
        </div>

        {/* Customer Selector */}
        <div className="bg-secondary rounded-xl border border-border p-3 flex items-center gap-3 shadow-sm relative" ref={customerDropdownRef}>
          <User size={18} className="text-text-muted flex-shrink-0 ml-1" />
          {selectedCustomer ? (
            <div className="flex items-center gap-2 flex-1 bg-primary-50 px-3 py-1.5 rounded-lg border border-primary/20">
              <span className="text-sm font-semibold text-primary">{selectedCustomer.name}</span>
              {selectedCustomer.mobile && <span className="text-xs text-primary/70">({selectedCustomer.mobile})</span>}
              <button onClick={() => setSelectedCustomer(null)} className="ml-auto text-primary hover:text-primary-hover"><X size={14} /></button>
            </div>
          ) : (
            <div className="flex-1 relative">
              <input type="text" placeholder="Select customer (optional)..." className="w-full text-sm bg-transparent outline-none placeholder:text-text-muted"
                value={customerSearch} onChange={(e) => { setCustomerSearch(e.target.value); setShowCustomerDropdown(true); }} onFocus={() => setShowCustomerDropdown(true)} />
              {showCustomerDropdown && customerSearch && filteredCustomers.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-3 bg-secondary rounded-xl shadow-lg border border-border z-30 overflow-hidden">
                  {filteredCustomers.map(c => (
                    <div key={c.id} onClick={() => { setSelectedCustomer(c); setCustomerSearch(''); setShowCustomerDropdown(false); }}
                      className="px-4 py-3 hover:bg-background-alt cursor-pointer flex items-center gap-3 text-sm transition-colors border-b border-border/50 last:border-0">
                      <div className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xs">{c.name.charAt(0)}</div>
                      <span className="font-semibold text-text-primary">{c.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Smart Search */}
        <div className="relative">
          <div className="relative flex items-center">
            <Search size={22} className="absolute left-4 text-text-muted" />
            <input ref={searchRef} type="text" placeholder={searchMode === 'barcode' ? 'Scan barcode...' : 'Start typing to search products... (Arrow keys to navigate, Enter to add)'}
              className="w-full bg-secondary border border-border text-text-primary text-base rounded-xl pl-12 pr-12 py-4 focus:outline-none focus:ring-2 focus:ring-primary shadow-sm transition-all"
              value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={handleSearchKeyDown} autoFocus />
            <button onClick={() => setSearchMode(searchMode === 'keyword' ? 'barcode' : 'keyword')} className={`absolute right-3 p-2 rounded-lg transition-colors ${searchMode === 'barcode' ? 'bg-primary-50 text-primary' : 'text-text-muted hover:bg-background-alt'}`} title="Toggle barcode mode"><ScanBarcode size={20} /></button>
          </div>

          {/* Search Results Dropdown */}
          {searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-secondary rounded-xl shadow-lg border border-border z-20 overflow-hidden">
              {searchResults.map((p, index) => (
                <div key={p.id} onClick={() => addToCart(p)}
                  className={`px-4 py-3 flex items-center justify-between cursor-pointer border-b border-border/50 last:border-0 transition-colors ${index === selectedIndex ? 'bg-primary-50' : 'hover:bg-background-alt'} ${p.stock <= 0 ? 'opacity-50' : ''}`}>
                  <div>
                    <p className={`font-semibold ${index === selectedIndex ? 'text-primary' : 'text-text-primary'}`}>{p.name}</p>
                    <div className="flex gap-2 mt-1">
                      <code className="text-[10px] bg-background-alt px-1.5 py-0.5 rounded text-text-muted">{p.keyword}</code>
                      <span className="text-[11px] text-text-secondary">Stock: {p.stock}</span>
                    </div>
                  </div>
                  <span className={`font-bold ${index === selectedIndex ? 'text-primary' : 'text-text-primary'}`}>{currencySymbol}{p.price}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cart List */}
        <div className="flex-1 bg-secondary rounded-xl border border-border overflow-hidden flex flex-col shadow-sm">
          <div className="bg-background-alt px-4 py-3 border-b border-border flex items-center justify-between">
            <h3 className="font-semibold text-text-primary flex items-center gap-2"><ShoppingCart size={16} className="text-primary" /> Current Cart</h3>
            {cart.length > 0 && <span className="text-xs font-semibold bg-primary text-white px-2 py-0.5 rounded-full">{cart.length} items</span>}
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-text-muted opacity-60">
                <ShoppingCart size={48} className="mb-4" />
                <p className="text-sm font-medium">Cart is empty</p>
                <p className="text-xs">Search and add products to start billing.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {cart.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 rounded-lg border border-border bg-background hover:border-primary/30 transition-colors">
                    <div className="flex-1 min-w-0 pr-4">
                      <h4 className="font-semibold text-text-primary text-sm truncate">{item.name}</h4>
                      <p className="text-xs text-text-secondary mt-0.5">{currencySymbol}{item.price} × {item.quantity} = <strong className="text-text-primary">{currencySymbol}{item.price * item.quantity}</strong></p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center bg-secondary border border-border rounded-lg overflow-hidden">
                        <button onClick={() => updateQuantity(item.id, -1)} className="px-2.5 py-1.5 hover:bg-background-alt transition-colors"><Minus size={14} /></button>
                        <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, 1)} className="px-2.5 py-1.5 hover:bg-background-alt transition-colors"><Plus size={14} /></button>
                      </div>
                      <button onClick={() => removeItem(item.id)} className="p-1.5 text-danger hover:bg-danger-light rounded-lg transition-colors"><Trash2 size={16} /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right: Floating Summary Cart */}
      <div className="w-full lg:w-[380px] flex-shrink-0">
        <div className="bg-secondary rounded-2xl border border-border shadow-lg p-5 sticky top-24">
          <h2 className="section-title text-xl mb-5 flex items-center gap-2"><FileText size={20} className="text-primary" /> Billing Summary</h2>

          <div className="flex bg-background-alt p-1 rounded-xl mb-5">
            <button onClick={() => setPaymentMode('cash')} className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${paymentMode === 'cash' ? 'bg-white shadow-sm text-primary' : 'text-text-secondary hover:text-text-primary'}`}>Cash</button>
            <button onClick={() => setPaymentMode('credit')} className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${paymentMode === 'credit' ? 'bg-danger text-white shadow-sm' : 'text-text-secondary hover:text-text-primary'}`}>Credit</button>
          </div>

          {paymentMode === 'credit' && !selectedCustomer && (
            <div className="bg-warning-light text-amber-800 text-xs px-3 py-2.5 rounded-lg mb-4 font-medium flex items-center gap-2 border border-warning/20">
              ⚠ Customer selection is required for credit.
            </div>
          )}

          <div className="space-y-3 pb-5 border-b border-border">
            <div className="flex justify-between text-sm"><span className="text-text-secondary">Subtotal</span><span className="font-semibold text-text-primary">{currencySymbol}{subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span></div>
            <div className="flex justify-between text-sm"><span className="text-text-secondary">Tax</span><span className="font-semibold text-text-primary">{currencySymbol}{taxAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span></div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-text-secondary">Discount (%)</span>
              <input type="number" min="0" max="100" className="w-16 bg-background border border-border rounded-lg px-2 py-1 text-center text-sm focus:outline-none focus:border-primary" value={discount} onChange={(e) => setDiscount(Math.min(100, Math.max(0, parseFloat(e.target.value) || 0)))} />
            </div>
            {discount > 0 && <div className="flex justify-between text-sm"><span className="text-success font-medium">Discount Amount</span><span className="font-bold text-success">-{currencySymbol}{discountAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span></div>}
          </div>

          <div className="flex justify-between items-center py-5">
            <span className="text-lg font-bold text-text-primary">Grand Total</span>
            <span className="text-3xl font-black text-primary tracking-tight">{currencySymbol}{grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </div>

          <div className="space-y-3">
            <button onClick={generateBill} className="w-full bg-primary hover:bg-primary-hover text-white py-3.5 rounded-xl font-semibold text-sm transition-all shadow-sm flex items-center justify-center gap-2 active:scale-[0.98]" disabled={cart.length === 0 || (paymentMode === 'credit' && !selectedCustomer)}>
              <Receipt size={18} /> Generate Bill
            </button>
            <div className="flex gap-3">
              <button onClick={printBill} className="flex-1 bg-secondary border border-border hover:bg-background-alt py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2" disabled={!billGenerated}>
                <Printer size={16} /> Print
              </button>
              <button onClick={clearCart} className="flex-1 bg-danger-light text-danger hover:bg-red-200 py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2" disabled={cart.length === 0}>
                <X size={16} /> Clear
              </button>
            </div>
          </div>

          {billGenerated && (
            <div className="mt-5 p-4 rounded-xl bg-success-light border border-success/20 animate-fadeIn">
              <div className="flex items-center gap-2 mb-1.5"><div className="w-5 h-5 rounded-full bg-success text-white flex items-center justify-center"><Check size={12} /></div><span className="font-bold text-green-800">Success!</span></div>
              <p className="text-xs font-mono text-green-700 bg-white/50 px-2 py-1 rounded inline-block">{billGenerated.billNumber}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
