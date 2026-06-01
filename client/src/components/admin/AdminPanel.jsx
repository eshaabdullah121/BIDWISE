import React, { useState, useEffect } from 'react';
import {
  Users, Package, DollarSign, AlertTriangle, CheckCircle, XCircle,
  TrendingUp, ShieldCheck, Flag, Search, MoreHorizontal, Star,
  UserCheck, Ban, Eye, BarChart2, Activity, Loader2, Gavel, Edit2, Trash2, RefreshCw,
} from 'lucide-react';
import { adminAPI } from '../../services/api';
import Badge from '../ui/Badge';

const TABS = [
  { key: 'overview', label: 'Overview', icon: BarChart2 },
  { key: 'users', label: 'Users', icon: Users },
  { key: 'listings', label: 'Listings', icon: Package },
  { key: 'bids', label: 'Bids', icon: Gavel },
  { key: 'reports', label: 'Reports', icon: Flag },
];

const StatCard = ({ icon: Icon, label, value, sub, accent, alert }) => (
  <div className={`stat-card relative overflow-hidden ${alert ? 'ring-1 ring-red-500/30' : ''}`}>
    {alert && <div className="absolute top-0 right-0 w-16 h-16 bg-red-500/5 rounded-bl-3xl" />}
    <div className="flex items-center justify-between mb-3">
      <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">{label}</p>
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${accent}`}>
        <Icon className={`w-4 h-4 ${alert ? 'text-red-400' : 'text-white'}`} />
      </div>
    </div>
    <p className={`font-extrabold text-2xl tracking-tight ${alert ? 'text-red-400' : 'text-white'}`}>{value}</p>
    {sub && <p className="text-slate-500 text-xs mt-1">{sub}</p>}
  </div>
);

const OverviewTab = () => {
  const [pending, setPending] = useState([]);
  const [revenue, setRevenue] = useState([]);

  useEffect(() => {
    adminAPI.getPendingAuctions().then((d) => setPending(d?.data || [])).catch(() => setPending([]));
    adminAPI.getRevenueAnalytics().then((d) => setRevenue(d?.months || [])).catch(() => setRevenue([]));
  }, []);

  const barMax = Math.max(...revenue.map((m) => m.revenue), 1);

  const handleApprove = async (id) => {
    await adminAPI.approveAuction(id).catch(() => {});
    setPending((p) => p.filter((a) => (a._id || a.id) !== id));
  };
  const handleReject = async (id) => {
    await adminAPI.rejectAuction(id, 'Policy violation').catch(() => {});
    setPending((p) => p.filter((a) => (a._id || a.id) !== id));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue chart */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-amber-400" />
            <h3 className="text-white font-semibold text-sm">Platform Revenue (12mo)</h3>
          </div>
          {revenue.length > 0 ? (
            <>
              <div className="flex items-end gap-1 h-28">
                {revenue.map((m, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center">
                    <div
                      className="w-full rounded-t bg-gradient-to-t from-blue-600 to-blue-400 opacity-80 hover:opacity-100 transition-opacity"
                      style={{ height: `${(m.revenue / barMax) * 104}px`, minHeight: m.revenue > 0 ? '4px' : '0' }}
                    />
                  </div>
                ))}
              </div>
              <div className="flex justify-between mt-2">
                {revenue.map((m) => (
                  <span key={m.month} className="text-slate-600 text-[8px] flex-1 text-center">{m.month}</span>
                ))}
              </div>
            </>
          ) : (
            <p className="text-slate-600 text-sm text-center py-8">No revenue data yet</p>
          )}
        </div>

        {/* Pending count card */}
        <div className="card p-5">
          <h3 className="text-white font-semibold text-sm mb-4">Pending Approvals Summary</h3>
          <div className="flex items-center justify-center h-28">
            <div className="text-center">
              <p className="text-5xl font-black text-amber-400">{pending.length}</p>
              <p className="text-slate-500 text-sm mt-2">listings awaiting review</p>
            </div>
          </div>
        </div>
      </div>

      {/* Pending approvals list */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <h3 className="text-white font-semibold text-sm">Pending Approvals</h3>
            <span className="bg-amber-500/20 text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded-full">{pending.length}</span>
          </div>
        </div>
        {pending.length === 0 ? (
          <p className="text-slate-600 text-sm text-center py-10">No listings pending approval</p>
        ) : (
          <div className="divide-y divide-slate-700/30">
            {pending.map((l) => {
              const id = l._id || l.id;
              return (
                <div key={id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-800/50 transition-colors">
                  <img src={l.images?.[0] || '/placeholder.jpg'} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{l.title}</p>
                    <p className="text-slate-500 text-xs">{l.seller?.name || l.sellerName} · {l.category}</p>
                  </div>
                  <p className="text-white font-semibold text-sm">${(l.startingBid || l.currentBid || 0).toLocaleString()}</p>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => handleApprove(id)} className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 text-xs font-semibold rounded-lg transition-colors">
                      <CheckCircle className="w-3 h-3" /> Approve
                    </button>
                    <button onClick={() => handleReject(id)} className="flex items-center gap-1 px-3 py-1.5 bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-semibold rounded-lg transition-colors">
                      <XCircle className="w-3 h-3" /> Reject
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

const UsersTab = () => {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const load = (q = '') => {
    setLoading(true);
    adminAPI.getUsers({ search: q })
      .then((d) => { setUsers(d?.data || []); setTotal(d?.pagination?.total || 0); })
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSearch = (e) => { setSearch(e.target.value); load(e.target.value); };

  const toggleStatus = async (id, current) => {
    const next = current === 'active' ? 'suspended' : 'active';
    const updated = await adminAPI.updateUserStatus(id, next).catch(() => null);
    if (updated !== null) setUsers((prev) => prev.map((u) => (u._id === id ? { ...u, status: next } : u)));
  };

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center gap-3 p-5 border-b border-slate-700">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
          <input value={search} onChange={handleSearch} placeholder="Search users…" className="input-field pl-9 py-2 text-xs" />
        </div>
        <span className="text-slate-500 text-xs">{total.toLocaleString()} total users</span>
      </div>
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 text-amber-400 animate-spin" /></div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700/50">
                {['User', 'Role', 'Status', 'Joined', 'Sales', 'Rating', 'Actions'].map((h) => (
                  <th key={h} className="text-left text-[10px] text-slate-500 uppercase tracking-widest font-semibold px-5 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/30">
              {users.length === 0 && (
                <tr><td colSpan={7} className="text-center text-slate-600 py-10">No users found</td></tr>
              )}
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-slate-700/20 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                        {(u.name || '?')[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="text-white text-sm font-medium">{u.name}</p>
                        <p className="text-slate-500 text-xs">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={u.role === 'seller' ? 'amber' : u.role === 'admin' ? 'blue' : 'slate'} className="capitalize">{u.role}</Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={u.status === 'active' ? 'success' : 'red'} className="capitalize">{u.status}</Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="text-slate-400 text-xs">{new Date(u.createdAt).toLocaleDateString()}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="text-white text-sm font-medium">{u.sellerStats?.totalSales ?? 0}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    {u.sellerStats?.sellerRating ? (
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                        <span className="text-slate-300 text-xs font-medium">{u.sellerStats.sellerRating}</span>
                      </div>
                    ) : <span className="text-slate-600 text-xs">—</span>}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => toggleStatus(u._id, u.status)}
                        className={`p-1.5 rounded-lg transition-colors hover:bg-slate-700 ${u.status === 'active' ? 'text-slate-500 hover:text-red-400' : 'text-slate-500 hover:text-emerald-400'}`}
                        title={u.status === 'active' ? 'Suspend' : 'Activate'}
                      >
                        {u.status === 'active' ? <Ban className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const STATUS_VARIANT = { live: 'success', ended: 'slate', sold: 'blue', draft: 'amber', pendingApproval: 'amber', rejected: 'red' };

const ListingsTab = () => {
  const [auctions, setAuctions] = useState([]);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const load = (s = '') => {
    setLoading(true);
    adminAPI.getAllAuctions({ status: s || undefined })
      .then((d) => { setAuctions(d?.data || []); setTotal(d?.pagination?.total || 0); })
      .catch(() => setAuctions([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleRemove = async (id) => {
    if (!window.confirm('Remove this listing?')) return;
    await adminAPI.removeAuction(id).catch(() => {});
    setAuctions((prev) => prev.filter((a) => a._id !== id));
    setTotal((t) => t - 1);
  };

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between p-5 border-b border-slate-700">
        <h3 className="text-white font-semibold text-sm">All Listings</h3>
        <div className="flex items-center gap-3">
          <span className="text-slate-500 text-xs">{total.toLocaleString()} total</span>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); load(e.target.value); }}
            className="input-field py-1.5 text-xs w-36"
          >
            <option value="">All statuses</option>
            {['live', 'pendingApproval', 'ended', 'sold', 'draft', 'rejected'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 text-amber-400 animate-spin" /></div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700/50">
                {['Item', 'Seller', 'Category', 'Current Bid', 'Bids', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="text-left text-[10px] text-slate-500 uppercase tracking-widest font-semibold px-5 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/30">
              {auctions.length === 0 && (
                <tr><td colSpan={7} className="text-center text-slate-600 py-10">No listings found</td></tr>
              )}
              {auctions.map((l) => (
                <tr key={l._id} className="hover:bg-slate-700/20 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <img src={l.images?.[0] || '/placeholder.jpg'} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                      <span className="text-white text-sm font-medium line-clamp-1 max-w-[160px]">{l.title}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5"><span className="text-slate-400 text-xs">{l.seller?.name || l.sellerName || '—'}</span></td>
                  <td className="px-5 py-3.5"><span className="text-slate-400 text-xs">{l.category}</span></td>
                  <td className="px-5 py-3.5"><span className="text-white font-semibold text-sm">${(l.currentBid || 0).toLocaleString()}</span></td>
                  <td className="px-5 py-3.5"><span className="text-slate-300 text-sm">{l.bidCount || 0}</span></td>
                  <td className="px-5 py-3.5"><Badge variant={STATUS_VARIANT[l.status] || 'slate'} className="capitalize">{l.status}</Badge></td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1">
                      <button onClick={() => handleRemove(l._id)} className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-slate-700 rounded-lg transition-colors" title="Remove"><XCircle className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const ReportsTab = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getReports()
      .then((d) => setReports(d?.data || []))
      .catch(() => setReports([]))
      .finally(() => setLoading(false));
  }, []);

  const resolve = async (id, status) => {
    await adminAPI.resolveReport(id, status).catch(() => {});
    setReports((prev) => prev.filter((r) => r._id !== id));
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 text-amber-400 animate-spin" /></div>;

  if (reports.length === 0) return (
    <div className="card p-10 text-center text-slate-600">No open reports</div>
  );

  return (
    <div className="space-y-3">
      {reports.map((r) => (
        <div key={r._id} className="card p-5 flex items-start gap-4">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 bg-red-500/15 text-red-400">
            <Flag className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-white text-sm font-medium">{r.listing?.title || 'Listing removed'}</p>
                <p className="text-slate-400 text-xs truncate max-w-xs">{r.reason}</p>
              </div>
              <Badge variant="red" className="flex-shrink-0">Open</Badge>
            </div>
            <p className="text-slate-400 text-xs mt-1.5">
              Reported by <span className="text-slate-300">{r.reporter?.name || 'Anonymous'}</span>
              {' · '}{new Date(r.createdAt).toLocaleDateString()}
            </p>
            <div className="flex items-center gap-2 mt-3">
              <button onClick={() => resolve(r._id, 'dismissed')} className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 text-xs font-semibold rounded-lg transition-colors">
                <CheckCircle className="w-3 h-3" /> Dismiss
              </button>
              <button onClick={() => resolve(r._id, 'resolved')} className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-semibold rounded-lg transition-colors">
                <XCircle className="w-3 h-3" /> Resolve
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const BidsTab = () => {
  const [bids, setBids] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [resetting, setResetting] = useState(false);

  const load = () => {
    setLoading(true);
    adminAPI.getBids({ limit: 100 })
      .then((d) => { setBids(d?.data || []); setTotal(d?.pagination?.total || 0); })
      .catch(() => setBids([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleEdit = async (bid) => {
    const next = window.prompt(`Edit bid amount (currently $${bid.amount})`, String(bid.amount));
    if (next === null) return;
    const amt = parseFloat(next);
    if (!Number.isFinite(amt) || amt <= 0) return alert('Enter a positive number');
    try { await adminAPI.updateBid(bid._id, amt); load(); }
    catch (e) { alert(e.message); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this bid?')) return;
    try {
      await adminAPI.deleteBid(id);
      setBids((p) => p.filter((b) => b._id !== id));
      setTotal((t) => t - 1);
    } catch (e) { alert(e.message); }
  };

  const handleResetDemo = async () => {
    if (!window.confirm('Clear ALL bids on demo (admin-owned) auctions and reset their prices to starting price?')) return;
    setResetting(true);
    try {
      const r = await adminAPI.resetDemoData();
      alert(`Reset complete. Auctions reset: ${r?.auctionsReset ?? 0}, bids deleted: ${r?.bidsDeleted ?? 0}`);
      load();
    } catch (e) { alert(e.message); }
    finally { setResetting(false); }
  };

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between p-5 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <h3 className="text-white font-semibold text-sm">All Bids</h3>
          <span className="text-slate-500 text-xs">{total.toLocaleString()} total</span>
        </div>
        <button
          onClick={handleResetDemo}
          disabled={resetting}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"
          title="Remove all bids on admin-owned demo auctions and reset their prices"
        >
          {resetting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
          Reset Demo Data
        </button>
      </div>
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 text-amber-400 animate-spin" /></div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700/50">
                {['Bidder', 'Auction', 'Amount', 'Placed', 'Actions'].map((h) => (
                  <th key={h} className="text-left text-[10px] text-slate-500 uppercase tracking-widest font-semibold px-5 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/30">
              {bids.length === 0 && (
                <tr><td colSpan={5} className="text-center text-slate-600 py-10">No bids placed yet</td></tr>
              )}
              {bids.map((b) => (
                <tr key={b._id} className="hover:bg-slate-700/20 transition-colors">
                  <td className="px-5 py-3.5">
                    <p className="text-white text-sm font-medium">{b.bidder?.name || '—'}</p>
                    <p className="text-slate-500 text-xs">{b.bidder?.email || ''}</p>
                  </td>
                  <td className="px-5 py-3.5"><span className="text-slate-300 text-sm line-clamp-1 max-w-[260px]">{b.auction?.title || '—'}</span></td>
                  <td className="px-5 py-3.5"><span className="text-amber-400 font-bold text-sm">${(b.amount || 0).toLocaleString()}</span></td>
                  <td className="px-5 py-3.5"><span className="text-slate-400 text-xs">{new Date(b.createdAt).toLocaleString()}</span></td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1">
                      <button onClick={() => handleEdit(b)} className="p-1.5 text-slate-500 hover:text-amber-400 hover:bg-slate-700 rounded-lg transition-colors" title="Edit amount"><Edit2 className="w-3.5 h-3.5" /></button>
                      <button onClick={() => handleDelete(b._id)} className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-slate-700 rounded-lg transition-colors" title="Delete bid"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const tabComponents = { overview: OverviewTab, users: UsersTab, listings: ListingsTab, bids: BidsTab, reports: ReportsTab };

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const TabContent = tabComponents[activeTab];

  useEffect(() => {
    adminAPI.getDashboard()
      .then((d) => setStats(d?.stats || {}))
      .catch(() => setStats({ totalUsers: 0, activeAuctions: 0, totalRevenue: 0, newUsersToday: 0, pendingApprovals: 0, reportedListings: 0, platformFeeRate: 5 }))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
    </div>
  );

  const s = stats || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-slide-up">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="section-label">Administration</p>
          <h1 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-3">
            Admin Panel
            <span className="inline-flex items-center gap-1.5 bg-violet-500/15 text-violet-400 text-xs font-bold px-2.5 py-1 rounded-lg border border-violet-500/20">
              <ShieldCheck className="w-3.5 h-3.5" /> Staff Access
            </span>
          </h1>
        </div>
        <div className="text-right">
          <p className="text-slate-500 text-xs">Platform fee</p>
          <p className="text-amber-400 font-bold text-lg">{s.platformFeeRate ?? 5}%</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
        <StatCard icon={Users} label="Total Users" value={(s.totalUsers || 0).toLocaleString()} sub={`+${s.newUsersToday || 0} today`} accent="bg-blue-500/20" />
        <StatCard icon={Package} label="Active Auctions" value={(s.activeAuctions || 0).toLocaleString()} accent="bg-emerald-500/20" />
        <StatCard icon={DollarSign} label="Total Revenue" value={`$${((s.totalRevenue || 0) / 1000).toFixed(0)}k`} sub="All time" accent="bg-amber-500/20" />
        <StatCard icon={TrendingUp} label="New Users" value={s.newUsersToday || 0} sub="Today" accent="bg-teal-500/20" />
        <StatCard icon={AlertTriangle} label="Pending" value={s.pendingApprovals || 0} sub="Awaiting review" accent="bg-amber-500/10" alert />
        <StatCard icon={Flag} label="Reports" value={s.reportedListings || 0} sub="Need attention" accent="bg-red-500/10" alert />
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-slate-800/60 border border-slate-700 rounded-xl p-1 mb-6 w-fit">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              activeTab === key
                ? 'bg-amber-500 text-slate-900 shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-700/60'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
            {key === 'reports' && s.reportedListings > 0 && (
              <span className={`text-[10px] font-bold px-1.5 rounded-full ${activeTab === key ? 'bg-slate-900/30 text-slate-900' : 'bg-red-500/20 text-red-400'}`}>
                {s.reportedListings}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <TabContent />
    </div>
  );
};

export default AdminPanel;
