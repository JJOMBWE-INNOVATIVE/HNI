"use client";

import { useEffect, useState } from "react";

type Withdrawal = {
  id: string;
  amount: number;
  status: string;
  requestedAt: string;
};

export default function MyWithdrawalsPage() {
  const [amount, setAmount] = useState("");
  const [rows, setRows] = useState<Withdrawal[]>([]);

  const load = () =>
    fetch("/api/withdrawals/my")
      .then(r => r.json())
      .then(data => setRows(Array.isArray(data) ? data : []));

  useEffect(() => {
    load();
  }, []);

  return (
    <div style={{ maxWidth: 600, margin: "40px auto", color: "#fff" }}>
      <h2>My Withdrawals</h2>

      <input
        placeholder="Amount (e.g. 30,000)"
        value={amount}
        onChange={e => setAmount(e.target.value.replace(/[^0-9]/g, ""))}
        style={inputStyle}
      />

      <button
        style={buttonStyle}
        onClick={async () => {
          await fetch("/api/withdrawals/request", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ amount: Number(amount) }),
          });
          setAmount("");
          load();
        }}
      >
        Submit Request
      </button>

      <table style={tableStyle}>
        <thead>
          <tr>
            <th>Date</th>
            <th>Amount</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={3} style={{ textAlign: "center", opacity: 0.6 }}>
                No withdrawals yet
              </td>
            </tr>
          )}

          {rows.map(r => (
            <tr key={r.id}>
              <td>{new Date(r.requestedAt).toLocaleDateString()}</td>
              <td>UGX {r.amount.toLocaleString()}</td>
              <td>{r.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: 10,
  marginBottom: 12,
  background: "#111",
  color: "#fff",
  border: "1px solid #333",
};

const buttonStyle: React.CSSProperties = {
  width: "100%",
  padding: 12,
  background: "#2563eb",
  color: "#fff",
  border: "none",
  cursor: "pointer",
};

const tableStyle: React.CSSProperties = {
  width: "100%",
  marginTop: 20,
  borderCollapse: "collapse",
};
