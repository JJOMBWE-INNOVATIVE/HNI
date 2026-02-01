"use client";

// app/savings-groups/add/page.tsx

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AddSavingsGroupPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const res = await fetch("/api/savings-groups", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: name.trim(),
        description: description.trim() || null,
        location: location.trim() || null,
      }),
    });

    setSaving(false);

    if (!res.ok) {
      setError("Failed to create savings group.");
      return;
    }

    // Redirect back to savings groups list
    router.push("/savings-groups");
  }

  return (
    <div className="p-6 max-w-xl">
      <h1 className="text-2xl font-semibold mb-4">
        Create Savings Group
      </h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm mb-1">
            Group Name
          </label>
          <input
            type="text"
            required
            className="w-full border p-2 bg-black text-white"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. SIG Kampala Central"
          />
        </div>

        <div>
          <label className="block text-sm mb-1">
            Description (optional)
          </label>
          <input
            type="text"
            className="w-full border p-2 bg-black text-white"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short note about this group"
          />
        </div>

        <div>
          <label className="block text-sm mb-1">
            Location (optional)
          </label>
          <input
            type="text"
            className="w-full border p-2 bg-black text-white"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="City / Region"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-black text-white px-4 py-2"
        >
          {saving ? "Creating..." : "Create Savings Group"}
        </button>

        {error && (
          <p className="text-sm text-red-500">
            {error}
          </p>
        )}
      </form>

      <p className="text-xs text-gray-500 mt-6">
        Savings groups are organizational containers.  
        Financial data is derived exclusively from the ledger.
      </p>
    </div>
  );
}
