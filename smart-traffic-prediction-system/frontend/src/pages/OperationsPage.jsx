import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../services/api";

const OperationsPage = () => {
  const [routeInput, setRouteInput] = useState({ source: "Ameerpet", destination: "HiTech City", current_hour: 9, weather: "sunny" });
  const [signalInput, setSignalInput] = useState({ junction: "Junction-42", vehicle_count: 180, avg_speed: 22, emergency_lane_enabled: false });
  const [scenarioInput, setScenarioInput] = useState({ hour: 9, weather: "rainy", vehicle_count: 160, avg_speed: 24, day_type: "weekday", road_condition: "wet" });
  const [subInput, setSubInput] = useState({ city: "default-city", zone: "central", threshold: "high", channel: "email" });

  const [routeResults, setRouteResults] = useState([]);
  const [signalResult, setSignalResult] = useState(null);
  const [scenarioResult, setScenarioResult] = useState(null);
  const [transitOptions, setTransitOptions] = useState([]);
  const [priorityRoute, setPriorityRoute] = useState(null);
  const [v2xFeed, setV2xFeed] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [incidentForm, setIncidentForm] = useState({
    city: "default-city",
    zone: "central",
    title: "Minor collision",
    incident_type: "accident",
    severity: "medium",
    expected_clearance_minutes: 35,
    latitude: 17.385,
    longitude: 78.4867,
    is_active: true
  });
  const [geofence, setGeofence] = useState({ name: "Central Business District", radius: 500, message: "Emergency Vehicle Access Only" });
  const [apiStatus, setApiStatus] = useState("Checking...");

  const loadIncidentAndSubs = async () => {
    const [i, s] = await Promise.all([api.get("/incidents/"), api.get("/subscriptions/")]);
    setIncidents(i.data.results || i.data);
    setSubscriptions(s.data.results || s.data);
  };

  const loadV2X = async () => {
    const { data } = await api.get("/v2x/feed/");
    setV2xFeed(data);
  };

  useEffect(() => {
    const ping = async () => {
      try {
        await api.get("/health/");
        setApiStatus("Connected");
      } catch {
        setApiStatus("Disconnected");
      }
    };
    ping();
    loadIncidentAndSubs();
    loadV2X();
    const timer = setInterval(loadV2X, 10000);
    return () => clearInterval(timer);
  }, []);

  const runRouteRecommendation = async (emergency = false) => {
    const { data } = await api.post("/route/recommend/", { ...routeInput, emergency_priority: emergency });
    setRouteResults(data.routes || []);
    setTransitOptions(data.transit_options || []);
    setPriorityRoute(data.priority_route);
    if (emergency) toast.warning("Emergency Priority Route Calculated!");
    else toast.success("Route recommendations generated");
  };

  const runSignalOptimization = async () => {
    const { data } = await api.post("/signal/optimize/", signalInput);
    setSignalResult(data);
    toast.success("Signal plan optimized");
  };

  const runScenario = async () => {
    const { data } = await api.post("/predict/scenario/", scenarioInput);
    setScenarioResult(data.scenario_result);
    toast.success("Scenario simulation completed");
  };

  const createIncident = async () => {
    await api.post("/incidents/", incidentForm);
    await loadIncidentAndSubs();
    toast.success("Incident created");
  };

  const createSubscription = async () => {
    await api.post("/subscriptions/", subInput);
    await loadIncidentAndSubs();
    toast.success("Alert subscription added");
  };

  const toggleIncident = async (incidentId, isActive) => {
    await api.patch(`/incidents/${incidentId}/`, { is_active: !isActive });
    await loadIncidentAndSubs();
  };

  const toggleSubscription = async (id, isActive) => {
    await api.patch(`/subscriptions/${id}/`, { is_active: !isActive });
    await loadIncidentAndSubs();
  };

  return (
    <div className="space-y-6">
      <section className="surface">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Operations Studio</p>
        <h2 className="text-3xl font-bold tracking-tight mt-1">Advanced Traffic Operations</h2>
        <p className="text-sm mt-2">API Connection: <span className={apiStatus === "Connected" ? "text-emerald-500 font-semibold" : "text-rose-500 font-semibold"}>{apiStatus}</span></p>
      </section>

      <div className="grid xl:grid-cols-2 gap-4">
        <div className="surface space-y-3">
          <h3 className="panel-title">Route Recommendation Engine</h3>
          <input className="input" placeholder="Source" value={routeInput.source} onChange={(e) => setRouteInput({ ...routeInput, source: e.target.value })} />
          <input className="input" placeholder="Destination" value={routeInput.destination} onChange={(e) => setRouteInput({ ...routeInput, destination: e.target.value })} />
          <div className="flex gap-2">
            <button className="btn-primary flex-1" onClick={() => runRouteRecommendation(false)}>Recommend Routes</button>
            <button className="bg-rose-600 text-white px-4 py-2 rounded-xl font-bold hover:bg-rose-700 transition-colors" onClick={() => runRouteRecommendation(true)}>EMERGENCY</button>
          </div>
          <div className="space-y-2">
            {priorityRoute && (
              <div className="rounded-xl border-2 border-rose-500 bg-rose-500/10 p-3 animate-pulse">
                <div className="font-bold text-rose-600">⚡ {priorityRoute.route} - {priorityRoute.eta_minutes} min</div>
                <div className="text-xs font-semibold text-rose-500">{priorityRoute.note}</div>
              </div>
            )}
            {routeResults.map((route) => (
              <div key={route.route} className="rounded-xl border border-slate-200 dark:border-slate-700 p-3">
                <div className="font-semibold">{route.route} - {route.eta_minutes} min</div>
                <div className="text-sm text-slate-500 dark:text-slate-400">Distance: {route.distance_km} km | Congestion: {route.congestion_score}</div>
              </div>
            ))}
          </div>
          {transitOptions.length > 0 && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-700 space-y-2">
              <h4 className="text-sm font-bold text-emerald-600">Public Transit Alternatives</h4>
              {transitOptions.map((opt) => (
                <div key={opt.type} className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 flex justify-between items-center">
                  <div>
                    <div className="font-semibold">{opt.type} - {opt.eta_minutes}m</div>
                    <div className="text-xs text-emerald-600">Saved: {opt.carbon_saving_kg}kg CO2</div>
                  </div>
                  <div className="text-xs font-bold uppercase">{opt.status}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="surface space-y-3">
          <h3 className="panel-title">Traffic Signal Optimization</h3>
          <input className="input" placeholder="Junction" value={signalInput.junction} onChange={(e) => setSignalInput({ ...signalInput, junction: e.target.value })} />
          <input className="input" type="number" placeholder="Vehicle count" value={signalInput.vehicle_count} onChange={(e) => setSignalInput({ ...signalInput, vehicle_count: Number(e.target.value) })} />
          <input className="input" type="number" placeholder="Avg speed" value={signalInput.avg_speed} onChange={(e) => setSignalInput({ ...signalInput, avg_speed: Number(e.target.value) })} />
          <button className="btn-primary" onClick={runSignalOptimization}>Optimize Signal Timing</button>
          {signalResult && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 text-sm space-y-1">
              <div>Recommended Green: <b>{signalResult.recommended_green_seconds}s</b></div>
              <div>Baseline Green: {signalResult.baseline_green_seconds}s</div>
              <div>Delay Reduction: {signalResult.estimated_delay_reduction_seconds}s</div>
            </div>
          )}
        </div>
      </div>

      <div className="grid xl:grid-cols-2 gap-4">
        <div className="surface space-y-3">
          <h3 className="panel-title">What-if Scenario Simulator</h3>
          <input className="input" type="number" value={scenarioInput.vehicle_count} onChange={(e) => setScenarioInput({ ...scenarioInput, vehicle_count: Number(e.target.value) })} />
          <input className="input" type="number" value={scenarioInput.avg_speed} onChange={(e) => setScenarioInput({ ...scenarioInput, avg_speed: Number(e.target.value) })} />
          <select className="input" value={scenarioInput.weather} onChange={(e) => setScenarioInput({ ...scenarioInput, weather: e.target.value })}>
            <option value="sunny">Sunny</option><option value="rainy">Rainy</option><option value="cloudy">Cloudy</option><option value="foggy">Foggy</option><option value="stormy">Stormy</option>
          </select>
          <button className="btn-primary" onClick={runScenario}>Simulate Scenario</button>
          {scenarioResult && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 text-sm">
              <div>Prediction: <b className="capitalize">{scenarioResult.prediction}</b></div>
              <div>Confidence: {scenarioResult.confidence}%</div>
              <div>Delay: {scenarioResult.estimated_delay} min</div>
            </div>
          )}
        </div>

        <div className="surface space-y-3">
          <h3 className="panel-title">Geofenced Alert Subscription</h3>
          <input className="input" value={subInput.city} onChange={(e) => setSubInput({ ...subInput, city: e.target.value })} placeholder="City" />
          <input className="input" value={subInput.zone} onChange={(e) => setSubInput({ ...subInput, zone: e.target.value })} placeholder="Zone" />
          <button className="btn-primary" onClick={createSubscription}>Add Subscription</button>
          <div className="space-y-2">
            {subscriptions.map((s) => (
              <div key={s.id} className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 flex items-center justify-between">
                <div className="text-sm">{s.city} / {s.zone} ({s.channel})</div>
                <button className="btn-secondary" onClick={() => toggleSubscription(s.id, s.is_active)}>{s.is_active ? "Deactivate" : "Activate"}</button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="surface space-y-3">
        <h3 className="panel-title">Incident Management</h3>
        <div className="grid md:grid-cols-3 gap-3">
          <input className="input" placeholder="Title" value={incidentForm.title} onChange={(e) => setIncidentForm({ ...incidentForm, title: e.target.value })} />
          <select className="input" value={incidentForm.incident_type} onChange={(e) => setIncidentForm({ ...incidentForm, incident_type: e.target.value })}>
            <option value="accident">Accident</option><option value="roadwork">Roadwork</option><option value="closure">Closure</option><option value="event">Event</option>
          </select>
          <select className="input" value={incidentForm.severity} onChange={(e) => setIncidentForm({ ...incidentForm, severity: e.target.value })}>
            <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="critical">Critical</option>
          </select>
          <input className="input" type="number" step="0.0001" placeholder="Lat" value={incidentForm.latitude} onChange={(e) => setIncidentForm({ ...incidentForm, latitude: Number(e.target.value) })} />
          <input className="input" type="number" step="0.0001" placeholder="Lng" value={incidentForm.longitude} onChange={(e) => setIncidentForm({ ...incidentForm, longitude: Number(e.target.value) })} />
        </div>
        <button className="btn-primary" onClick={createIncident}>Create Incident</button>
        <div className="overflow-auto">
          <table className="table-ui">
            <thead><tr><th>Title</th><th>Type</th><th>Severity</th><th>Zone</th><th>Status</th></tr></thead>
            <tbody>
              {incidents.map((inc) => (
                <tr key={inc.id}>
                  <td>{inc.title}</td>
                  <td>{inc.incident_type}</td>
                  <td className="capitalize">{inc.severity}</td>
                  <td>{inc.zone}</td>
                  <td><button className="btn-secondary" onClick={() => toggleIncident(inc.id, inc.is_active)}>{inc.is_active ? "Resolve" : "Reopen"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="surface space-y-4">
        <h3 className="panel-title flex items-center gap-2">
          📡 Admin Geofencing Alert Tool
        </h3>
        <p className="text-sm text-text-muted">Broadcast emergency advisories to all connected vehicles within a virtual perimeter.</p>
        <div className="grid md:grid-cols-3 gap-3">
          <input className="input" placeholder="Zone Name" value={geofence.name} onChange={(e) => setGeofence({...geofence, name: e.target.value})} />
          <input className="input" type="number" placeholder="Radius (m)" value={geofence.radius} onChange={(e) => setGeofence({...geofence, radius: Number(e.target.value)})} />
          <input className="input" placeholder="Message" value={geofence.message} onChange={(e) => setGeofence({...geofence, message: e.target.value})} />
        </div>
        <button className="btn-primary w-full" onClick={() => toast.success(`Broadcasting to ${geofence.name}: "${geofence.message}"`)}>
          BROADCAST EMERGENCY ALERT
        </button>
      </div>

      <div className="surface bg-slate-900 text-white border-none shadow-2xl">
        <h3 className="panel-title text-emerald-400 mb-3 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          V2X Real-time Infrastructure Feed
        </h3>
        <div className="space-y-3 font-mono text-sm max-h-60 overflow-auto">
          {v2xFeed.map((msg) => (
            <div key={msg.id} className={`p-2 border-l-2 ${msg.priority === 'high' ? 'border-rose-500 bg-rose-500/10' : 'border-emerald-500 bg-emerald-500/5'}`}>
              <span className="text-slate-500">[{msg.timestamp}]</span> <span className="text-emerald-400">{msg.source}:</span> {msg.message}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default OperationsPage;
