import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap, Shield, TrendingUp, CheckCircle } from 'lucide-react';

const stats = [
  { icon: TrendingUp, value: '3,421', label: 'Active Auctions' },
  { icon: Shield, value: '12,800+', label: 'Verified Sellers' },
  { icon: Zap, value: '48k+', label: 'Live Bids Today' },
];

const trust = ['No hidden fees', 'Buyer protection', 'Real-time bidding'];

const Hero = () => (
  <section className="relative overflow-hidden bg-slate-950 py-20 md:py-32">
    {/* Gradient orbs */}
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-amber-500/8 rounded-full blur-3xl" />
      <div className="absolute -bottom-40 right-0 w-[500px] h-[500px] bg-blue-600/8 rounded-full blur-3xl" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-slate-800/40 rounded-full blur-3xl" />
      {/* Dot grid */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '32px 32px' }}
      />
    </div>

    <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
      <div className="max-w-3xl">
        {/* Pill badge */}
        <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-full px-4 py-1.5 mb-7">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
          <span className="text-amber-400 text-sm font-medium">Live Auctions Happening Now</span>
        </div>

        {/* Headline */}
        <h1 className="text-5xl md:text-7xl font-extrabold text-white leading-[1.08] tracking-tight mb-6">
          Discover.{' '}
          <span className="relative">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500">
              Bid.
            </span>
          </span>
          {' '}Win.
        </h1>

        <p className="text-lg md:text-xl text-slate-400 mb-9 max-w-xl leading-relaxed">
          The most sophisticated marketplace for buying and selling premium items.
          Real-time auctions, verified sellers, curated across every category.
        </p>

        {/* CTAs */}
        <div className="flex flex-wrap items-center gap-3 mb-10">
          <Link to="/" className="btn-primary text-base px-7 py-3.5">
            Browse Auctions <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/seller" className="btn-secondary text-base px-7 py-3.5">
            Start Selling
          </Link>
        </div>

        {/* Trust pills */}
        <div className="flex flex-wrap gap-3 mb-14">
          {trust.map((t) => (
            <div key={t} className="flex items-center gap-1.5 text-slate-400 text-sm">
              <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              {t}
            </div>
          ))}
        </div>

        {/* Stats row */}
        <div className="flex flex-wrap gap-6 sm:gap-10">
          {stats.map(({ icon: Icon, value, label }) => (
            <div key={label} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center flex-shrink-0">
                <Icon className="w-4.5 h-4.5 w-[18px] h-[18px] text-amber-400" />
              </div>
              <div>
                <p className="text-white font-bold text-lg leading-none">{value}</p>
                <p className="text-slate-500 text-xs mt-0.5">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default Hero;
