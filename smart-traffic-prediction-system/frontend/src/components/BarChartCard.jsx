const BarChartCard = ({ title, data, labelKey = "label", valueKey = "value", colorClass = "bg-indigo-500" }) => {
  const maxVal = Math.max(...data.map(d => d[valueKey]), 1);

  return (
    <div className="surface">
      <div className="flex items-center justify-between mb-8">
        <h3 className="panel-title">{title}</h3>
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-slate-200 dark:bg-slate-800" />
          <span className="text-[10px] font-bold text-slate-400 uppercase">Real-time Feed</span>
        </div>
      </div>
      <div className="flex items-end gap-3 h-48 px-2">
        {data.map((item, idx) => (
          <div key={idx} className="flex-1 flex flex-col items-center group">
            <div 
              className={`w-full ${colorClass} rounded-2xl transition-all duration-700 ease-out group-hover:opacity-80 group-hover:-translate-y-1`}
              style={{ height: `${(item[valueKey] / maxVal) * 100}%` }}
            />
            <div className="text-[10px] text-slate-400 mt-3 font-bold uppercase truncate w-full text-center tracking-tighter">
              {item[labelKey]}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BarChartCard;
