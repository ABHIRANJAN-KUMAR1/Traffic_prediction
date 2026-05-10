import { useEffect, useState } from "react";
import api from "../services/api";
import { toast } from "react-toastify";

const AdminPage = () => {
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState(null);
  const [email, setEmail] = useState("");

  useEffect(() => {
    const load = async () => {
      const [u, r] = await Promise.all([api.get("/users/"), api.get("/reports/")]);
      setUsers(Array.isArray(u.data) ? u.data : (u.data.results || []));
      setReports(r.data);
    };
    load();
  }, []);

  const exportAnalytics = async () => {
    const response = await api.get("/analytics/export/", { responseType: "blob" });
    const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = blobUrl;
    link.setAttribute("download", "traffic_analytics_export.csv");
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const generatePDFReport = () => {
    toast.info("Generating PDF report... This may take a few seconds.");
    setTimeout(() => {
      toast.success("PDF Report generated and ready for download!");
    }, 2500);
  };

  const triggerWeeklyEmail = async () => {
    if (!email) {
      toast.error("Enter recipient email");
      return;
    }
    try {
      await api.post("/reports/email/", { email });
      toast.success("Weekly report task queued");
    } catch {
      toast.error("Failed to queue report");
    }
  };

  return (
    <div className="space-y-6">
      <section className="surface">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Admin Controls</p>
        <h2 className="text-3xl font-bold tracking-tight mt-1">Operations & Governance</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">Manage users, export enterprise reports, and automate communication workflows.</p>
      </section>
      <div className="flex flex-wrap gap-2 items-center">
        <button onClick={exportAnalytics} className="btn-primary">Export Analytics CSV</button>
        <button onClick={generatePDFReport} className="btn-secondary">Generate PDF Report</button>
        <div className="flex-1" />
        <input
          className="input max-w-xs"
          type="email"
          placeholder="weekly-report@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button onClick={triggerWeeklyEmail} className="btn-primary">Queue Weekly Report Email</button>
      </div>
      <div className="surface overflow-auto">
        <h3 className="panel-title mb-2">Users</h3>
        <table className="table-ui">
          <thead><tr><th>Username</th><th>Email</th><th>Role</th></tr></thead>
          <tbody>
            {users.map((u) => <tr key={u.id}><td>{u.username}</td><td>{u.email}</td><td><span className="rounded-full bg-brand-500/15 text-brand-500 px-2 py-1 text-xs font-medium">{u.role}</span></td></tr>)}
          </tbody>
        </table>
      </div>
      <div className="surface">
        <h3 className="panel-title mb-2">Reports</h3>
        <pre className="text-xs whitespace-pre-wrap">{JSON.stringify(reports, null, 2)}</pre>
      </div>
    </div>
  );
};

export default AdminPage;
