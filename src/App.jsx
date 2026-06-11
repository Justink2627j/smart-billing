import React, { useState, useEffect, useCallback, useRef } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import {
  collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, orderBy, onSnapshot
} from 'firebase/firestore';
import { db } from './firebase';
import { sendTelegramMessage } from './services/telegramService';

import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Billing from './pages/Billing';
import BillHistory from './pages/BillHistory';
import Reminders from './pages/Reminders';
import Notifications from './pages/Notifications';
import Reports from './pages/Reports';
import SettingsPage from './pages/Settings';
import Customers from './pages/Customers';
import Categories from './pages/Categories';
import StockHistory from './pages/StockHistory';
import ActivityLogs from './pages/ActivityLogs';
import DataExport from './pages/DataExport';

const emptyDemoCategories = [
  { id: 'c1', name: 'Beverages', description: 'Cold drinks and juices', createdAt: new Date().toISOString() },
  { id: 'c2', name: 'Snacks', description: 'Chips and biscuits', createdAt: new Date().toISOString() },
  { id: 'c3', name: 'Grocery', description: 'Daily needs', createdAt: new Date().toISOString() },
  { id: 'c4', name: 'Dairy', description: 'Milk and cheese', createdAt: new Date().toISOString() }
];

const DEMO_PRODUCTS = [
  { id: 'p1', name: 'Coca Cola 500ml', keyword: 'coke', category: 'Beverages', price: 40, tax: 18, stock: 120, description: 'Refreshing cola drink', barcode: '123456789012', createdAt: new Date().toISOString() },
  { id: 'p2', name: 'Pepsi 500ml', keyword: 'pepsi', category: 'Beverages', price: 38, tax: 18, stock: 95, description: 'Pepsi cola drink', barcode: '223456789012', createdAt: new Date().toISOString() },
  { id: 'p3', name: 'Lays Classic Chips', keyword: 'lays', category: 'Snacks', price: 20, tax: 12, stock: 200, description: 'Classic salted potato chips', barcode: '323456789012', createdAt: new Date().toISOString() },
  { id: 'p4', name: 'Amul Butter 100g', keyword: 'butter', category: 'Dairy', price: 56, tax: 5, stock: 8, description: 'Fresh butter', barcode: '423456789012', createdAt: new Date().toISOString() },
];

const DEMO_CUSTOMERS = [
  { id: 'cu1', name: 'Rahul Sharma', mobile: '9876543210', email: 'rahul@example.com', address: '123 Main St', notes: 'Regular customer', createdAt: new Date().toISOString() },
  { id: 'cu2', name: 'Priya Singh', mobile: '8765432109', email: 'priya@example.com', address: '456 Park Ave', notes: '', createdAt: new Date().toISOString() },
];

const DEMO_BILLS = [
  {
    id: 'b1', billNumber: 'BILL-20260610-001', date: new Date().toISOString(),
    customerId: 'cu1', customerName: 'Rahul Sharma', paymentStatus: 'paid', paidAmount: 186.4,
    items: [
      { productId: 'p1', name: 'Coca Cola 500ml', keyword: 'coke', quantity: 3, unitPrice: 40, tax: 18, total: 120 },
      { productId: 'p3', name: 'Lays Classic Chips', keyword: 'lays', quantity: 2, unitPrice: 20, tax: 12, total: 40 },
    ],
    subtotal: 160, tax: 26.4, discount: 0, total: 186.4
  },
  {
    id: 'b2', billNumber: 'BILL-20260609-003', date: new Date(Date.now() - 86400000).toISOString(),
    customerId: 'cu2', customerName: 'Priya Singh', paymentStatus: 'credit', paidAmount: 50,
    items: [
      { productId: 'p4', name: 'Amul Butter 100g', keyword: 'butter', quantity: 2, unitPrice: 56, tax: 5, total: 112 },
    ],
    subtotal: 112, tax: 5.6, discount: 0, total: 117.6
  },
];

