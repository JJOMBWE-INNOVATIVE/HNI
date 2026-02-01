"use client";

import { useEffect, useState } from "react";

type SavingsGroup = {
  id: string;
  name: string;
};

type Member = {
  id: string;
  memberNumber: string;
  firstName: string;
  lastName: string;
};

type LedgerEntry = {
  id: string;
  entryDate: string;
  entryType: "CREDIT" | "DEBIT";
  amount: string;
  description: string;
  source: string;
  recordedBy: string;
  savingsGroup?: {
    name: string;
  };
  member?: {
    memberNumber: string;
    firstName: string;
    lastName: string;
  };
};

export default function LedgerPage() {
  const [groups, setGroups] = useState<SavingsGroup[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [entries, setEntries] = useState<LedgerEntry[]>([]);

  const [savingsGroupId, setSavingsGroupId] = useState("");
  const [memberId, setMemberId] = useState("");
  const [entryType, setEntryType] = useState("");

  const [loading, setLoading] = useState(false);

  /* -----------------------------
     Load Savings Groups
  ----------------------------- */
  useEffect(() => {
    fetch("/api/savings-groups")
      .then((res) => res.json())
      .then(setGroups)
      .catch(() => setGroups([]));
  }, []);

  /* -----------------------------
     Load Members (by group)
  ----------------------------- */
  useEffect(() => {
    if (!savingsGroupId) {
      setMembers([]);
      setMemberId("");
      return;
    }

    fetch(`/api/members?savingsGroupId=${savingsGroupId}`)
      .then((res) => res.json())
      .then(setMembers)
      .catch(() => setMembers([]));
  }, [savingsGroupId]);

  /* -----------------------------
     Load Ledger
  ----------------------------- */
  useEffect(() => {
    const params = new URLSearchParams();

    if (savingsGroupId) params.append("savingsGroupId", savingsGroupId);
    if (memberId) params.append("memberId", memberId);
    if (entryType) params.append("entryType", entryType);

    setLoading(true);

    fetch(`/api/ledger?${params.toString()}`)
      .then((res) => res.json())
      .then(setEntries)
      .catch(() => setEntries([]))
      .finally(() => setLoading(false));
  }, [savingsGroupId, memberId, entryType]);

  return (
    <div className="p-6 text-white">
      <h1 className="text-2xl font-semibold mb-6">Ledger</h1>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {/* Savings Group */}
        <select
          value={savingsGroupId}
          onChange={(e) => setSavingsGroupId(e.target.value)}
          className="p-2 bg-black text-white border border-gray-600"
        >
          <option value="">All Savings Groups</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>

        {/* Member */}
        <select
          value={memberId}
          onChange={(e) => setMemberId(e.target.value)}
          disabled={!savingsGroupId}
          className="p-2 bg-black text-white border border-gray-600"
        >
          <option value="">All Members</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.memberNumber} — {m.firstName} {m.lastName}
            </option>
          ))}
        </select>

        {/* Entry Type */}
        <select
          value={entryType}
          onChange={(e) => setEntryType(e.target.value)}
          className="p-2 bg-black text-white border border-gray-600"
        >
          <option value="">All Types</option>
          <option value="CREDIT">CREDIT</option>
          <option value="DEBIT">DEBIT</option>
        </select>
      </div>

      {/* Ledger Table */}
      <table className="w-full border-collapse border border-gray-700">
        <thead>
          <tr className="bg-gray-900">
            <th className="border p-2 text-left">Date</th>
            <th className="border p-2 text-left">Group</th>
            <th className="border p-2 text-left">Member</th>
            <th className="border p-2 text-center">Type</th>
            <th className="border p-2 text-right">Amount</th>
            <th className="border p-2 text-left">Description</th>
            <th className="border p-2 text-center">Source</th>
            <th className="border p-2 text-left">Recorded By</th>
          </tr>
        </thead>

        <tbody>
          {entries.map((e) => (
            <tr key={e.id}>
              <td className="border p-2">
                {e.entryDate.slice(0, 10)}
              </td>
              <td className="border p-2">
                {e.savingsGroup?.name || "—"}
              </td>
              <td className="border p-2">
                {e.member
                  ? `${e.member.memberNumber} — ${e.member.firstName} ${e.member.lastName}`
                  : "Group level"}
              </td>
              <td className="border p-2 text-center">
                {e.entryType === "CREDIT" ? (
                  <span className="text-green-500">CREDIT</span>
                ) : (
                  <span className="text-red-500">DEBIT</span>
                )}
              </td>
              <td className="border p-2 text-right">
                UGX {Number(e.amount).toLocaleString()}
              </td>
              <td className="border p-2">
                {e.description}
              </td>
              <td className="border p-2 text-center">
                {e.source}
              </td>
              <td className="border p-2">
                {e.recordedBy}
              </td>
            </tr>
          ))}

          {!loading && entries.length === 0 && (
            <tr>
              <td
                colSpan={8}
                className="border p-4 text-center text-gray-500"
              >
                No ledger entries found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <p className="text-xs text-gray-400 mt-4">
        Ledger entries are immutable. Corrections require compensating entries.
      </p>
    </div>
  );
}
