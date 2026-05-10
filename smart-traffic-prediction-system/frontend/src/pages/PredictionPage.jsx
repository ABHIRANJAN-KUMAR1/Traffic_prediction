import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../services/api";
import ConfidenceGauge from "../components/ConfidenceGauge";

const initial = {
  hour: 8,
  weather: "sunny",
  vehicle_count: 120,
  avg_speed: 30,
  day_type: "weekday",
  road_condition: "normal"
};

const PredictionPage = () => {
  const [form, setForm] = useState(initial);
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [history, setHistory] = useState([]);
  const [query, setQuery] = useState("");
  const [explanation, setExplanation] = useState(null);

  const loadHistory = async (q = "") => {
    const { data } = await api.get(`/history/${q ? `?q=${encodeURIComponent(q)}` : ""}`);
    setHistory(Array.isArray(data) ? data : (data.results || []));
  };

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post("/predict/", form);
      const explain = await api.post("/predict/explain/", form);
      setResult(data.result);
      setExplanation(explain.data.explanation);
      await loadHistory(query);
      
      // Visual Wow: Apply weather classes
      document.body.className = `weather-${form.weather}`;
      toast.success("Prediction completed");
    } catch {
      toast.error("Prediction failed");
    } finally {
      setSubmitting(false);
    }
  };

  const syncWeather = async () => {
    try {
      const { data } = await api.get("/weather/sync/");
      setForm({ ...form, weather: data.condition });
      toast.info(`Synced: ${data.condition}, ${data.temperature}°C`);
    } catch {
      toast.error("Failed to sync weather");
    }
  };

  const searchHistory = async (e) => {
    e.preventDefault();
    await loadHistory(query);
  };

  useEffect(() => {
    loadHistory();
    return () => {
      document.body.className = ""; // Reset on unmount
    };
  }, []);

  const speakInsight = (text) => {
    const msg = new SpeechSynthesisUtterance(text);
    msg.rate = 0.9;
    window.speechSynthesis.speak(msg);
  };

  return (
    <div className="space-y-6">
      <section className="surface">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Prediction Engine</p>
        <h2 className="text-3xl font-bold tracking-tight mt-1">AI Congestion Forecast</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">Input live conditions to predict congestion, delay, and key explanatory drivers.</p>
      </section>
      <form onSubmit={submit} className="grid md:grid-cols-2 gap-4 surface">
        <Field label="Hour">
          <input type="number" min={0} max={23} className="input" value={form.hour} onChange={(e) => setForm({ ...form, hour: Number(e.target.value) })} />
        </Field>
        <Field label="Vehicle Count">
          <input type="number" min={0} className="input" value={form.vehicle_count} onChange={(e) => setForm({ ...form, vehicle_count: Number(e.target.value) })} />
        </Field>
        <Field label="Average Speed (km/h)">
          <input type="number" min={0} step="0.1" className="input" value={form.avg_speed} onChange={(e) => setForm({ ...form, avg_speed: Number(e.target.value) })} />
        </Field>
        <Field label="Weather">
          <div className="flex gap-2">
            <select className="input" value={form.weather} onChange={(e) => setForm({ ...form, weather: e.target.value })}>
              <option value="sunny">Sunny</option>
              <option value="cloudy">Cloudy</option>
              <option value="rainy">Rainy</option>
              <option value="foggy">Foggy</option>
              <option value="stormy">Stormy</option>
            </select>
            <button type="button" className="btn-secondary" onClick={syncWeather}>Sync</button>
          </div>
        </Field>
        <Field label="Day Type">
          <select className="input" value={form.day_type} onChange={(e) => setForm({ ...form, day_type: e.target.value })}>
            <option value="weekday">Weekday</option>
            <option value="weekend">Weekend</option>
          </select>
        </Field>
        <Field label="Road Condition">
          <select className="input" value={form.road_condition} onChange={(e) => setForm({ ...form, road_condition: e.target.value })}>
            <option value="normal">Normal</option>
            <option value="wet">Wet</option>
            <option value="construction">Construction</option>
          </select>
        </Field>
        <button disabled={submitting} className="md:col-span-2 btn-primary py-3">{submitting ? "Predicting..." : "Run AI Prediction"}</button>
      </form>
      {result && (
        <div className="surface space-y-2">
          <h3 className="panel-title">Prediction Result</h3>
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="space-y-2 flex-1">
              <div><b>Congestion:</b> <span className="capitalize">{result.prediction}</span></div>
              <div><b>Estimated Delay:</b> {result.estimated_delay} min</div>
              <div className="text-emerald-600 font-medium"><b>CO2 Impact:</b> {result.co2_emission_kg} kg</div>
              {result.suggested_toll_usd > 0 && (
                <div className="text-amber-600 font-bold"><b>Dynamic Toll:</b> ${result.suggested_toll_usd}</div>
              )}
              <div className="text-blue-600 font-bold"><b>Suggested Speed:</b> {result.suggested_speed_kmh} km/h</div>
            </div>
            
            <ConfidenceGauge value={result.confidence} />

            {result.is_anomaly && (
              <div className="rounded-full bg-rose-500/15 text-rose-500 px-3 py-1 text-xs font-bold animate-pulse">
                ⚠️ UNUSUAL PATTERN DETECTED
              </div>
            )}
          </div>
          <div className="text-sm bg-slate-100 dark:bg-slate-800 p-4 rounded-xl mt-4 border border-slate-200 dark:border-slate-700 relative">
            <b>AI Insight:</b> {result.ai_insight}
            <button 
              onClick={() => speakInsight(result.ai_insight)}
              className="absolute top-2 right-2 p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors"
              title="Listen to Insight"
            >
              🔊
            </button>
          </div>
        </div>
      )}
      {explanation && (
        <div className="surface space-y-3">
          <h3 className="panel-title">Explainability (SHAP-style)</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">{explanation.summary}</p>
          <div className="grid md:grid-cols-3 gap-3">
            {explanation.top_drivers.map((driver) => (
              <div key={driver.feature} className="rounded-xl border border-slate-300 dark:border-slate-700 p-3">
                <div className="text-sm capitalize">{driver.feature.replace("_", " ")}</div>
                <div className="text-xl font-bold">{driver.impact}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="surface space-y-4">
        <h3 className="panel-title">Prediction History</h3>
        <form className="flex gap-2" onSubmit={searchHistory}>
          <input className="input" placeholder="Search weather, prediction, insight..." value={query} onChange={(e) => setQuery(e.target.value)} />
          <button className="btn-primary" type="submit">Search</button>
        </form>
        <div className="overflow-auto">
          <table className="table-ui">
            <thead><tr><th>Time</th><th>Weather</th><th>Prediction</th><th>Confidence</th><th>Delay</th></tr></thead>
            <tbody>
              {history.slice(0, 10).map((item) => (
                <tr key={item.id}>
                  <td>{new Date(item.created_at).toLocaleString()}</td>
                  <td>{item.weather}</td>
                  <td className="capitalize">{item.prediction}</td>
                  <td>{item.confidence}%</td>
                  <td>{item.estimated_delay} min</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const Field = ({ label, children }) => (
  <label className="space-y-2">
    <span className="text-sm font-medium">{label}</span>
    {children}
  </label>
);

export default PredictionPage;
