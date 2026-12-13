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

export function generateCopilotReply(prompt, { form, result, docs, vaultItems, lang = "en" }) {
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

  const isEmail =
    q.includes("email") ||
    q.includes("chase") ||
    q.includes("supplier") ||
    q.includes("precursor") ||
    q.includes("ईमेल") ||
    q.includes("सप्लायर") ||
    q.includes("पुरवठादार");

  const isThreshold =
    q.includes("50t") ||
    q.includes("threshold") ||
    q.includes("exempt") ||
    q.includes("scope") ||
    q.includes("cn") ||
    q.includes("सीमा") ||
    q.includes("दायरा") ||
    q.includes("मर्यादा") ||
    q.includes("व्याप्ती");

  const isSavings =
    q.includes("saving") ||
    q.includes("tax") ||
    q.includes("liability") ||
    q.includes("cost") ||
    q.includes("deduction") ||
    q.includes("sefa") ||
    q.includes("बचत") ||
    q.includes("कर");

  const isAudit =
    q.includes("audit") ||
    q.includes("ready") ||
    q.includes("deadline") ||
    q.includes("xml") ||
    q.includes("verifier") ||
    q.includes("proof") ||
    q.includes("ऑडिट") ||
    q.includes("तैयारी") ||
    q.includes("तयारी");

  if (isEmail) {
    if (lang === "hi") {
      return `सप्लायर डेटा अनुरोध ईमेल ड्राफ्ट — ${factory}\n\nविषय: EU CBAM प्रीकर्सर SEE डेटा अनुरोध (${form.quarter.replace("_", " ")})\n\nप्रिय प्रीकर्सर मिल अनुपालन टीम,\n\nहमने EU को ${product} निर्यात के लिए आपसे ${form.precursor_tonnes} टन प्रीकर्सर सामग्री खरीदी है। EU नियम 2023/956 के तहत सत्यापित SEE डेटा न मिलने पर +10% डिफ़ॉल्ट जुर्माना लागू होता है।\n\nकृपया 28 फ़रवरी 2027 से पहले अपना प्रत्यक्ष SEE (tCO2e/t) प्रमाणपत्र साझा करें ताकि 30 सितंबर 2027 की अंतिम तिथि से पहले ऑडिट पूरा हो सके।\n\nसादर,\nनिर्यात अनुपालन डेस्क | ${factory}`;
    }
    if (lang === "mr") {
      return `पुरवठादार डेटा विनंती ईमेल मसुदा — ${factory}\n\nविषय: EU CBAM प्रीकर्सर SEE डेटा विनंती (${form.quarter.replace("_", " ")})\n\nप्रिय प्रीकर्सर मिल अनुपालन टीम,\n\nEU कडे ${product} निर्यातीसाठी आम्ही तुमच्याकडून ${form.precursor_tonnes} टन प्रीकर्सर साहित्य खरेदी केले आहे. EU नियम 2023/956 अंतर्गत सत्यापित SEE डेटा नसल्यास +10% डीफॉल्ट दंड लागू होतो.\n\nकृपया 28 फेब्रुवारी 2027 पूर्वी तुमचे थेट SEE (tCO2e/t) प्रमाणपत्र पाठवा, ज्यामुळे 30 सप्टेंबर 2027 च्या अंतिम मुदतीपूर्वी ऑडिट पूर्ण करता येईल.\n\nआपला नम्र,\nनिर्यात अनुपालन कक्ष | ${factory}`;
    }
    return `Draft Supplier Data Request — ${factory}\n\nSubject: Urgent EU CBAM Precursor SEE Data Request (${form.quarter.replace("_", " ")})\n\nDear Precursor Mill Compliance Team,\n\nWe purchased ${form.precursor_tonnes} tonnes of upstream precursor material from your facility for our ${product} exports to the EU. Under Regulation (EU) 2023/956 and Implementing Regulation (EU) 2025/2620, missing verified precursor SEE forces EU default factors with a +10% 2026 penalty mark-up.\n\nPlease share your installation-specific direct SEE (tCO2e/t) and monitoring boundary summary before 28 Feb 2027 so our accredited verifier can sign off ahead of the 30 September 2027 EU importer filing deadline.\n\nRegards,\nExport Compliance Desk | ${factory}`;
  }

  if (isThreshold) {
    if (lang === "hi") {
      return `50-टन सीमा और दायरा ऑडिट — ${product}\n\n• EU खरीदार वार्षिक कुल आयात: ${buyerAnnual} टन/वर्ष (यह शिपमेंट: ${form.export_tonnes} टन)\n• निर्णय: ${
        isExempt
          ? "छूट संभव (≤ 50 टन/वर्ष, Reg. (EU) 2025/2083 अनुच्छेद 2a)"
          : "अनिवार्य घोषणा (> 50 टन/वर्ष — 2026 वार्षिक घोषणा की अंतिम तिथि 30 सितंबर 2027)"
      }\n• 2026 दायरा: ${
        result?.indirect_emissions_counted
          ? `प्रत्यक्ष (${directSee}) + अप्रत्यक्ष बिजली (${indirectSee}) दोनों शामिल हैं।`
          : `केवल प्रत्यक्ष + प्रीकर्सर (${directSee} tCO2e/t)। धातु क्षेत्र के लिए अप्रत्यक्ष बिजली (${indirectSee}) 2026 CBAM कर से बाहर है।`
      }`;
    }
    if (lang === "mr") {
      return `50-टन मर्यादा आणि व्याप्ती तपासणी — ${product}\n\n• EU खरेदीदार वार्षिक एकूण आयात: ${buyerAnnual} टन/वर्ष (हे शिपमेंट: ${form.export_tonnes} टन)\n• निष्कर्ष: ${
        isExempt
          ? "सवलत शक्य (≤ 50 टन/वर्ष, Reg. (EU) 2025/2083 कलम 2a)"
          : "अनिवार्य घोषणा (> 50 टन/वर्ष — 2026 वार्षिक घोषणेची अंतिम मुदत 30 सप्टेंबर 2027)"
      }\n• 2026 व्याप्ती: ${
        result?.indirect_emissions_counted
          ? `थेट (${directSee}) + अप्रत्यक्ष वीज (${indirectSee}) दोन्ही समाविष्ट आहेत.`
          : `फक्त थेट + प्रीकर्सर (${directSee} tCO2e/t). धातू क्षेत्रासाठी अप्रत्यक्ष वीज (${indirectSee}) 2026 CBAM करातून वगळली आहे.`
      }`;
    }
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

  if (isSavings) {
    if (lang === "hi") {
      return `लाइव CBAM कर और बचत ऑडिट (${form.quarter.replace("_", " ")})\n\n• वास्तविक SEE (असत्यापित): ${actualSee} tCO2e/t बनाम EU डिफ़ॉल्ट (+10%): ${defaultSee} tCO2e/t\n• 2026 कॉलम A SEFA कटौती: ${sefaA} tCO2e/t\n• वास्तविक डेटा पर कर: €${actualEur.toLocaleString()}\n• डिफ़ॉल्ट दर पर कर: €${defaultEur.toLocaleString()}\n• कुल अनुमानित बचत: €${savingsEur.toLocaleString()} (₹${savingsInr} लाख)\n\nसुझाव: रीसाइकल स्क्रैप बढ़ाने या कोयले से प्राकृतिक गैस पर जाने से CBAM प्रमाणपत्र लागत तुरंत घटती है।`;
    }
    if (lang === "mr") {
      return `थेट CBAM कर आणि बचत ऑडिट (${form.quarter.replace("_", " ")})\n\n• प्रत्यक्ष SEE (असत्यापित): ${actualSee} tCO2e/t विरुद्ध EU डीफॉल्ट (+10%): ${defaultSee} tCO2e/t\n• 2026 कॉलम A SEFA सवलत: ${sefaA} tCO2e/t\n• प्रत्यक्ष डेटावर कर: €${actualEur.toLocaleString()}\n• डीफॉल्ट दरावर कर: €${defaultEur.toLocaleString()}\n• एकूण अंदाजित बचत: €${savingsEur.toLocaleString()} (₹${savingsInr} लाख)\n\nशिफारस: स्क्रॅप वापर वाढवल्यास किंवा कोळशाऐवजी नैसर्गिक वायू वापरल्यास CBAM कर लगेच कमी होतो.`;
    }
    return `Live CBAM Liability & Savings Audit (${form.quarter.replace("_", " ")})\n\n• Unverified Actual SEE: ${actualSee} tCO2e/t vs. EU Default (+10%): ${defaultSee} tCO2e/t\n• 2026 Col. A SEFA Deduction: ${sefaA} tCO2e/t (97.5% CBAM factor)\n• Est. EU Buyer Tax (Actual): EUR ${actualEur.toLocaleString()}\n• Est. EU Buyer Tax (Default): EUR ${defaultEur.toLocaleString()}\n• Penalty Avoided: EUR ${savingsEur.toLocaleString()} (INR ${savingsInr} Lakhs)\n\nNext best reduction lever: Increasing recycled scrap share or shifting kiln coal to natural gas lowers direct CBAM certificates immediately.`;
  }

  if (isAudit) {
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

    const header =
      lang === "hi"
        ? "फाइलिंग पूर्व तैयारी जाँच (अंतिम तिथि: 30 सितंबर 2027)"
        : lang === "mr"
        ? "फायलिंगपूर्व तयारी तपासणी (अंतिम मुदत: 30 सप्टेंबर 2027)"
        : "Pre-Filing Readiness Check (Statutory Deadline: 30 September 2027)";

    return `${header}\n\n${
      gaps.length === 0
        ? "All tracked compliance items are marked Ready. You can export the Installation Communication Report and share it with your EU importer."
        : `Open Action Items (${gaps.length}):\n${gaps.map((g, i) => `${i + 1}. ${g}`).join("\n")}`
    }\n\nNote: All emissions figures remain unverified estimates until signed off by an accredited EU/ISO 14065 verifier.`;
  }

  return `CBAM Copilot Audit Summary — ${factory}\n\n• Product: ${product}\n• Actual SEE (Unverified): ${actualSee} tCO2e/t (Direct: ${directSee}, Indirect: ${indirectSee})\n• EU Default (+10% Penalty): ${defaultSee} tCO2e/t\n• Est. Penalty Saved: EUR ${savingsEur.toLocaleString()} (INR ${savingsInr} L)\n• Pending Proof Vault Confirmations: ${pendingVault.length}`;
}

export function EmissionsBreakdownChart({ result, form, t, isDark }) {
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

  const gridStroke = isDark ? "#1F2937" : "#E2E8F0";
  const tickColor = isDark ? "#CBD5E1" : "#475569";
  const directBarColor = isDark ? "#64748B" : "#0F172A";
  const indirectBarColor = isDark ? "#10B981" : "#059669";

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
          <BarChart3 size={17} color={indirectBarColor} />
          <span>{t.chart.title}</span>
        </div>
        <span className="pill pill-slate mono">
          {result.product} · {form.quarter.replace("_", " ")}
        </span>
      </div>

      <div style={{ width: "100%", height: 255 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 4 }} barSize={38}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fill: tickColor, fontSize: 11.5 }}
              axisLine={{ stroke: gridStroke }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: tickColor, fontSize: 11.5 }}
              axisLine={false}
              tickLine={false}
              unit=" t"
            />
            <Tooltip
              contentStyle={{
                background: isDark ? "#111827" : "#FFFFFF",
                border: `1px solid ${isDark ? "#334155" : "#E2E8F0"}`,
                color: isDark ? "#F8FAFC" : "#0F172A",
                borderRadius: 8,
                fontSize: 12,
                boxShadow: "0 4px 12px rgba(15, 23, 42, 0.14)",
              }}
              formatter={(value) => [`${Number(value).toFixed(3)} tCO₂e/t`]}
            />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 6, color: tickColor }} />
            <Bar
              dataKey="Direct"
              name={t.chart.directLegend}
              stackId="a"
              fill={directBarColor}
            />
            <Bar
              dataKey="Indirect"
              name={t.chart.indirectLegend}
              stackId="a"
              fill={indirectBarColor}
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
          {t.chart.scopeLabel}:{" "}
          <strong style={{ color: "var(--text-main)" }}>
            {result.indirect_emissions_counted
              ? t.chart.directIndirectCounted
              : t.chart.directOnlyRule}
          </strong>
        </span>
        <span className="mono" style={{ color: "var(--emerald-text)", fontWeight: 600 }}>
          {t.chart.savesPrefix} €{result.financial_impact.net_savings_eur.toLocaleString()} {t.chart.vsDefaultSuffix}
        </span>
      </div>
    </div>
  );
}

