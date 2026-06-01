import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import { useAuth } from '../../context/AuthContext';

const AdminFab = () => {
  const { user } = useAuth();
  const { pathname } = useLocation();
  if (user?.role !== 'admin') return null;
  if (pathname.startsWith('/admin')) return null;
  return (
    <Link
      to="/admin"
      className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-4 py-3 rounded-full bg-violet-500 hover:bg-violet-400 text-white font-semibold text-sm shadow-2xl shadow-violet-500/40 transition-all hover:scale-105"
      title="Open Admin Panel"
    >
      <ShieldCheck className="w-4 h-4" />
      Admin Panel
    </Link>
  );
};

const Layout = () => (
  <div className="min-h-screen flex flex-col bg-slate-950">
    <Header />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
    <AdminFab />
  </div>
);

export default Layout;
