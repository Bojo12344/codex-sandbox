"use client";

import { useState } from "react";
import { sandboxJudge } from "../../lib/api";

export default function SandboxPage() {
  const [message, setMessage] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  const run = async () => {
    try {
      const res = await sandboxJudge({ message }, adminPassword);
      setResult(res);
      setError("");
    } catch (err) {
      setError("Sandbox request failed");
    }
  };

  return (
    <div className="card">
      <h2>Sandbox</h2>
      <label>
        Message
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} />
      </label>
      <label>
        Admin Password
        <input type="password" value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} />
      </label>
      <button onClick={run} style={{ marginTop: 8 }}>
        Judge
      </button>
      {error && <p>{error}</p>}
      {result && (
        <div className="card" style={{ marginTop: 12 }}>
          <pre>{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
