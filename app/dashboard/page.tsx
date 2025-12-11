"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, TrendingUp, Wallet, Users, Lock, ChevronRight, Loader2, Settings } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { supabase } from "@/lib/supabase"; 

// --- PIN RAHASIA PAK HAJI ---
const CORRECT_PIN = "111111"; 

export default function DashboardPage() {
  // STATE KEAMANAN
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // STATE DATA
  const [loading, setLoading] = useState(false); 
  const [summary, setSummary] = useState({ omset: 0, count: 0 });
  const [chartData, setChartData] = useState<any[]>([]);
  const [recentSales, setRecentSales] = useState<any[]>([]);

  // FUNGSI CEK PIN
  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === CORRECT_PIN) {
      setIsAuthorized(true);
      fetchData(); // Tarik data hanya kalau PIN benar
    } else {
      setErrorMsg("PIN Salah! Anda bukan Pak Haji 😡");
      setPinInput("");
    }
  };

  const fetchData = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) console.error(error);
    
    if (data) {
      setRecentSales(data.slice(0, 5)); 

      const totalOmset = data.reduce((acc, curr) => acc + curr.total_amount, 0);
      setSummary({ omset: totalOmset, count: data.length });

      const branchGroups = data.reduce((acc: any, curr) => {
        const branch = curr.branch || "Lainnya";
        if (!acc[branch]) acc[branch] = 0;
        acc[branch] += curr.total_amount;
        return acc;
      }, {});

      const chartFormatted = Object.keys(branchGroups).map((key, index) => ({
        name: key,
        total: branchGroups[key],
        color: ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'][index % 5]
      }));

      setChartData(chartFormatted);
    }
    setLoading(false);
  };

  // --- TAMPILAN 1: LOCK SCREEN (KALAU BELUM LOGIN) ---
  if (!isAuthorized) {
    return (
      <div className="h-screen bg-slate-900 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-sm text-center">
            <div className="bg-blue-100 p-4 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
                <Lock size={40} className="text-blue-600" />
            </div>
            <h1 className="text-2xl font-black text-slate-800 mb-2">RESTRICTED AREA</h1>
            <p className="text-slate-500 mb-6 text-sm">Halaman ini hanya untuk Owner (Pak Haji).</p>
            
            <form onSubmit={handleUnlock} className="space-y-4">
                <input 
                    type="password" 
                    placeholder="Masukkan 6 Digit PIN" 
                    className="w-full text-center text-2xl font-bold tracking-[0.5em] py-3 border-2 border-slate-200 rounded-xl focus:border-blue-600 focus:outline-none text-slate-800 placeholder:text-slate-300 placeholder:tracking-normal placeholder:text-sm"
                    maxLength={6}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    autoFocus
                />
                {errorMsg && <p className="text-red-500 text-xs font-bold animate-bounce">{errorMsg}</p>}
                
                <button type="submit" className="w-full py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2">
                    BUKA BRANKAS <ChevronRight size={18}/>
                </button>
            </form>

            <Link href="/" className="block mt-6 text-sm text-slate-400 hover:text-blue-600">
                &larr; Kembali ke Kasir
            </Link>
        </div>
      </div>
    );
  }

  // --- TAMPILAN 2: LOADING DATA ---
  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-slate-50 gap-4">
      <Loader2 className="animate-spin text-blue-600" size={48}/>
      <p className="text-slate-500 font-medium animate-pulse">Memverifikasi Identitas...</p>
    </div>
  );

  // --- TAMPILAN 3: DASHBOARD ASLI (SETELAH PIN BENAR) ---
  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans animate-in fade-in zoom-in duration-300">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
              Dashboard Owner <Lock size={18} className="text-green-500"/>
            </h1>
            <p className="text-slate-500 mt-1">Akses Diberikan: Pak Haji Gafar</p>
        </div>
        
        <div className="flex gap-3">
            {/* TOMBOL MANAJEMEN MENU (Hanya muncul di sini) */}
            <Link href="/dashboard/menu" className="px-5 py-2.5 bg-orange-500 text-white border border-orange-600 rounded-xl font-bold hover:bg-orange-600 transition-all flex items-center gap-2 shadow-lg shadow-orange-200">
                <Settings size={18}/> Manajemen Menu
            </Link>

            <button onClick={() => setIsAuthorized(false)} className="px-5 py-2.5 bg-red-50 text-red-600 border border-red-100 rounded-xl font-bold hover:bg-red-100 transition-all flex items-center gap-2">
                <Lock size={18}/> Kunci Kembali
            </button>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <SummaryCard 
          title="Total Omset Masuk" 
          value={`Rp ${summary.omset.toLocaleString('id-ID')}`} 
          icon={<Wallet className="text-white" />} color="bg-blue-600" trend="Verified" 
        />
        <SummaryCard 
          title="Jumlah Transaksi" 
          value={`${summary.count} Bon`} 
          icon={<Users className="text-white" />} color="bg-violet-600" trend="Verified" 
        />
        <SummaryCard 
          title="Laba Bersih (Est. 40%)" 
          value={`Rp ${(summary.omset * 0.4).toLocaleString('id-ID')}`} 
          icon={<TrendingUp className="text-white" />} color="bg-emerald-600" trend="Profit Aman 🚀" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* GRAFIK PEMASUKAN */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h2 className="text-xl font-bold text-slate-800 mb-6">Pemasukan Per Cabang</h2>
          <div className="h-[350px] w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `${val/1000}k`} tick={{fill: '#64748b'}} />
                      <Tooltip 
                        formatter={(val: number) => `Rp ${val.toLocaleString('id-ID')}`} 
                        cursor={{fill: '#f1f5f9'}}
                        contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                      />
                      <Bar dataKey="total" radius={[6, 6, 0, 0]} barSize={60}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                  </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-2">
                <TrendingUp size={32} className="opacity-20"/>
                <p>Belum ada data transaksi masuk hari ini.</p>
              </div>
            )}
          </div>
        </div>

        {/* TABEL PELANGGAN */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col h-full">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Users size={18} className="text-blue-600"/> Pelanggan Terbaru
            </h3>
            
            <div className="space-y-4 overflow-y-auto max-h-[400px] pr-2 custom-scrollbar">
              {recentSales.map((trx) => (
                <div key={trx.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-blue-200 transition-colors">
                   <div>
                      <p className="font-bold text-slate-800 text-sm">{trx.customer_name}</p>
                      <p className="text-[10px] text-slate-500 font-mono mt-1">
                        {new Date(trx.created_at).toLocaleTimeString('id-ID', {hour: '2-digit', minute:'2-digit'})} • {trx.branch}
                      </p>
                   </div>
                   <div className="text-right">
                      <p className="font-bold text-blue-600 text-sm">Rp {trx.total_amount.toLocaleString('id-ID')}</p>
                      <p className="text-[10px] text-slate-400 font-medium bg-white px-2 py-0.5 rounded-full border inline-block mt-1">
                        {trx.payment_method}
                      </p>
                   </div>
                </div>
              ))}
              {recentSales.length === 0 && (
                <p className="text-center text-slate-400 text-sm py-10">Menunggu pembeli pertama...</p>
              )}
            </div>
        </div>

      </div>
    </div>
  );
}

function SummaryCard({ title, value, icon, color, trend }: any) {
    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-md transition-shadow">
            <div>
                <p className="text-slate-400 text-sm font-medium mb-1">{title}</p>
                <h3 className="text-2xl md:text-3xl font-bold text-slate-800 tracking-tight">{value}</h3>
                <p className={`text-xs font-bold mt-2 ${trend.includes('Aman') || trend.includes('Verified') ? 'text-green-500' : 'text-blue-500'}`}>{trend}</p>
            </div>
            <div className={`p-4 rounded-xl shadow-lg ${color} shadow-${color.replace('bg-', '')}/30 text-white`}>
                {icon}
            </div>
        </div>
    )
}