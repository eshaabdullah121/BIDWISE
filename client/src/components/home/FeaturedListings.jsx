import React, { useState, useEffect, useCallback } from 'react';
import { SlidersHorizontal, ArrowRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductCard from '../ui/ProductCard';
import { categories } from '../../data/mockData';
import { auctionsAPI } from '../../services/api';

const TABS = ['All', ...categories.map((c) => c.name)];

const sortOptions = [
  { label: 'Ending Soon', key: 'ending' },
  { label: 'Lowest Bid', key: 'low' },
  { label: 'Highest Bid', key: 'high' },
  { label: 'Most Bids', key: 'popular' },
];

const normalise = (a) => ({
  ...a,
  id: a.id || a._id,
  image: a.images?.[0] || a.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
  endsAt: a.endTime || a.endsAt,
  seller: a.sellerName || a.seller?.name || 'Unknown',
  sellerRating: a.sellerRating || a.seller?.sellerStats?.sellerRating || 4.5,
});

const FeaturedListings = () => {
  const [activeTab, setActiveTab] = useState('All');
  const [sortBy, setSortBy] = useState('ending');
  const [showFilter, setShowFilter] = useState(false);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { status: 'active', sort: sortBy, limit: 12 };
      if (activeTab !== 'All') params.category = activeTab.toLowerCase().replace(/\s+&\s+/g, '').replace(/\s+/g, '-');
      const data = await auctionsAPI.getAll(params);
      setListings((data?.data || []).map(normalise));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [activeTab, sortBy]);

  useEffect(() => { fetchListings(); }, [fetchListings]);

  const filtered = listings;

  return (
    <section className="py-16 bg-slate-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="section-label">Live Now</p>
            <h2 className="text-2xl md:text-3xl font-bold text-white">Active Auctions</h2>
          </div>
          <Link to="/listings" className="flex items-center gap-1 text-slate-400 hover:text-amber-400 text-sm font-medium transition-colors">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Tabs + Sort row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          {/* Category tabs */}
          <div className="flex items-center gap-1 flex-wrap">
            {TABS.slice(0, 6).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === tab
                    ? 'bg-amber-500 text-slate-900 shadow-md shadow-amber-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Sort */}
          <div className="relative flex-shrink-0">
            <button
              onClick={() => setShowFilter((o) => !o)}
              className="flex items-center gap-2 btn-ghost text-xs border border-slate-700 px-3 py-2 rounded-lg"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {sortOptions.find((s) => s.key === sortBy)?.label}
            </button>
            {showFilter && (
              <div className="absolute right-0 top-full mt-1.5 w-44 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-20 animate-fade-in">
                {sortOptions.map((opt) => (
                  <button
                    key={opt.key}
                    onClick={() => { setSortBy(opt.key); setShowFilter(false); }}
                    className={`w-full text-left px-4 py-2.5 text-xs font-medium transition-colors ${
                      sortBy === opt.key
                        ? 'bg-amber-500/15 text-amber-400'
                        : 'text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <p className="text-slate-500 text-sm">{error}</p>
            <button onClick={fetchListings} className="btn-secondary mt-4 text-xs">Retry</button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-slate-500 text-sm">No live listings in this category yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((listing) => (
              <ProductCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedListings;
