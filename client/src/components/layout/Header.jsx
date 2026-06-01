import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search, ChevronDown, Bell, ShoppingBag, Menu, X,
  Gavel, User, Settings, LogOut, Star, LayoutDashboard, ShieldCheck, Heart, Loader2,
} from 'lucide-react';
import { useView } from '../../context/ViewContext';
import { useAuth } from '../../context/AuthContext';
import { categories } from '../../data/mockData';
import { usersAPI } from '../../services/api';

const BASE_VIEWS = [
  { key: 'buyer', label: 'Marketplace', icon: ShoppingBag, path: '/' },
  { key: 'seller', label: 'Sell', icon: LayoutDashboard, path: '/seller' },
];
const ADMIN_VIEW = { key: 'admin', label: 'Admin', icon: ShieldCheck, path: '/admin' };

const Header = () => {
  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState('All Categories');
  const [catOpen, setCatOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [watchOpen, setWatchOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [watchlist, setWatchlist] = useState([]);
  const [loadingBell, setLoadingBell] = useState(false);
  const [loadingWatch, setLoadingWatch] = useState(false);
  const catRef = useRef(null);
  const profileRef = useRef(null);
  const bellRef = useRef(null);
  const watchRef = useRef(null);
  const navigate = useNavigate();
  const { currentView, setCurrentView } = useView();
  const { user, isAuthenticated, logout } = useAuth();

  const VIEW_OPTIONS = user?.role === 'admin'
    ? [...BASE_VIEWS, ADMIN_VIEW]
    : BASE_VIEWS;

  React.useEffect(() => {
    if (user?.role === 'admin') setCurrentView('admin');
    else if (!user) setCurrentView('buyer');
  }, [user?._id]);

  useEffect(() => {
    const handler = (e) => {
      if (catRef.current && !catRef.current.contains(e.target)) setCatOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
      if (bellRef.current && !bellRef.current.contains(e.target)) setBellOpen(false);
      if (watchRef.current && !watchRef.current.contains(e.target)) setWatchOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Poll notification count when authenticated
  useEffect(() => {
    if (!isAuthenticated) { setUnread(0); return; }
    let alive = true;
    const tick = () => {
      usersAPI.getNotifications().then((d) => {
        if (!alive) return;
        setUnread(d?.unreadCount || 0);
      }).catch(() => {});
    };
    tick();
    const iv = setInterval(tick, 15000);
    return () => { alive = false; clearInterval(iv); };
  }, [isAuthenticated]);

  const openBell = async () => {
    setBellOpen((o) => !o);
    setWatchOpen(false);
    if (!bellOpen && isAuthenticated) {
      setLoadingBell(true);
      try {
        const d = await usersAPI.getNotifications();
        setNotifications(d?.data || []);
        setUnread(d?.unreadCount || 0);
        usersAPI.markNotificationsRead().then(() => setUnread(0)).catch(() => {});
      } catch {}
      finally { setLoadingBell(false); }
    }
  };

  const openWatch = async () => {
    setWatchOpen((o) => !o);
    setBellOpen(false);
    if (!watchOpen && isAuthenticated) {
      setLoadingWatch(true);
      try {
        const d = await usersAPI.getWatchlist();
        setWatchlist(d?.watchlist || []);
      } catch {}
      finally { setLoadingWatch(false); }
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
  };

  const switchView = (opt) => {
    setCurrentView(opt.key);
    navigate(opt.path);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-xl border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center h-16 gap-4">

          {/* ── Logo ── */}
          <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center shadow-lg shadow-amber-500/30">
              <Gavel className="w-4 h-4 text-slate-900" strokeWidth={2.5} />
            </div>
            <span className="text-xl font-extrabold text-white tracking-tight hidden sm:block">
              Bid<span className="text-amber-400">Wise</span>
            </span>
          </Link>

          {/* ── Search ── */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-2xl">
            <div className="flex w-full rounded-xl overflow-hidden ring-1 ring-slate-700 focus-within:ring-amber-500/60 transition-shadow">
              <div className="relative" ref={catRef}>
                <button
                  type="button"
                  onClick={() => setCatOpen((o) => !o)}
                  className="flex items-center gap-1.5 pl-3 pr-2.5 h-11 bg-slate-800 text-slate-300 text-xs font-medium whitespace-nowrap hover:bg-slate-700 transition-colors border-r border-slate-700"
                >
                  <span className="max-w-[110px] truncate">{selectedCat}</span>
                  <ChevronDown className="w-3 h-3 flex-shrink-0 text-slate-500" />
                </button>
                {catOpen && (
                  <div className="absolute top-full left-0 mt-1.5 w-52 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl shadow-black/60 overflow-hidden animate-fade-in z-50">
                    {['All Categories', ...categories.map((c) => c.name)].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => { setSelectedCat(cat); setCatOpen(false); }}
                        className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                          selectedCat === cat
                            ? 'bg-amber-500/15 text-amber-400 font-medium'
                            : 'text-slate-300 hover:bg-slate-700/70'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for anything…"
                className="flex-1 px-4 h-11 bg-slate-800/70 text-white placeholder-slate-500 text-sm focus:outline-none"
              />
              <button type="submit" className="px-4 h-11 bg-amber-500 hover:bg-amber-400 transition-colors flex items-center justify-center flex-shrink-0">
                <Search className="w-4 h-4 text-slate-900" strokeWidth={2.5} />
              </button>
            </div>
          </form>

          {/* ── Right ── */}
          <div className="flex items-center gap-1.5 ml-auto">

            {/* View toggle — desktop */}
            <div className="hidden lg:flex items-center bg-slate-800 ring-1 ring-slate-700 rounded-xl p-1 gap-0.5">
              {VIEW_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  onClick={() => switchView(opt)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                    currentView === opt.key
                      ? 'bg-amber-500 text-slate-900 shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-slate-700/60'
                  }`}
                >
                  <opt.icon className="w-3.5 h-3.5" />
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Notification bell */}
            <div className="relative" ref={bellRef}>
              <button
                onClick={openBell}
                className="relative p-2.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              >
                <Bell className="w-[18px] h-[18px]" />
                {unread > 0 && (
                  <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 flex items-center justify-center bg-amber-500 text-slate-900 text-[10px] font-bold rounded-full ring-2 ring-slate-900">
                    {unread > 9 ? '9+' : unread}
                  </span>
                )}
              </button>
              {bellOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl shadow-black/60 overflow-hidden z-50 animate-fade-in">
                  <div className="px-4 py-3 border-b border-slate-700/70 flex items-center justify-between">
                    <p className="text-white text-sm font-semibold">Latest Activity</p>
                    <span className="text-slate-500 text-[10px]">{notifications.length} items</span>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {!isAuthenticated ? (
                      <p className="text-slate-500 text-sm text-center py-8">Sign in to see notifications</p>
                    ) : loadingBell ? (
                      <div className="flex justify-center py-8"><Loader2 className="w-5 h-5 text-amber-400 animate-spin" /></div>
                    ) : notifications.length === 0 ? (
                      <p className="text-slate-500 text-sm text-center py-8">No notifications yet</p>
                    ) : (
                      notifications.map((n) => (
                        <Link
                          key={n._id}
                          to={n.auction ? `/listing/${n.auction}` : '#'}
                          onClick={() => setBellOpen(false)}
                          className={`flex items-start gap-3 px-4 py-3 border-b border-slate-700/40 last:border-0 hover:bg-slate-700/40 transition-colors ${!n.read ? 'bg-amber-500/5' : ''}`}
                        >
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${!n.read ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-700 text-slate-400'}`}>
                            <Gavel className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-slate-200 text-xs font-medium">{n.title || n.message}</p>
                            {n.title && n.message && <p className="text-slate-500 text-[11px] mt-0.5 line-clamp-2">{n.message}</p>}
                            <p className="text-slate-600 text-[10px] mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Watchlist */}
            <div className="relative hidden md:block" ref={watchRef}>
              <button
                onClick={openWatch}
                className="p-2.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                title="Watchlist"
              >
                <Heart className="w-[18px] h-[18px]" />
              </button>
              {watchOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl shadow-black/60 overflow-hidden z-50 animate-fade-in">
                  <div className="px-4 py-3 border-b border-slate-700/70 flex items-center justify-between">
                    <p className="text-white text-sm font-semibold">Your Watchlist</p>
                    <span className="text-slate-500 text-[10px]">{watchlist.length} items</span>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {!isAuthenticated ? (
                      <p className="text-slate-500 text-sm text-center py-8">Sign in to use the watchlist</p>
                    ) : loadingWatch ? (
                      <div className="flex justify-center py-8"><Loader2 className="w-5 h-5 text-amber-400 animate-spin" /></div>
                    ) : watchlist.length === 0 ? (
                      <div className="text-center py-8 px-4">
                        <Heart className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                        <p className="text-slate-500 text-sm">No watched items yet</p>
                        <p className="text-slate-600 text-xs mt-1">Tap the heart on any listing to save it</p>
                      </div>
                    ) : (
                      watchlist.map((a) => (
                        <Link
                          key={a._id}
                          to={`/listing/${a._id}`}
                          onClick={() => setWatchOpen(false)}
                          className="flex items-center gap-3 px-4 py-3 border-b border-slate-700/40 last:border-0 hover:bg-slate-700/40 transition-colors"
                        >
                          <img src={a.images?.[0] || '/placeholder.jpg'} alt="" className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-white text-xs font-medium line-clamp-1">{a.title}</p>
                            <p className="text-slate-500 text-[10px] capitalize">{a.category} · {a.status}</p>
                          </div>
                          <p className="text-amber-400 font-bold text-sm flex-shrink-0">${(a.currentBid || 0).toLocaleString()}</p>
                        </Link>
                      ))
                    )}
                  </div>
                  {watchlist.length > 0 && (
                    <Link to="/profile" onClick={() => setWatchOpen(false)} className="block text-center text-amber-400 hover:text-amber-300 text-xs font-semibold py-2.5 border-t border-slate-700/70 transition-colors">
                      View all in profile →
                    </Link>
                  )}
                </div>
              )}
            </div>

            {/* Auth / Profile */}
            {!isAuthenticated && (
              <Link to="/auth" className="btn-primary text-xs px-4 py-2">Sign In</Link>
            )}
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setProfileOpen((o) => !o)}
                className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-800 transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-slate-900 font-bold text-sm shadow-md">
                  {user?.name?.[0] ?? 'J'}
                </div>
                <ChevronDown className="w-3 h-3 text-slate-500 hidden md:block" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl shadow-black/60 overflow-hidden z-50 animate-fade-in">
                  <div className="p-4 border-b border-slate-700/70">
                    <p className="text-white font-semibold text-sm">{user?.name}</p>
                    <p className="text-slate-400 text-xs mt-0.5">{user?.email}</p>
                    <div className="flex items-center gap-1 mt-2">
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      <span className="text-amber-400 text-xs font-medium">{user?.sellerRating} · {user?.totalSales} sales</span>
                    </div>
                  </div>
                  <div className="p-2">
                    {[
                      { to: '/profile', icon: User, label: 'My Profile' },
                      { to: '/seller', icon: Gavel, label: 'My Listings' },
                      ...(user?.role === 'admin' ? [{ to: '/admin', icon: ShieldCheck, label: 'Admin Panel' }] : []),
                      { to: '/settings', icon: Settings, label: 'Settings' },
                    ].map(({ to, icon: Icon, label }) => (
                      <Link key={to} to={to} onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-3 px-3 py-2.5 text-slate-300 hover:bg-slate-700/70 rounded-lg text-sm transition-colors">
                        <Icon className="w-4 h-4 text-slate-500" /> {label}
                      </Link>
                    ))}
                    <div className="my-1 h-px bg-slate-700/70" />
                    <button onClick={() => { logout(); setProfileOpen(false); }} className="flex items-center gap-3 px-3 py-2.5 text-red-400 hover:bg-red-500/10 rounded-lg text-sm w-full transition-colors">
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen((o) => !o)}
              className="lg:hidden p-2.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              {mobileOpen ? <X className="w-[18px] h-[18px]" /> : <Menu className="w-[18px] h-[18px]" />}
            </button>
          </div>
        </div>
      </div>

      {/* ── Mobile drawer ── */}
      {mobileOpen && (
        <div className="lg:hidden bg-slate-800/98 border-t border-slate-700 animate-slide-up">
          <div className="p-4 space-y-4">
            <form onSubmit={handleSearch} className="flex rounded-xl overflow-hidden ring-1 ring-slate-700">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for anything…"
                className="flex-1 px-4 h-10 bg-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none"
              />
              <button type="submit" className="px-4 h-10 bg-amber-500 flex items-center justify-center">
                <Search className="w-4 h-4 text-slate-900" />
              </button>
            </form>

            <div>
              <p className="text-slate-500 text-[10px] uppercase tracking-widest font-semibold mb-2 px-1">Switch View</p>
              <div className="grid grid-cols-3 gap-2">
                {VIEW_OPTIONS.map((opt) => (
                  <button
                    key={opt.key}
                    onClick={() => switchView(opt)}
                    className={`flex flex-col items-center gap-1 py-3 rounded-xl text-xs font-semibold transition-all ${
                      currentView === opt.key
                        ? 'bg-amber-500 text-slate-900'
                        : 'bg-slate-700 text-slate-400 hover:text-white'
                    }`}
                  >
                    <opt.icon className="w-4 h-4" />
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
