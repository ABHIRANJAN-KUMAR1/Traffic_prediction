import React from "react";

export const Button = ({ children, className = "", variant = "primary", ...props }) => {
  const variants = {
    primary: "btn-primary",
    secondary: "btn-secondary",
    outline: "border border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900",
    ghost: "hover:bg-slate-100 dark:hover:bg-slate-800",
    danger: "bg-rose-500 text-white hover:bg-rose-600 shadow-lg shadow-rose-500/20"
  };

  return (
    <button 
      className={`inline-flex items-center justify-center transition-all duration-200 font-semibold rounded-xl px-4 py-2.5 text-sm ${variants[variant]} ${className}`} 
      {...props}
    >
      {children}
    </button>
  );
};

export const Card = ({ children, className = "" }) => (
  <div className={`surface ${className}`}>
    {children}
  </div>
);

export const Input = ({ className = "", ...props }) => (
  <input 
    className={`input ${className}`} 
    {...props} 
  />
);

export const Badge = ({ children, variant = "default", className = "" }) => {
  const variants = {
    default: "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200",
    success: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-400",
    warning: "bg-amber-100 text-amber-800 dark:bg-amber-500/10 dark:text-amber-400",
    error: "bg-rose-100 text-rose-800 dark:bg-rose-500/10 dark:text-rose-400",
    primary: "bg-indigo-100 text-indigo-800 dark:bg-indigo-500/10 dark:text-indigo-400"
  };

  return (
    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};

export const Table = ({ children, className = "" }) => (
  <div className="overflow-auto w-full">
    <table className={`table-ui ${className}`}>
      {children}
    </table>
  </div>
);

export const Avatar = ({ fallback, src, className = "" }) => (
  <div className={`w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden border border-slate-200 dark:border-slate-800 ${className}`}>
    {src ? <img src={src} alt="avatar" className="w-full h-full object-cover" /> : <span className="text-xs font-bold text-slate-500 uppercase">{fallback}</span>}
  </div>
);
