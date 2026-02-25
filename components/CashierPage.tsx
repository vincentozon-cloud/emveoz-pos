'use client';
import { useState } from 'react';
import { 
  Coffee, WashingMachine, Package, Sun, Moon, Trash2, 
  Printer, ShoppingBag, Store, UserCheck, Search, Plus, Minus, X,
  LayoutDashboard, ClipboardList 
} from 'lucide-react';
import { printReceipt } from '@/lib/printReceipt';
import InventoryManager from '@/components/InventoryManager';

export default function CashierPage() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<'cashier' | 'inventory'>('cashier');
  
  // Existing POS State
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [category, setCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<{ id: number; name: string; price: number; quantity: number }[]>([]);
  const [isSenior, setIsSenior] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  // ... (Your products and logic stay exactly the same)
  const products = [
    { id: 1, name: 'Espresso', price: 85, type: 'Coffee', icon: Coffee },
    { id: 2, name: 'Iced Latte', price: 120, type: 'Coffee', icon: Coffee },
    { id: 3, name: '7kg Wash', price: 150, type: 'Laundry', icon: WashingMachine },
    { id: 4, name: 'Dry Clean', price: 250, type: 'Laundry', icon: WashingMachine },
    { id: 5, name: 'Coke 1.5L', price: 65, type: 'Retail', icon: Package },
    { id: 6, name: 'Rice 1kg', price: 58, type: 'Retail', icon: Package },
  ];

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = category === 'All' || p.type === category;
    return matchesSearch && matchesCategory;
  });

  const addToCart = (product: any) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: number) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === productId);
      if (existing && existing.quantity > 1) return prev.map(item => item.id === productId ? { ...item, quantity: item.quantity - 1 } : item);
      return prev.filter(item => item.id !== productId);
    });
  };

  const getQuantity = (id: number) => cart.find(item => item.id === id)?.quantity || 0;
  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const discountAmount = isSenior ? subtotal * 0.20 : 0;
  const finalTotal = subtotal - discountAmount;

  const handlePrint = async () => {
    setIsPrinting(true);
    try {
      await printReceipt(cart, finalTotal, isSenior, subtotal, discountAmount);
      setCart([]); setIsSenior(false); setShowModal(false);
    } catch (error) {
      alert("BT Error: Check if PT210 is turned on and paired.");
    } finally { setIsPrinting(false); }
  };

  const themeClass = isDarkMode ? 'bg-[#0a0a0a] text-white' : 'bg-gray-50 text-gray-900';
  const cardClass = isDarkMode ? 'bg-[#141414] border-gray-800' : 'bg-white border-gray-200 shadow-sm';

  return (
    <div className={`flex min-h-screen transition-colors duration-300 ${themeClass}`}>
      
      {/* LEFT SIDEBAR NAVIGATION */}
      <nav className={`w-20 md:w-64 border-r flex flex-col items-center py-8 gap-8 ${isDarkMode ? 'border-gray-800 bg-[#0d0d0d]' : 'border-gray-200 bg-white'}`}>
        <div className="flex flex-col items-center gap-1 mb-4">
          <div className="bg-orange-500 p-3 rounded-2xl shadow-lg shadow-orange-500/20">
            <Store size={24} className="text-black" />
          </div>
          <span className="hidden md:block font-black text-[10px] mt-2 tracking-[0.2em] text-orange-500 uppercase">eMVeOz POS</span>
        </div>

        <div className="flex flex-col gap-4 w-full px-4">
          <button 
            onClick={() => setActiveTab('cashier')}
            className={`flex items-center gap-4 p-4 rounded-2xl transition-all ${activeTab === 'cashier' ? 'bg-orange-500 text-black font-black' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
          >
            <LayoutDashboard size={20} />
            <span className="hidden md:block text-sm uppercase tracking-tighter">Cashier POS</span>
          </button>

          <button 
            onClick={() => setActiveTab('inventory')}
            className={`flex items-center gap-4 p-4 rounded-2xl transition-all ${activeTab === 'inventory' ? 'bg-orange-500 text-black font-black' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
          >
            <ClipboardList size={20} />
            <span className="hidden md:block text-sm uppercase tracking-tighter">Inventory Audit</span>
          </button>
        </div>

        <div className="mt-auto pb-4">
          <button onClick={() => setIsDarkMode(!isDarkMode)} className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${cardClass}`}>
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </nav>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 p-6 overflow-y-auto">
        
        {activeTab === 'cashier' ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* SEARCH & CATEGORY (Existing UI) */}
            <div className={`flex items-center gap-2 p-4 rounded-2xl border mb-6 ${cardClass}`}>
              <Search size={18} className="text-gray-500" />
              <input 
                type="text" placeholder="Search items..." 
                className="bg-transparent border-none outline-none text-sm w-full font-medium"
                value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-6 no-scrollbar">
              {['All', 'Coffee', 'Laundry', 'Retail'].map((cat) => (
                <button key={cat} onClick={() => setCategory(cat)} className={`px-6 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all ${category === cat ? 'bg-orange-500 text-black shadow-lg shadow-orange-500/20' : `${cardClass} text-gray-500`}`}>
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-80">
              {filteredProducts.map((product) => {
                const Icon = product.icon;
                const qty = getQuantity(product.id);
                return (
                  <div key={product.id} className={`p-5 rounded-[2rem] border transition-all ${cardClass}`}>
                     <div className="flex justify-between items-start mb-4">
                        <div className={`p-3 rounded-2xl ${isDarkMode ? 'bg-black' : 'bg-gray-100'}`}><Icon size={20} className="text-orange-500" /></div>
                        <div className="text-[10px] font-black text-gray-500 uppercase">{product.type}</div>
                      </div>
                      <div className="font-bold text-lg mb-1">{product.name}</div>
                      <div className="text-2xl font-black text-orange-500 mb-4 font-mono">₱{product.price}</div>
                      <div className="flex items-center justify-between bg-black/20 p-1 rounded-2xl border border-white/5">
                        <button onClick={() => removeFromCart(product.id)} className="w-10 h-10 flex items-center justify-center text-red-500"><Minus size={16} /></button>
                        <span className="font-black">{qty}</span>
                        <button onClick={() => addToCart(product)} className="w-10 h-10 flex items-center justify-center text-green-500"><Plus size={16} /></button>
                      </div>
                  </div>
                );
              })}
            </div>

            {/* FLOATING CHECKOUT BAR */}
            <div className={`fixed bottom-6 right-6 left-26 md:left-[18rem] p-6 border rounded-[2.5rem] shadow-2xl z-40 ${cardClass} backdrop-blur-xl bg-opacity-90`}>
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                  <button onClick={() => setIsSenior(!isSenior)} className={`px-6 py-3 rounded-xl border flex items-center gap-3 transition-all ${isSenior ? 'bg-orange-500 text-black border-orange-500' : 'border-gray-800 text-gray-500'}`}>
                    <UserCheck size={18} /> <span className="text-xs font-black uppercase tracking-widest text-inherit">Senior/PWD</span>
                  </button>
                  <div className="text-right">
                    <span className="text-[10px] font-black text-gray-500 uppercase block tracking-widest">Grand Total</span>
                    <span className="text-4xl font-black text-orange-500 tracking-tighter">₱{finalTotal.toLocaleString()}</span>
                  </div>
                  <div className="flex gap-2 w-full md:w-auto">
                    <button onClick={() => {setCart([]); setIsSenior(false);}} className={`w-14 h-14 rounded-2xl flex items-center justify-center border text-red-500 ${cardClass}`}><Trash2 size={20} /></button>
                    <button disabled={cart.length === 0} onClick={() => setShowModal(true)} className="flex-1 md:px-12 bg-orange-500 text-black rounded-2xl font-black text-lg shadow-lg shadow-orange-500/20 uppercase tracking-widest">Place Order</button>
                  </div>
                </div>
            </div>
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 flex flex-col min-h-full">
            <InventoryManager />
            
            <footer className="mt-auto py-20 text-center">
              <p className="text-2xl font-serif italic text-gray-500 mb-4 opacity-50">
                "He who has clean hands and a pure heart, who does not lift up his soul to what is false."
              </p>
              <div className="h-px w-20 bg-orange-600 mx-auto mb-4 opacity-30"></div>
              <p className="text-sm font-black uppercase tracking-[0.4em] text-orange-500 opacity-40">Psalm 24:4</p>
            </footer>
          </div>
        )}
      </main>

      {/* REVIEW MODAL (Global) */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
           <div className={`w-full max-w-sm rounded-[2.5rem] border p-8 shadow-2xl ${cardClass}`}>
             <div className="flex justify-between items-start mb-6">
                <div className="bg-orange-500 p-3 rounded-2xl"><Printer className="text-black" size={24} /></div>
                <button onClick={() => setShowModal(false)} className="text-gray-500"><X size={24} /></button>
             </div>
             <h2 className="text-2xl font-black tracking-tighter mb-8 uppercase">Order Review</h2>
             <div className="space-y-4 mb-8">
                {cart.map(item => (
                  <div key={item.id} className="flex justify-between font-bold text-sm">
                    <span className="text-gray-500">{item.quantity}x {item.name}</span>
                    <span>₱{(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
             </div>
             <div className="border-t border-dashed border-gray-800 pt-6 mb-8 flex justify-between items-center">
                <span className="text-3xl font-black text-orange-500 tracking-tighter">₱{finalTotal.toLocaleString()}</span>
             </div>
             <button disabled={isPrinting} onClick={handlePrint} className="w-full bg-orange-500 text-black py-4 rounded-2xl font-black text-xl uppercase tracking-widest">
               {isPrinting ? "Printing..." : "Confirm & Print"}
             </button>
           </div>
        </div>
      )}
    </div>
  );
}