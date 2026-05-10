import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/dashboard", label: "STATUS", icon: "🌐" },
  { to: "/prediction", label: "FORECAST", icon: "📡" },
  { to: "/operations", label: "CONTROL", icon: "🕹️" },
  { to: "/analytics", label: "MATRIX", icon: "📉" },
  { to: "/admin", label: "KERNEL", icon: "🛡️" },
  { to: "/profile", label: "OPERATOR", icon: "👤" }
];

const DashboardLayout = () => {
  const { pathname } = useLocation();
  const { logout, user } = useAuth();

  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <div className="min-h-screen flex bg-bg-dark font-space">
      <div className="scanlines" />
      
      <aside className="fixed left-0 top-0 bottom-0 w-80 bg-bg-dark/90 border-r border-brand-primary/10 backdrop-blur-2xl z-50 p-10 flex flex-col">
        <div className="mb-16">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 rounded-full border-2 border-brand-primary flex items-center justify-center text-brand-primary text-2xl font-black shadow-[0_0_15px_rgba(0,242,255,0.4)]">
              Σ
            </div>
            <div>
              <h1 className="text-xl font-black tracking-[0.2em] text-white uppercase leading-none">SYSTEM.AI</h1>
              <p className="text-[10px] font-bold text-brand-primary uppercase tracking-[0.3em] mt-2">Core Interface</p>
            </div>
          </div>
          <div className="h-px w-full bg-gradient-to-r from-brand-primary/40 to-transparent" />
        </div>
        
        <nav className="flex-1 space-y-3">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`flex items-center gap-4 p-4 rounded-2xl text-xs font-black tracking-[0.2em] transition-all border border-transparent ${pathname === link.to ? "bg-brand-primary/5 text-brand-primary border-brand-primary/20 shadow-[inset_0_0_20px_rgba(0,242,255,0.05)]" : "text-slate-500 hover:bg-white/5 hover:text-white"}`}
            >
              <span className="text-xl">{link.icon}</span>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto pt-10 border-t border-brand-primary/10">
          <div className="p-6 rounded-[2rem] bg-brand-primary/5 border border-brand-primary/10 mb-8 relative overflow-hidden">
             <div className="absolute top-0 left-0 w-1 h-full bg-brand-primary shadow-[0_0_10px_rgba(0,242,255,1)]" />
             <p className="text-[10px] font-bold text-brand-primary uppercase tracking-widest mb-2">Authenticated User</p>
             <p className="text-sm font-bold text-white truncate">{user?.username || user?.email}</p>
             <p className="text-[9px] font-medium text-slate-500 mt-1 uppercase tracking-tighter">Clearance Level 4</p>
          </div>

          <button onClick={logout} className="w-full py-5 rounded-xl border border-brand-primary text-brand-primary text-[10px] font-black uppercase tracking-[0.4em] hover:bg-brand-primary hover:text-bg-dark transition-all shadow-[0_0_20px_rgba(0,242,255,0.2)]">
            TERMINATE SESSION
          </button>
        </div>
      </aside>

      <main className="flex-1 ml-80 p-12 min-h-screen relative overflow-x-hidden">
        <div className="max-w-[1400px] mx-auto pb-20">
          <header className="mb-12 flex justify-between items-end">
            <div>
              <h2 className="text-sm font-bold text-brand-primary tracking-[0.4em] mb-2">SYSTEM OVERVIEW</h2>
              <div className="flex items-center gap-3">
                <div className="h-0.5 w-12 bg-brand-primary" />
                <p className="text-3xl font-black text-white tracking-tighter uppercase">Operations Hub</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Network Status</p>
              <p className="text-xs font-black text-brand-secondary">ACTIVE // SECURE</p>
            </div>
          </header>
          
          <Outlet />
        </div>
        
        <div className="fixed bottom-0 left-80 right-0 bg-bg-dark/80 backdrop-blur-xl border-t border-brand-primary/10 p-4 z-40 flex items-center justify-between px-12">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-brand-secondary shadow-[0_0_10px_rgba(0,255,136,0.5)]" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">AI Core: Online</span>
            </div>
          </div>
          <div className="overflow-hidden max-w-2xl">
            <div className="animate-marquee text-brand-primary/60 text-[10px] font-black tracking-[0.2em] uppercase">
              SECURITY ALERT: Unauthorized access attempt blocked in Sector 7 | System optimized for peak hour transition | Carbon footprint reduced by 14% this session
            </div>
          </div>
          <div className="text-[10px] font-black text-slate-500">
            v4.2.0-STABLE
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
