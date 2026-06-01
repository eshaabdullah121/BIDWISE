import React from 'react';
import { Link } from 'react-router-dom';
import { Gavel, Twitter, Github, Linkedin, ArrowUpRight } from 'lucide-react';

const footerLinks = {
  Marketplace: [
    { label: 'Browse Auctions', to: '/' },
    { label: 'Electronics', to: '/category/electronics' },
    { label: 'Fashion', to: '/category/fashion' },
    { label: 'Furniture', to: '/category/furniture' },
  ],
  Sellers: [
    { label: 'Start Selling', to: '/seller' },
    { label: 'Seller Dashboard', to: '/seller' },
    { label: 'Fees & Pricing', to: '#' },
    { label: 'Seller Protection', to: '#' },
  ],
  Support: [
    { label: 'Help Center', to: '#' },
    { label: 'Dispute Resolution', to: '#' },
    { label: 'Contact Us', to: '#' },
    { label: 'Status', to: '#' },
  ],
};

const Footer = () => (
  <footer className="bg-slate-900 border-t border-slate-800">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
        {/* Brand */}
        <div className="md:col-span-2">
          <Link to="/" className="flex items-center gap-2.5 mb-4">
            <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center shadow-lg shadow-amber-500/30">
              <Gavel className="w-4 h-4 text-slate-900" strokeWidth={2.5} />
            </div>
            <span className="text-xl font-extrabold text-white tracking-tight">
              Bid<span className="text-amber-400">Wise</span>
            </span>
          </Link>
          <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
            The most sophisticated real-time auction marketplace. Discover, bid, and win on premium items across every category.
          </p>
          <div className="flex items-center gap-3 mt-5">
            {[Twitter, Github, Linkedin].map((Icon, i) => (
              <a key={i} href="#"
                className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-white hover:border-slate-600 transition-colors">
                <Icon className="w-3.5 h-3.5" />
              </a>
            ))}
          </div>
        </div>

        {/* Link columns */}
        {Object.entries(footerLinks).map(([heading, links]) => (
          <div key={heading}>
            <h4 className="text-white text-xs font-semibold uppercase tracking-widest mb-4">{heading}</h4>
            <ul className="space-y-2.5">
              {links.map(({ label, to }) => (
                <li key={label}>
                  <Link to={to} className="text-slate-400 hover:text-white text-sm transition-colors inline-flex items-center gap-1 group">
                    {label}
                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="text-slate-600 text-xs">© {new Date().getFullYear()} BidWise Inc. All rights reserved.</p>
        <div className="flex items-center gap-5">
          {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map((t) => (
            <a key={t} href="#" className="text-slate-600 hover:text-slate-400 text-xs transition-colors">{t}</a>
          ))}
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
