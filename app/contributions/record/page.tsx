"use client";

// app/contributions/record/page.tsx

import { useEffect, useState } from "react";

type SavingsGroup = {
  id: string;
  name: string;
};

type Member = {
  id: string;
  firstName: string;
  lastName: string;
  memberNumber: string;
};

const DESCRIPTION_OPTIONS = [
  "Monthly contribution",
  "Weekly contribution",
  "Daily contribution",
  "Family contribution",
  "Special contribution",
];

export default function RecordContributionPage() {
  const [savingsGroups, setSavingsGroups] = useState<SavingsGroup[]>([]);
  const [members, setMembers] = useState<Member[]>([]);

  const [savingsGroupId, setSavingsGroupId] = useState("");
  const [memberId, setMemberId] = useState("");

  const [amount, setAmount] = useState(""); // formatted string e.g. 50,000
  const [description, setDescription] = useState("");

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  /* -----------------------------
     Load Savings Groups
  ----------------------------- */
  useEffect(() => {
    fetch("/api/savings-groups")
      .then((res) => res.json())
      .then(setSavingsGroups)
      .catch(() => setSavingsGroups([]));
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
     Helpers
  ----------------------------- */
  const numericAmount = Number(amount.replace(/,/g, "") || 0);

  const selectedGroup = savingsGroups.find(
    (g) => g.id === savingsGroupId
  );

  const selectedMember = members.find(
    (m) => m.id === memberId
  );

  /* -----------------------------
     Submit
  ----------------------------- */
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    if (numericAmount <= 0) {
      setMessage("Amount must be greater than zero.");
      setSaving(false);
      return;
    }

    // Safety confirmation for large amounts
    if (numericAmount >= 1_000_000) {
      const confirmed = confirm(
        `You are about to record UGX ${numericAmount.toLocaleString()}.\nThis action cannot be undone.\n\nDo you want to continue?`
      );

      if (!confirmed) {
        setSaving(false);
        return;
      }
    }

    const res = await fetch("/api/ledger", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: numericAmount,
        entryType: "CREDIT",
        description,
        source: "manual",
        reference: null,
        savingsGroupId,
        memberId: memberId || null,
        recordedBy: "admin",
      }),
    });

    setSaving(false);

    if (!res.ok) {
      setMessage("Failed to record contribution.");
      return;
    }

    // Reset
    setAmount("");
    setDescription("");
    setMemberId("");
    setMessage("Contribution recorded successfully.");
  }

  /* -----------------------------
     UI
  ----------------------------- */
  return (
    <div className="p-6 max-w-xl text-white">
      <h1 className="text-2xl font-semibold mb-6">
        Record Contribution
      </h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Savings Group */}
        <div>
          <label className="block text-sm mb-1">
            Savings Group
          </label>
          <select
            required
            value={savingsGroupId}
            onChange={(e) => setSavingsGroupId(e.target.value)}
            className="w-full p-2 bg-black text-white border border-gray-600"
          >
            <option value="">Select savings group</option>
            {savingsGroups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>

        {/* Member */}
        <div>
          <label className="block text-sm mb-1">
            Member (optional)
          </label>
          <select
            value={memberId}
            onChange={(e) => setMemberId(e.target.value)}
            disabled={!savingsGroupId}
            className="w-full p-2 bg-black text-white border border-gray-600"
          >
            <option value="">
              — Group level contribution —
            </option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.memberNumber} — {m.firstName} {m.lastName}
              </option>
            ))}
          </select>
        </div>

        {/* Amount */}
        <div>
          <label className="block text-sm mb-1">
            Amount (UGX)
          </label>
          <input
            type="text"
            inputMode="numeric"
            placeholder="e.g. 50,000"
            required
            value={amount}
            onChange={(e) => {
              const raw = e.target.value
                .replace(/,/g, "")
                .replace(/\D/g, "");

              const formatted = raw
                ? Number(raw).toLocaleString("en-US")
                : "";

              setAmount(formatted);
            }}
            className="w-full p-2 bg-black text-white border border-gray-600"
          />
          <p className="text-xs text-gray-400 mt-1">
            Double-check the amount. Ledger entries cannot be edited.
          </p>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm mb-1">
            Description
          </label>
          <select
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full p-2 bg-black text-white border border-gray-600"
          >
            <option value="">Select description</option>
            {DESCRIPTION_OPTIONS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        {/* Preview */}
        {numericAmount > 0 && savingsGroupId && description && (
          <div className="border border-gray-700 p-3 text-sm bg-gray-900">
            <p className="font-semibold mb-1">Preview</p>
            <p>
              <strong>Group:</strong> {selectedGroup?.name}
            </p>
            <p>
              <strong>Member:</strong>{" "}
              {selectedMember
                ? `${selectedMember.memberNumber} — ${selectedMember.firstName} ${selectedMember.lastName}`
                : "Group level"}
            </p>
            <p>
              <strong>Description:</strong> {description}
            </p>
            <p>
              <strong>Amount:</strong> UGX{" "}
              {numericAmount.toLocaleString()}
            </p>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={saving}
          className="bg-white text-black px-4 py-2 mt-4"
        >
          {saving ? "Recording..." : "Record Contribution"}
        </button>

        {message && (
          <p className="text-sm mt-2">
            {message}
          </p>
        )}
      </form>

      <p className="text-xs text-gray-400 mt-6">
        Contributions are recorded as immutable ledger entries and cannot be edited.
      </p>
    </div>
  );
}
