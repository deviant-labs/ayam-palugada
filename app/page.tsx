"use client";
import { useState, useEffect } from "react";
import { ShoppingCart, Trash2, Plus, Minus, LayoutDashboard, Search, Printer, X, User, Hash, MapPin, ChevronDown, Loader2 } from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

const BRANCHES = ["Cabang Pettarani", "Cabang Alauddin", "Cabang Hertasning", "Cabang Antang", "Cabang Gowa"];

type ReceiptData = {
  id: string; date: string; time: string; customerName: string; customerNote: string;
  items: any[]; total: number; cashier: string; branch: string;
};

export default function POSPage() {
  const [selectedBranch, setSelectedBranch] = useState(BRANCHES[0]);
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [cart, setCart] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerNote, setCustomerNote] = useState(""); 
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);

  useEffect(() => { fetchProducts(); }, []);

  const fetchProducts = async () => {
    setLoadingMenu(true);
    const { data } = await supabase.from('products').select('*').eq('is_active', true);
    if (data) setMenuItems(data);
    setLoadingMenu(false);
  };

  const addToCart = (product: any) => {
    const existing = cart.find((item) => item.id === product.id);
    if (existing) { setCart(cart.map((item) => item.id === product.id ? { ...item, qty: item.qty + 1 } : item)); } 
    else { setCart([...cart, { ...product, qty: 1 }]); }
  };

  const updateQty = (id: number, delta: number) => {
    setCart(cart.map(item => {
      if (item.id === id) { const newQty = item.qty + delta; return newQty > 0 ? { ...item, qty: newQty } : item; }
      return item;
    }));
  };

  const removeFromCart = (id: number) => { setCart(cart.filter(item => item.id !== id)); };
  const totalAmount = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const filteredProducts = menuItems.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  const handleCheckout = async () => {
    if (!customerName) { alert("Isi Nama Pelanggan dulu bosku!"); return; }
    const now = new Date();
    await supabase.from('transactions').insert([{
      branch: selectedBranch, customer_name: customerName, customer_note: customerNote || "-",
      items: cart, total_amount: totalAmount, payment_method: "Cash", created_at: now.toISOString(),
    }]);
    setReceiptData({
      id: `TRX-${Math.floor(Math.random() * 10000)}`,
      date: now.toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' }),
      time: now.toLocaleTimeString("id-ID", { hour: '2-digit', minute: '2-digit' }),
      customerName, customerNote: customerNote || "-", items: [...cart], total: totalAmount,
      cashier: "Ikki (Admin)", branch: selectedBranch
    });
    setShowReceipt(true); 
  };

  const closeReceipt = () => { setShowReceipt(false); setCart([]); setCustomerName(""); setCustomerNote(""); };

  return (
    <main className="flex h-screen bg-slate-100 font-sans overflow-hidden">
      <div className="flex-1 flex flex-col h-full print:hidden">
        
        {/* HEADER: TOMBOL ATUR MENU SUDAH HILANG DARI SINI ✅ */}
        <div className="p-6 bg-white border-b flex justify-between items-center shadow-sm z-10">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">Ayam Palugada 🍗</h1>
            <div className="relative group w-fit">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
                <MapPin size={14} className="text-red-500"/><select className="bg-transparent outline-none appearance-none pr-4" value={selectedBranch} onChange={(e) => setSelectedBranch(e.target.value)}>{BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}</select><ChevronDown size={14} className="absolute right-3 pointer-events-none text-slate-400"/>
              </div>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="relative">
                <Search className="absolute left-3 top-3 text-slate-400" size={20}/>
                <input type="text" placeholder="Cari menu..." className="pl-10 pr-4 py-2 border rounded-full bg-slate-50 focus:ring-2 focus:ring-blue-500 outline-none w-64" value={search} onChange={(e) => setSearch(e.target.value)}/>
            </div>
            {/* HANYA ADA TOMBOL DASHBOARD (KUNCI PIN) */}
            <Link href="/dashboard" className="px-4 py-2 bg-slate-800 text-white rounded-lg font-bold hover:bg-slate-900 flex items-center gap-2 transition-all">
                <LayoutDashboard size={18}/> Dashboard Owner
            </Link>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-slate-100">
          {loadingMenu ? (
             <div className="flex h-full items-center justify-center gap-2 text-slate-400"><Loader2 className="animate-spin"/> Sedang mengambil menu...</div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredProducts.map((item) => (
                <div key={item.id} onClick={() => addToCart(item)} className="group bg-white rounded-2xl shadow-sm border border-slate-200 hover:border-blue-500 hover:shadow-xl transition-all cursor-pointer overflow-hidden flex flex-col">
                  <div className="h-40 w-full relative overflow-hidden bg-gray-200">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/>
                  </div>
                  <div className="p-4 flex flex-col flex-1 justify-between">
                      <div><h3 className="font-bold text-slate-800 text-lg leading-tight mb-1">{item.name}</h3><p className="text-slate-400 text-xs">{item.category}</p></div>
                      <div className="mt-3 flex justify-between items-center">
                          <span className="font-black text-blue-600 text-lg">Rp {item.price.toLocaleString('id-ID')}</span>
                          <button className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-colors"><Plus size={18}/></button>
                      </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="w-[400px] bg-white border-l border-slate-200 shadow-2xl flex flex-col z-20 print:hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50 space-y-3">
          <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Data Pelanggan</h2>
          <div className="relative"><User className="absolute left-3 top-3 text-slate-400" size={18} /><input type="text" placeholder="Nama Pelanggan" className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-bold text-slate-800" value={customerName} onChange={(e) => setCustomerName(e.target.value)}/></div>
          <div className="relative"><Hash className="absolute left-3 top-3 text-slate-400" size={18} /><input type="text" placeholder="No. Meja / HP" className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-slate-800" value={customerNote} onChange={(e) => setCustomerNote(e.target.value)}/></div>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white">
          {cart.map((item) => (
            <div key={item.id} className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col gap-2">
              <div className="flex justify-between items-start">
                <div><div className="font-bold text-slate-900">{item.name}</div><div className="text-xs text-slate-500">@ Rp {item.price.toLocaleString('id-ID')}</div></div>
                <div className="font-bold text-slate-800">Rp {(item.price * item.qty).toLocaleString('id-ID')}</div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-3 bg-slate-100 rounded-lg p-1">
                      <button onClick={() => updateQty(item.id, -1)} className="w-6 h-6 flex items-center justify-center bg-white rounded shadow text-slate-700 font-bold"><Minus size={14}/></button><span className="w-4 text-center font-bold text-sm text-slate-800">{item.qty}</span><button onClick={() => updateQty(item.id, 1)} className="w-6 h-6 flex items-center justify-center bg-white rounded shadow text-slate-700 font-bold"><Plus size={14}/></button>
                  </div>
                  <button onClick={() => removeFromCart(item.id)} className="text-slate-400 hover:text-red-500"><Trash2 size={16}/></button>
              </div>
            </div>
          ))}
        </div>
        <div className="p-6 bg-slate-50 border-t border-slate-200">
            <div className="space-y-3 mb-6">
                <div className="flex justify-between text-slate-500 text-sm"><span>Subtotal</span><span>Rp {totalAmount.toLocaleString('id-ID')}</span></div>
                <div className="flex justify-between text-slate-500 text-sm"><span>Pajak (10%)</span><span>Rp {(totalAmount * 0.1).toLocaleString('id-ID')}</span></div>
                <div className="flex justify-between items-center pt-4 border-t border-dashed border-slate-300"><span className="font-bold text-slate-800 text-lg">Total</span><span className="font-black text-3xl text-blue-600">Rp {(totalAmount * 1.1).toLocaleString('id-ID')}</span></div>
            </div>
            <button className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold text-lg hover:bg-blue-700 shadow-lg flex items-center justify-center gap-2" disabled={cart.length === 0} onClick={handleCheckout}><Printer size={20}/> PROSES & CETAK</button>
        </div>
      </div>
      {showReceipt && receiptData && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center print:bg-white print:inset-0 print:absolute print:items-start print:justify-start">
            <div className="bg-white p-8 w-[350px] shadow-2xl rounded-xl relative print:shadow-none print:w-full print:rounded-none">
                <button onClick={closeReceipt} className="absolute -top-4 -right-4 bg-red-500 text-white p-2 rounded-full shadow-lg print:hidden"><X size={20}/></button>
                <div className="text-center border-b-2 border-dashed border-slate-300 pb-4 mb-4">
                    <h2 className="text-2xl font-black text-slate-800 uppercase">AYAM PALUGADA</h2>
                    <p className="text-slate-500 text-xs font-bold mt-1 uppercase">{receiptData.branch}</p>
                </div>
                <div className="space-y-1 mb-4 text-xs font-mono text-slate-600">
                    <div className="flex justify-between"><span>Tgl:</span><span>{receiptData.date}</span></div>
                    <div className="flex justify-between"><span>Jam:</span><span>{receiptData.time}</span></div>
                </div>
                <div className="space-y-3 mb-4 min-h-[100px]">
                    {receiptData.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-sm">
                            <div className="flex gap-2"><span className="font-bold text-slate-700">{item.qty}x</span><span className="text-slate-600">{item.name}</span></div>
                            <span className="font-bold text-slate-800">{(item.price * item.qty).toLocaleString('id-ID')}</span>
                        </div>
                    ))}
                </div>
                <div className="border-t-2 border-dashed border-slate-300 pt-4 space-y-2">
                     <div className="flex justify-between text-lg font-black text-slate-900"><span>TOTAL</span><span>Rp {receiptData.total.toLocaleString('id-ID')}</span></div>
                </div>
                <button onClick={() => window.print()} className="w-full mt-6 py-3 bg-slate-900 text-white font-bold rounded-lg print:hidden">CETAK SEKARANG</button>
            </div>
        </div>
      )}
    </main>
  );
}