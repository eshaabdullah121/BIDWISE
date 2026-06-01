import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Users, Star, Zap, ArrowUpRight, Heart, Share2, Check } from 'lucide-react';
import CountdownTimer from './CountdownTimer';
import Badge from './Badge';
import { auctionsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const conditionVariant = { 'Like New': 'success', Excellent: 'blue', Good: 'slate', Fair: 'red' };

const ProductCard = ({ listing }) => {
  const { isAuthenticated } = useAuth();
  const [watching, setWatching] = useState(!!listing.isWatching);
  const [shared, setShared] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleWatch = async (e) => {
    e.preventDefault(); e.stopPropagation();
    if (!isAuthenticated || busy) return;
    setBusy(true);
    try {
      const res = await auctionsAPI.toggleWatch(listing.id);
      setWatching(!!res?.watching);
    } catch {}
    finally { setBusy(false); }
  };

  const handleShare = async (e) => {
    e.preventDefault(); e.stopPropagation();
    const url = `${window.location.origin}/listing/${listing.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: listing.title, url });
      } else {
        await navigator.clipboard.writeText(url);
      }
      setShared(true);
      setTimeout(() => setShared(false), 1500);
    } catch {}
  };
  return (
    <Link to={`/listing/${listing.id}`} className="group block">
      <article className="bg-slate-800/80 border border-slate-700/70 rounded-2xl overflow-hidden hover:border-amber-500/40 transition-all duration-300 hover:shadow-2xl hover:shadow-amber-500/5 hover:-translate-y-1.5 h-full flex flex-col">

        {/* ── Image ── */}
        <div className="relative overflow-hidden aspect-[4/3] flex-shrink-0">
          <img
            src={listing.image}
            alt={listing.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-transparent to-transparent" />

          {listing.isFeatured && (
            <div className="absolute top-3 left-3">
              <span className="inline-flex items-center gap-1 bg-amber-500 text-slate-900 text-[10px] font-bold px-2 py-1 rounded-lg shadow-lg shadow-amber-500/30">
                <Zap className="w-2.5 h-2.5" /> Featured
              </span>
            </div>
          )}

          <div className="absolute top-3 right-3">
            <Badge variant={conditionVariant[listing.condition] ?? 'slate'}>
              {listing.condition}
            </Badge>
          </div>

          {/* Watchlist + Share */}
          <div className="absolute top-10 right-3 mt-1 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleWatch}
              disabled={!isAuthenticated || busy}
              title={isAuthenticated ? (watching ? 'Remove from watchlist' : 'Add to watchlist') : 'Sign in to watch'}
              className={`p-1.5 rounded-lg backdrop-blur-sm transition-colors ${watching ? 'bg-red-500/30 text-red-400' : 'bg-slate-900/60 text-slate-300 hover:text-red-400 hover:bg-slate-900/80'} disabled:opacity-50`}
            >
              <Heart className={`w-3.5 h-3.5 ${watching ? 'fill-red-400' : ''}`} />
            </button>
            <button
              onClick={handleShare}
              title="Share listing"
              className="p-1.5 rounded-lg bg-slate-900/60 backdrop-blur-sm text-slate-300 hover:text-amber-400 hover:bg-slate-900/80 transition-colors"
            >
              {shared ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Footer overlays */}
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
            <div className="flex items-center gap-1.5 bg-slate-900/75 backdrop-blur-sm rounded-lg px-2 py-1">
              <Clock className="w-3 h-3 text-amber-400 flex-shrink-0" />
              <CountdownTimer
                endsAt={listing.endsAt}
                className="text-amber-400 text-[11px] font-mono font-bold"
              />
            </div>
            <div className="flex items-center gap-1 bg-slate-900/75 backdrop-blur-sm rounded-lg px-2 py-1">
              <Users className="w-3 h-3 text-slate-400" />
              <span className="text-slate-300 text-[11px] font-medium">{listing.bidCount} bids</span>
            </div>
          </div>
        </div>

        {/* ── Body ── */}
        <div className="p-4 flex flex-col flex-1">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="flex-1 min-w-0">
              <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">{listing.category}</p>
              <h3 className="text-white font-semibold text-sm mt-0.5 line-clamp-2 leading-snug">{listing.title}</h3>
            </div>
            <div className="flex-shrink-0 flex items-center gap-0.5 bg-slate-700/50 rounded-lg px-1.5 py-1">
              <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
              <span className="text-slate-300 text-[11px] font-medium">{listing.sellerRating}</span>
            </div>
          </div>

          <div className="flex items-end justify-between mb-4 mt-auto">
            <div>
              <p className="text-slate-500 text-[10px] uppercase tracking-wider">Current Bid</p>
              <p className="text-white font-bold text-xl leading-none mt-0.5">
                ${listing.currentBid.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </p>
            </div>
            {listing.buyNowPrice && (
              <div className="text-right">
                <p className="text-slate-500 text-[10px] uppercase tracking-wider">Buy Now</p>
                <p className="text-slate-300 font-semibold text-sm leading-none mt-0.5">
                  ${listing.buyNowPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
              </div>
            )}
          </div>

          <button
            onClick={(e) => e.preventDefault()}
            className="w-full flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-slate-900 font-bold text-sm py-2.5 rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-amber-500/25 group-hover:gap-3"
          >
            Bid Now <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </article>
    </Link>
  );
};

export default ProductCard;
