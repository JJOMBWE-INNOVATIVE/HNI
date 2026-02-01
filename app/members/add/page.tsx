"use client";

// app/members/add/page.tsx

import { useEffect, useState } from "react";

type SavingsGroup = {
  id: string;
  name: string;
  _count: {
    members: number;
  };
};

export default function AddMemberPage() {
  const [groups, setGroups] = useState<SavingsGroup[]>([]);
  const [savingsGroupId, setSavingsGroupId] = useState("");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  /* -----------------------------
     Load savings groups + counts
  ----------------------------- */
  useEffect(() => {
    fetch("/api/savings-groups?includeCounts=true")
      .then((res) => res.json())
      .then(setGroups)
      .catch(() => setGroups([]));
  }, []);

  const selectedGroup = groups.find(
    (g) => g.id === savingsGroupId
  );

  const memberCount = selectedGroup?._count.members ?? 0;
  const groupIsFull = memberCount >= 20;

  /* -----------------------------
     Submit
  ----------------------------- */
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!selectedGroup) return;
    if (groupIsFull) {
      setMessage("This savings group already has 20 members.");
      return;
    }

    setSubmitting(true);
    setMessage(null);

    const memberNumber = String(memberCount + 1).padStart(3, "0");

    const res = await fetch("/api/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName,
        lastName,
        memberNumber,
        savingsGroupId,
      }),
    });

    setSubmitting(false);

    if (!res.ok) {
      setMessage("Failed to add member.");
      return;
    }

    setFirstName("");
    setLastName("");
    setSavingsGroupId("");
    setMessage("Member added successfully.");
  }

  /* -----------------------------
     UI
  ----------------------------- */
  return (
    <div className="p-6 max-w-lg text-white">
      <h1 className="text-2xl font-semibold mb-6">
        Add Member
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
            {groups.map((g) => (
              <option
                key={g.id}
                value={g.id}
                disabled={g._count.members >= 20}
              >
                {g.name} ({g._count.members}/20)
              </option>
            ))}
          </select>

          {groupIsFull && (
            <p className="text-xs text-red-400 mt-1">
              This group is full (20 members).
            </p>
          )}
        </div>

        {/* First name */}
        <div>
          <label className="block text-sm mb-1">
            First Name
          </label>
          <input
            required
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="w-full p-2 bg-black text-white border border-gray-600"
          />
        </div>

        {/* Last name */}
        <div>
          <label className="block text-sm mb-1">
            Last Name
          </label>
          <input
            required
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="w-full p-2 bg-black text-white border border-gray-600"
          />
        </div>

        {/* Member number preview */}
        {selectedGroup && !groupIsFull && (
          <p className="text-sm text-gray-400">
            Assigned Member ID:{" "}
            <span className="text-white">
              {String(memberCount + 1).padStart(3, "0")}
            </span>
          </p>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting || groupIsFull}
          className="bg-white text-black px-4 py-2 mt-4"
        >
          {submitting ? "Adding..." : "Add Member"}
        </button>

        {message && (
          <p className="text-sm mt-2">
            {message}
          </p>
        )}
      </form>

      <p className="text-xs text-gray-400 mt-6">
        Members cannot be edited once created. Historical records remain intact.
      </p>
    </div>
  );
}
