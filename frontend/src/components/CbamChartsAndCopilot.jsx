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
import { formatMoney } from "../jurisdictions";

export function generateCopilotReply(
  prompt,
  { form, result, docs, vaultItems, lang = "en", country }
) {
  const q = prompt.toLowerCase();
  const factory = result?.factory_name || form.factory_name;
  const product = result?.product || form.product_code;
  const code = country?.code || result?.country_code || "EU";
  const countryName = country?.name?.[lang] || country?.name?.en || "European Union (EU CBAM)";
  const shortName = country?.shortName?.[lang] || country?.shortName?.en || "EU";
  const deadline = country?.deadline?.[lang] || country?.deadline?.en || "30 Sept 2027";
  const authority = country?.authority?.[lang] || country?.authority?.en || "European Commission";
  const sym = result?.jurisdiction?.currency_symbol || country?.currencySymbol || "€";
  const unitPrice = result?.jurisdiction?.unit_price_local ?? result?.certificate_price_eur ?? 82.32;
  const markupPct = result?.jurisdiction?.default_markup_pct ?? Math.round(((country?.defaultMarkup || 1.1) - 1) * 100);

  const actualSee = result?.intensity_per_tonne?.actual_see ?? 0;
  const directSee = result?.intensity_per_tonne?.direct_see ?? 0;
  const indirectSee = result?.intensity_per_tonne?.indirect_see ?? 0;
  const defaultSee = result?.intensity_per_tonne?.eu_default_with_10pct_markup ?? 0;
  const sefaA = result?.intensity_per_tonne?.sefa_actual_col_a_2026 ?? 0;
  const actualCost = result?.financial_impact?.actual_liability_local ?? result?.financial_impact?.actual_liability_eur ?? 0;
  const defaultCost = result?.financial_impact?.default_liability_local ?? result?.financial_impact?.default_liability_eur ?? 0;
  const savingsLocal = result?.financial_impact?.net_savings_local ?? result?.financial_impact?.net_savings_eur ?? 0;
  const savingsInr = result?.financial_impact?.net_savings_inr_lakhs ?? 0;
  const buyerAnnual = result?.eu_buyer_annual_cbam_tonnes ?? form.eu_buyer_annual_cbam_tonnes;
  const buyerValueGbp = result?.buyer_annual_value_gbp ?? form.buyer_annual_value_gbp ?? 0;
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
    q.includes("50,000") ||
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
      return `सप्लायर डेटा अनुरोध ईमेल ड्राफ्ट (${countryName}) — ${factory}\n\nविषय: ${shortName} CBAM प्रीकर्सर SEE डेटा अनुरोध (${form.quarter.replace("_", " ")})\n\nप्रिय प्रीकर्सर मिल अनुपालन टीम,\n\nहमने ${shortName} को ${product} निर्यात के लिए आपसे ${form.precursor_tonnes} टन प्रीकर्सर सामग्री खरीदी है। ${authority} के नियमों के तहत सत्यापित SEE डेटा न मिलने पर डिफ़ॉल्ट मान (${defaultSee} tCO2e/t) लागू होता है।\n\nकृपया अपना सत्यापित प्रत्यक्ष SEE (tCO2e/t) प्रमाणपत्र साझा करें ताकि ${deadline} की अंतिम तिथि से पहले ऑडिट पूरा किया जा सके।\n\nसादर,\nनिर्यात अनुपालन डेस्क | ${factory}`;
    }
    if (lang === "mr") {
      return `पुरवठादार डेटा विनंती ईमेल मसुदा (${countryName}) — ${factory}\n\nविषय: ${shortName} CBAM प्रीकर्सर SEE डेटा विनंती (${form.quarter.replace("_", " ")})\n\nप्रिय प्रीकर्सर मिल अनुपालन टीम,\n\n${shortName} कडे ${product} निर्यातीसाठी आम्ही तुमच्याकडून ${form.precursor_tonnes} टन प्रीकर्सर साहित्य खरेदी केले आहे. ${authority} च्या नियमांनुसार सत्यापित SEE डेटा नसल्यास डीफॉल्ट दर (${defaultSee} tCO2e/t) लागू होतो.\n\nकृपया तुमचे सत्यापित थेट SEE (tCO2e/t) प्रमाणपत्र पाठवा, ज्यामुळे ${deadline} च्या अंतिम मुदतीपूर्वी ऑडिट पूर्ण करता येईल.\n\nआपला नम्र,\nनिर्यात अनुपालन कक्ष | ${factory}`;
    }
    return `Draft Supplier Data Request (${countryName}) — ${factory}\n\nSubject: Urgent ${shortName} CBAM Precursor SEE Data Request (${form.quarter.replace("_", " ")})\n\nDear Precursor Mill Compliance Team,\n\nWe purchased ${form.precursor_tonnes} tonnes of upstream precursor material from your facility for our ${product} exports to ${shortName}. Under ${authority}, missing verified precursor SEE forces default values (${defaultSee} tCO2e/t${markupPct > 0 ? `, including +${markupPct}% markup` : ""}).\n\nPlease share your installation-specific direct SEE (tCO2e/t) and monitoring boundary summary so our accredited verifier can sign off ahead of the ${deadline} filing deadline.\n\nRegards,\nExport Compliance Desk | ${factory}`;
  }

  if (isThreshold) {
    const isUk = code === "UK";
    if (lang === "hi") {
      return `सीमा और दायरा ऑडिट (${countryName}) — ${product}\n\n• ${
        isUk
          ? `UK खरीदार 12-माह CBAM आयात मूल्य: £${Number(buyerValueGbp).toLocaleString()} (सीमा: £50,000)`
          : `खरीदार वार्षिक कुल CBAM आयात: ${buyerAnnual} टन/वर्ष (यह शिपमेंट: ${form.export_tonnes} टन)`
      }\n• निर्णय: ${
        isExempt
          ? country?.exemptLabel?.hi || "छूट संभव"
          : `${country?.mandatoryLabel?.hi || "अनिवार्य घोषणा"} (अंतिम तिथि: ${deadline})`
      }\n• उत्सर्जन दायरा: ${
        result?.indirect_emissions_counted
          ? `प्रत्यक्ष (${directSee}) + अप्रत्यक्ष बिजली (${indirectSee}) दोनों शामिल हैं।`
          : `केवल प्रत्यक्ष + प्रीकर्सर (${directSee} tCO2e/t)। अप्रत्यक्ष बिजली (${indirectSee}) इस देश के कर दायरे से बाहर है।`
      }`;
    }
    if (lang === "mr") {
      return `मर्यादा आणि व्याप्ती तपासणी (${countryName}) — ${product}\n\n• ${
        isUk
          ? `UK खरेदीदार 12-महिने CBAM आयात मूल्य: £${Number(buyerValueGbp).toLocaleString()} (मर्यादा: £50,000)`
          : `खरेदीदार वार्षिक एकूण CBAM आयात: ${buyerAnnual} टन/वर्ष (हे शिपमेंट: ${form.export_tonnes} टन)`
      }\n• निष्कर्ष: ${
        isExempt
          ? country?.exemptLabel?.mr || "सवलत शक्य"
          : `${country?.mandatoryLabel?.mr || "अनिवार्य घोषणा"} (अंतिम मुदत: ${deadline})`
      }\n• उत्सर्जन व्याप्ती: ${
        result?.indirect_emissions_counted
          ? `थेट (${directSee}) + अप्रत्यक्ष वीज (${indirectSee}) दोन्ही समाविष्ट आहेत.`
          : `फक्त थेट + प्रीकर्सर (${directSee} tCO2e/t). अप्रत्यक्ष वीज (${indirectSee}) या देशाच्या कर व्याप्तीतून वगळली आहे.`
      }`;
    }
    return `Threshold & Scope Audit (${countryName}) — ${product}\n\n• ${
      isUk
        ? `UK Buyer 12-Month CBAM Value: £${Number(buyerValueGbp).toLocaleString()} (HMRC £50,000 value-based threshold)`
        : `Buyer Cumulative Annual Volume: ${buyerAnnual} t/yr (This shipment: ${form.export_tonnes} t)`
    }\n• Verdict: ${
      isExempt
        ? country?.exemptLabel?.en || "MAY BE EXEMPT"
        : `${country?.mandatoryLabel?.en || "MANDATORY"} — Filing deadline: ${deadline}`
    }\n• Emissions Scope: ${
      result?.indirect_emissions_counted
        ? `Direct (${directSee} tCO2e/t) + Indirect Electricity (${indirectSee} tCO2e/t) are BOTH counted.`
        : `Direct + Precursor only (${directSee} tCO2e/t). Indirect electricity (${indirectSee} tCO2e/t) is excluded from ${shortName} CBAM tax scope, though solar cuts plant Scope 2 CO2.`
    }`;
  }

  if (isSavings) {
    const rateNote =
      code === "UK"
        ? `HMRC Net Sector Rate: ${formatMoney(unitPrice, sym)}/tCO2e (already nets UK ETS free allocation)`
        : `Carbon Price: ${formatMoney(unitPrice, sym)}/tCO2e · Free Allocation Deduction (SEFA): ${sefaA} tCO2e/t`;
    if (lang === "hi") {
      return `लाइव ${shortName} CBAM कर और बचत ऑडिट\n\n• वास्तविक SEE: ${actualSee} tCO2e/t बनाम डिफ़ॉल्ट: ${defaultSee} tCO2e/t\n• ${rateNote}\n• वास्तविक डेटा पर कर: ${formatMoney(actualCost, sym)}\n• डिफ़ॉल्ट दर पर कर: ${formatMoney(defaultCost, sym)}\n• अनुमानित बचत: ${formatMoney(savingsLocal, sym)} (₹${savingsInr} लाख)\n\n${
        country?.isModelingOnly
          ? "नोट: यह प्रस्तावित/पायलट ढाँचे का योजना अनुमान है।"
          : "सुझाव: रीसाइकल स्क्रैप बढ़ाने या कोयले से प्राकृतिक गैस पर जाने से प्रत्यक्ष CBAM कर तुरंत घटता है।"
      }`;
    }
    if (lang === "mr") {
      return `थेट ${shortName} CBAM कर आणि बचत ऑडिट\n\n• प्रत्यक्ष SEE: ${actualSee} tCO2e/t विरुद्ध डीफॉल्ट: ${defaultSee} tCO2e/t\n• ${rateNote}\n• प्रत्यक्ष डेटावर कर: ${formatMoney(actualCost, sym)}\n• डीफॉल्ट दरावर कर: ${formatMoney(defaultCost, sym)}\n• अंदाजित बचत: ${formatMoney(savingsLocal, sym)} (₹${savingsInr} लाख)\n\n${
        country?.isModelingOnly
          ? "नोंद: हा प्रस्तावित/पायलट आराखड्याचा नियोजन अंदाज आहे."
          : "शिफारस: स्क्रॅप वापर वाढवल्यास किंवा कोळशाऐवजी नैसर्गिक वायू वापरल्यास थेट CBAM कर लगेच कमी होतो."
      }`;
    }
    return `Live ${shortName} CBAM Liability & Savings Audit\n\n• Actual SEE: ${actualSee} tCO2e/t vs. Default: ${defaultSee} tCO2e/t\n• ${rateNote}\n• Est. Buyer Tax (Actual Data): ${formatMoney(actualCost, sym)}\n• Est. Buyer Tax (Default): ${formatMoney(defaultCost, sym)}\n• Penalty Avoided: ${formatMoney(savingsLocal, sym)} (INR ${savingsInr} Lakhs)\n\n${
      country?.isModelingOnly
        ? "Note: This jurisdiction is currently in proposed/pilot status; figures are deterministic planning estimates."
        : "Next best lever: Increasing recycled scrap share or shifting kiln coal to natural gas lowers direct CBAM liability immediately."
    }`;
  }

  if (isAudit) {
    const gaps = [];
    if (!docs.utility_bills) {
      gaps.push(
        lang === "hi"
          ? "मासिक ईंधन और बिजली बिल अपलोड व पुष्ट करें"
          : lang === "mr"
          ? "मासिक इंधन व वीज बिले अपलोड आणि पुष्ट करा"
          : "Upload & confirm monthly fuel/electricity utility bills"
      );
    }
    if (!docs.production_logs) {
      gaps.push(
        lang === "hi"
          ? "उत्पादन आउटपुट लेजर संलग्न करें"
          : lang === "mr"
          ? "उत्पादन आउटपुट लेजर जोडा"
          : "Attach production output ledger"
      );
    }
    if (form.precursor_tonnes > 0 && !docs.precursor_mill_certs) {
      gaps.push(
        lang === "hi"
          ? `${form.precursor_tonnes} टन प्रीकर्सर के लिए सप्लायर SEE प्रमाणपत्र एकत्र करें`
          : lang === "mr"
          ? `${form.precursor_tonnes} टन प्रीकर्सरसाठी पुरवठादार SEE प्रमाणपत्रे मिळवा`
          : `Collect precursor SEE certificates for ${form.precursor_tonnes}t bought inputs`
      );
    }
    if (!docs.monitoring_methodology) {
      gaps.push(
        lang === "hi"
          ? `${shortName} CBAM मॉनिटरिंग मेथडोलॉजी प्लान पूरा करें`
          : lang === "mr"
          ? `${shortName} CBAM मॉनिटरिंग मेथडॉलॉजी प्लॅन पूर्ण करा`
          : `Finalize ${shortName} CBAM Monitoring Methodology Plan`
      );
    }
    if (!isExempt && !docs.accredited_verifier_signoff) {
      gaps.push(
        lang === "hi"
          ? `${deadline} से पहले मान्यता प्राप्त ISO 14065 सत्यापनकर्ता ऑडिट तय करें`
          : lang === "mr"
          ? `${deadline} पूर्वी मान्यताप्राप्त ISO 14065 तपासनीस ऑडिट ठरवा`
          : `Schedule accredited ISO 14065 verifier site inspection ahead of ${deadline}`
      );
    }
    if (pendingVault.length > 0) {
      gaps.push(
        lang === "hi"
          ? `प्रूफ़ वॉल्ट में ${pendingVault.length} लंबित AI रीडिंग की पुष्टि करें (${pendingVault[0].docName})`
          : lang === "mr"
          ? `प्रूफ व्हॉल्टमधील ${pendingVault.length} प्रलंबित AI वाचनांची पुष्टी करा (${pendingVault[0].docName})`
          : `Confirm ${pendingVault.length} pending AI reading(s) in Proof Vault (${pendingVault[0].docName})`
      );
    }

    if (lang === "hi") {
      return `फाइलिंग पूर्व तैयारी जाँच (${countryName} · अंतिम तिथि: ${deadline})\n\n${
        gaps.length === 0
          ? "सभी अनुपालन दस्तावेज़ तैयार हैं। आप खरीदार रिपोर्ट डाउनलोड कर सकते हैं।"
          : `लंबित कार्रवाई आइटम (${gaps.length}):\n${gaps.map((g, i) => `${i + 1}. ${g}`).join("\n")}`
      }`;
    }
    if (lang === "mr") {
      return `फायलिंगपूर्व तयारी तपासणी (${countryName} · अंतिम मुदत: ${deadline})\n\n${
        gaps.length === 0
          ? "सर्व अनुपालन कागदपत्रे तयार आहेत. तुम्ही खरेदीदार अहवाल डाउनलोड करू शकता."
          : `प्रलंबित कृती बाबी (${gaps.length}):\n${gaps.map((g, i) => `${i + 1}. ${g}`).join("\n")}`
      }`;
    }
    return `Pre-Filing Readiness Check (${countryName} · Deadline: ${deadline})\n\n${
      gaps.length === 0
        ? "All tracked compliance items are marked Ready. You can export the Installation Communication Report and share it with your importer."
        : `Open Action Items (${gaps.length}):\n${gaps.map((g, i) => `${i + 1}. ${g}`).join("\n")}`
    }`;
  }

  if (lang === "hi") {
    return `${shortName} CBAM कोपायलट सारांश — ${factory}\n\n• देश/नियम: ${countryName}\n• उत्पाद: ${product}\n• वास्तविक SEE: ${actualSee} tCO2e/t (प्रत्यक्ष: ${directSee}, अप्रत्यक्ष: ${indirectSee})\n• डिफ़ॉल्ट SEE: ${defaultSee} tCO2e/t\n• अनुमानित कर: ${formatMoney(actualCost, sym)} · बचत: ${formatMoney(savingsLocal, sym)} (₹${savingsInr} लाख)\n• अंतिम तिथि: ${deadline}`;
  }
  if (lang === "mr") {
    return `${shortName} CBAM कोपायलट सारांश — ${factory}\n\n• देश/नियम: ${countryName}\n• उत्पादन: ${product}\n• प्रत्यक्ष SEE: ${actualSee} tCO2e/t (थेट: ${directSee}, अप्रत्यक्ष: ${indirectSee})\n• डीफॉल्ट SEE: ${defaultSee} tCO2e/t\n• अंदाजित कर: ${formatMoney(actualCost, sym)} · बचत: ${formatMoney(savingsLocal, sym)} (₹${savingsInr} लाख)\n• अंतिम मुदत: ${deadline}`;
  }
  return `${shortName} CBAM Copilot Summary — ${factory}\n\n• Jurisdiction: ${countryName}\n• Product: ${product}\n• Actual SEE: ${actualSee} tCO2e/t (Direct: ${directSee}, Indirect: ${indirectSee})\n• Default SEE: ${defaultSee} tCO2e/t\n• Est. Tax: ${formatMoney(actualCost, sym)} · Penalty Saved: ${formatMoney(savingsLocal, sym)} (INR ${savingsInr} L)\n• Filing Deadline: ${deadline}`;
}

