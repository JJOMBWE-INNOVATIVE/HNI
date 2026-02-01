"use client";

import { useEffect, useState } from "react";
import { formatUGX, sanitizeUGPhone } from "@/app/lib/format";

export default function MobileMoneyPage() {
  const [groups, setGroups] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);

  const [savingsGroupId, setSavingsGroupId] = useState("");
  const [memberId, setMemberId] = useState("");
  const [flow, setFlow] = useState("MEMBER_TO_GROUP");

  const [amountRaw, setAmountRaw] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  const [preview, setPreview] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/savings-groups")
      .then(r => r.json())
      .then(setGroups);
  }, []);

  useEffect(() => {
    if (!savingsGroupId) return;
    fetch(`/api/members?savingsGroupId=${savingsGroupId}`)
      .then(r => r.json())
      .then(setMembers);
  }, [savingsGroupId]);

  async function submit() {
    setMessage("Processing...");

    const res = await fetch("/api/payments/mobile-money/initiate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        flow,
        savingsGroupId,
        memberId: flow === "MEMBER_TO_GROUP" ? memberId : null,
        amount: Number(amountRaw),
        phoneNumber,
      }),
    });

    const data = await res.json();
    setMessage(data.message || data.error);
    setPreview(false);
  }

  const selectedGroup = groups.find(g => g.id === savingsGroupId);
  const selectedMember = members.find(m => m.id === memberId);

  return (
    <div className="max-w-md mx-auto space-y-4">
      <h1 className="text-2xl font-bold">Mobile Money Payment</h1>

      <select value={savingsGroupId} onChange={e => setSavingsGroupId(e.target.value)}>
        <option value="">Select Savings Group</option>
        {groups.map(g => (
          <option key={g.id} value={g.id}>{g.name}</option>
        ))}
      </select>

      <select value={flow} onChange={e => setFlow(e.target.value)}>
        <option value="MEMBER_TO_GROUP">Member → Group</option>
        <option value="GROUP_TO_HNI">Group → HNI</option>
      </select>

      {flow === "MEMBER_TO_GROUP" && (
        <select value={memberId} onChange={e => setMemberId(e.target.value)}>
          <option value="">Select Member</option>
          {members.map(m => (
            <option key={m.id} value={m.id}>
              {m.memberNumber} — {m.firstName} {m.lastName}
            </option>
          ))}
        </select>
      )}

      <input
        placeholder="Amount (UGX)"
        value={formatUGX(amountRaw)}
        onChange={e => setAmountRaw(e.target.value.replace(/,/g, ""))}
      />

      <input
        placeholder="Phone number (e.g. 0777xxxxxx)"
        value={phoneNumber}
        onChange={e => setPhoneNumber(sanitizeUGPhone(e.target.value))}
      />

      {!preview && (
        <button onClick={() => setPreview(true)}>
          Preview Payment
        </button>
      )}

      {preview && (
        <div className="border rounded p-4 space-y-2 bg-black/30">
          <h3 className="font-semibold">Confirm Payment</h3>
          <p><b>Group:</b> {selectedGroup?.name}</p>
          {flow === "MEMBER_TO_GROUP" && (
            <p><b>Member:</b> {selectedMember?.firstName} {selectedMember?.lastName}</p>
          )}
          <p><b>Amount:</b> UGX {formatUGX(amountRaw)}</p>
          <p><b>Phone:</b> {phoneNumber}</p>

          <div className="flex gap-2">
            <button onClick={submit}>Confirm & Pay</button>
            <button onClick={() => setPreview(false)}>Cancel</button>
          </div>
        </div>
      )}

      {message && <p>{message}</p>}
    </div>
  );
}
