import { useEffect, useState } from "react";
import api from "../api";

export default function PassengerDashboard() {
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState("");
  const [tickets, setTickets] = useState([]);
  const [fines, setFines] = useState([]);
  const [newTicket, setNewTicket] = useState(null);
  const [buyError, setBuyError] = useState("");
  const [buyLoading, setBuyLoading] = useState(false);

  // Load available routes from server
  const loadRoutes = async () => {
    try {
      const { data } = await api.get("/tickets/routes");
      setRoutes(data.routes);
      if (data.routes.length > 0) setSelectedRoute(data.routes[0].id);
    } catch (e) {
      console.error("Failed to load routes:", e.response?.data?.message || e.message);
    }
  };

  // Load passenger's own tickets
  const loadTickets = async () => {
    try {
      const { data } = await api.get("/tickets/mine");
      setTickets(data.tickets);
    } catch (e) {
      console.error("Failed to load tickets:", e.response?.data?.message || e.message);
    }
  };

  // Load fines issued against this passenger
  const loadFines = async () => {
    try {
      const { data } = await api.get("/fines/mine");
      setFines(data.fines);
    } catch (e) {
      console.error("Failed to load fines:", e.response?.data?.message || e.message);
    }
  };

  useEffect(() => {
    loadRoutes();
    loadTickets();
    loadFines();
  }, []);

  const buy = async () => {
    if (!selectedRoute) return;
    setBuyError("");
    setBuyLoading(true);
    try {
      const { data } = await api.post("/tickets/buy", { routeId: selectedRoute });
      setNewTicket(data);
      loadTickets();
    } catch (e) {
      setBuyError(e.response?.data?.message || "Failed to buy ticket. Please try again.");
    } finally {
      setBuyLoading(false);
    }
  };

  const selectedRouteInfo = routes.find((r) => r.id === selectedRoute);

  return (
    <div>
      <h3>Passenger — Buy Ticket</h3>

      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <label>Route</label>
        <select value={selectedRoute} onChange={e => setSelectedRoute(e.target.value)} style={{ minWidth: 260 }}>
          {routes.map(r => (
            <option key={r.id} value={r.id}>{r.name} — ₹{r.price}</option>
          ))}
        </select>
        <button onClick={buy} disabled={buyLoading || !selectedRoute}>
          {buyLoading ? "Buying…" : `Buy ₹${selectedRouteInfo?.price ?? ""} Ticket`}
        </button>
      </div>

      {buyError && <p style={{ color: "red", marginTop: 8 }}>{buyError}</p>}

      {newTicket?.qrDataUrl && (
        <div style={{ marginTop: 16 }}>
          <h4>New Ticket QR</h4>
          <img src={newTicket.qrDataUrl} alt="ticket-qr" style={{ width: 200, height: 200 }} />
          <p>Route: {newTicket.ticket.route} — Valid till: {new Date(newTicket.ticket.validTill).toLocaleString()}</p>
        </div>
      )}

      <h4 style={{ marginTop: 24 }}>Your Tickets</h4>
      {tickets.length === 0 ? (
        <p style={{ color: "#888" }}>No tickets yet.</p>
      ) : (
        <ul>
          {tickets.map(t => (
            <li key={t._id}>
              <strong>{t.route}</strong> — ₹{t.price} —{" "}
              <span style={{ color: t.status === "valid" ? "green" : t.status === "used" ? "gray" : "red" }}>
                {t.status}
              </span>{" "}
              — valid till {new Date(t.validTill).toLocaleString()}
            </li>
          ))}
        </ul>
      )}

      <h4 style={{ marginTop: 24 }}>Fines Issued Against You</h4>
      {fines.length === 0 ? (
        <p style={{ color: "#888" }}>No fines on record.</p>
      ) : (
        <ul>
          {fines.map(f => (
            <li key={f._id} style={{ color: "red" }}>
              ₹{f.amount} — {f.reason} — issued on {new Date(f.createdAt).toLocaleString()}
              {f.inspector?.name && ` by Inspector ${f.inspector.name}`}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