export function EmissionsBreakdownChart({ result, form, t, isDark, country, lang = "en" }) {
  if (!result) return null;

  const code = country?.code || result?.country_code || "EU";
  const sym = result?.jurisdiction?.currency_symbol || country?.currencySymbol || "€";
  const markupPct = result?.jurisdiction?.default_markup_pct ?? Math.round(((country?.defaultMarkup || 1.1) - 1) * 100);
  const shortName = country?.shortName?.[lang] || country?.shortName?.en || "EU";
  const savingsLocal = result?.financial_impact?.net_savings_local ?? result?.financial_impact?.net_savings_eur ?? 0;

  const defaultBarName =
    code === "UK"
      ? "HMRC Default"
      : `${shortName} Default${markupPct > 0 ? ` (+${markupPct}%)` : ""}`;

  const sefaBarName =
    code === "UK"
      ? "UK Net Rate (SEFA in Rate)"
      : code === "EU"
      ? t.chart.barSefa
      : `${shortName} Baseline`;

  const chartData = [
    {
      name: t.chart.barPlantTotal,
      Direct: Number(result.intensity_per_tonne.direct_see || 0),
      Indirect: Number(result.intensity_per_tonne.indirect_see || 0),
    },
    {
      name: `${shortName} Scope`,
      Direct: Number(result.intensity_per_tonne.direct_see || 0),
      Indirect: result.indirect_emissions_counted
        ? Number(result.intensity_per_tonne.indirect_see || 0)
        : 0,
    },
    ...(code !== "UK"
      ? [
          {
            name: sefaBarName,
            Direct: Number(result.intensity_per_tonne.sefa_actual_col_a_2026 || 0),
            Indirect: 0,
          },
        ]
      : []),
    {
      name: defaultBarName,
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
          {shortName} · {result.product}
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
          {t.chart.scopeLabel} ({shortName}):{" "}
          <strong style={{ color: "var(--text-main)" }}>
            {result.indirect_emissions_counted
              ? t.chart.directIndirectCounted
              : t.chart.directOnlyRule}
          </strong>
        </span>
        <span className="mono" style={{ color: "var(--emerald-text)", fontWeight: 600 }}>
          {t.chart.savesPrefix} {formatMoney(savingsLocal, sym)} {t.chart.vsDefaultSuffix}
        </span>
      </div>
    </div>
  );
}

export function ComplianceAlertsCard({
  form,
  result,
  docs,
  vaultItems,
  onFixWithCopilot,
  onNavigate,
  t,
  country,
  lang = "en",
}) {
  const pendingVault = vaultItems.filter((v) => v.status !== "Confirmed by User");
  const shortName = country?.shortName?.[lang] || country?.shortName?.en || "EU";
  const deadline = country?.deadline?.[lang] || country?.deadline?.en || "30 Sept 2027";
  const alerts = [];

  if (country?.isModelingOnly) {
    alerts.push({
      id: "modeling-mode",
      severity: "amber",
      badge: country?.statusBadge?.[lang] || "Planning Mode",
      title: `${country?.name?.[lang] || shortName} — Planning / Pilot Estimate Mode`,
      desc:
        lang === "hi"
          ? `${shortName} के नियम अभी प्रस्तावित/पायलट चरण में हैं। नीचे दिखाए गए आंकड़े निश्चित-सूत्र योजना अनुमान हैं।`
          : lang === "mr"
          ? `${shortName} चे नियम सध्या प्रस्तावित/पायलट टप्प्यात आहेत. खालील आकडे निश्चित-सूत्र नियोजन अंदाज आहेत.`
          : `${shortName} border carbon rules are currently in proposed/pilot review. Figures shown are deterministic planning estimates.`,
      prompt: t.copilot.chips[0],
    });
  }

  if (form.precursor_tonnes > 0 && !docs.precursor_mill_certs) {
    alerts.push({
      id: "precursor",
      severity: "amber",
      badge: t.alerts.actionRequired,
      title: `${t.alerts.precursorMissingTitle} (${form.precursor_tonnes} t)`,
      desc: t.alerts.precursorMissingDesc,
      prompt: t.copilot.chips[1],
    });
  }

  if (pendingVault.length > 0) {
    alerts.push({
      id: "vault",
      severity: "amber",
      badge: `${pendingVault.length} ${t.alerts.pendingOcr}`,
      title: `${t.alerts.vaultPendingTitle}: ${pendingVault[0].docName}`,
      desc: t.alerts.vaultPendingDesc,
      prompt: t.copilot.chips[3],
      navTab: "proof_vault",
    });
  }

  if (!result?.is_exempt_under_50t && !docs.accredited_verifier_signoff && !country?.isModelingOnly) {
    alerts.push({
      id: "verifier",
      severity: "red",
      badge: t.alerts.auditGate,
      title: `${shortName} — ${t.alerts.verifierPendingTitle}`,
      desc: `${t.alerts.verifierPendingDesc} (${deadline})`,
      prompt: t.copilot.chips[3],
    });
  }

  if (alerts.length === 0) {
    alerts.push({
      id: "all-clear",
      severity: "green",
      badge: t.alerts.verifiedReady,
      title: t.alerts.allClearTitle,
      desc: t.alerts.allClearDesc,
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
  country,
  lang = "en",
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

  const countryShort = country?.shortName?.[lang] || country?.shortName?.en || "EU";

  return (
    <aside className={`copilot-drawer ${open ? "open" : ""}`} aria-label="CBAM Copilot">
      <div className="copilot-header">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
            <Sparkles size={16} color="#4F46E5" />
            <strong style={{ fontSize: 14.5, color: "var(--text-main)" }}>{t.copilot.title}</strong>
            <span className="pill pill-indigo" style={{ fontSize: 10.5 }}>
              {countryShort} · {country?.currencyCode || "EUR"}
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