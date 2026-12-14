import { useEffect, useState } from "react";
import * as jwtDecode from "jwt-decode";
import Login from "./components/Login.jsx";
import PassengerDashboard from "./components/PassengerDashboard.jsx";
import InspectorDashboard from "./components/InspectorDashboard.jsx";
import AdminDashboard from "./components/AdminDashboard.jsx";

export default function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const t = localStorage.getItem("token");
    if (!t) return;
    try {
      const decoded = jwtDecode.default(t);
      setUser({ name: decoded.name, email: decoded.email, role: decoded.role });
    } catch {}
  }, []);

  if (!user) return <Login onLogin={setUser} />;

  return (
    <div style={{ padding: 16 }}>
      <header style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
        <strong>Smart Bus</strong>
        <div>
          {user.name} ({user.role}) &nbsp;
          <button onClick={() => { localStorage.removeItem("token"); location.reload(); }}>
            Logout
          </button>
        </div>
      </header>

      {user.role === "passenger" && <PassengerDashboard />}
      {user.role === "inspector" && <InspectorDashboard />}
      {user.role === "admin" && <AdminDashboard />}
    </div>
  );
}
