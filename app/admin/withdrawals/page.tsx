"use client";

import { useEffect, useState } from "react";

type Withdrawal = {
  id: string;
  amount: string;
  status: string;
  requestedAt: string;
  member: {
    firstName: string;
    lastName: string;
    memberNumber: string;
  };
  savingsGroup: {
    name: string;
  };
};

export default function AdminWithdrawalsPage() {
  const [data, setData] = useState<Withdrawal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/withdrawals/admin")
      .then(r => r.json())
      .then(res => {
        setData(Array.isArray(res) ? res : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return <p style={{ padding: 40 }}>Loading withdrawals…</p>;
  }

  return (
    <div style={{ padding: 40 }}>
      <h2>Withdrawal Requests (Admin)</h2>

      {data.length === 0 ? (
        <p style={{ opacity: 0.6, marginTop: 20 }}>
          No withdrawal requests
        </p>
      ) : (
        <table style={tableStyle}>
          <thead>
            <tr>
              <th>Group</th>
              <th>Member</th>
              <th>Amount (UGX)</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {data.map(w => (
              <tr key={w.id}>
                <td>{w.savingsGroup.name}</td>
                <td>
                  {w.member.memberNumber} —{" "}
                  {w.member.firstName} {w.member.lastName}
                </td>
                <td>{Number(w.amount).toLocaleString()}</td>
                <td>{w.status}</td>
                <td>
                  {new Date(w.requestedAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

const tableStyle: React.CSSProperties = {
  width: "100%",
  marginTop: 20,
  borderCollapse: "collapse",
};
