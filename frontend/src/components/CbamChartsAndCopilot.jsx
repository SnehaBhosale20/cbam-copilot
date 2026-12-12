import { useState, useEffect, useRef } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import {
  Sparkles,
  X,
  Send,
  AlertTriangle,
  CheckCircle2,
  BarChart3,
  ArrowUpRight,
} from "lucide-react";

export function generateCopilotReply(prompt, { form, result, docs, vaultItems }) {
  const q = prompt.toLowerCase();
  const factory = result?.factory_name || form.factory_name;
  const product = result?.product || form.product_code;
  const actualSee = result?.intensity_per_tonne?.actual_see ?? 0;
  const directSee = result?.intensity_per_tonne?.direct_see ?? 0;
  const indirectSee = result?.intensity_per_tonne?.indirect_see ?? 0;
  const defaultSee = result?.intensity_per_tonne?.eu_default_with_10pct_markup ?? 0;
  const sefaA = result?.intensity_per_tonne?.sefa_actual_col_a_2026 ?? 0;
  const actualEur = result?.financial_impact?.actual_liability_eur ?? 0;
  const defaultEur = result?.financial_impact?.default_liability_eur ?? 0;
  const savingsEur = result?.financial_impact?.net_savings_eur ?? 0;
  const savingsInr = result?.financial_impact?.net_savings_inr_lakhs ?? 0;
  const buyerAnnual = result?.eu_buyer_annual_cbam_tonnes ?? form.eu_buyer_annual_cbam_tonnes;
  const isExempt = result?.is_exempt_under_50t;
  const pendingVault = vaultItems.filter((v) => v.status !== "Confirmed by User");

  if (q.includes("email") || q.includes("chase") || q.includes("supplier") || q.includes("precursor")) {
    return `Draft Supplier Data Request — ${factory}\n\nSubject: Urgent EU CBAM Precursor SEE Data Request (${form.quarter.replace("_", " ")})\n\nDear Precursor Mill Compliance Team,\n\nWe purchased ${form.precursor_tonnes} tonnes of upstream precursor material from your facility for our ${product} exports to the EU. Under Regulation (EU) 2023/956 and Implementing Regulation (EU) 2025/2620, missing verified precursor SEE forces EU default factors with a +10% 2026 penalty mark-up.\n\nPlease share your installation-specific direct SEE (tCO2e/t) and monitoring boundary summary before 28 Feb 2027 so our accredited verifier can sign off ahead of the 30 September 2027 EU importer filing deadline.\n\nRegards,\nExport Compliance Desk | ${factory}`;
  }

  if (q.includes("50t") || q.includes("threshold") || q.includes("exempt") || q.includes("scope") || q.includes("cn")) {
    return `50-Tonne De Minimis & Scope Audit — ${product}\n\n• EU Buyer Cumulative Annual Volume: ${buyerAnnual} t/yr (This shipment: ${form.export_tonnes} t)\n• Threshold Verdict: ${
      isExempt
        ? "MAY BE EXEMPT (<= 50 t/yr cumulative across all Annex I CBAM goods per Reg. (EU) 2025/2083 Art. 2a)."
        : "MANDATORY SURRENDER (> 50 t/yr — EU importer must file the 2026 annual declaration by 30 September 2027)."
    }\n• 2026 Emissions Scope: ${
      result?.indirect_emissions_counted
        ? `Direct (${directSee} tCO2e/t) + Indirect Electricity (${indirectSee} tCO2e/t) are BOTH counted for ${result?.sector}.`
        : `Direct + Precursor only (${directSee} tCO2e/t). Indirect electricity (${indirectSee} tCO2e/t) is excluded from 2026 CBAM tax for ${result?.sector || "Metals"}, though solar cuts plant Scope 2 CO2.`
    }`;
  }

  if (q.includes("saving") || q.includes("tax") || q.includes("liability") || q.includes("cost") || q.includes("deduction") || q.includes("sefa")) {
    return `Live CBAM Liability & Savings Audit (${form.quarter.replace("_", " ")})\n\n• Unverified Actual SEE: ${actualSee} tCO2e/t vs. EU Default (+10%): ${defaultSee} tCO2e/t\n• 2026 Col. A SEFA Deduction: ${sefaA} tCO2e/t (97.5% CBAM factor)\n• Est. EU Buyer Tax (Actual): EUR ${actualEur.toLocaleString()}\n• Est. EU Buyer Tax (Default): EUR ${defaultEur.toLocaleString()}\n• Penalty Avoided: EUR ${savingsEur.toLocaleString()} (INR ${savingsInr} Lakhs)\n\nNext best reduction lever: Increasing recycled scrap share or shifting kiln coal to natural gas lowers direct CBAM certificates immediately.`;
  }

  if (q.includes("audit") || q.includes("ready") || q.includes("deadline") || q.includes("xml") || q.includes("verifier") || q.includes("proof")) {
    const gaps = [];
    if (!docs.utility_bills) gaps.push("Upload & confirm monthly fuel/electricity utility bills");
    if (!docs.production_logs) gaps.push("Attach production output ledger");
    if (form.precursor_tonnes > 0 && !docs.precursor_mill_certs)
      gaps.push(`Collect precursor SEE certificates for ${form.precursor_tonnes}t bought inputs`);
    if (!docs.monitoring_methodology) gaps.push("Finalize EU CBAM Monitoring Methodology Plan (Impl. Reg. 2025/2620)");
    if (!isExempt && !docs.accredited_verifier_signoff)
      gaps.push("Schedule accredited EU / ISO 14065 verifier physical site inspection before 30 Jun 2027");
    if (pendingVault.length > 0)
      gaps.push(`Confirm ${pendingVault.length} pending AI reading(s) in Proof Vault (${pendingVault[0].docName})`);

    return `Pre-Filing Readiness Check (Statutory Deadline: 30 September 2027)\n\n${
      gaps.length === 0
        ? "All tracked compliance items are marked Ready. You can export the Installation Communication Report and share it with your EU importer."
        : `Open Action Items (${gaps.length}):\n${gaps.map((g, i) => `${i + 1}. ${g}`).join("\n")}`
    }\n\nNote: All emissions figures remain unverified estimates until signed off by an accredited EU/ISO 14065 verifier.`;
  }

  return `CBAM Copilot Audit Summary — ${factory}\n\n• Product: ${product}\n• Actual SEE (Unverified): ${actualSee} tCO2e/t (Direct: ${directSee}, Indirect: ${indirectSee})\n• EU Default (+10% Penalty): ${defaultSee} tCO2e/t\n• Est. Penalty Saved: EUR ${savingsEur.toLocaleString()} (INR ${savingsInr} L)\n• Pending Proof Vault Confirmations: ${pendingVault.length}\n\nAsk me to "Draft supplier data chase email", "Check 50t threshold & scope", "Explain my CBAM tax savings", or "Check 30 Sept 2027 audit readiness".`;
}

