import { useEffect, useState } from "react";
import api from "../services/api";
import BarChartCard from "../components/BarChartCard";
import StatCard from "../components/StatCard";
import TrafficHeatmapMap from "../components/TrafficHeatmapMap";
import ErrorBoundary from "../components/ErrorBoundary";

// Atomic UI Imports
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Badge } from "../components/ui/badge";
import { Skeleton } from "../components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";

const DashboardPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [simulation, setSimulation] = useState([]);
  const [heatmapPoints, setHeatmapPoints] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("simulation");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [a, s, t, h, i] = await Promise.all([
          api.get("/analytics/"),
          api.get("/simulation/live/"),
          api.get("/alerts/"),
          api.get("/simulation/heatmap/"),
          api.get("/incidents/")
        ]);
        setAnalytics(a.data);
        setSimulation(s.data);
        setAlerts(t.data.alerts || []);
        setHeatmapPoints(h.data.points || []);
        setIncidents(i.data.results || i.data);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const peakHoursChart = (analytics?.peak_hours || []).map((item) => ({
    label: `${item.hour}:00`,
    value: item.total
  }));

  if (loading) return <div className="space-y-6"><Skeleton className="h-40" /><Skeleton className="h-96" /></div>;

  return (
    <div className="space-y-8 animate-in fade-in zoom-in-95 duration-1000">
      {/* Hero Stats Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bento-panel bg-gradient-to-br from-brand-primary/10 to-transparent">
          <div className="flex items-center gap-3 mb-6">
             <span className="status-ring bg-brand-primary pulse" />
             <p className="text-[10px] font-black tracking-[0.3em] text-brand-primary">LIVE INTELLIGENCE ACTIVE</p>
          </div>
          <h2 className="text-5xl font-black tracking-tighter text-white mb-4 glow-text">Traffic Matrix</h2>
          <p className="text-slate-400 max-w-xl font-medium leading-relaxed">
            Neural processing of city-wide sensor data. Real-time congestion forecasting and autonomous signal optimization is currently active across all sectors.
          </p>
          <div className="mt-8 flex gap-4">
            <div className="px-6 py-4 rounded-3xl bg-white/5 border border-white/5">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Peak Pressure</p>
              <p className="text-2xl font-black text-brand-primary">94.2%</p>
            </div>
            <div className="px-6 py-4 rounded-3xl bg-white/5 border border-white/5">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">AI Confidence</p>
              <p className="text-2xl font-black text-brand-secondary">HIGH</p>
            </div>
          </div>
        </div>
        
        <div className="bento-panel flex flex-col justify-between">
          <div>
            <p className="text-[10px] font-bold text-brand-primary uppercase tracking-widest mb-4">Historical Variance</p>
            <div className={`text-4xl font-black ${analytics?.historical_comparison?.status === 'Heavier' ? 'text-rose-500' : 'text-brand-secondary'}`}>
              {analytics?.historical_comparison?.status || 'BALANCED'}
            </div>
            <p className="text-xs font-bold text-slate-500 mt-2 uppercase tracking-tighter">
              {analytics?.historical_comparison?.percent_diff || 0}% variance from 30-day baseline
            </p>
          </div>
          <div className="mt-8 pt-8 border-t border-white/5">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Node Health</p>
            <div className="flex items-center gap-2">
              {[1,2,3,4,5,6,7,8].map(i => (
                <div key={i} className="flex-1 h-12 rounded-lg bg-brand-primary/20 border border-brand-primary/10 shadow-[inset_0_0_10px_rgba(0,242,255,0.1)]" />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Grid */}
      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bento-panel">
          <BarChartCard title="Temporal Traffic Flow" data={peakHoursChart} />
        </div>
        <div className="bento-panel">
          <BarChartCard title="Density Profile" data={analytics?.congestion_distribution || []} labelKey="prediction" valueKey="total" colorClass="bg-rose-500" />
        </div>
      </div>

      {/* Main Operations Terminal */}
      <div className="bento-panel p-0 overflow-hidden">
        <Tabs>
          <div className="px-8 pt-8 border-b border-white/5 flex justify-between items-center bg-white/5">
            <TabsList className="bg-transparent gap-8 h-16 p-0 rounded-none border-none">
              <TabsTrigger active={activeTab === "simulation"} onClick={() => setActiveTab("simulation")} className="bg-transparent h-full px-0 border-b-2 border-transparent data-[state=active]:border-brand-primary data-[state=active]:text-brand-primary rounded-none">SIMULATION</TabsTrigger>
              <TabsTrigger active={activeTab === "alerts"} onClick={() => setActiveTab("alerts")} className="bg-transparent h-full px-0 border-b-2 border-transparent data-[state=active]:border-brand-primary data-[state=active]:text-brand-primary rounded-none">ALERTS</TabsTrigger>
              <TabsTrigger active={activeTab === "heatmap"} onClick={() => setActiveTab("heatmap")} className="bg-transparent h-full px-0 border-b-2 border-transparent data-[state=active]:border-brand-primary data-[state=active]:text-brand-primary rounded-none">HEATMAP</TabsTrigger>
            </TabsList>
            <Badge variant="primary" className="mb-4">SYST-ID: {Math.random().toString(16).slice(2, 10).toUpperCase()}</Badge>
          </div>

          <div className="p-8">
            <TabsContent active={activeTab === "simulation"}>
              <Table className="table-command">
                <TableHeader>
                  <TableRow>
                    <TableHead>Corridor Sector</TableHead>
                    <TableHead>Object Count</TableHead>
                    <TableHead>Velocity</TableHead>
                    <TableHead>Environment</TableHead>
                    <TableHead>Pressure Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {simulation.map((row) => (
                    <TableRow key={row.segment}>
                      <TableCell className="font-black text-white">{row.segment.toUpperCase()}</TableCell>
                      <TableCell className="text-brand-primary font-mono">{row.vehicle_count}</TableCell>
                      <TableCell className="font-mono">{row.avg_speed} KM/H</TableCell>
                      <TableCell className="uppercase text-[10px] font-bold tracking-widest">{row.weather}</TableCell>
                      <TableCell>
                        <Badge variant={row.avg_speed < 25 ? "error" : row.avg_speed < 45 ? "warning" : "success"}>
                          {row.avg_speed < 25 ? "CRITICAL" : row.avg_speed < 45 ? "WARNING" : "NOMINAL"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>

            <TabsContent active={activeTab === "alerts"}>
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-brand-primary tracking-widest mb-6">CRITICAL EVENT STREAM</h3>
                  {alerts.length === 0 ? (
                    <p className="text-sm text-slate-500">Node stream clear. No active events.</p>
                  ) : (
                    alerts.slice(0, 5).map((alert) => (
                      <div key={alert.id} className="p-6 rounded-3xl bg-white/5 border border-white/5 transition-all hover:bg-brand-primary/5 hover:border-brand-primary/20">
                        <div className="flex items-center justify-between mb-4">
                          <Badge variant={alert.severity === 'high' ? 'error' : 'warning'}>{alert.severity.toUpperCase()}</Badge>
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{alert.zone}</span>
                        </div>
                        <p className="text-sm font-bold text-slate-200 leading-relaxed">{alert.message}</p>
                      </div>
                    ))
                  )}
                </div>
                <div className="p-8 rounded-[2rem] bg-brand-primary/5 border border-brand-primary/20 relative overflow-hidden">
                   <div className="absolute -top-20 -right-20 w-64 h-64 bg-brand-primary/20 blur-[100px] rounded-full" />
                   <h3 className="text-xs font-bold text-brand-primary tracking-widest mb-6 uppercase">Emergency Broadcast Hub</h3>
                   <div className="space-y-4">
                      <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                        <p className="text-[10px] font-bold text-rose-500 mb-1 tracking-widest uppercase">Global Override</p>
                        <p className="text-xs text-slate-400">Sector-7 traffic signals locked to North-South priority.</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                        <p className="text-[10px] font-bold text-brand-secondary mb-1 tracking-widest uppercase">System Optimization</p>
                        <p className="text-xs text-slate-400">Dynamic toll pricing adjusted for current congestion level.</p>
                      </div>
                   </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent active={activeTab === "heatmap"}>
              <ErrorBoundary>
                <div className="rounded-[3rem] overflow-hidden border border-white/5 shadow-2xl relative">
                  <div className="absolute top-8 left-8 z-10 px-4 py-2 rounded-xl bg-bg-dark/80 backdrop-blur-md border border-brand-primary/20 text-[10px] font-black text-brand-primary tracking-widest">
                    LIVE GEOSPATIAL DATA // 10.2 FPS
                  </div>
                  <TrafficHeatmapMap points={heatmapPoints} incidents={incidents} />
                </div>
              </ErrorBoundary>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
};

export default DashboardPage;
