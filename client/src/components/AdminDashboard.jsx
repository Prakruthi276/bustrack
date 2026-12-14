import { useEffect, useState } from "react";
import api from "../api";

export default function AdminDashboard() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  const load = async () => {
    setError("");
    try {
      const { data } = await api.get("/admin/analytics/summary");
      setSummary(data);
    } catch (e) {
      setError(e.response?.data?.message || "Failed to load analytics. Please refresh.");
    }
  };

  useEffect(() => { load(); }, []);

  if (error) return (
    <div>
      <h3>Admin — Analytics Summary</h3>
      <p style={{ color: "red" }}>{error}</p>
      <button onClick={load}>Retry</button>
    </div>
  );

  if (!summary) return <div>Loading analytics…</div>;

  return (
    <div>
      <h3>Admin — Analytics Summary</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
        <div style={{ border: "1px solid #ddd", padding: 12, borderRadius: 4 }}>
          <h4>Tickets</h4>
          <p>Count: {summary.tickets.count || 0}</p>
          <p>Revenue: ₹{summary.tickets.revenue || 0}</p>
        </div>
        <div style={{ border: "1px solid #ddd", padding: 12, borderRadius: 4 }}>
          <h4>Fines</h4>
          <p>Count: {summary.fines.count || 0}</p>
          <p>Collected: ₹{summary.fines.fines || 0}</p>
        </div>
        <div style={{ border: "1px solid #ddd", padding: 12, borderRadius: 4 }}>
          <h4>Ticket Status</h4>
          <p>Valid: {summary.statusBreakdown.valid}</p>
          <p>Used: {summary.statusBreakdown.used}</p>
          <p>Expired: {summary.statusBreakdown.expired}</p>
        </div>
      </div>
      <button onClick={load} style={{ marginTop: 12 }}>Refresh</button>
    </div>
  );
}
