import { useState } from "react";
import api from "../api";

export default function Login({ onLogin }) {
  const [tab, setTab] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (k, v) => setForm({ ...form, [k]: v });

  const submit = async () => {
    setError("");
    if (!form.email || !form.password) {
      setError("Email and password are required.");
      return;
    }
    if (tab === "register" && !form.name) {
      setError("Name is required.");
      return;
    }
    if (tab === "register" && form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    try {
      const url = tab === "login" ? "/auth/login" : "/auth/register";
      const body = tab === "login"
        ? { email: form.email, password: form.password }
        : { name: form.name, email: form.email, password: form.password };
      const { data } = await api.post(url, body);
      localStorage.setItem("token", data.token);
      onLogin(data.user);
    } catch (e) {
      const data = e.response?.data;
      // Surface field-level validation errors if present
      if (data?.errors?.length) {
        setError(data.errors.map((err) => err.message).join(" "));
      } else {
        setError(data?.message || "Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: "60px auto" }}>
      <h2>Smart Bus — {tab === "login" ? "Login" : "Register"}</h2>

      {tab === "register" && (
        <>
          <label>Name</label><br />
          <input value={form.name} onChange={e => update("name", e.target.value)} style={{ width: "100%", marginBottom: 8 }} /><br />
        </>
      )}

      <label>Email</label><br />
      <input value={form.email} onChange={e => update("email", e.target.value)} style={{ width: "100%", marginBottom: 8 }} /><br />

      <label>Password</label><br />
      <input type="password" value={form.password} onChange={e => update("password", e.target.value)} style={{ width: "100%", marginBottom: 8 }} /><br />

      {error && <p style={{ color: "red", margin: "6px 0" }}>{error}</p>}

      <div style={{ marginTop: 10 }}>
        <button onClick={submit} disabled={loading}>
          {loading ? "Please wait…" : (tab === "login" ? "Login" : "Register")}
        </button>
        <button style={{ marginLeft: 8 }} onClick={() => { setTab(tab === "login" ? "register" : "login"); setError(""); }}>
          Switch to {tab === "login" ? "Register" : "Login"}
        </button>
      </div>

      {tab === "register" && (
        <p style={{ marginTop: 12, fontSize: 13, color: "#666" }}>
          New accounts are registered as <strong>Passenger</strong>. Contact your administrator to get Inspector or Admin access.
        </p>
      )}
    </div>
  );
}
