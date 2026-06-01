import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Package, ShoppingBag, Heart, Gavel, Star, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usersAPI, auctionsAPI } from '../services/api';

const TABS = [
  { key: 'purchases', label: 'Purchases', icon: ShoppingBag },
  { key: 'sales', label: 'Sales', icon: Package },
  { key: 'watchlist', label: 'Watchlist', icon: Heart },
  { key: 'bids', label: 'My Bids', icon: Gavel },
];

const ItemRow = ({ item, right }) => (
  <Link to={`/listing/${item._id || item.id}`} className="flex items-center gap-4 p-4 bg-slate-800/60 hover:bg-slate-800 border border-slate-700 rounded-xl transition-colors">
    <img src={item.images?.[0] || '/placeholder.jpg'} alt="" className="w-14 h-14 rounded-lg object-cover flex-shrink-0" />
    <div className="flex-1 min-w-0">
      <p className="text-white text-sm font-medium line-clamp-1">{item.title}</p>
      <p className="text-slate-500 text-xs capitalize">{item.category} · {item.status}</p>
    </div>
    <div className="text-right flex-shrink-0">{right}</div>
  </Link>
);

const Empty = ({ icon: Icon, label }) => (
  <div className="text-center py-16 border border-dashed border-slate-700 rounded-2xl">
    <Icon className="w-10 h-10 text-slate-600 mx-auto mb-3" />
    <p className="text-slate-500 text-sm">{label}</p>
  </div>
);

const ProfilePage = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState('purchases');
  const [loading, setLoading] = useState(true);
  const [purchases, setPurchases] = useState([]);
  const [sales, setSales] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [bids, setBids] = useState([]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    Promise.allSettled([
      usersAPI.getActiveBids(),
      usersAPI.getWatchlist(),
      auctionsAPI.getMy(),
    ]).then(([bidsRes, watchRes, myRes]) => {
      if (!mounted) return;
      const myBids = bidsRes.status === 'fulfilled' ? (bidsRes.value?.data || []) : [];
      setBids(myBids);
      // Items the user bought = sold auctions where they were the highest bidder
      const userId = user?._id || user?.id;
      const bought = [];
      const seen = new Set();
      myBids.forEach((b) => {
        const a = b.auction;
        if (!a || seen.has(a._id)) return;
        const winnerId = a.highestBidder?._id || a.highestBidder;
        if (a.status === 'sold' && (winnerId?.toString?.() === userId?.toString?.() || winnerId === userId)) {
          bought.push(a);
          seen.add(a._id);
        }
      });
      setPurchases(bought);

      setWatchlist(watchRes.status === 'fulfilled' ? (watchRes.value?.watchlist || []) : []);
      setSales(myRes.status === 'fulfilled' ? (myRes.value?.data || []) : []);
    }).finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, [user]);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 animate-slide-up">
      {/* Profile header */}
      <div className="card p-6 mb-6 flex items-center gap-5">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-slate-900 font-extrabold text-3xl flex-shrink-0">
          {(user?.name || '?')[0].toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold text-white">{user?.name}</h1>
          <p className="text-slate-400 text-sm flex items-center gap-1.5 mt-0.5">
            <Mail className="w-3.5 h-3.5" /> {user?.email}
          </p>
          <div className="flex items-center gap-3 mt-2">
            <span className="inline-flex items-center gap-1 text-xs text-amber-400 bg-amber-500/10 px-2 py-1 rounded-lg capitalize">
              {user?.role || 'buyer'}
            </span>
            {user?.sellerStats?.sellerRating ? (
              <span className="inline-flex items-center gap-1 text-xs text-slate-300">
                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                {user.sellerStats.sellerRating} · {user.sellerStats.totalSales} sales
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Purchases', value: purchases.length, icon: ShoppingBag, color: 'text-emerald-400' },
          { label: 'Sales', value: sales.length, icon: Package, color: 'text-blue-400' },
          { label: 'Watchlist', value: watchlist.length, icon: Heart, color: 'text-red-400' },
          { label: 'Bids Placed', value: bids.length, icon: Gavel, color: 'text-amber-400' },
        ].map((s) => (
          <div key={s.label} className="card p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-slate-500 text-[10px] uppercase tracking-widest font-semibold">{s.label}</p>
              <s.icon className={`w-4 h-4 ${s.color}`} />
            </div>
            <p className="text-white font-extrabold text-2xl">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-slate-800/60 border border-slate-700 rounded-xl p-1 mb-5 w-fit">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              tab === key ? 'bg-amber-500 text-slate-900 shadow-md' : 'text-slate-400 hover:text-white hover:bg-slate-700/60'
            }`}
          >
            <Icon className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="space-y-3">
        {tab === 'purchases' && (
          purchases.length === 0
            ? <Empty icon={ShoppingBag} label="You haven't bought anything yet." />
            : purchases.map((a) => (
                <ItemRow key={a._id} item={a} right={
                  <p className="text-emerald-400 font-bold text-sm">${(a.currentBid || 0).toLocaleString()}</p>
                } />
              ))
        )}

        {tab === 'sales' && (
          sales.length === 0
            ? <Empty icon={Package} label="You haven't listed anything yet." />
            : sales.map((a) => (
                <ItemRow key={a._id} item={a} right={
                  <div>
                    <p className="text-white font-bold text-sm">${(a.currentBid || 0).toLocaleString()}</p>
                    <p className="text-slate-500 text-xs">{a.bidCount || 0} bids</p>
                  </div>
                } />
              ))
        )}

        {tab === 'watchlist' && (
          watchlist.length === 0
            ? <Empty icon={Heart} label="Your watchlist is empty. Tap the heart on any listing to save it here." />
            : watchlist.map((a) => (
                <ItemRow key={a._id} item={a} right={
                  <p className="text-amber-400 font-bold text-sm">${(a.currentBid || 0).toLocaleString()}</p>
                } />
              ))
        )}

        {tab === 'bids' && (
          bids.length === 0
            ? <Empty icon={Gavel} label="You haven't placed any bids yet." />
            : bids.map((b) => (
                <Link key={b._id} to={`/listing/${b.auction?._id}`} className="flex items-center gap-4 p-4 bg-slate-800/60 hover:bg-slate-800 border border-slate-700 rounded-xl transition-colors">
                  <img src={b.auction?.images?.[0] || '/placeholder.jpg'} alt="" className="w-14 h-14 rounded-lg object-cover flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium line-clamp-1">{b.auction?.title || 'Auction removed'}</p>
                    <p className="text-slate-500 text-xs">{new Date(b.createdAt).toLocaleString()}</p>
                  </div>
                  <p className="text-amber-400 font-bold text-sm">${(b.amount || 0).toLocaleString()}</p>
                </Link>
              ))
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
