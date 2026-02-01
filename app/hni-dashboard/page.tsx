import { headers } from "next/headers";

async function getHniSummary() {
  const headersList = await headers();
  const host = headersList.get("host");

  if (!host) {
    throw new Error("Host header not found");
  }

  const res = await fetch(
    `http://${host}/api/hni-summary?hniId=6ae5d724-440a-4d9d-9f88-99f80010c229`,
    { cache: "no-store" }
  );

  if (!res.ok) {
    throw new Error("Failed to load HNI summary");
  }

  return res.json();
}

export default async function HniDashboardPage() {
  const { summary, groups } = await getHniSummary();

  return (
    <div style={{ padding: 32, maxWidth: 1200 }}>
      {/* Header */}
      <h1 style={{ marginBottom: 24 }}>HNI Dashboard</h1>

      {/* Summary Section (Ledger-like header block) */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 16,
          marginBottom: 32,
          padding: 16,
          border: "1px solid #333",
        }}
      >
        <SummaryItem label="Total Groups" value={summary.totalGroups} />
        <SummaryItem label="Active Groups" value={summary.activeGroups} />
        <SummaryItem label="Total Members" value={summary.totalMembers} />
        <SummaryItem label="Total Credits" value={`UGX ${summary.totalCredits}`} />
        <SummaryItem label="Total Debits" value={`UGX ${summary.totalDebits}`} />
        <SummaryItem label="Net Balance" value={`UGX ${summary.netBalance}`} />
      </section>

      {/* Groups Table */}
      <h2 style={{ marginBottom: 12 }}>Savings Groups</h2>

      {groups.length === 0 ? (
        <p style={{ opacity: 0.7 }}>
          No active Savings Groups available under HNI.
        </p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              border: "1px solid #333",
            }}
          >
            <thead>
              <tr>
                <Th>Group</Th>
                <Th align="right">Active Members</Th>
                <Th align="right">Total Credits (UGX)</Th>
                <Th align="right">Total Debits (UGX)</Th>
                <Th align="right">Net Balance (UGX)</Th>
                <Th>Last Activity</Th>
              </tr>
            </thead>
            <tbody>
              {groups.map((g: any) => (
                <tr key={g.id}>
                  <Td>{g.name}</Td>
                  <Td align="right">{g.activeMembers}</Td>
                  <Td align="right">{g.totalCredits}</Td>
                  <Td align="right">{g.totalDebits}</Td>
                  <Td align="right">{g.netBalance}</Td>
                  <Td>
                    {g.lastActivity
                      ? new Date(g.lastActivity).toLocaleDateString()
                      : "—"}
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ---------- Small UI helpers (presentation only) ---------- */

function SummaryItem({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div>
      <div style={{ fontSize: 12, opacity: 0.7 }}>{label}</div>
      <div style={{ fontSize: 18, fontWeight: 600 }}>{value}</div>
    </div>
  );
}

function Th({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <th
      style={{
        padding: "10px 12px",
        borderBottom: "1px solid #333",
        textAlign: align,
        fontWeight: 600,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </th>
  );
}

function Td({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <td
      style={{
        padding: "10px 12px",
        borderBottom: "1px solid #222",
        textAlign: align,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </td>
  );
}
