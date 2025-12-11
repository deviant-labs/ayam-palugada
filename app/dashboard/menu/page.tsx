"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, Edit2, Save, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function MenuManagerPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ id: 0, name: "", price: "", category: "Makanan", image: "" });

  useEffect(() => { fetchProducts(); }, []);

  const fetchProducts = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });
    if (data) setProducts(data);
    setLoading(false);
  };

  const handleDelete = async (id: number) => {
    if (confirm("Yakin mau hapus menu ini Pak Haji?")) {
      await supabase.from('products').delete().eq('id', id);
      fetchProducts();
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: formData.name,
      price: parseInt(formData.price),
      category: formData.category,
      image: formData.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=300"
    };

    if (isEditing) {
      await supabase.from('products').update(payload).eq('id', formData.id);
    } else {
      await supabase.from('products').insert([payload]);
    }
    setFormData({ id: 0, name: "", price: "", category: "Makanan", image: "" });
    setIsEditing(false);
    fetchProducts();
    alert("Berhasil disimpan!");
  };

  const handleEdit = (item: any) => {
    setFormData({ id: item.id, name: item.name, price: item.price.toString(), category: item.category, image: item.image });
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8 font-sans">
      <div className="max-w-4xl mx-auto flex items-center justify-between mb-8">
        <div><h1 className="text-3xl font-bold text-slate-900">Atur Menu Makanan 🍽️</h1><p className="text-slate-500">Tambah atau ubah harga menu di sini.</p></div>
        <Link href="/dashboard" className="px-5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-700 font-bold hover:bg-slate-100 flex items-center gap-2"><ArrowLeft size={18}/> Kembali ke Dashboard</Link>
      </div>

      <div className="max-w-4xl mx-auto bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-10">
        <h2 className="font-bold text-lg mb-4 flex items-center gap-2">{isEditing ? <Edit2 size={20} className="text-orange-500"/> : <Plus size={20} className="text-blue-500"/>} {isEditing ? "Edit Menu" : "Tambah Menu Baru"}</h2>
        <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1"><label className="text-xs font-bold text-slate-500">Nama Menu</label><input required type="text" placeholder="Contoh: Es Pisang Ijo" className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}/></div>
            <div className="space-y-1"><label className="text-xs font-bold text-slate-500">Harga (Rupiah)</label><input required type="number" placeholder="Contoh: 15000" className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})}/></div>
            <div className="space-y-1"><label className="text-xs font-bold text-slate-500">Kategori</label><select className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})}><option>Makanan</option><option>Minuman</option><option>Camilan</option><option>Tambahan</option></select></div>
            <div className="space-y-1"><label className="text-xs font-bold text-slate-500">Link Foto (URL)</label><input type="text" placeholder="https://..." className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" value={formData.image} onChange={(e) => setFormData({...formData, image: e.target.value})}/></div>
            <div className="md:col-span-2 flex gap-2 pt-2"><button type="submit" className={`flex-1 py-3 text-white font-bold rounded-xl flex items-center justify-center gap-2 ${isEditing ? 'bg-orange-500 hover:bg-orange-600' : 'bg-blue-600 hover:bg-blue-700'}`}><Save size={18}/> {isEditing ? "Simpan Perubahan" : "Tambah Menu"}</button>{isEditing && (<button type="button" onClick={() => {setIsEditing(false); setFormData({id:0, name:"", price:"", category:"Makanan", image:""})}} className="px-6 py-3 bg-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-300">Batal</button>)}</div>
        </form>
      </div>

      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? <div className="flex items-center gap-2"><Loader2 className="animate-spin"/> Loading...</div> : products.map((item) => (
            <div key={item.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                <img src={item.image} alt={item.name} className="w-20 h-20 rounded-lg object-cover bg-slate-100"/>
                <div className="flex-1"><h3 className="font-bold text-slate-800">{item.name}</h3><p className="text-xs text-slate-500 mb-1">{item.category}</p><p className="font-bold text-blue-600">Rp {item.price.toLocaleString('id-ID')}</p></div>
                <div className="flex flex-col gap-2"><button onClick={() => handleEdit(item)} className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-orange-100 hover:text-orange-600"><Edit2 size={18}/></button><button onClick={() => handleDelete(item.id)} className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-red-100 hover:text-red-600"><Trash2 size={18}/></button></div>
            </div>
        ))}
      </div>
    </div>
  );
}