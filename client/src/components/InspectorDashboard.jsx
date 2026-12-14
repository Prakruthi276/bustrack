import { useState } from "react";
import api from "../api";
import { QrReader } from "react-qr-reader";

export default function InspectorDashboard() {
  const [scanResult, setScanResult] = useState(null);
  const [manual, setManual] = useState("");
  const [scanning, setScanning] = useState(false);
  const [fineLoading, setFineLoading] = useState(false);
  const [fineError, setFineError] = useState("");
  const [fineSuccess, setFineSuccess] = useState("");

  const onScan = async (payloadStr) => {
    if (!payloadStr || scanning) return;
    setScanning(true);
    setScanResult(null);
    setFineError("");
    setFineSuccess("");
    try {
      const { data } = await api.post("/verify/scan", { qrPayload: payloadStr });
      setScanResult(data);
    } catch (e) {
      setScanResult({ error: e.response?.data?.message || "Scan failed. Please try again." });
    } finally {
      setScanning(false);
    }
  };

  const issueFine = async () => {
    setFineError("");
    setFineSuccess("");
    const email = prompt("Passenger email (leave blank if unknown):") ?? "";
    if (email === null) return; // user cancelled
    setFineLoading(true);
    try {
      const { data } = await api.post("/verify/fine", {
        passengerEmail: email || undefined,
        reason: "Ticketless/Invalid ticket",
        amount: 500,
        ticketId: scanResult?.ticket?._id,
      });
      setFineSuccess(`Fine issued — ID: ${data.fine._id}`);
    } catch (e) {
      setFineError(e.response?.data?.message || "Failed to issue fine. Please try again.");
    } finally {
      setFineLoading(false);
    }
  };

  return (
    <div>
      <h3>Inspector — Scan & Verify</h3>

      <div style={{ maxWidth: 360 }}>
        <QrReader
          onResult={(result) => {
            if (result) onScan(result.getText());
          }}
          constraints={{ facingMode: "environment" }}
          containerStyle={{ width: "100%" }}
        />
      </div>

      <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
        <input
          placeholder="Paste QR payload manually (debug)"
          value={manual}
          onChange={e => setManual(e.target.value)}
          style={{ flex: 1 }}
        />
        <button onClick={() => onScan(manual)} disabled={!manual || scanning}>
          {scanning ? "Verifying…" : "Verify"}
        </button>
      </div>

      {scanResult && (
        <div style={{ marginTop: 16 }}>
          {scanResult.error ? (
            <p style={{ color: "red" }}>{scanResult.error}</p>
          ) : (
            <>
              <div style={{
                padding: 10,
                background: scanResult.valid ? "#e6f4ea" : "#fdecea",
                border: `1px solid ${scanResult.valid ? "#34a853" : "#ea4335"}`,
                borderRadius: 4,
                marginBottom: 8
              }}>
                <strong>{scanResult.valid ? "✅ Valid Ticket" : `❌ Invalid — ${scanResult.reason}`}</strong>
                {scanResult.ticket && (
                  <p style={{ margin: "4px 0 0" }}>
                    Route: {scanResult.ticket.route} — Valid till: {new Date(scanResult.ticket.validTill).toLocaleString()}
                  </p>
                )}
              </div>

              {!scanResult.valid && (
                <button onClick={issueFine} disabled={fineLoading}>
                  {fineLoading ? "Issuing…" : "Issue ₹500 Fine"}
                </button>
              )}
            </>
          )}

          {fineError && <p style={{ color: "red", marginTop: 8 }}>{fineError}</p>}
          {fineSuccess && <p style={{ color: "green", marginTop: 8 }}>{fineSuccess}</p>}
        </div>
      )}
    </div>
  );
}
