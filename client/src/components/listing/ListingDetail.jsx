import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight, Star, Shield, Clock, Users, TrendingUp,
  Heart, Share2, Flag, CheckCircle, ArrowUpRight, ChevronLeft, ChevronRight as ChevronRightIcon, Loader2,
  X, Package as PackageIcon, Truck,
} from 'lucide-react';
import Badge from '../ui/Badge';
import CountdownTimer from '../ui/CountdownTimer';
import { auctionsAPI, bidsAPI } from '../../services/api';
import { getSocket } from '../../services/socket';
import { useAuth } from '../../context/AuthContext';

const conditionVariant = { 'Like New': 'success', Excellent: 'blue', Good: 'slate', Fair: 'red' };

const ListingDetail = ({ listingId }) => {
  const { user, isAuthenticated } = useAuth();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [bidAmount, setBidAmount] = useState('');
  const [bidSubmitted, setBidSubmitted] = useState(false);
  const [bidError, setBidError] = useState(null);
  const [watched, setWatched] = useState(false);
  const [bidPulse, setBidPulse] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await auctionsAPI.getOne(listingId);
        const auction = data?.auction || data;
        setListing(auction);
        const userId = user?._id || user?.id;
        setWatched(auction.watchers?.some?.((w) => w === userId || w?._id?.toString() === userId?.toString()));
      } catch {
        setListing(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [listingId, user]);

  useEffect(() => {
    if (!listingId) return;
    const socket = getSocket();
    socket.emit('join_auction', listingId);
    const onBid = (payload) => {
      if (payload.auctionId === listingId) {
        setListing((prev) => prev ? {
          ...prev,
          currentBid: payload.currentBid,
          bidCount: payload.bidCount,
          endTime: payload.endTime,
          bidHistory: [{ bidderName: payload.bidder?.name, amount: payload.amount, timestamp: payload.timestamp }, ...(prev.bidHistory || []).slice(0, 49)],
        } : prev);
      }
    };
    const onEnd = (payload) => {
      if (payload.auctionId === listingId) {
        setListing((prev) => prev ? { ...prev, status: payload.status || 'ended' } : prev);
      }
    };
    socket.on('bid_update', onBid);
    socket.on('auction_end', onEnd);
    return () => {
      socket.emit('leave_auction', listingId);
      socket.off('bid_update', onBid);
      socket.off('auction_end', onEnd);
    };
  }, [listingId]);

  const minBid = (listing?.currentBid || 0) + 1;

  const handleBid = async (e) => {
    e.preventDefault();
    setBidError(null);
    if (!isAuthenticated) { setBidError('Please sign in to place a bid'); return; }
    const amt = parseFloat(bidAmount);
    if (amt < minBid) { setBidError(`Minimum bid is $${minBid}`); return; }
    try {
      const res = await bidsAPI.place(listingId, amt);
      // Optimistic local update so the bidder sees the new price + leading row immediately
      setListing((prev) => prev ? {
        ...prev,
        currentBid: res?.currentBid ?? amt,
        bidCount: res?.bidCount ?? (prev.bidCount || 0) + 1,
        bidHistory: [
          { bidderName: user?.name || 'You', amount: amt, timestamp: new Date().toISOString() },
          ...(prev.bidHistory || []).slice(0, 49),
        ],
      } : prev);
      setBidPulse(true);
      setTimeout(() => setBidPulse(false), 1500);
      setBidSubmitted(true);
      setBidAmount('');
      setTimeout(() => setBidSubmitted(false), 3000);
    } catch (err) {
      setBidError(err.message);
    }
  };

  const handleWatch = async () => {
    if (!isAuthenticated) return;
    try {
      const res = await auctionsAPI.toggleWatch(listingId);
      setWatched(res.watching);
    } catch {}
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
    </div>
  );

  if (!listing) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <p className="text-slate-500">Listing not found.</p>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-slide-up">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-6">
        <Link to="/" className="hover:text-slate-300 transition-colors">Home</Link>
        <ChevronRight className="w-3 h-3" />
        <Link to={`/category/${listing.categoryId}`} className="hover:text-slate-300 transition-colors">{listing.category}</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-slate-400 truncate max-w-xs">{listing.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 xl:gap-12">
        {/* ── Left column ── */}
        <div className="space-y-6">
          {/* Image gallery */}
          <div className="bg-slate-800/60 border border-slate-700 rounded-2xl overflow-hidden">
            <div className="relative aspect-[16/10] overflow-hidden">
              <img
                src={listing.images?.[activeImg] ?? listing.image}
                alt={listing.title}
                className="w-full h-full object-cover"
              />
              {listing.images?.length > 1 && (
                <>
                  <button
                    onClick={() => setActiveImg((i) => Math.max(0, i - 1))}
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-slate-900/70 backdrop-blur-sm rounded-lg text-white hover:bg-slate-900/90 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setActiveImg((i) => Math.min(listing.images.length - 1, i + 1))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-slate-900/70 backdrop-blur-sm rounded-lg text-white hover:bg-slate-900/90 transition-colors"
                  >
                    <ChevronRightIcon className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
            {listing.images?.length > 1 && (
              <div className="flex gap-2 p-3">
                {listing.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`w-16 h-12 rounded-lg overflow-hidden ring-2 transition-all ${
                      activeImg === i ? 'ring-amber-500' : 'ring-transparent opacity-50 hover:opacity-80'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <div className="card p-6">
            <h3 className="text-white font-semibold mb-3">Description</h3>
            <p className="text-slate-400 text-sm leading-relaxed">{listing.description}</p>
          </div>

          {/* Specifications */}
          {listing.specifications && Object.keys(listing.specifications).length > 0 && (
            <div className="card p-6">
              <h3 className="text-white font-semibold mb-4">Specifications</h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(listing.specifications).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-2 border-b border-slate-700/50 last:border-0">
                    <dt className="text-slate-500 text-sm">{k}</dt>
                    <dd className="text-slate-200 text-sm font-medium text-right">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Seller profile */}
          <div className="card p-6">
            <h3 className="text-white font-semibold mb-4">About the Seller</h3>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-slate-900 font-bold text-lg flex-shrink-0">
                {(listing.sellerName || listing.seller?.name || 'S')[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold">{listing.sellerName || listing.seller?.name || listing.seller}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <div className="flex items-center gap-0.5">
                    {[1,2,3,4,5].map((i) => (
                      <Star key={i} className={`w-3 h-3 ${i <= Math.round(listing.sellerRating) ? 'text-amber-400 fill-amber-400' : 'text-slate-600'}`} />
                    ))}
                  </div>
                  <span className="text-slate-400 text-xs">{listing.sellerRating ?? listing.seller?.sellerStats?.sellerRating ?? 0} · {listing.sellerSales ?? listing.seller?.sellerStats?.totalSales ?? 0} sales</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-medium bg-emerald-500/10 px-2.5 py-1 rounded-lg">
                <CheckCircle className="w-3.5 h-3.5" /> Verified
              </div>
            </div>
          </div>

          {/* Bid history */}
          {listing.bidHistory?.length > 0 && (
            <div className="card p-6">
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-amber-400" /> Bid History
                <span className="text-slate-500 font-normal text-sm ml-1">({listing.bidCount} bids)</span>
              </h3>
              <div className="space-y-2">
                {listing.bidHistory.map((bid, i) => (
                  <div key={i} className={`flex items-center justify-between py-2.5 px-3 rounded-xl ${i === 0 ? 'bg-amber-500/10 border border-amber-500/20' : 'bg-slate-800/50'}`}>
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-slate-700 flex items-center justify-center text-slate-300 font-bold text-xs">
                        {(bid.bidderName || bid.bidder?.name || '?')[0].toUpperCase()}
                      </div>
                      <span className={`text-sm font-medium ${i === 0 ? 'text-amber-400' : 'text-slate-300'}`}>
                        {bid.bidderName || bid.bidder?.name || 'Anonymous'}
                        {i === 0 && <span className="ml-2 text-[10px] font-semibold text-amber-500 bg-amber-500/15 px-1.5 py-0.5 rounded">Leading</span>}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold text-sm ${i === 0 ? 'text-amber-400' : 'text-white'}`}>${bid.amount.toLocaleString()}</p>
                      <p className="text-slate-500 text-[10px]">{new Date(bid.timestamp || bid.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── Right column (sticky) ── */}
        <div className="space-y-4">
          <div className="lg:sticky lg:top-24">
            {/* Main bid card */}
            <div className="card p-6 mb-4">
              {/* Category + condition */}
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="amber">{listing.category}</Badge>
                <Badge variant={conditionVariant[listing.condition] ?? 'slate'}>{listing.condition}</Badge>
              </div>

              <h1 className="text-xl font-bold text-white leading-snug mb-5">{listing.title}</h1>

              {/* Countdown */}
              <div className="bg-slate-900/60 border border-slate-700 rounded-xl p-4 mb-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
                    <Clock className="w-3.5 h-3.5" /> Auction ends in
                  </div>
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <Users className="w-3 h-3" /> {listing.bidCount} bids
                  </div>
                </div>
                <CountdownTimer
                  endsAt={listing.endTime || listing.endsAt}
                  className="text-amber-400 font-mono font-bold text-2xl mt-2 block"
                  showLabel={false}
                />
              </div>

              {/* Current bid */}
              <div className="flex items-end justify-between mb-5">
                <div>
                  <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">Current Bid</p>
                  <p className={`font-extrabold text-3xl tracking-tight transition-all duration-500 ${bidPulse ? 'text-amber-400 scale-110 drop-shadow-[0_0_12px_rgba(251,191,36,0.6)]' : 'text-white'}`}>
                    ${listing.currentBid.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">Starting Bid</p>
                  <p className="text-slate-400 font-semibold text-sm">${(listing.startingPrice || listing.startingBid || 0).toLocaleString()}</p>
                </div>
              </div>

              {/* Bid form */}
              <form onSubmit={handleBid} className="mb-4">
                <label className="text-slate-400 text-xs mb-1.5 block">
                  Your Bid <span className="text-slate-600">(min ${minBid.toLocaleString()})</span>
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-medium">$</span>
                    <input
                      type="number"
                      min={minBid}
                      step="1"
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value)}
                      placeholder={String(minBid)}
                      className="input-field pl-7"
                    />
                  </div>
                  <button type="submit" className="btn-primary px-5 flex-shrink-0">
                    {bidSubmitted ? <CheckCircle className="w-4 h-4" /> : 'Bid'}
                  </button>
                </div>
                {bidSubmitted && (
                  <p className="text-emerald-400 text-xs mt-2 flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5" /> Bid placed successfully!
                  </p>
                )}
                {bidError && (
                  <p className="text-red-400 text-xs mt-2">{bidError}</p>
                )}
              </form>

              {/* Buy Now */}
              {listing.buyNowPrice && listing.status === 'active' && (
                <button
                  onClick={() => {
                    if (!isAuthenticated) { setBidError('Please sign in to buy'); return; }
                    setBidError(null);
                    setCheckoutOpen(true);
                  }}
                  className="w-full flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-white font-semibold py-3 rounded-xl transition-colors border border-slate-600 mb-4"
                >
                  Buy Now for ${listing.buyNowPrice.toLocaleString()}
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              )}

              {/* Watch + Share */}
              <div className="flex gap-2">
                <button
                  onClick={handleWatch}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                    watched
                      ? 'bg-red-500/10 border-red-500/30 text-red-400'
                      : 'border-slate-700 text-slate-400 hover:text-white hover:border-slate-600'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${watched ? 'fill-red-400' : ''}`} />
                  {watched ? 'Watching' : 'Watch'}
                </button>
                <button
                  onClick={async () => {
                    const url = window.location.href;
                    try {
                      if (navigator.share) await navigator.share({ title: listing.title, url });
                      else await navigator.clipboard.writeText(url);
                      setBidSubmitted(true);
                      setTimeout(() => setBidSubmitted(false), 1500);
                    } catch {}
                  }}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-700 text-slate-400 hover:text-white hover:border-slate-600 text-sm font-medium transition-all"
                >
                  <Share2 className="w-4 h-4" /> Share
                </button>
                <button className="px-3 py-2.5 rounded-xl border border-slate-700 text-slate-500 hover:text-red-400 hover:border-red-500/30 transition-all">
                  <Flag className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Trust badge */}
            <div className="bg-emerald-500/8 border border-emerald-500/20 rounded-xl p-4 flex items-start gap-3">
              <Shield className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-emerald-400 text-sm font-semibold">BidWise Buyer Protection</p>
                <p className="text-slate-400 text-xs mt-0.5 leading-relaxed">Full refund if item doesn't arrive or isn't as described. Payment held until delivery is confirmed.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {checkoutOpen && (
        <CheckoutModal
          listing={listing}
          listingId={listingId}
          user={user}
          onClose={() => setCheckoutOpen(false)}
          onPurchased={(updated) => setListing((prev) => ({ ...prev, ...updated }))}
        />
      )}
    </div>
  );
};

const CheckoutModal = ({ listing, listingId, user, onClose, onPurchased }) => {
  const [step, setStep] = useState('form'); // form | processing | dispatched
  const [form, setForm] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    address: '',
    city: '',
    zip: '',
    country: '',
    cardNumber: '',
    expiry: '',
    cvc: '',
  });
  const [error, setError] = useState(null);

  const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setStep('processing');
    try {
      const res = await auctionsAPI.buyNow(listingId);
      onPurchased?.(res?.auction || { status: 'sold' });
      // brief processing animation
      setTimeout(() => setStep('dispatched'), 1200);
    } catch (err) {
      setError(err.message);
      setStep('form');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in" onClick={onClose}>
      <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <PackageIcon className="w-4 h-4 text-amber-400" />
            <h3 className="text-white font-semibold text-sm">Checkout</h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-500 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {step === 'form' && (
          <form onSubmit={submit} className="p-6 space-y-4">
            <div className="flex items-center gap-3 p-3 bg-slate-800/60 border border-slate-700 rounded-xl">
              <img src={listing.images?.[0] || listing.image} alt="" className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium line-clamp-1">{listing.title}</p>
                <p className="text-slate-500 text-xs">Buy Now price</p>
              </div>
              <p className="text-amber-400 font-bold text-lg">${listing.buyNowPrice.toLocaleString()}</p>
            </div>

            <div>
              <p className="text-slate-400 text-[10px] uppercase tracking-widest font-semibold mb-2">Shipping</p>
              <div className="grid grid-cols-2 gap-3">
                <input name="fullName" value={form.fullName} onChange={change} required placeholder="Full name" className="input-field col-span-2" />
                <input name="email" type="email" value={form.email} onChange={change} required placeholder="Email" className="input-field col-span-2" />
                <input name="address" value={form.address} onChange={change} required placeholder="Street address" className="input-field col-span-2" />
                <input name="city" value={form.city} onChange={change} required placeholder="City" className="input-field" />
                <input name="zip" value={form.zip} onChange={change} required placeholder="ZIP / Postal" className="input-field" />
                <input name="country" value={form.country} onChange={change} required placeholder="Country" className="input-field col-span-2" />
              </div>
            </div>

            <div>
              <p className="text-slate-400 text-[10px] uppercase tracking-widest font-semibold mb-2">Payment</p>
              <div className="grid grid-cols-2 gap-3">
                <input name="cardNumber" value={form.cardNumber} onChange={change} required placeholder="Card number" className="input-field col-span-2" maxLength={19} />
                <input name="expiry" value={form.expiry} onChange={change} required placeholder="MM/YY" className="input-field" maxLength={5} />
                <input name="cvc" value={form.cvc} onChange={change} required placeholder="CVC" className="input-field" maxLength={4} />
              </div>
            </div>

            {error && <p className="text-red-400 text-xs">{error}</p>}

            <button type="submit" className="btn-primary w-full mt-2">
              Confirm & Pay ${listing.buyNowPrice.toLocaleString()}
            </button>
            <p className="text-slate-600 text-[10px] text-center">This is a demo checkout — no real payment is processed.</p>
          </form>
        )}

        {step === 'processing' && (
          <div className="p-12 flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
            <p className="text-slate-300 text-sm font-medium">Processing payment…</p>
          </div>
        )}

        {step === 'dispatched' && (
          <div className="p-8 flex flex-col items-center gap-4 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-500/15 flex items-center justify-center">
              <Truck className="w-8 h-8 text-emerald-400" />
            </div>
            <div>
              <h4 className="text-white font-bold text-lg">Item Dispatched!</h4>
              <p className="text-slate-400 text-sm mt-1">Your order has been confirmed and the seller has been notified. You'll get tracking info via email shortly.</p>
            </div>
            <div className="w-full bg-slate-800/60 border border-slate-700 rounded-xl p-3 text-left">
              <p className="text-slate-500 text-[10px] uppercase tracking-widest">Shipping to</p>
              <p className="text-slate-200 text-sm font-medium">{form.fullName}</p>
              <p className="text-slate-400 text-xs">{form.address}, {form.city} {form.zip}, {form.country}</p>
            </div>
            <button onClick={onClose} className="btn-primary w-full">Done</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ListingDetail;
