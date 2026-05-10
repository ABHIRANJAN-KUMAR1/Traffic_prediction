import { useEffect, useState } from "react";
import api from "../services/api";
import BarChartCard from "../components/BarChartCard";

const AnalyticsPage = () => {
  const [data, setData] = useState(null);
  const [powerbi, setPowerbi] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [analytics, pb] = await Promise.all([api.get("/analytics/"), api.get("/powerbi/config/")]);
        setData(analytics.data);
        setPowerbi(pb.data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const weatherChartData = (data?.weather_impact || []).slice(0, 8).map((x) => ({
    label: `${x.weather}-${x.prediction}`,
    value: x.total
  }));

  return (
    <div className="space-y-6">
      <section className="surface">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Analytics Suite</p>
        <h2 className="text-3xl font-bold tracking-tight mt-1">Business Intelligence & Trends</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">Enterprise analytics powered by AI signals and operational telemetry.</p>
      </section>
      <div className="grid lg:grid-cols-2 gap-4">
        <BarChartCard title="Congestion Levels" data={data?.congestion_distribution || []} labelKey="prediction" valueKey="total" />
        <BarChartCard title="Weather Impact" data={weatherChartData} />
      </div>
      <div className="surface">
        {loading ? (
          <div className="space-y-3">
            <div className="skeleton h-4 w-1/3" />
            <div className="skeleton h-4 w-2/3" />
            <div className="skeleton h-4 w-1/2" />
          </div>
        ) : (
          <pre className="text-xs whitespace-pre-wrap">{JSON.stringify(data, null, 2)}</pre>
        )}
      </div>
      <div className="surface p-2">
        <iframe
          title="Power BI"
          className="w-full h-[560px] rounded-2xl border-0"
          src={powerbi?.embed_url || import.meta.env.VITE_POWERBI_EMBED_URL}
        />
      </div>
      <div className="surface bg-slate-900 text-white border-none">
        <h3 className="panel-title text-emerald-400 mb-4">AI Model Performance Dashboard</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-white">{analytics?.ai_accuracy_metrics?.overall_accuracy}%</div>
            <div className="text-[10px] uppercase tracking-widest text-emerald-500">Overall Accuracy</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-white">{analytics?.ai_accuracy_metrics?.prediction_latency_ms}ms</div>
            <div className="text-[10px] uppercase tracking-widest text-emerald-500">Avg Latency</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-white">{analytics?.ai_accuracy_metrics?.false_positive_rate}%</div>
            <div className="text-[10px] uppercase tracking-widest text-emerald-500">False Positives</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-white">{analytics?.ai_accuracy_metrics?.model_drift_index}</div>
            <div className="text-[10px] uppercase tracking-widest text-emerald-500">Drift Index</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
