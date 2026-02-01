"use client";

import { useEffect, useState } from "react";

type SavingsGroup = {
  id: string;
  name: string;
};

type Member = {
  id: string;
  firstName: string;
  lastName: string;
};

type Contribution = {
  id: string;
  entryDate: string;
  amount: number;
  description: string;
  source: string;
  reference: string | null;
  recordedBy: string;
  savingsGroup: { name: string } | null;
  member: { firstName: string; lastName: string } | null;
};

export default function ContributionsPage() {
  const [groups, setGroups] = useState<SavingsGroup[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [entries, setEntries] = useState<Contribution[]>([]);

  const [groupId, setGroupId] = useState("");
  const [memberId, setMemberId] = useState("");

  /* -----------------------------
     Load savings groups
  ----------------------------- */
  useEffect(() => {
    fetch("/api/savings-groups")
      .then((res) => res.json())
      .then(setGroups);
  }, []);

  /* -----------------------------
     Load members when group changes
  ----------------------------- */
  useEffect(() => {
    if (!groupId) {
      setMembers([]);
      setMemberId("");
      return;
    }

    fetch(`/api/members?savingsGroupId=${groupId}`)
      .then((res) => res.json())
      .then(setMembers);
  }, [groupId]);

  /* -----------------------------
     Load contributions
  ----------------------------- */
  useEffect(() => {
    const params = new URLSearchParams();

    if (groupId) params.set("savingsGroupId", groupId);
    if (memberId) params.set("memberId", memberId);

    fetch(`/api/ledger?${params.toString()}`)
      .then((res) => res.json())
      .then(setEntries);
  }, [groupId, memberId]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">
        Contributions
      </h1>

      {/* Filters */}
      <div className="flex gap-4 mb-4">
        <select
          value={groupId}
          onChange={(e) => setGroupId(e.target.value)}
          className="p-2 bg-black text-white border border-gray-600"
        >
          <option value="">All Savings Groups</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>

        <select
          value={memberId}
          onChange={(e) => setMemberId(e.target.value)}
          disabled={!groupId}
          className="p-2 bg-black text-white border border-gray-600"
        >
          <option value="">All Members</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.firstName} {m.lastName}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <table className="w-full border-collapse border border-gray-700">
        <thead>
          <tr className="bg-gray-900">
            <th className="border p-2 text-left">Date</th>
            <th className="border p-2 text-left">Group</th>
            <th className="border p-2 text-left">Member</th>
            <th className="border p-2 text-right">Amount</th>
            <th className="border p-2 text-left">Description</th>
            <th className="border p-2 text-left">Source</th>
            <th className="border p-2 text-left">Recorded By</th>
          </tr>
        </thead>

        <tbody>
          {entries.map((e) => (
            <tr key={e.id}>
              <td className="border p-2">
                {new Date(e.entryDate).toLocaleDateString()}
              </td>

              <td className="border p-2">
                {e.savingsGroup?.name ?? "—"}
              </td>

              <td className="border p-2">
                {e.member
                  ? `${e.member.firstName} ${e.member.lastName}`
                  : "Group level"}
              </td>

              <td className="border p-2 text-right">
                UGX {Number(e.amount).toLocaleString()}
              </td>

              <td className="border p-2">
                {e.description}
              </td>

              <td className="border p-2">
                {e.source}
              </td>

              <td className="border p-2">
                {e.recordedBy}
              </td>
            </tr>
          ))}

          {entries.length === 0 && (
            <tr>
              <td colSpan={7} className="border p-4 text-center text-gray-500">
                No contributions found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <p className="text-xs text-gray-500 mt-4">
        Contributions are CREDIT ledger entries filtered for operational viewing.
      </p>
    </div>
  );
}
