import React from 'react';
import { Link } from 'react-router-dom';
import {
  Cpu, Shirt, Layout, Zap, Home, Activity, Palette, BookOpen, ArrowRight,
} from 'lucide-react';
import { categories } from '../../data/mockData';

const iconMap = { Cpu, Shirt, Layout, Zap, Home, Activity, Palette, BookOpen };

const CategorySection = () => (
  <section className="py-16 bg-slate-950">
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      <div className="flex items-end justify-between mb-8">
        <div>
          <p className="section-label">Explore</p>
          <h2 className="text-2xl md:text-3xl font-bold text-white">Shop Every Category</h2>
        </div>
        <Link to="/categories" className="flex items-center gap-1 text-slate-400 hover:text-amber-400 text-sm font-medium transition-colors">
          View all <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {categories.map((cat) => {
          const Icon = iconMap[cat.icon] ?? Cpu;
          return (
            <Link
              key={cat.id}
              to={`/category/${cat.id}`}
              className="group flex flex-col items-center gap-3 p-4 bg-slate-800/60 border border-slate-700/70 rounded-2xl hover:border-amber-500/40 hover:bg-slate-800 transition-all duration-200"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${cat.gradient} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-200`}>
                <Icon className="w-5 h-5 text-white" strokeWidth={1.75} />
              </div>
              <div className="text-center">
                <p className="text-white text-xs font-semibold leading-tight">{cat.name}</p>
                <p className="text-slate-500 text-[10px] mt-0.5 font-medium">{cat.count.toLocaleString()}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  </section>
);

export default CategorySection;