function App() {
  const [products, setProducts] = useState([]);
  const [bills, setBills] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stockHistory, setStockHistory] = useState([]);
  const [activities, setActivities] = useState([]);
  const [stockAlerts, setStockAlerts] = useState([]);
  
  const [settings, setSettings] = useState({ theme: 'light' });
  const [useFirebase, setUseFirebase] = useState(false);
  const [loading, setLoading] = useState(true);

  // Apply theme class
  useEffect(() => {
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.theme]);

  // Try to load from Firebase, fall back to demo data
  useEffect(() => {
    const loadData = async () => {
      try {
        const isConfigured = db && !db._databaseId?.projectId?.includes('YOUR_PROJECT');

        if (isConfigured) {
          setUseFirebase(true);
          const [prodSnap, billSnap, remSnap, notifSnap, custSnap, catSnap, stockSnap, actSnap, alertsSnap] = await Promise.all([
            getDocs(query(collection(db, 'products'), orderBy('createdAt', 'desc'))),
            getDocs(query(collection(db, 'bills'), orderBy('date', 'desc'))),
            getDocs(query(collection(db, 'reminders'), orderBy('createdAt', 'desc'))),
            getDocs(query(collection(db, 'notifications'), orderBy('createdAt', 'desc'))),
            getDocs(query(collection(db, 'customers'), orderBy('createdAt', 'desc'))),
            getDocs(query(collection(db, 'categories'), orderBy('createdAt', 'desc'))),
            getDocs(query(collection(db, 'stockHistory'), orderBy('timestamp', 'desc'))),
            getDocs(query(collection(db, 'activityLogs'), orderBy('timestamp', 'desc'))),
            getDocs(query(collection(db, 'telegramNotifications'), orderBy('sentAt', 'desc'))).catch(() => ({ docs: [] })),
          ]);

          setProducts(prodSnap.docs.map(d => ({ id: d.id, ...d.data() })));
          setBills(billSnap.docs.map(d => ({ id: d.id, ...d.data() })));
          setReminders(remSnap.docs.map(d => ({ id: d.id, ...d.data() })));
          setNotifications(notifSnap.docs.map(d => ({ id: d.id, ...d.data() })));
          setCustomers(custSnap.docs.map(d => ({ id: d.id, ...d.data() })));
          setCategories(catSnap.docs.map(d => ({ id: d.id, ...d.data() })));
          setStockHistory(stockSnap.docs.map(d => ({ id: d.id, ...d.data() })));
          setActivities(actSnap.docs.map(d => ({ id: d.id, ...d.data() })));
          setStockAlerts(alertsSnap.docs.map(d => ({ id: d.id, ...d.data() })));
        } else {
          throw new Error('Firebase not configured');
        }
      } catch (err) {
        console.log('Using demo data (Firebase not configured or unavailable)');
        setUseFirebase(false);
        setProducts(DEMO_PRODUCTS);
        setBills(DEMO_BILLS);
        setCustomers(DEMO_CUSTOMERS);
        setCategories(emptyDemoCategories);
        setReminders([]);
        setNotifications([]);
        setStockHistory([]);
        setActivities([]);
        setStockAlerts([]);
      }

      const savedSettings = localStorage.getItem('sbs_settings');
      if (savedSettings) setSettings(JSON.parse(savedSettings));

      // Check for restore data
      const restoreDataStr = localStorage.getItem('sbs_restore');
      if (restoreDataStr) {
        try {
          const restoreData = JSON.parse(restoreDataStr);
          if (restoreData.products) setProducts(restoreData.products);
          if (restoreData.bills) setBills(restoreData.bills);
          if (restoreData.customers) setCustomers(restoreData.customers);
          if (restoreData.reminders) setReminders(restoreData.reminders);
          if (restoreData.settings) {
            setSettings(restoreData.settings);
            localStorage.setItem('sbs_settings', JSON.stringify(restoreData.settings));
          }
          localStorage.removeItem('sbs_restore');
        } catch (e) {
          console.error("Failed to restore data", e);
        }
      }

      setLoading(false);
    };

    loadData();
  }, []);

  // Set up Firebase listeners for products and stock alerts when Firebase is configured
  useEffect(() => {
    if (!useFirebase) return;
    
    // products listener
    const prodQuery = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
    const unsubscribeProd = onSnapshot(prodQuery, (snapshot) => {
      setProducts(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (error) => {
      console.error("Products listener error:", error);
    });

    // telegramNotifications listener
    const alertsQuery = query(collection(db, 'telegramNotifications'), orderBy('sentAt', 'desc'));
    const unsubscribeAlerts = onSnapshot(alertsQuery, (snapshot) => {
      setStockAlerts(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (error) => {
      console.error("TelegramNotifications listener error:", error);
    });

    return () => {
      unsubscribeProd();
      unsubscribeAlerts();
    };
  }, [useFirebase]);

  const updateProductFields = useCallback(async (productId, fields) => {
    if (useFirebase && productId && !productId.startsWith('local_') && !productId.startsWith('p')) {
      try {
        const docRef = doc(db, 'products', productId);
        await updateDoc(docRef, fields);
      } catch (err) {
        console.error('Error updating product fields in firestore:', err);
      }
    } else {
      setProducts(prev => prev.map(p => p.id === productId ? { ...p, ...fields } : p));
    }
  }, [useFirebase]);

  const triggerStockAlert = useCallback(async (product, alertType) => {
    const telegramConfig = {
      telegramBotToken: settings.telegramBotToken,
      telegramChatId: settings.telegramChatId,
    };

    // Skip if Telegram not enabled
    if (!settings.telegramEnabled) return;

    const threshold = product.minimumStockThreshold !== undefined ? product.minimumStockThreshold : 10;
    const currentStock = product.stock;
    const currentDate = new Date().toLocaleDateString();
    const currentTime = new Date().toLocaleTimeString();

    let message = '';
    if (alertType === 'Out Of Stock') {
      message = `🔴 OUT OF STOCK ALERT\n\nProduct: ${product.name}\n\nCurrent Stock: 0\n\nImmediate restocking required.\n\nSmart Billing System`;
    } else {
      message = `🚨 LOW STOCK ALERT\n\nProduct: ${product.name}\n\nCurrent Stock: ${currentStock}\n\nThreshold: ${threshold}\n\nPlease restock this product.\n\nDate: ${currentDate}\nTime: ${currentTime}\n\nSmart Billing System`;
    }

    let result;
    try {
      result = await sendTelegramMessage(message, telegramConfig);
    } catch (err) {
      result = { success: false, error: err.message };
    }

    const alertLog = {
      productId: product.id,
      productName: product.name,
      alertType: alertType,
      chatId: settings.telegramChatId || '',
      telegramMessageId: result.success ? result.messageId : null,
      deliveryStatus: result.success ? (result.demo ? 'sent' : result.status || 'sent') : 'failed',
      sentAt: new Date().toISOString(),
    };

    try {
      if (useFirebase) {
        await addDoc(collection(db, 'telegramNotifications'), alertLog);
      } else {
        const localId = `local_alert_${Date.now()}`;
        setStockAlerts(prev => [{ id: localId, ...alertLog }, ...prev]);
      }
    } catch (err) {
      console.error('Error logging Telegram notification to database:', err);
    }

    if (result.success) {
      if (alertType === 'Out Of Stock') {
        toast.success('Out Of Stock Alert Sent');
      } else {
        toast.success('Low Stock Alert Sent');
      }
    } else {
      toast.error('Telegram Delivery Failed');
    }
  }, [settings, useFirebase]);

  const prevProductsRef = useRef([]);
  const alertProcessingRef = useRef(false); // Guard against concurrent runs

  // Monitor stock levels and trigger alerts
  useEffect(() => {
    if (loading) {
      prevProductsRef.current = products;
      return;
    }

    // Prevent concurrent execution — if a previous run is still in-flight, skip
    if (alertProcessingRef.current) {
      console.log('[StockMonitor] Previous run still in-flight, skipping this cycle.');
      return;
    }

    // Capture snapshots immediately before any async work.
    // prevProductsRef.current must be updated NOW so the next effect run
    // uses the correct baseline (not a stale one from mid-async-processing).
    const currentProducts = [...products];
    const prevProducts = [...prevProductsRef.current];
    prevProductsRef.current = currentProducts;

    const processAlerts = async () => {
      alertProcessingRef.current = true;
      try {
        // Use for-of (not forEach) so await actually suspends each iteration
        for (const product of currentProducts) {
          const prevProduct = prevProducts.find(p => p.id === product.id);

          // Only proceed if stock value actually changed for THIS product
          const stockChanged = !prevProduct || prevProduct.stock !== product.stock;
          const settingsChanged = prevProduct && (
            prevProduct.minimumStockThreshold !== product.minimumStockThreshold ||
            prevProduct.lowStockAlertEnabled !== product.lowStockAlertEnabled
          );

          if (!stockChanged && !settingsChanged) continue;

          const threshold = product.minimumStockThreshold !== undefined ? product.minimumStockThreshold : 10;
          const enabled = product.lowStockAlertEnabled !== undefined ? product.lowStockAlertEnabled : true;
          const currentStock = product.stock;
          const oldStatus = product.alertStatus || 'normal';

          console.log(
            `[StockMonitor] Checking: "${product.name}" (ID: ${product.id})` +
            ` | Stock: ${prevProduct?.stock ?? 'NEW'} → ${currentStock}` +
            ` | Threshold: ${threshold} | AlertStatus: ${oldStatus} | Enabled: ${enabled}`
          );

          if (!enabled) {
            console.log(`[StockMonitor] Alerts disabled for "${product.name}" — skipping.`);
            continue;
          }

          if (currentStock > threshold) {
            // Stock recovered above threshold — reset alert status
            if (oldStatus !== 'normal') {
              console.log(`[StockMonitor] "${product.name}" stock recovered (${currentStock} > ${threshold}). Resetting alertStatus to normal.`);
              await updateProductFields(product.id, { alertStatus: 'normal' });
            }
          } else if (currentStock === 0) {
            // Out of stock
            if (oldStatus !== 'out_of_stock') {
              console.log(`[StockMonitor] 🔴 OUT OF STOCK: "${product.name}" (ID: ${product.id}). Sending alert.`);
              const updatedProduct = {
                ...product,
                alertStatus: 'out_of_stock',
                lastAlertSent: new Date().toISOString(),
              };
              await updateProductFields(product.id, {
                alertStatus: 'out_of_stock',
                lastAlertSent: new Date().toISOString(),
              });
              // Verify product identity before sending alert
              console.log(`[StockMonitor] Triggering Out Of Stock alert for product: "${updatedProduct.name}" (ID: ${updatedProduct.id})`);
              await triggerStockAlert(updatedProduct, 'Out Of Stock');
            } else {
              console.log(`[StockMonitor] "${product.name}" already marked out_of_stock — skipping duplicate.`);
            }
          } else if (currentStock <= threshold) {
            // Low stock
            if (oldStatus !== 'low' && oldStatus !== 'out_of_stock') {
              console.log(`[StockMonitor] 🚨 LOW STOCK: "${product.name}" (ID: ${product.id}), Stock: ${currentStock}, Threshold: ${threshold}. Sending alert.`);
              const updatedProduct = {
                ...product,
                alertStatus: 'low',
                lastAlertSent: new Date().toISOString(),
              };
              await updateProductFields(product.id, {
                alertStatus: 'low',
                lastAlertSent: new Date().toISOString(),
              });
              // Verify product identity before sending alert
              console.log(`[StockMonitor] Triggering Low Stock alert for product: "${updatedProduct.name}" (ID: ${updatedProduct.id})`);
              await triggerStockAlert(updatedProduct, 'Low Stock');
            } else if (oldStatus === 'out_of_stock') {
              // Stock partially recovered (not 0 but still below threshold) — downgrade status
              console.log(`[StockMonitor] "${product.name}" partially recovered (stock: ${currentStock}). Downgrading from out_of_stock to low.`);
              await updateProductFields(product.id, { alertStatus: 'low' });
            } else {
              console.log(`[StockMonitor] "${product.name}" already at "${oldStatus}" — skipping duplicate.`);
            }
          }
        }
      } catch (err) {
        console.error('[StockMonitor] Error during alert processing:', err);
      } finally {
        alertProcessingRef.current = false;
      }
    };

    processAlerts();
  }, [products, loading, triggerStockAlert, updateProductFields]);


  // Daily inventory summary via Telegram
  useEffect(() => {
    if (loading || !settings.telegramEnabled) return;

    const checkDailySummary = async () => {
      if (!settings.telegramBotToken || !settings.telegramChatId) return;

      const todayStr = new Date().toISOString().split('T')[0];
      if (settings.lastDailySummarySentDate === todayStr) return;

      let lowStockCount = 0;
      let criticalCount = 0;
      let outOfStockCount = 0;
      const requiringAttention = [];

      products.forEach(p => {
        const threshold = p.minimumStockThreshold !== undefined ? p.minimumStockThreshold : 10;
        const enabled = p.lowStockAlertEnabled !== undefined ? p.lowStockAlertEnabled : true;
        if (!enabled) return;

        if (p.stock === 0) {
          outOfStockCount++;
          requiringAttention.push(p.name);
        } else if (p.stock <= 5) {
          criticalCount++;
          requiringAttention.push(p.name);
        } else if (p.stock <= threshold) {
          lowStockCount++;
          requiringAttention.push(p.name);
        }
      });

      const productsListStr = requiringAttention.length > 0
        ? requiringAttention.map(name => `* ${name}`).join('\n')
        : 'None';

      const message = `📦 Daily Inventory Summary\n\nLow Stock Products: ${lowStockCount}\nCritical Products: ${criticalCount}\nOut Of Stock Products: ${outOfStockCount}\n\nProducts Requiring Attention:\n${productsListStr}\n\nSmart Billing System`;

      const telegramConfig = {
        telegramBotToken: settings.telegramBotToken,
        telegramChatId: settings.telegramChatId,
      };

      try {
        const result = await sendTelegramMessage(message, telegramConfig);
        if (result.success) {
          const updatedSettings = { ...settings, lastDailySummarySentDate: todayStr };
          setSettings(updatedSettings);
          localStorage.setItem('sbs_settings', JSON.stringify(updatedSettings));
        }
      } catch (err) {
        console.error('Error sending Telegram daily summary:', err);
      }
    };

    checkDailySummary();
  }, [products, loading, settings]);

  // Generic Firestore CRUD helper
  const firestoreAdd = async (collectionName, data) => {
    if (useFirebase) {
      const docRef = await addDoc(collection(db, collectionName), data);
      return docRef.id;
    }
    return `local_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  };

  const firestoreUpdate = async (collectionName, id, data) => {
    if (useFirebase && id && !id.startsWith('local_') && !id.startsWith('p') && !id.startsWith('b') && !id.startsWith('r') && !id.startsWith('c')) {
      const docRef = doc(db, collectionName, id);
      const { id: _, ...updateData } = data;
      await updateDoc(docRef, updateData);
    }
  };

  const firestoreDelete = async (collectionName, id) => {
    if (useFirebase && id && !id.startsWith('local_') && !id.startsWith('p') && !id.startsWith('b') && !id.startsWith('r') && !id.startsWith('c')) {
      await deleteDoc(doc(db, collectionName, id));
    }
  };

  // Dispatchers
  const addActivity = useCallback(async (activity) => {
    const id = await firestoreAdd('activityLogs', activity);
    setActivities(prev => [{ id, ...activity }, ...prev]);
  }, [useFirebase]);

  const addStockHistory = useCallback(async (history) => {
    const id = await firestoreAdd('stockHistory', history);
    setStockHistory(prev => [{ id, ...history }, ...prev]);
  }, [useFirebase]);

  const addProduct = useCallback(async (product) => {
    const id = await firestoreAdd('products', product);
    setProducts(prev => [{ id, ...product }, ...prev]);
  }, [useFirebase]);

  const updateProduct = useCallback(async (product) => {
    await firestoreUpdate('products', product.id, product);
    setProducts(prev => prev.map(p => p.id === product.id ? product : p));
  }, [useFirebase]);

  const deleteProduct = useCallback(async (id) => {
    await firestoreDelete('products', id);
    setProducts(prev => prev.filter(p => p.id !== id));
  }, [useFirebase]);

  const updateProductStock = useCallback(async (id, newStock) => {
    const product = products.find(p => p.id === id);
    if (product) {
      const updated = { ...product, stock: newStock };
      await firestoreUpdate('products', id, updated);
      setProducts(prev => prev.map(p => p.id === id ? updated : p));
    }
  }, [products, useFirebase]);

  const addBill = useCallback(async (bill) => {
    const id = await firestoreAdd('bills', bill);
    setBills(prev => [{ id, ...bill }, ...prev]);
  }, [useFirebase]);

  const addReminder = useCallback(async (reminder) => {
    const id = await firestoreAdd('reminders', reminder);
    setReminders(prev => [{ id, ...reminder }, ...prev]);
  }, [useFirebase]);

  const updateReminder = useCallback(async (reminder) => {
    await firestoreUpdate('reminders', reminder.id, reminder);
    setReminders(prev => prev.map(r => r.id === reminder.id ? reminder : r));
  }, [useFirebase]);

  const deleteReminder = useCallback(async (id) => {
    await firestoreDelete('reminders', id);
    setReminders(prev => prev.filter(r => r.id !== id));
  }, [useFirebase]);

  const addNotification = useCallback(async (notification) => {
    const id = await firestoreAdd('notifications', notification);
    setNotifications(prev => [{ id, ...notification }, ...prev]);
  }, [useFirebase]);

  const addCustomer = useCallback(async (customer) => {
    const id = await firestoreAdd('customers', customer);
    setCustomers(prev => [{ id, ...customer }, ...prev]);
  }, [useFirebase]);

  const updateCustomer = useCallback(async (customer) => {
    await firestoreUpdate('customers', customer.id, customer);
    setCustomers(prev => prev.map(c => c.id === customer.id ? customer : c));
  }, [useFirebase]);

  const deleteCustomer = useCallback(async (id) => {
    await firestoreDelete('customers', id);
    setCustomers(prev => prev.filter(c => c.id !== id));
  }, [useFirebase]);

  const addCategory = useCallback(async (category) => {
    const id = await firestoreAdd('categories', category);
    setCategories(prev => [{ id, ...category }, ...prev]);
  }, [useFirebase]);

  const updateCategory = useCallback(async (category) => {
    await firestoreUpdate('categories', category.id, category);
    setCategories(prev => prev.map(c => c.id === category.id ? category : c));
  }, [useFirebase]);

  const deleteCategory = useCallback(async (id) => {
    await firestoreDelete('categories', id);
    setCategories(prev => prev.filter(c => c.id !== id));
  }, [useFirebase]);

  const saveSettings = useCallback((newSettings) => {
    setSettings(newSettings);
    localStorage.setItem('sbs_settings', JSON.stringify(newSettings));
  }, []);

  const toggleTheme = useCallback((theme) => {
    const newSettings = { ...settings, theme };
    setSettings(newSettings);
    localStorage.setItem('sbs_settings', JSON.stringify(newSettings));
  }, [settings]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-text-secondary font-medium">Loading Smart Billing System...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: '12px',
            background: settings.theme === 'dark' ? '#1E293B' : '#0F172A',
            color: '#fff',
            fontSize: '14px',
            padding: '12px 16px',
          },
        }}
      />
      <Routes>
        <Route element={<Layout reminders={reminders} stockAlerts={stockAlerts} />}>
          <Route index element={<Dashboard products={products} bills={bills} reminders={reminders} customers={customers} activities={activities} />} />
          <Route path="products" element={<Products products={products} categories={categories} onAdd={addProduct} onUpdate={updateProduct} onDelete={deleteProduct} onAddActivity={addActivity} onAddStockHistory={addStockHistory} />} />
          <Route path="categories" element={<Categories categories={categories} products={products} bills={bills} onAdd={addCategory} onUpdate={updateCategory} onDelete={deleteCategory} onAddActivity={addActivity} />} />
          <Route path="billing" element={<Billing products={products} customers={customers} settings={settings} onGenerateBill={addBill} onUpdateProductStock={updateProductStock} onAddActivity={addActivity} onAddStockHistory={addStockHistory} />} />
          <Route path="history" element={<BillHistory bills={bills} />} />
          <Route path="customers" element={<Customers customers={customers} bills={bills} settings={settings} onAdd={addCustomer} onUpdate={updateCustomer} onDelete={deleteCustomer} onAddActivity={addActivity} onAddNotification={addNotification} />} />
          <Route path="reminders" element={<Reminders reminders={reminders} onAdd={addReminder} onUpdate={updateReminder} onDelete={deleteReminder} notifications={notifications} onAddNotification={addNotification} settings={settings} onAddActivity={addActivity} />} />
          <Route path="notifications" element={<Notifications notifications={notifications} />} />
          <Route path="reports" element={<Reports products={products} bills={bills} customers={customers} />} />
          <Route path="stock-history" element={<StockHistory stockHistory={stockHistory} products={products} />} />
          <Route path="activity" element={<ActivityLogs activities={activities} />} />
          <Route path="export" element={<DataExport products={products} customers={customers} bills={bills} reminders={reminders} />} />
          <Route path="settings" element={<SettingsPage settings={settings} onSaveSettings={saveSettings} products={products} bills={bills} customers={customers} reminders={reminders} theme={settings.theme} onToggleTheme={toggleTheme} />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
