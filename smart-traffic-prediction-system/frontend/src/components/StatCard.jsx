const StatCard = ({ title, value, color = "text-indigo-600" }) => (
  <div className="surface flex flex-col gap-1 min-h-[120px] justify-center">
    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">{title}</p>
    <div className={`text-3xl font-extrabold tracking-tight ${color}`}>
      {value}
    </div>
    <div className="flex items-center gap-1 mt-2">
      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
      <span className="text-[10px] font-bold text-slate-400 uppercase">Live Update</span>
    </div>
  </div>
);

export default StatCard;