export function EmissionsBreakdownChart({ result, form }) {
  if (!result) return null;

  const chartData = [
    {
      name: "Plant Total",
      Direct: Number(result.intensity_per_tonne.direct_see || 0),
      Indirect: Number(result.intensity_per_tonne.indirect_see || 0),
    },
    {
      name: "2026 CBAM Scope",
      Direct: Number(result.intensity_per_tonne.direct_see || 0),
      Indirect: result.indirect_emissions_counted
        ? Number(result.intensity_per_tonne.indirect_see || 0)
        : 0,
    },
    {
      name: "Col. A SEFA",
      Direct: Number(result.intensity_per_tonne.sefa_actual_col_a_2026 || 0),
      Indirect: 0,
    },
    {
      name: "EU Default (+10%)",
      Direct: Number(result.intensity_per_tonne.eu_default_with_10pct_markup || 0),
      Indirect: 0,
    },
  ];

  return (
    <div className="card">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 8,
          marginBottom: 12,
        }}
      >
        <div className="section-title" style={{ marginBottom: 0 }}>
          <BarChart3 size={17} color="#059669" />
          <span>Embedded Emissions Intensity (tCO₂e / tonne)</span>
        </div>
        <span className="pill pill-slate mono">
          {result.product} · {form.quarter.replace("_", " ")}
        </span>
      </div>

      <div style={{ width: "100%", height: 255 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 4 }} barSize={38}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fill: "#475569", fontSize: 11.5 }}
              axisLine={{ stroke: "#CBD5E1" }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#64748B", fontSize: 11.5 }}
              axisLine={false}
              tickLine={false}
              unit=" t"
            />
            <Tooltip
              contentStyle={{
                background: "#FFFFFF",
                border: "1px solid #E2E8F0",
                borderRadius: 8,
                fontSize: 12,
                boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
              }}
              formatter={(value) => [`${Number(value).toFixed(3)} tCO₂e/t`]}
            />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 6 }} />
            <Bar
              dataKey="Direct"
              name="Direct / Benchmark (tCO₂e/t)"
              stackId="a"
              fill="#0F172A"
              radius={[0, 0, 0, 0]}
            />
            <Bar
              dataKey="Indirect"
              name="Indirect Electricity (tCO₂e/t)"
              stackId="a"
              fill="#059669"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div
        style={{
          marginTop: 8,
          paddingTop: 10,
          borderTop: "1px solid var(--border)",
          display: "flex",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 8,
          fontSize: 12,
          color: "var(--text-muted)",
        }}
      >
        <span>
          Scope:{" "}
          <strong style={{ color: "var(--text-main)" }}>
            {result.indirect_emissions_counted
              ? "Direct + Indirect Power Counted"
              : "Direct + Precursors Only (2026 Metals Rule)"}
          </strong>
        </span>
        <span className="mono" style={{ color: "var(--emerald-text)", fontWeight: 600 }}>
          Saves €{result.financial_impact.net_savings_eur.toLocaleString()} vs. Default
        </span>
      </div>
    </div>
  );
}