export function ComplianceAlertsCard({ form, result, docs, vaultItems, onFixWithCopilot, onNavigate, t }) {
  const pendingVault = vaultItems.filter((v) => v.status !== "Confirmed by User");
  const alerts = [];

  if (form.precursor_tonnes > 0 && !docs.precursor_mill_certs) {
    alerts.push({
      id: "precursor",
      severity: "amber",
      badge: "Action Required",
      title: `Precursor SEE certificate missing (${form.precursor_tonnes} t input)`,
      desc: "Without supplier-verified SEE data, EU default precursor factors increase your embedded emissions.",
      prompt: t.copilot.chips[1],
    });
  }

  if (pendingVault.length > 0) {
    alerts.push({
      id: "vault",
      severity: "amber",
      badge: `${pendingVault.length} Pending OCR`,
      title: `Confirm AI reading: ${pendingVault[0].docName}`,
      desc: "Human verification is required in Proof Vault before locking audit evidence.",
      prompt: t.copilot.chips[3],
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
      prompt: t.copilot.chips[3],
    });
  }

  if (alerts.length === 0) {
    alerts.push({
      id: "all-clear",
      severity: "green",
      badge: "Verified Ready",
      title: "All core 2026 compliance documents confirmed",
      desc: "Ready to export the EU Buyer Installation Communication Report and check Green Finance eligibility.",
      prompt: t.copilot.chips[2],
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
          <AlertTriangle size={17} color="#D97706" />
          <span>{t.alerts.title}</span>
        </div>
        <span className="pill pill-indigo">
          {alerts.length} {t.alerts.activeCount}
        </span>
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
                <Sparkles size={13} /> {t.alerts.fixWithCopilot}
              </button>
              {item.navTab && (
                <button className="btn btn-sm" onClick={() => onNavigate(item.navTab)}>
                  {t.alerts.openVault} <ArrowUpRight size={13} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CopilotDrawer({
  open,
  onClose,
  messages,
  onSendMessage,
  factoryName,
  t,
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
          <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
            <Sparkles size={16} color="#4F46E5" />
            <strong style={{ fontSize: 14.5, color: "var(--text-main)" }}>{t.copilot.title}</strong>
            <span className="pill pill-indigo" style={{ fontSize: 10.5 }}>
              {t.copilot.awareBadge}
            </span>
          </div>
          <div style={{ fontSize: 11.5, color: "var(--text-muted)", marginTop: 2 }}>
            {t.copilot.liveContext}: {factoryName}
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
                  color: "var(--indigo-text)",
                  marginBottom: 5,
                }}
              >
                <CheckCircle2 size={12} /> {t.copilot.deterministicTag}
              </div>
            )}
            {m.text}
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <div className="copilot-chips">
        {t.copilot.chips.map((chip) => (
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
          placeholder={t.copilot.placeholder}
        />
        <button type="submit" className="btn btn-indigo btn-sm">
          <Send size={14} />
        </button>
      </form>
    </aside>
  );
}