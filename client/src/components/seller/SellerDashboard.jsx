import React, { useState, useEffect } from 'react';
import {
  DollarSign, Package, Star, TrendingUp, Plus, Eye, Edit3,
  Trash2, Clock, CheckCircle, XCircle, BarChart2, Upload, X, Loader2,
} from 'lucide-react';
import { usersAPI, auctionsAPI } from '../../services/api';
import CountdownTimer from '../ui/CountdownTimer';
import Badge from '../ui/Badge';

const StatCard = ({ icon: Icon, label, value, sub, accent }) => (
  <div className="stat-card">
    <div className="flex items-center justify-between mb-3">
      <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">{label}</p>
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${accent ?? 'bg-slate-700'}`}>
        <Icon className="w-4 h-4 text-white" />
      </div>
    </div>
    <p className="text-white font-extrabold text-2xl tracking-tight">{value}</p>
    {sub && <p className="text-slate-500 text-xs mt-1">{sub}</p>}
  </div>
);

const statusVariant = { active: 'success', ended: 'slate', sold: 'blue', pending: 'amber', cancelled: 'red' };

const CATEGORY_OPTIONS = [
  { value: 'electronics', label: 'Electronics' },
  { value: 'fashion', label: 'Fashion' },
  { value: 'furniture', label: 'Furniture' },
  { value: 'home', label: 'Home & Appliances' },
  { value: 'collectibles', label: 'Art & Collectibles' },
  { value: 'books', label: 'Books & Media' },
  { value: 'tech', label: 'Tech & Gadgets' },
  { value: 'gaming', label: 'Gaming' },
  { value: 'others', label: 'Other' },
];

const DURATION_OPTIONS = [
  { value: 1, label: '1 Day' },
  { value: 3, label: '3 Days' },
  { value: 7, label: '7 Days' },
  { value: 14, label: '14 Days' },
];

const CreateListingModal = ({ onClose }) => {
  const [form, setForm] = useState({ title: '', category: '', startPrice: '', bidIncrement: '1', buyNow: '', condition: 'used', description: '', durationDays: 7 });
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = React.useRef(null);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleFiles = (e) => {
    const files = Array.from(e.target.files).slice(0, 8);
    setImages(files);
    setPreviews(files.map((f) => URL.createObjectURL(f)));
  };

  const removeImage = (i) => {
    setImages((prev) => prev.filter((_, idx) => idx !== i));
    setPreviews((prev) => {
      URL.revokeObjectURL(prev[i]);
      return prev.filter((_, idx) => idx !== i);
    });
  };

  const handleSubmit = async (asDraft = false) => {
    setError(null);
    if (!form.title || !form.category || !form.startPrice || !form.description) {
      setError('Title, category, starting price, and description are required.');
      return;
    }
    setSubmitting(true);
    try {
      const endTime = new Date();
      endTime.setDate(endTime.getDate() + Number(form.durationDays));
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('category', form.category);
      fd.append('condition', form.condition);
      fd.append('startingPrice', form.startPrice);
      fd.append('bidIncrement', form.bidIncrement || '1');
      fd.append('description', form.description);
      fd.append('endTime', endTime.toISOString());
      if (form.buyNow) fd.append('buyNowPrice', form.buyNow);
      images.forEach((img) => fd.append('images', img));
      await auctionsAPI.create(fd);
      onClose(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-xl shadow-2xl animate-slide-up max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-slate-700 sticky top-0 bg-slate-800 z-10">
          <h2 className="text-white font-bold text-lg">Create New Listing</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 space-y-4">

          {/* Image upload */}
          <div>
            <label className="text-slate-400 text-xs mb-1.5 block font-medium">Photos (up to 8)</label>
            {previews.length > 0 ? (
              <div className="grid grid-cols-4 gap-2 mb-2">
                {previews.map((src, i) => (
                  <div key={i} className="relative group aspect-square">
                    <img src={src} alt="" className="w-full h-full object-cover rounded-lg" />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute top-1 right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3 text-white" />
                    </button>
                    {i === 0 && <span className="absolute bottom-1 left-1 text-[9px] bg-amber-500 text-slate-900 font-bold px-1 rounded">Cover</span>}
                  </div>
                ))}
                {previews.length < 8 && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-square border-2 border-dashed border-slate-600 rounded-lg flex items-center justify-center text-slate-500 hover:border-amber-500/50 hover:text-amber-400 transition-colors"
                  >
                    <Upload className="w-5 h-5" />
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-slate-600 rounded-xl p-8 flex flex-col items-center gap-3 hover:border-amber-500/50 transition-colors"
              >
                <div className="w-12 h-12 rounded-xl bg-slate-700 flex items-center justify-center">
                  <Upload className="w-5 h-5 text-slate-400" />
                </div>
                <div className="text-center">
                  <p className="text-white text-sm font-medium">Upload Photos</p>
                  <p className="text-slate-500 text-xs mt-0.5">PNG, JPG, WebP · up to 10 MB each · max 8</p>
                  <p className="text-slate-600 text-xs mt-1">From your device or camera</p>
                </div>
              </button>
            )}
            {/* Hidden file input — accepts files + camera */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              capture="environment"
              onChange={handleFiles}
              className="hidden"
            />
          </div>

          <div>
            <label className="text-slate-400 text-xs mb-1.5 block font-medium">Listing Title *</label>
            <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. Apple MacBook Pro 14&quot; M3" className="input-field" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-slate-400 text-xs mb-1.5 block font-medium">Category *</label>
              <select name="category" value={form.category} onChange={handleChange} className="input-field">
                <option value="">Select…</option>
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-slate-400 text-xs mb-1.5 block font-medium">Condition *</label>
              <select name="condition" value={form.condition} onChange={handleChange} className="input-field">
                <option value="new">New</option>
                <option value="used">Used</option>
                <option value="refurbished">Refurbished</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-slate-400 text-xs mb-1.5 block font-medium">Starting Price ($) *</label>
              <input name="startPrice" type="number" value={form.startPrice} onChange={handleChange} placeholder="0.00" min="1" className="input-field" />
            </div>
            <div>
              <label className="text-slate-400 text-xs mb-1.5 block font-medium">Buy Now Price ($)</label>
              <input name="buyNow" type="number" value={form.buyNow} onChange={handleChange} placeholder="Optional" className="input-field" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-slate-400 text-xs mb-1.5 block font-medium">Bid Increment ($)</label>
              <input name="bidIncrement" type="number" value={form.bidIncrement} onChange={handleChange} placeholder="1" min="1" className="input-field" />
            </div>
            <div>
              <label className="text-slate-400 text-xs mb-1.5 block font-medium">Duration *</label>
              <select name="durationDays" value={form.durationDays} onChange={handleChange} className="input-field">
                {DURATION_OPTIONS.map((d) => (
                  <option key={d.value} value={d.value}>{d.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-slate-400 text-xs mb-1.5 block font-medium">Description *</label>
            <textarea
              name="description" value={form.description} onChange={handleChange}
              rows={4} placeholder="Describe your item in detail — condition, specs, what's included…"
              className="input-field resize-none"
            />
          </div>

          {error && <p className="text-red-400 text-xs">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button onClick={onClose} className="btn-secondary flex-1" disabled={submitting}>Cancel</button>
            <button onClick={() => handleSubmit(false)} disabled={submitting} className="btn-primary flex-1">
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><CheckCircle className="w-4 h-4" /> Submit for Review</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const SellerDashboard = () => {
  const [showCreate, setShowCreate] = useState(false);
  const [activeTab, setActiveTab] = useState('active');
  const [stats, setStats] = useState(null);
  const [allListings, setAllListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [dashData, listingsData] = await Promise.all([
          usersAPI.getSellerDashboard(),
          auctionsAPI.getMy(),
        ]);
        setStats({
          totalRevenue: dashData?.stats?.totalRevenue || 0,
          activeListings: dashData?.stats?.activeAuctions || 0,
          totalSales: dashData?.stats?.soldAuctions || 0,
          avgRating: dashData?.stats?.avgRating || '—',
          watchlistAdds: dashData?.stats?.totalBidsOnMyAuctions || 0,
          pendingOrders: dashData?.stats?.endedAuctions || 0,
          monthlyRevenue: Array(7).fill(0),
        });
        setAllListings(listingsData?.data || []);
      } catch {
        setStats({ totalRevenue: 0, activeListings: 0, totalSales: 0, avgRating: '—', watchlistAdds: 0, pendingOrders: 0, monthlyRevenue: Array(7).fill(0) });
        setAllListings([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this listing?')) return;
    try {
      await auctionsAPI.remove(id);
      setAllListings((prev) => prev.filter((l) => l.id !== id && l._id !== id));
    } catch {}
  };

  const filtered = allListings.filter((l) => activeTab === 'all' || l.status === activeTab);
  const monthlyRevenue = stats?.monthlyRevenue || Array(7).fill(0);
  const barMax = Math.max(...monthlyRevenue, 1);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-slide-up">
      {showCreate && <CreateListingModal onClose={(refresh) => { setShowCreate(false); if (refresh) { setLoading(true); Promise.all([usersAPI.getSellerDashboard(), auctionsAPI.getMy()]).then(([d, l]) => { setStats({ totalRevenue: d?.stats?.totalRevenue || 0, activeListings: d?.stats?.activeAuctions || 0, totalSales: d?.stats?.soldAuctions || 0, avgRating: '—', watchlistAdds: d?.stats?.totalBidsOnMyAuctions || 0, pendingOrders: 0, monthlyRevenue: Array(7).fill(0) }); setAllListings(l?.data || []); }).catch(() => {}).finally(() => setLoading(false)); }}} />}

      {/* Page header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="section-label">Seller Hub</p>
          <h1 className="text-2xl md:text-3xl font-bold text-white">Your Dashboard</h1>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> Create Listing
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={DollarSign} label="Total Revenue" value={`$${(stats?.totalRevenue || 0).toLocaleString()}`} sub="All time" accent="bg-emerald-500/20" />
        <StatCard icon={Package} label="Active Listings" value={stats?.activeListings ?? 0} sub={`${stats?.pendingOrders ?? 0} pending`} accent="bg-blue-500/20" />
        <StatCard icon={TrendingUp} label="Total Sales" value={stats?.totalSales ?? 0} sub="Completed" accent="bg-amber-500/20" />
        <StatCard icon={Star} label="Avg. Rating" value={stats?.avgRating ?? '—'} sub={`${stats?.watchlistAdds ?? 0} watchlist adds`} accent="bg-violet-500/20" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-6">
        {/* ── Listings table ── */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-slate-700">
            <h2 className="text-white font-semibold">My Listings</h2>
            <div className="flex items-center gap-1 bg-slate-900/60 rounded-lg p-1">
              {['active', 'sold', 'pending', 'all'].map((tab) => (
                <button key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold capitalize transition-all ${
                    activeTab === tab ? 'bg-amber-500 text-slate-900' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700/50">
                  {['Item', 'Category', 'Current Bid', 'Status', 'Time Left', 'Actions'].map((h) => (
                    <th key={h} className="text-left text-[10px] text-slate-500 uppercase tracking-widest font-semibold px-5 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/30">
                {filtered.map((l) => (
                  <tr key={l._id || l.id} className="hover:bg-slate-700/20 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img src={l.images?.[0] || l.image || '/placeholder.jpg'} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                        <span className="text-white text-sm font-medium line-clamp-1 max-w-[160px]">{l.title}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-slate-400 text-xs">{l.category}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-white font-semibold text-sm">${l.currentBid.toLocaleString()}</span>
                      <span className="text-slate-500 text-xs ml-1.5">({l.bidCount} bids)</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={statusVariant[l.status] ?? 'slate'} className="capitalize">{l.status}</Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      {l.status === 'active' ? (
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-amber-400" />
                          <CountdownTimer endsAt={l.endTime || l.endsAt} className="text-amber-400 text-xs font-mono font-medium" />
                        </div>
                      ) : (
                        <span className="text-slate-600 text-xs">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1">
                        <button className="p-1.5 text-slate-500 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"><Eye className="w-3.5 h-3.5" /></button>
                        <button className="p-1.5 text-slate-500 hover:text-blue-400 hover:bg-slate-700 rounded-lg transition-colors"><Edit3 className="w-3.5 h-3.5" /></button>
                        <button onClick={() => handleDelete(l.id || l._id)} className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-slate-700 rounded-lg transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Right sidebar ── */}
        <div className="space-y-4">
          {/* Revenue chart */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <BarChart2 className="w-4 h-4 text-amber-400" />
              <h3 className="text-white font-semibold text-sm">Monthly Revenue</h3>
            </div>
            <div className="flex items-end gap-1.5 h-24">
              {monthlyRevenue.map((v, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className="w-full rounded-t-md bg-gradient-to-t from-amber-600 to-amber-400 transition-all"
                    style={{ height: `${(v / barMax) * 88}px` }}
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-2">
              {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'].map((m) => (
                <span key={m} className="text-slate-600 text-[9px] flex-1 text-center">{m}</span>
              ))}
            </div>
          </div>

          {/* Quick actions */}
          <div className="card p-5">
            <h3 className="text-white font-semibold text-sm mb-3">Quick Actions</h3>
            <div className="space-y-2">
              {[
                { icon: Plus, label: 'Create New Listing', action: () => setShowCreate(true), primary: true },
                { icon: Package, label: 'View All Orders', action: () => {}, primary: false },
                { icon: BarChart2, label: 'Analytics Report', action: () => {}, primary: false },
              ].map(({ icon: Icon, label, action, primary }) => (
                <button
                  key={label}
                  onClick={action}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    primary
                      ? 'bg-amber-500/15 text-amber-400 hover:bg-amber-500/25 border border-amber-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-700/60'
                  }`}
                >
                  <Icon className="w-4 h-4" /> {label}
                </button>
              ))}
            </div>
          </div>

          {/* Performance */}
          <div className="card p-5">
            <h3 className="text-white font-semibold text-sm mb-4">Performance</h3>
            {[
              { label: 'Response Rate', value: 98, color: 'bg-emerald-500' },
              { label: 'Dispatch Time', value: 95, color: 'bg-blue-500' },
              { label: 'Positive Feedback', value: 97, color: 'bg-amber-500' },
            ].map(({ label, value, color }) => (
              <div key={label} className="mb-3 last:mb-0">
                <div className="flex justify-between mb-1">
                  <span className="text-slate-400 text-xs">{label}</span>
                  <span className="text-white text-xs font-semibold">{value}%</span>
                </div>
                <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                  <div className={`h-full ${color} rounded-full`} style={{ width: `${value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerDashboard;
