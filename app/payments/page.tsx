"use client";

import { useEffect, useState } from "react";

type Group = { id: string; name: string };
type Member = { id: string; firstName: string; lastName: string; memberNumber: string };

export default function PaymentsPage() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [groupId, setGroupId] = useState("");
  const [memberId, setMemberId] = useState("");
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [preview, setPreview] = useState(false);
  const [processing, setProcessing] = useState(false);

  // Load active savings groups
  useEffect(() => {
    fetch("/api/savings-groups")
      .then(r => r.json())
      .then(setGroups);
  }, []);

  // Load active members for selected group
  useEffect(() => {
    if (!groupId) {
      setMembers([]);
      return;
    }
    fetch(`/api/members?savingsGroupId=${groupId}`)
      .then(r => r.json())
      .then(setMembers);
  }, [groupId]);

  return (
    <div style={{ maxWidth: 600, margin: "40px auto", color: "#fff" }}>
      <h2>Make a Contribution</h2>

      {/* Savings Group */}
      <label>Savings Group</label>
      <select
        value={groupId}
        onChange={e => {
          setGroupId(e.target.value);
          setMemberId("");
          setPreview(false);
          setProcessing(false);
        }}
        style={selectStyle}
      >
        <option value="">Select savings group</option>
        {groups.map(g => (
          <option key={g.id} value={g.id}>
            {g.name}
          </option>
        ))}
      </select>

      {/* Member */}
      <label style={{ marginTop: 16 }}>Member</label>
      <select
        value={memberId}
        onChange={e => {
          setMemberId(e.target.value);
          setPreview(false);
          setProcessing(false);
        }}
        style={selectStyle}
        disabled={!groupId}
      >
        <option value="">Select member</option>
        {members.map(m => (
          <option key={m.id} value={m.id}>
            {m.memberNumber} — {m.firstName} {m.lastName}
          </option>
        ))}
      </select>

      {/* Phone */}
      <label style={{ marginTop: 16 }}>Phone Number</label>
      <input
        placeholder="e.g. 0777 198 654"
        value={phone}
        onChange={e => setPhone(e.target.value)}
        style={inputStyle}
      />

      {/* Amount */}
      <label style={{ marginTop: 16 }}>Amount (UGX)</label>
      <input
        placeholder="e.g. 1,000"
        value={amount}
        onChange={e => {
          const raw = e.target.value.replace(/,/g, "").replace(/[^0-9]/g, "");
          const formatted = raw ? Number(raw).toLocaleString("en-US") : "";
          setAmount(formatted);
        }}
        style={inputStyle}
      />

      {/* Preview button */}
      {!preview && (
        <button
          style={buttonStyle}
          disabled={!groupId || !memberId || !phone || !amount}
          onClick={() => setPreview(true)}
        >
          Preview Payment
        </button>
      )}

      {/* Preview box */}
      {preview && (
        <div style={previewBox}>
          <h4>Confirm Contribution</h4>
          <p><b>Phone:</b> {phone}</p>
          <p><b>Amount:</b> UGX {amount}</p>
          <p><b>Method:</b> Mobile Money</p>

          <button
            style={{ ...buttonStyle, background: "#16a34a" }}
            disabled={processing}
            onClick={async () => {
              setProcessing(true);
              await fetch("/api/payments/initiate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  provider: "flutterwave",
                  savingsGroupId: groupId,
                  memberId,
                  amount: Number(amount.replace(/,/g, "")),
                  phoneNumber: phone,
                }),
              });
            }}
          >
            {processing ? "Processing..." : "Confirm & Pay"}
          </button>

          <button
            style={{ ...buttonStyle, background: "#444" }}
            onClick={() => {
              // IMPORTANT: stop processing if user edits
              setProcessing(false);
              setPreview(false);
            }}
          >
            Edit
          </button>

          <p style={{ fontSize: 12, opacity: 0.6 }}>
            Mobile Money PIN prompts will appear once Flutterwave Mobile Money (UG) is enabled.
          </p>
        </div>
      )}
    </div>
  );
}

const selectStyle = {
  width: "100%",
  padding: 10,
  marginTop: 6,
  background: "#111",
  color: "#fff",
  border: "1px solid #333",
};

const inputStyle = {
  width: "100%",
  padding: 10,
  marginTop: 6,
  background: "#111",
  color: "#fff",
  border: "1px solid #333",
};

const buttonStyle = {
  marginTop: 20,
  padding: 12,
  width: "100%",
  background: "#2563eb",
  color: "#fff",
  border: "none",
  cursor: "pointer",
};

const previewBox = {
  marginTop: 20,
  padding: 16,
  border: "1px solid #333",
  background: "#0b0b0b",
};
