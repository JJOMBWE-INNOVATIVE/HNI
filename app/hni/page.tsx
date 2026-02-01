export default function HNIHome() {
  return (
    <div style={styles.page}>
      <h1 style={styles.title}>HNI Finance</h1>
      <p style={styles.subtitle}>
        High Networth Individuals – Financial Control Center
      </p>

      {/* OVERVIEW */}
      <Section title="Overview">
        <Card title="HNI Dashboard" href="/hni-dashboard" />
      </Section>

      {/* SAVINGS GROUPS & MEMBERS */}
      <Section title="Savings Groups & Members">
        <Card title="Savings Groups" href="/savings-groups" />
        <Card title="Add Savings Group" href="/savings-groups/add" />
        <Card title="Members" href="/members" />
        <Card title="Add Member" href="/members/add" />
      </Section>

      {/* MONEY IN */}
      <Section title="Money In (Contributions)">
        <Card title="Mobile Money Contributions" href="/payments/mobile-money" />
        <Card title="Bank Transfer Contributions" href="/payments/bank-transfer" />
      </Section>

      {/* MONEY OUT */}
      <Section title="Money Out (Withdrawals)">
        <Card title="Member Withdrawal Requests" href="/withdrawals" />
        <Card title="Admin Withdrawal Approvals" href="/admin/withdrawals" />
      </Section>

      {/* ROI */}
      <Section title="Return on Investment (ROI)">
        <Card title="ROI Preview & Distribution" href="/roi" />
      </Section>

      {/* RECORDS */}
      <Section title="Records & Audit">
        <Card title="Ledger" href="/ledger" />
      </Section>
    </div>
  );
}

/* ---------- COMPONENTS ---------- */

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <h2 style={styles.sectionTitle}>{title}</h2>
      <div style={styles.grid}>{children}</div>
    </>
  );
}

function Card({ title, href }: { title: string; href: string }) {
  return (
    <a href={href} style={styles.card}>
      {title}
    </a>
  );
}

/* ---------- STYLES ---------- */

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #0F3D2E, #08261c)",
    color: "#fff",
    padding: "60px",
  },
  title: {
    fontSize: "36px",
    marginBottom: "6px",
  },
  subtitle: {
    opacity: 0.8,
    marginBottom: "40px",
  },
  sectionTitle: {
    marginTop: "40px",
    marginBottom: "16px",
    fontSize: "20px",
    opacity: 0.9,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "16px",
    maxWidth: "1000px",
  },
  card: {
    background: "#0b2f23",
    border: "1px solid #1e4d3a",
    padding: "22px",
    borderRadius: "10px",
    textAlign: "center",
    fontSize: "16px",
    color: "#fff",
    textDecoration: "none",
    transition: "all 0.2s ease",
  },
};