export function ComplianceAlertsCard({ form, result, docs, vaultItems, onFixWithCopilot, onNavigate }) {
  const pendingVault = vaultItems.filter((v) => v.status !== "Confirmed by User");
  const alerts = [];

  if (form.precursor_tonnes > 0 && !docs.precursor_mill_certs) {
    alerts.push({
      id: "precursor",
      severity: "amber",
      badge: "Action Required",
      title: `Precursor SEE certificate missing (${form.precursor_tonnes} t input)`,
      desc: "Without supplier-verified SEE data, EU default precursor factors increase your embedded emissions.",
      prompt: "Draft supplier data chase email for missing precursor SEE certificate",
    });
  }

  if (pendingVault.length > 0) {
    alerts.push({
      id: "vault",
      severity: "amber",
      badge: `${pendingVault.length} Pending OCR`,
      title: `Confirm AI reading: ${pendingVault[0].docName}`,
      desc: "Human verification is required in Proof Vault before locking audit evidence.",
      prompt: "Check 30 Sept 2027 audit readiness and Proof Vault confirmations",
      navTab: "proof_vault",
    });
  }

  if (!result?.is_exempt_under_50t && !docs.accredited_verifier_signoff) {
    alerts.push({
      id: "verifier",
      severity: "red",
      badge: "Audit Gate",
      title: "Accredited EU / ISO 14065 verifier sign-off pending",
      desc: "Actual SEE figures remain unverified estimates ahead of the 30 September 2027 declaration deadline.",
      prompt: "Check 30 Sept 2027 audit readiness and verifier timeline",
    });
  }

  if (alerts.length === 0) {
    alerts.push({
      id: "all-clear",
      severity: "green",
      badge: "Verified Ready",
      title: "All core 2026 compliance documents confirmed",
      desc: "Ready to export the EU Buyer Installation Communication Report and check Green Finance eligibility.",
      prompt: "Explain my CBAM tax savings and next decarbonization lever",
    });
  }

  return (
    <div className="card">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <div className="section-title" style={{ marginBottom: 0 }}>
          <AlertTriangle size={17} color="#B45309" />
          <span>Actionable Compliance Alerts</span>
        </div>
        <span className="pill pill-indigo">{alerts.length} Active</span>
      </div>

      <div className="alert-list">
        {alerts.slice(0, 3).map((item) => (
          <div key={item.id} className="alert-item">
            <div className="alert-item-top">
              <div className="alert-title">{item.title}</div>
              <span
                className={
                  item.severity === "red"
                    ? "pill pill-red"
                    : item.severity === "green"
                    ? "pill pill-green"
                    : "pill pill-amber"
                }
              >
                {item.badge}
              </span>
            </div>
            <div className="alert-desc">{item.desc}</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                className="btn btn-indigo-soft btn-sm"
                onClick={() => onFixWithCopilot(item.prompt)}
              >
                <Sparkles size={13} /> Fix with Copilot
              </button>
              {item.navTab && (
                <button className="btn btn-sm" onClick={() => onNavigate(item.navTab)}>
                  Open Vault <ArrowUpRight size={13} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const QUICK_CHIPS = [
  "Check 50t threshold & scope",
  "Draft supplier data chase email",
  "Explain my CBAM tax savings",
  "Check 30 Sept 2027 audit readiness",
];

export function CopilotDrawer({
  open,
  onClose,
  messages,
  onSendMessage,
  factoryName,
}) {
  const [draft, setDraft] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setDraft("");
  };

  return (
    <aside className={`copilot-drawer ${open ? "open" : ""}`} aria-label="CBAM Copilot">
      <div className="copilot-header">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <Sparkles size={16} color="#4F46E5" />
            <strong style={{ fontSize: 14.5, color: "#0F172A" }}>CBAM Copilot</strong>
            <span className="pill pill-indigo" style={{ fontSize: 10.5 }}>
              EU Reg 2023/956 Aware
            </span>
          </div>
          <div style={{ fontSize: 11.5, color: "#64748B", marginTop: 2 }}>
            Live context: {factoryName}
          </div>
        </div>
        <button className="btn btn-sm" onClick={onClose} title="Close Copilot">
          <X size={15} />
        </button>
      </div>

      <div className="copilot-stream">
        {messages.map((m, idx) => (
          <div key={idx} className={`chat-msg ${m.role}`}>
            {m.role === "ai" && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  fontSize: 11,
                  fontWeight: 600,
                  color: "#4338CA",
                  marginBottom: 5,
                }}
              >
                <CheckCircle2 size={12} /> Deterministic Compliance Copilot
              </div>
            )}
            {m.text}
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <div className="copilot-chips">
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            className="chip-btn"
            onClick={() => onSendMessage(chip)}
          >
            {chip}
          </button>
        ))}
      </div>

      <form className="copilot-input-bar" onSubmit={handleSubmit}>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Ask about SEE, SEFA, 50t rule, or supplier emails..."
        />
        <button type="submit" className="btn btn-indigo btn-sm">
          <Send size={14} />
        </button>
      </form>
    </aside>
  );
}