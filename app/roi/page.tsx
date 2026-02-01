"use client";

import { useState } from "react";

type MemberPreview = {
  memberId: string;
  balance: string;
  roiAmount: string;
};

type GroupPreview = {
  groupId: string;
  groupName: string;
  period: string;
  roiRate: number;
  groupTotal: string;
  groupROI: string;
  members: MemberPreview[];
};

export default function ROIPreviewPage() {
  const [roiRate, setRoiRate] = useState("");
  const [period, setPeriod] = useState("MONTHLY");
  const [data, setData] = useState<GroupPreview[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function previewROI() {
    setLoading(true);
    setError("");
    setData([]);

    try {
      const res = await fetch("/api/roi/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roiRate: Number(roiRate),
          period,
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json.error || "Failed to preview ROI");
      } else {
        setData(json);
      }
    } catch (err) {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={page}>
      <h1 style={title}>ROI Preview</h1>
      <p style={subtitle}>
        Preview Return on Investment per Savings Group and Member
      </p>

      {/* Controls */}
      <div style={card}>
        <label>ROI Rate (%)</label>
        <input
          value={roiRate}
          onChange={(e) => setRoiRate(e.target.value.replace(/[^0-9.]/g, ""))}
          placeholder="e.g. 10"
          style={input}
        />

        <label style={{ marginTop: 12 }}>Period</label>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          style={input}
        >
          <option value="MONTHLY">Monthly</option>
          <option value="QUARTERLY">Quarterly</option>
          <option value="YEARLY">Yearly</option>
        </select>

        <button
          onClick={previewROI}
          disabled={loading}
          style={button}
        >
          {loading ? "Calculating..." : "Preview ROI"}
        </button>

        {error && <p style={errorText}>{error}</p>}
      </div>

      {/* Results */}
      {data.map((group) => (
        <div key={group.groupId} style={card}>
          <h2 style={groupTitle}>{group.groupName}</h2>

          <div style={summaryRow}>
            <div>Group Capital: <b>UGX {format(group.groupTotal)}</b></div>
            <div>ROI ({group.roiRate}%): <b>UGX {format(group.groupROI)}</b></div>
          </div>

          <table style={table}>
            <thead>
              <tr>
                <th style={th}>Member</th>
                <th style={th}>Balance (UGX)</th>
                <th style={th}>ROI Share (UGX)</th>
              </tr>
            </thead>
            <tbody>
              {group.members.map((m) => (
                <tr key={m.memberId}>
                  <td style={td}>{m.memberId.slice(0, 8)}…</td>
                  <td style={td}>UGX {format(m.balance)}</td>
                  <td style={td}>UGX {format(m.roiAmount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}

/* ---------------- STYLES ---------------- */

const green = "#0f3d2e";

const page = {
  maxWidth: 1100,
  margin: "40px auto",
  color: "#fff",
};

const title = {
  fontSize: 28,
};

const subtitle = {
  opacity: 0.8,
  marginBottom: 24,
};

const card = {
  background: "rgba(0,0,0,0.35)",
  border: `1px solid ${green}`,
  borderRadius: 12,
  padding: 20,
  marginBottom: 24,
};

const input = {
  width: "100%",
  padding: 10,
  marginTop: 6,
  background: "#0b0b0b",
  color: "#fff",
  border: `1px solid ${green}`,
  borderRadius: 6,
};

const button = {
  marginTop: 16,
  padding: 12,
  width: "100%",
  background: green,
  color: "#fff",
  border: "none",
  borderRadius: 8,
  cursor: "pointer",
};

const errorText = {
  marginTop: 10,
  color: "#ff6b6b",
};

const groupTitle = {
  marginBottom: 10,
};

const summaryRow = {
  display: "flex",
  justifyContent: "space-between",
  marginBottom: 12,
  opacity: 0.9,
};

const table = {
  width: "100%",
  borderCollapse: "collapse" as const,
};

const th = {
  textAlign: "left" as const,
  padding: 10,
  borderBottom: `1px solid ${green}`,
};

const td = {
  padding: 10,
  borderBottom: "1px solid #222",
};

/* ---------------- HELPERS ---------------- */

function format(value: string) {
  return Number(value).toLocaleString("en-UG", {
    minimumFractionDigits: 2,
  });
}
