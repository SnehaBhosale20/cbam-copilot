import { useState, useEffect } from "react";
import {
  ShieldCheck,
  Factory,
  Sliders,
  FileSpreadsheet,
  Download,
  Send,
  AlertTriangle,
  CheckCircle2,
  Zap,
  Sparkles,
  Home,
  LayoutDashboard,
  Calculator,
  Bot,
  FolderLock,
  Landmark,
  Milestone,
  Scale,
  Clock,
  UserCheck,
  FileWarning,
  Award,
  Info,
  Upload,
  Eye,
  History,
  FileCheck2,
  Edit3,
  Lock,
  Unlock,
  Share2,
  ArrowRight,
  BookOpen,
  ExternalLink,
  RefreshCw,
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const TABS = [
  { id: "home", label: "Home", icon: Home },
  { id: "overall_status", label: "Overall Status", icon: LayoutDashboard },
  { id: "calculations", label: "Calculations", icon: Calculator },
  { id: "ai_advice", label: "AI Advice", icon: Bot },
  { id: "proof_vault", label: "Proof Vault", icon: FolderLock },
  { id: "green_finance", label: "Green Finance", icon: Landmark },
  { id: "cbam_journey", label: "CBAM Journey", icon: Milestone },
  { id: "rules", label: "Rules", icon: Scale },
];

const PRODUCT_PARAMS = {
  steel_hrc: {
    india_default_base: 4.28,
    eu_benchmark_col_b: 1.37,
    process_bm_col_a: 0.132,
    precursor_bm_col_a: 1.288,
    precursor_ef: 1.85,
  },
  steel_fasteners: {
    india_default_base: 2.95,
    eu_benchmark_col_b: 1.48,
    process_bm_col_a: 0.195,
    precursor_bm_col_a: 1.24,
    precursor_ef: 1.62,
  },
  aluminium_ext: {
    india_default_base: 3.44,
    eu_benchmark_col_b: 1.48,
    process_bm_col_a: 0.21,
    precursor_bm_col_a: 1.39,
    precursor_ef: 2.15,
  },
  cement_portland: {
    india_default_base: 0.85,
    eu_benchmark_col_b: 0.69,
    process_bm_col_a: 0.69,
    precursor_bm_col_a: 0.0,
    precursor_ef: 0.0,
  },
};

const SAMPLE_PRESETS = {
  pune_steel: {
    factory_name: "Chakan Precision Steels Pvt. Ltd., Pune",
    product_code: "steel_hrc",
    quarter: "Q3_2026",
    export_tonnes: 1200,
    eu_buyer_annual_cbam_tonnes: 4500,
    total_production_tonnes: 5000,
    coal_tonnes: 120,
    natural_gas_1000m3: 380,
    diesel_kl: 45,
    electricity_mwh: 1450,
    precursor_tonnes: 5200,
    solar_share_pct: 15,
    scrap_increase_pct: 0,
    coal_to_gas_pct: 0,
  },
  nalco_alu: {
    factory_name: "Kalinga Extrusions & Alloys Ltd., Odisha",
    product_code: "aluminium_ext",
    quarter: "Q3_2026",
    export_tonnes: 650,
    eu_buyer_annual_cbam_tonnes: 2800,
    total_production_tonnes: 2200,
    coal_tonnes: 65,
    natural_gas_1000m3: 290,
    diesel_kl: 35,
    electricity_mwh: 2400,
    precursor_tonnes: 2280,
    solar_share_pct: 20,
    scrap_increase_pct: 10,
    coal_to_gas_pct: 5,
  },
  exempt_msme: {
    factory_name: "Bhosari Fasteners & Forgings MSME, Pune",
    product_code: "steel_fasteners",
    quarter: "Q3_2026",
    export_tonnes: 18,
    eu_buyer_annual_cbam_tonnes: 42,
    total_production_tonnes: 600,
    coal_tonnes: 15,
    natural_gas_1000m3: 75,
    diesel_kl: 10,
    electricity_mwh: 420,
    precursor_tonnes: 635,
    solar_share_pct: 25,
    scrap_increase_pct: 15,
    coal_to_gas_pct: 0,
  },
};

const INITIAL_VAULT_EVIDENCE = [
  {
    id: "EV-2026-01",
    category: "Electricity Bill",
    docName: "MSEDCL_HT_Power_Bill_Q3_2026.pdf",
    issuer: "Maharashtra State Electricity Distribution Co. Ltd.",
    period: "Q3 2026",
    extractedMetric: "1,450 MWh Grid Consumption",
    mappedField: "electricity_mwh",
    extractedValue: 1450,
    aiConfidence: "98.4%",
    status: "Confirmed by User",
    lastEditedBy: "Plant Compliance Officer",
    lastEditedAt: "2026-10-14 11:20 IST",
  },
  {
    id: "EV-2026-02",
    category: "Fuel Bill",
    docName: "MNGL_NaturalGas_&_Coal_Invoices_Q3.pdf",
    issuer: "MNGL / Western Coalfields",
    period: "Q3 2026",
    extractedMetric: "380k m³ Nat. Gas · 120t Coal · 45 kL Diesel",
    mappedField: "natural_gas_1000m3",
    extractedValue: 380,
    aiConfidence: "96.1%",
    status: "Confirmed by User",
    lastEditedBy: "Plant Compliance Officer",
    lastEditedAt: "2026-10-15 16:05 IST",
  },
  {
    id: "EV-2026-03",
    category: "Renewable Energy Certificate",
    docName: "Captive_Solar_PPA_&_I-REC_Statement_Q3.pdf",
    issuer: "CleanMax Solar / I-REC Registry",
    period: "Q3 2026",
    extractedMetric: "15% Renewable Electricity Share (217.5 MWh)",
    mappedField: "solar_share_pct",
    extractedValue: 15,
    aiConfidence: "94.8%",
    status: "Confirmed by User",
    lastEditedBy: "Energy Manager",
    lastEditedAt: "2026-10-18 09:42 IST",
  },
  {
    id: "EV-2026-04",
    category: "Precursor Mill Certificate",
    docName: "Upstream_HRC_Slab_SEE_Certificate_Draft.pdf",
    issuer: "Upstream Steel Billet Supplier",
    period: "Q3 2026",
    extractedMetric: "5,200 t Purchased Precursor Input",
    mappedField: "precursor_tonnes",
    extractedValue: 5200,
    aiConfidence: "87.5%",
    status: "Pending User Confirmation",
    lastEditedBy: "AI Document Reader",
    lastEditedAt: "2026-12-12 18:10 IST",
  },
];

const INITIAL_REGULATORY_RULES = [
  {
    id: "RULE-01",
    topic: "Definitive Phase Start & First Surrender Timeline",
    currentRule:
      "Definitive CBAM regime started on 1 January 2026. CBAM certificate sales on the central platform open on 1 February 2027, and the EU importer's first annual CBAM declaration and certificate surrender for 2026 imports is due by 30 September 2027 (moved from 31 May under the Omnibus simplification).",
    officialSource: "Regulation (EU) 2023/956 as amended by Regulation (EU) 2025/2083 (EUR-Lex)",
    sourceUrl: "https://eur-lex.europa.eu/eli/reg/2025/2083/oj",
    lastChecked: "2026-12-12",
    approvedBy: "Compliance Lead (Approved)",
    approvalStatus: "Approved",
  },
  {
    id: "RULE-02",
    topic: "50-Tonne Cumulative Annual De Minimis Exemption",
    currentRule:
      "Replaces the old €150 per-consignment exemption. An EU importer bringing in 50 tonnes or less of cumulative net mass of CBAM goods per calendar year across all Annex I goods (excluding electricity and hydrogen) is exempt from CBAM obligations for that year.",
    officialSource: "Regulation (EU) 2025/2083, Article 2a & EC Assessment (30 Sept 2026)",
    sourceUrl: "https://taxation-customs.ec.europa.eu/news/cbam-de-minimis-threshold-assessment-2026-09-30_en",
    lastChecked: "2026-12-12",
    approvedBy: "Compliance Lead (Approved)",
    approvalStatus: "Approved",
  },
  {
    id: "RULE-03",
    topic: "2026 Free Allocation Adjustment (SEFA) & 97.5% CBAM Factor",
    currentRule:
      "In 2026, EU ETS free allocation phase-out begins at 2.5% (CBAM factor = 97.5%). If actual emissions are declared (verified), SEFA uses Column A process + precursor benchmarks; if default values are used, SEFA uses Column B default benchmarks.",
    officialSource: "Commission Implementing Regulation (EU) 2025/2620 of 16 Dec 2025 (OJ L, 22.12.2025)",
    sourceUrl: "https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=OJ:L_202502620",
    lastChecked: "2026-12-12",
    approvedBy: "Compliance Lead (Approved)",
    approvalStatus: "Approved",
  },
  {
    id: "RULE-04",
    topic: "Escalating Default Value Mark-Up Penalty (+10% / +20% / +30%)",
    currentRule:
      "When verified installation-specific data is unavailable, country- and product-specific default values apply with an escalating mark-up: +10% in 2026, +20% in 2027, and +30% from 2028 onwards (fertilisers are exempt from the escalating mark-up and instead adjust by 1% annually).",
    officialSource: "European Commission CBAM Implementing Act on Default Values (Dec 2025)",
    sourceUrl: "https://taxation-customs.ec.europa.eu/carbon-border-adjustment-mechanism_en",
    lastChecked: "2026-12-12",
    approvedBy: "Compliance Lead (Approved)",
    approvalStatus: "Approved",
  },
  {
    id: "RULE-05",
    topic: "Direct vs. Indirect Electricity Emissions Scope (Metals vs. Cement)",
    currentRule:
      "For Iron & Steel (CN 72/73) and Aluminium (CN 76), 2026 CBAM certificate liability covers direct process and precursor emissions only—grid electricity and captive solar power do not reduce 2026 CBAM certificates (though they cut plant Scope 2 emissions). For Cement (CN 2523) and Fertilisers, both direct and indirect electricity emissions are counted.",
    officialSource: "Regulation (EU) 2023/956, Annex II & Impl. Reg. (EU) 2025/2620",
    sourceUrl: "https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=OJ:L_202502620",
    lastChecked: "2026-12-12",
    approvedBy: "Compliance Lead (Approved)",
    approvalStatus: "Approved",
  },
  {
    id: "RULE-06",
    topic: "Quarterly Certificate Holding Rule & Pricing Cadence",
    currentRule:
      "Authorised CBAM declarants must hold certificates on their account at the end of each quarter covering at least 50% (reduced from 80% under Omnibus) of embedded emissions imported since the start of the year. In 2026, certificate prices are published quarterly by the European Commission (Q1: €75.36, Q2: €75.28, Q3: €82.32/tCO2e); from 2027, prices are calculated weekly.",
    officialSource: "Regulation (EU) 2025/2083 & EC CBAM Certificate Price Registry",
    sourceUrl: "https://taxation-customs.ec.europa.eu/carbon-border-adjustment-mechanism_en",
    lastChecked: "2026-12-12",
    approvedBy: "Compliance Lead (Approved)",
    approvalStatus: "Approved",
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [form, setForm] = useState(SAMPLE_PRESETS.pune_steel);
  const [result, setResult] = useState(null);
  const [backendOnline, setBackendOnline] = useState(true);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [uploadNote, setUploadNote] = useState("");

  // Shared document readiness checklist
  const [docs, setDocs] = useState({
    utility_bills: true,
    production_logs: true,
    precursor_mill_certs: false,
    monitoring_methodology: false,
    accredited_verifier_signoff: false,
    importer_50t_confirmation: false,
  });

  // Optional Carbon Readiness Score toggle
  const [showReadinessScore, setShowReadinessScore] = useState(true);

  // Proof Vault state
  const [vaultItems, setVaultItems] = useState(INITIAL_VAULT_EVIDENCE);
  const [vaultCategory, setVaultCategory] = useState("Electricity Bill");
  const [vaultFileName, setVaultFileName] = useState("");
  const [pendingAiRead, setPendingAiRead] = useState(null);
  const [editingItemId, setEditingItemId] = useState(null);
  const [editDraftValue, setEditDraftValue] = useState("");
  const [editReason, setEditReason] = useState("");
  const [editHistory, setEditHistory] = useState([
    {
      timestamp: "2026-10-14 11:20 IST",
      docId: "EV-2026-01",
      docName: "MSEDCL_HT_Power_Bill_Q3_2026.pdf",
      action: "AI Read Confirmed by User",
      oldVal: "AI Draft: 1,450 MWh",
      newVal: "Confirmed: 1,450 MWh (synced to Home logs)",
      actor: "Plant Compliance Officer",
    },
    {
      timestamp: "2026-10-18 09:42 IST",
      docId: "EV-2026-03",
      docName: "Captive_Solar_PPA_&_I-REC_Statement_Q3.pdf",
      action: "Manual Calibration Adjustment",
      oldVal: "14% Solar Share",
      newVal: "15% Solar Share (aligned with net-metering meter #2)",
      actor: "Energy Manager",
    },
  ]);

  // Green Finance consent & bank sharing state
  const [lenderName, setLenderName] = useState("SIDBI / Green MSME Working Capital Desk");
  const [facilityPurpose, setFacilityPurpose] = useState(
    "Captive Solar PPA + Electric Induction / Scrap Sorting Upgrade"
  );
  const [requestedCapexInrLakhs, setRequestedCapexInrLakhs] = useState(145);
  const [bankConsentGranted, setBankConsentGranted] = useState(false);
  const [shareIncludeReadinessScore, setShareIncludeReadinessScore] = useState(false);
  const [bankShareLog, setBankShareLog] = useState([]);

  // CBAM Journey stage completion & active stage detail
  const [journeyUnderstood, setJourneyUnderstood] = useState(true);
  const [journeyReportShared, setJourneyReportShared] = useState(false);
  const [selectedJourneyStage, setSelectedJourneyStage] = useState("understand");

  // Rules tab state: official source, last-checked date, human approval of rule changes
  const [rulesList, setRulesList] = useState(INITIAL_REGULATORY_RULES);
  const [pendingRuleChange, setPendingRuleChange] = useState({
    targetRuleId: "RULE-06",
    proposedText:
      "Q4 2026 provisional CBAM certificate rate estimated at €85.84/tCO2e pending official European Commission Q4 average publication in January 2027.",
    officialSource: "European Commission DG TAXUD CBAM Certificate Price Notice",
    checkedDate: "2026-12-12",
    approverName: "",
  });
  const [ruleApprovalLog, setRuleApprovalLog] = useState([
    {
      timestamp: "2026-12-12 23:15 IST",
      ruleId: "RULE-01 to RULE-06",
      summary: "Verified all 2026 definitive CBAM rules against EUR-Lex (EU) 2025/2083 & (EU) 2025/2620",
      approvedBy: "Compliance Lead",
    },
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetch(`${API_BASE}/api/calculate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
        .then((res) => res.json())
        .then((data) => {
          setResult(data);
          setBackendOnline(true);
        })
        .catch(() => {
          setBackendOnline(false);
        });
    }, 120);
    return () => clearTimeout(timer);
  }, [form]);

  const updateField = (key, value) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "export_tonnes" && value > prev.eu_buyer_annual_cbam_tonnes) {
        next.eu_buyer_annual_cbam_tonnes = value;
      }
      return next;
    });
  };

  const toggleDoc = (key) => {
    setDocs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleVaultFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVaultFileName(file.name);

    const presetsByCategory = {
      "Electricity Bill": {
        mappedField: "electricity_mwh",
        label: "Grid Power Consumed (MWh)",
        aiExtractedValue: Math.round(form.electricity_mwh * 1.02),
        unit: "MWh",
        issuer: "State DISCOM HT Utility Invoice",
        confidence: "97.2%",
      },
      "Fuel Bill": {
        mappedField: "coal_tonnes",
        label: "Thermal Coal Consumed (tonnes)",
        aiExtractedValue: Math.max(10, Math.round(form.coal_tonnes * 0.98)),
        unit: "tonnes",
        issuer: "Registered Fuel Supplier Tax Invoice",
        confidence: "95.6%",
      },
      "Renewable Energy Certificate": {
        mappedField: "solar_share_pct",
        label: "Captive Solar / PPA Share (%)",
        aiExtractedValue: Math.min(100, form.solar_share_pct + 5),
        unit: "%",
        issuer: "I-REC / Green Open Access Registry",
        confidence: "96.4%",
      },
      "Precursor Mill Certificate": {
        mappedField: "precursor_tonnes",
        label: "Bought Precursor Input (tonnes)",
        aiExtractedValue: form.precursor_tonnes,
        unit: "tonnes",
        issuer: "Upstream Mill Verified SEE Statement",
        confidence: "91.8%",
      },
    };

    const spec = presetsByCategory[vaultCategory] || presetsByCategory["Electricity Bill"];
    setPendingAiRead({
      id: `EV-2026-0${vaultItems.length + 1}`,
      category: vaultCategory,
      docName: file.name,
      issuer: spec.issuer,
      period: form.quarter.replace("_", " "),
      mappedField: spec.mappedField,
      label: spec.label,
      aiExtractedValue: spec.aiExtractedValue,
      userConfirmedValue: spec.aiExtractedValue,
      unit: spec.unit,
      confidence: spec.confidence,
    });
  };

  const confirmAiReading = () => {
    if (!pendingAiRead) return;
    const confirmedNum = Number(pendingAiRead.userConfirmedValue);
    const nowStr = new Date().toLocaleString("en-IN", { hour12: false }) + " IST";

    const newRecord = {
      id: pendingAiRead.id,
      category: pendingAiRead.category,
      docName: pendingAiRead.docName,
      issuer: pendingAiRead.issuer,
      period: pendingAiRead.period,
      extractedMetric: `${confirmedNum} ${pendingAiRead.unit} (${pendingAiRead.label})`,
      mappedField: pendingAiRead.mappedField,
      extractedValue: confirmedNum,
      aiConfidence: pendingAiRead.confidence,
      status: "Confirmed by User",
      lastEditedBy: "User (Confirmed AI Read)",
      lastEditedAt: nowStr,
    };

    setVaultItems((prev) => [newRecord, ...prev]);
    updateField(pendingAiRead.mappedField, confirmedNum);

    if (pendingAiRead.category === "Precursor Mill Certificate") {
      setDocs((prev) => ({ ...prev, precursor_mill_certs: true }));
    } else {
      setDocs((prev) => ({ ...prev, utility_bills: true }));
    }

    setEditHistory((prev) => [
      {
        timestamp: nowStr,
        docId: pendingAiRead.id,
        docName: pendingAiRead.docName,
        action: "AI Reading Confirmed & Synced to Fixed Calculator",
        oldVal: `AI Suggested: ${pendingAiRead.aiExtractedValue} ${pendingAiRead.unit}`,
        newVal: `User Confirmed: ${confirmedNum} ${pendingAiRead.unit}`,
        actor: "Exporter Compliance User",
      },
      ...prev,
    ]);

    setPendingAiRead(null);
    setVaultFileName("");
  };

  const confirmExistingItem = (item) => {
    const nowStr = new Date().toLocaleString("en-IN", { hour12: false }) + " IST";
    setVaultItems((prev) =>
      prev.map((v) =>
        v.id === item.id
          ? {
              ...v,
              status: "Confirmed by User",
              lastEditedBy: "Exporter Compliance User",
              lastEditedAt: nowStr,
            }
          : v
      )
    );
    if (item.category === "Precursor Mill Certificate") {
      setDocs((prev) => ({ ...prev, precursor_mill_certs: true }));
    }
    setEditHistory((prev) => [
      {
        timestamp: nowStr,
        docId: item.id,
        docName: item.docName,
        action: "Pending AI Extraction Verified by User",
        oldVal: "Pending User Confirmation",
        newVal: `Confirmed: ${item.extractedMetric}`,
        actor: "Exporter Compliance User",
      },
      ...prev,
    ]);
  };

  const startEditingVaultItem = (item) => {
    setEditingItemId(item.id);
    setEditDraftValue(String(item.extractedValue));
    setEditReason("");
  };

  const saveVaultItemEdit = (item) => {
    const newValNum = Number(editDraftValue);
    if (Number.isNaN(newValNum)) return;
    const nowStr = new Date().toLocaleString("en-IN", { hour12: false }) + " IST";

    setVaultItems((prev) =>
      prev.map((v) =>
        v.id === item.id
          ? {
              ...v,
              extractedValue: newValNum,
              extractedMetric: `${newValNum} (Updated from ${item.extractedValue})`,
              status: "Confirmed by User",
              lastEditedBy: "User Manual Edit",
              lastEditedAt: nowStr,
            }
          : v
      )
    );

    updateField(item.mappedField, newValNum);

    setEditHistory((prev) => [
      {
        timestamp: nowStr,
        docId: item.id,
        docName: item.docName,
        action: editReason.trim() ? `Manual Edit (${editReason.trim()})` : "Manual Value Correction",
        oldVal: String(item.extractedValue),
        newVal: String(newValNum),
        actor: "Exporter Compliance User",
      },
      ...prev,
    ]);

    setEditingItemId(null);
    setEditDraftValue("");
    setEditReason("");
  };

  const handleCsvUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch(`${API_BASE}/api/upload-csv`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "CSV parse error");

      const lines = text.trim().split(/\r?\n/);
      const headers = lines[0].split(",").map((h) => h.trim());
      const rows = lines.slice(1).map((line) => line.split(",").map((c) => c.trim()));
      const colSum = (name) => {
        const idx = headers.indexOf(name);
        return idx === -1 ? 0 : rows.reduce((acc, r) => acc + (Number(r[idx]) || 0), 0);
      };
      const firstVal = (name, fallback) => {
        const idx = headers.indexOf(name);
        return idx !== -1 && rows[0]?.[idx] ? rows[0][idx] : fallback;
      };

      setForm((prev) => ({
        ...prev,
        factory_name: firstVal("factory_name", prev.factory_name),
        product_code: firstVal("product_code", prev.product_code),
        total_production_tonnes: colSum("production_tonnes") || prev.total_production_tonnes,
        export_tonnes: colSum("export_tonnes") || prev.export_tonnes,
        eu_buyer_annual_cbam_tonnes:
          data.cbam_result.eu_buyer_annual_cbam_tonnes || prev.eu_buyer_annual_cbam_tonnes,
        coal_tonnes: colSum("coal_tonnes"),
        natural_gas_1000m3: colSum("natural_gas_1000m3"),
        diesel_kl: colSum("diesel_kl"),
        electricity_mwh: colSum("electricity_mwh"),
        precursor_tonnes: colSum("precursor_tonnes"),
      }));

      setDocs((prev) => ({ ...prev, utility_bills: true, production_logs: true }));
      setResult(data.cbam_result);
      setUploadNote(`Parsed ${data.months_parsed} monthly rows from ${file.name}`);
    } catch (err) {
      setUploadNote(`Error: ${err.message}`);
    }
  };

  const downloadSampleCsv = () => {
    const csv = [
      "factory_name,product_code,month,production_tonnes,export_tonnes,eu_buyer_annual_cbam_tonnes,coal_tonnes,natural_gas_1000m3,diesel_kl,electricity_mwh,precursor_tonnes",
      "Chakan Precision Steels Pvt. Ltd.,steel_hrc,2026-07,1650,400,4500,40,125,15,480,1715",
      "Chakan Precision Steels Pvt. Ltd.,steel_hrc,2026-08,1700,410,4500,40,130,15,490,1770",
      "Chakan Precision Steels Pvt. Ltd.,steel_hrc,2026-09,1650,390,4500,40,125,15,480,1715",
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pune_steel_q3_2026_logs.csv";
    a.click();
  };

  const downloadCbamReport = () => {
    if (!result) return;
    const reportText = `====================================================================
EU CBAM INSTALLATION COMMUNICATION REPORT — UNVERIFIED ESTIMATE
Generated by CarbonSetu Compliance Copilot (Pending Accredited Audit)
====================================================================
1. INSTALLATION & PRODUCT IDENTIFICATION
   Installation Name        : ${result.factory_name}
   Product & CN Code        : ${result.product}
   CBAM Sector              : ${result.sector}
   Reporting Period         : ${result.quarter}
   Verification Status      : ${result.verification_status}
   This Shipment Volume     : ${form.export_tonnes} tonnes
   EU Buyer Annual Total    : ${result.eu_buyer_annual_cbam_tonnes} tonnes (all CBAM goods)
   50t Importer Threshold   : ${result.is_exempt_under_50t ? "MAY BE EXEMPT (EU buyer cumulative imports <= 50t/yr)" : "SUBJECT TO CBAM SURRENDER (> 50t/yr — Annual Declaration due 30 Sept 2027)"}

2. SPECIFIC EMBEDDED EMISSIONS (tCO2e / tonne)
   Unverified Actual SEE        : ${result.intensity_per_tonne.actual_see} tCO2e/t
   - Direct Process & Precursor : ${result.intensity_per_tonne.direct_see} tCO2e/t
   - Indirect Electricity SEE   : ${result.intensity_per_tonne.indirect_see} tCO2e/t (${result.indirect_emissions_counted ? "Included in 2026 Scope" : "Excluded from 2026 CBAM Scope for Metals"})
   EU Default Value (+10% Pen.) : ${result.intensity_per_tonne.eu_default_with_10pct_markup} tCO2e/t
   SEFA (Actual Col. A, 2026)   : ${result.intensity_per_tonne.sefa_actual_col_a_2026} tCO2e/t (Process + Precursor BM*)
   SEFA (Default Col. B, 2026)  : ${result.intensity_per_tonne.sefa_default_col_b_2026} tCO2e/t

3. FINANCIAL & CERTIFICATE ESTIMATE (${result.quarter} @ EUR ${result.certificate_price_eur}/tCO2e)
   Certificates Needed (Actual) : ${result.financial_impact.actual_certificates} CBAM Certificates
   Certificates Needed (Default): ${result.financial_impact.default_certificates} CBAM Certificates
   Est. Buyer Cost (Actual Data): EUR ${result.financial_impact.actual_liability_eur.toLocaleString()}
   Est. Buyer Cost (If Default) : EUR ${result.financial_impact.default_liability_eur.toLocaleString()}
   EST. DEFAULT PENALTY SAVED   : EUR ${result.financial_impact.net_savings_eur.toLocaleString()} (INR ${result.financial_impact.net_savings_inr_lakhs} Lakhs)

4. 2026 AUDIT READINESS & KEY DEADLINE
   Importer 2026 Annual CBAM Declaration Deadline: 30 September 2027
   [x] Fuel & power meter logs compiled for ${form.total_production_tonnes}t total output
   [${docs.precursor_mill_certs ? "x" : " "}] Precursor mill certificates logged (${form.precursor_tonnes}t input)
   [${docs.accredited_verifier_signoff ? "x" : " "}] Accredited EU/ISO 14065 verifier physical site inspection & sign-off
====================================================================`;

    const blob = new Blob([reportText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `EU_CBAM_Unverified_Estimate_${form.quarter}.txt`;
    a.click();
    setJourneyReportShared(true);
  };

  const buyerEmailDraft = result
    ? `Subject: Unverified 2026 EU CBAM Embedded Emissions Estimate — ${result.factory_name} (${result.quarter})

Dear EU Procurement & Compliance Team,

Please find our preliminary, unverified Specific Embedded Emissions (SEE) estimate for ${form.export_tonnes} tonnes of ${result.product} shipped in ${result.quarter} (report available for download via Export EU Buyer Report).

Based on our plant-level fuel, power, and precursor logs (currently pending accredited EU/ISO 14065 verifier sign-off), our estimated SEE is ${result.intensity_per_tonne.actual_see} tCO2e/t compared to the marked-up India default value of ${result.intensity_per_tonne.eu_default_with_10pct_markup} tCO2e/t. Once verified, using our installation data instead of default values is estimated to reduce your CBAM certificate liability on this shipment from EUR ${result.financial_impact.default_liability_eur.toLocaleString()} to EUR ${result.financial_impact.actual_liability_eur.toLocaleString()} — saving approx. EUR ${result.financial_impact.net_savings_eur.toLocaleString()} (INR ${result.financial_impact.net_savings_inr_lakhs} Lakhs).

Please confirm your cumulative annual CBAM import tonnage (50-tonne de minimis threshold check) ahead of the 30 September 2027 deadline for your 2026 annual CBAM declaration, and let us know your verifier submission timeline.

Best regards,
Export Compliance Desk | ${result.factory_name}`
    : "";

  const copyEmail = () => {
    navigator.clipboard.writeText(buyerEmailDraft);
    setCopiedEmail(true);
    setJourneyReportShared(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const maxIntensity = result
    ? Math.max(
        result.intensity_per_tonne.eu_default_with_10pct_markup,
        result.intensity_per_tonne.actual_see,
        2
      ) * 1.1
    : 5;

  const activeTabObj = TABS.find((t) => t.id === activeTab);

  // Step-by-step intermediate values for the "Calculations" audit & formula tab
  const pCfg = PRODUCT_PARAMS[form.product_code] || PRODUCT_PARAMS.steel_hrc;
  const coalShifted = form.coal_tonnes * (form.coal_to_gas_pct / 100);
  const effCoal = form.coal_tonnes - coalShifted;
  const effGas = form.natural_gas_1000m3 + coalShifted * 1.18;
  const directFuelCo2 = effCoal * 2.42 + effGas * 1.95 + form.diesel_kl * 2.68;
  const scrapFactor = 1 - (form.scrap_increase_pct / 100) * 0.78;
  const precursorCo2 = form.precursor_tonnes * pCfg.precursor_ef * scrapFactor;
  const effGridMwh = form.electricity_mwh * (1 - form.solar_share_pct / 100);
  const indirectCo2 = effGridMwh * 0.716;
  const precursorRatio =
    form.precursor_tonnes > 0
      ? Math.min(1.05, form.precursor_tonnes / form.total_production_tonnes)
      : 0;

  // Fixed-Formula Overall Status & Optional Carbon Readiness Score
  const actionItems = [
    {
      id: "utility_bills",
      title: "Monthly Utility & Fuel Meter Invoices (Coal, Gas, Diesel, Grid Power)",
      owner: "Exporter Factory Team",
      dueDate: "15 Jan 2027 (Q4 Close)",
      status: docs.utility_bills ? "Ready" : "Overdue",
      reason: "Required to prove actual direct fuel combustion instead of +10% marked-up India default values.",
    },
    {
      id: "production_logs",
      title: "Production Batch & CN Code Output Ledger",
      owner: "Exporter Factory Team",
      dueDate: "15 Jan 2027 (Q4 Close)",
      status: docs.production_logs ? "Ready" : "Overdue",
      reason: "Denominator for Specific Embedded Emissions (SEE = total tCO2e ÷ total output tonnes).",
    },
    {
      id: "precursor_mill_certs",
      title: "Upstream Precursor Supplier SEE Certificates (Slabs / Billets / Wire Rod)",
      owner: "Precursor Supplier & Exporter",
      dueDate: "28 Feb 2027",
      status:
        form.precursor_tonnes === 0 || docs.precursor_mill_certs
          ? "Ready"
          : "Needs Attention",
      reason:
        form.precursor_tonnes === 0
          ? "Not applicable (0t bought precursors entered)."
          : `Mandatory for ${form.precursor_tonnes}t of bought precursors; missing supplier data forces EU default precursor factors.`,
    },
    {
      id: "monitoring_methodology",
      title: "EU CBAM Monitoring Methodology Plan (Impl. Reg. 2025/2620)",
      owner: "Exporter Compliance Officer",
      dueDate: "31 Mar 2027",
      status: docs.monitoring_methodology ? "Ready" : "Needs Attention",
      reason: "Documents meter calibration, system boundaries, and scrap-ratio calculation rules for the verifier.",
    },
    {
      id: "accredited_verifier_signoff",
      title: "Accredited EU / ISO 14065 Verifier Physical Site Audit & Sign-Off",
      owner: "Accredited Verifier + Exporter",
      dueDate: "30 Jun 2027 (Pre-Filing Buffer)",
      status:
        result?.is_exempt_under_50t || docs.accredited_verifier_signoff
          ? "Ready"
          : "Needs Attention",
      reason: result?.is_exempt_under_50t
        ? "Buyer cumulative imports <= 50t/yr (de minimis exemption likely applies)."
        : "Unverified estimates cannot be submitted as actual values in the EU CBAM Registry.",
    },
    {
      id: "importer_50t_confirmation",
      title: "EU Importer Annual CBAM Declaration & Certificate Surrender",
      owner: "EU Importer (Authorised CBAM Declarant)",
      dueDate: "30 September 2027 (Statutory Deadline)",
      status: docs.importer_50t_confirmation ? "Ready" : "Needs Attention",
      reason:
        "Statutory deadline of 30 September 2027 for the importer's 2026 annual CBAM declaration and certificate surrender.",
    },
  ];

  const overdueCount = actionItems.filter((a) => a.status === "Overdue").length;
  const attentionCount = actionItems.filter((a) => a.status === "Needs Attention").length;

  const overallReadinessState =
    overdueCount > 0 ? "Overdue" : attentionCount > 0 ? "Needs Attention" : "Ready";

  const dataQualityPts =
    (docs.utility_bills ? 10 : 0) +
    (docs.production_logs ? 10 : 0) +
    (form.precursor_tonnes === 0 || docs.precursor_mill_certs ? 10 : 0);

  const actualSeeVal = result?.intensity_per_tonne?.actual_see ?? 2.154;
  const defaultSeeVal = result?.intensity_per_tonne?.eu_default_with_10pct_markup ?? 4.708;
  const intensityImprovementRatio = Math.max(
    0,
    Math.min(1, (defaultSeeVal - actualSeeVal) / Math.max(0.1, defaultSeeVal))
  );
  const intensityPts = Math.round(intensityImprovementRatio * 30);

  const progressPts = Math.min(
    20,
    Math.round(
      (form.scrap_increase_pct / 80) * 8 +
        (form.coal_to_gas_pct / 100) * 6 +
        (form.solar_share_pct / 100) * 6
    )
  );

  const compliancePts =
    (docs.monitoring_methodology ? 7 : 0) +
    (result?.is_exempt_under_50t || docs.accredited_verifier_signoff ? 8 : 0) +
    (docs.importer_50t_confirmation ? 5 : 0);

  const totalReadinessScore = dataQualityPts + intensityPts + progressPts + compliancePts;

  const scoreImprovements = [];
  if (!docs.precursor_mill_certs && form.precursor_tonnes > 0) {
    scoreImprovements.push(
      "+10 pts (Data Quality): Collect verified SEE certificates from your upstream precursor supplier."
    );
  }
  if (!docs.monitoring_methodology) {
    scoreImprovements.push(
      "+7 pts (Compliance): Complete your written EU CBAM Monitoring Methodology Plan."
    );
  }
  if (!docs.accredited_verifier_signoff && !result?.is_exempt_under_50t) {
    scoreImprovements.push(
      "+8 pts (Compliance): Schedule your accredited EU/ISO 14065 verifier site audit before 30 June 2027."
    );
  }
  if (!docs.importer_50t_confirmation) {
    scoreImprovements.push(
      "+5 pts (Compliance): Confirm cumulative annual CBAM volume & 30 September 2027 filing timeline with your EU importer."
    );
  }
  if (progressPts < 15) {
    scoreImprovements.push(
      `+${20 - progressPts} pts (Progress): Model higher recycled scrap share, coal-to-gas switching, or captive solar in the Home simulator.`
    );
  }

  // Green Finance Bank Report Text
  const confirmedProofs = vaultItems.filter((v) => v.status === "Confirmed by User");
  const bankReportText = result
    ? `====================================================================
GREEN FINANCE BORROWER EMISSIONS & DECARBONIZATION REPORT
Consent-Controlled Disclosure — Prepared via CarbonSetu
====================================================================
1. BORROWER & FACILITY PROFILE
   Borrower Installation    : ${result.factory_name}
   Export Product & CN Code : ${result.product} (${result.sector})
   Reporting Period         : ${result.quarter}
   Target Lender / Desk     : ${lenderName}
   Proposed Facility Purpose: ${facilityPurpose}
   Requested CapEx Facility : INR ${requestedCapexInrLakhs} Lakhs

2. CARBON ACCOUNTING SUMMARY (FIXED-FORMULA MEASUREMENT)
   Definition               : Carbon accounting is measuring greenhouse gas emissions of an organisation or product.
   Direct Process & Precursor : ${result.intensity_per_tonne.direct_see} tCO2e/t
   Indirect Grid Power SEE  : ${result.intensity_per_tonne.indirect_see} tCO2e/t
   Total CBAM Scope SEE     : ${result.intensity_per_tonne.actual_see} tCO2e/t (Unverified Estimate)
   EU Default Benchmark     : ${result.intensity_per_tonne.eu_default_with_10pct_markup} tCO2e/t (+10% 2026 mark-up)
   Est. CBAM Penalty Avoided: EUR ${result.financial_impact.net_savings_eur.toLocaleString()} (INR ${result.financial_impact.net_savings_inr_lakhs} Lakhs on ${form.export_tonnes}t shipment)
   Statutory CBAM Deadline  : 30 September 2027 (Importer 2026 annual declaration)${
     shareIncludeReadinessScore
       ? `\n   Optional Readiness Score : ${totalReadinessScore}/100 (Fixed formula: Data ${dataQualityPts}/30 + Intensity ${intensityPts}/30 + Progress ${progressPts}/20 + Compliance ${compliancePts}/20)`
       : "\n   Optional Readiness Score : Withheld by borrower consent preference"
   }

3. VERIFIED PROOF VAULT EVIDENCE (${confirmedProofs.length} USER-CONFIRMED DOCUMENTS)
${
  confirmedProofs.length > 0
    ? confirmedProofs
        .map(
          (p) =>
            `   - [${p.id}] ${p.category}: ${p.docName} | ${p.extractedMetric} | Confirmed: ${p.lastEditedAt}`
        )
        .join("\n")
    : "   - No user-confirmed documents attached yet."
}

4. DECARBONIZATION & TRANSITION REDUCTION PLAN
   - Lever 1 (Recycled Scrap Input)   : ${form.scrap_increase_pct}% increase modeled (cuts upstream precursor CO2)
   - Lever 2 (Coal-to-Gas Fuel Shift) : ${form.coal_to_gas_pct}% thermal kiln fuel transition modeled
   - Lever 3 (Captive / PPA Solar)    : ${form.solar_share_pct}% renewable electricity share (cuts ${result.solar_impact.plant_scope2_co2_saved_tonnes} tCO2e plant Scope 2 footprint)

5. GOVERNANCE & REGULATORY DISCLOSURES
   - Borrower Consent Status: EXPLICIT CONSENT GRANTED BY BORROWER FOR THIS LENDER SHARE
   - Interest Rate Terms    : A better score may help get lower interest; the lender decides.
   - SEBI ESG Rating Note   : Get legal advice on whether your score counts as an ESG rating that needs SEBI registration.
====================================================================`
    : "";

  const downloadAndLogBankReport = () => {
    if (!bankConsentGranted || !result) return;
    const nowStr = new Date().toLocaleString("en-IN", { hour12: false }) + " IST";
    const blob = new Blob([bankReportText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Green_Finance_Bank_Report_${form.quarter}.txt`;
    a.click();

    setBankShareLog((prev) => [
      {
        timestamp: nowStr,
        lender: lenderName,
        includedScore: shareIncludeReadinessScore ? `Yes (${totalReadinessScore}/100)` : "No (Emissions + Proofs + Plan only)",
        proofCount: confirmedProofs.length,
        status: "Shared with Explicit Borrower Consent",
      },
      ...prev,
    ]);
  };

  // CBAM Journey: understand -> collect -> calculate -> report -> reduce
  const collectDone =
    docs.utility_bills &&
    docs.production_logs &&
    (form.precursor_tonnes === 0 || docs.precursor_mill_certs);
  const calculateDone = Boolean(result && form.total_production_tonnes > 0);
  const reportDone =
    journeyReportShared &&
    (result?.is_exempt_under_50t || docs.accredited_verifier_signoff);
  const reduceDone =
    form.scrap_increase_pct > 0 ||
    form.coal_to_gas_pct > 0 ||
    form.solar_share_pct >= 20;

  const journeySteps = [
    {
      id: "understand",
      stepNum: 1,
      title: "Understand",
      subtitle: "Scope, CN Codes & 50t Rule",
      completed: journeyUnderstood,
      statusLabel: journeyUnderstood ? "Completed" : "In Progress",
      summary:
        "Learn carbon accounting (measuring greenhouse gas emissions of an organisation or product), map CN codes, check if your EU buyer exceeds 50t/yr cumulative imports, and note the 30 September 2027 declaration deadline.",
      liveSnapshot: `Product: ${result?.product || form.product_code} · EU Buyer Annual Total: ${form.eu_buyer_annual_cbam_tonnes}t (${
        result?.is_exempt_under_50t ? "May be exempt <= 50t" : "Mandatory surrender > 50t"
      })`,
      targetTab: "rules",
      targetTabLabel: "Open Rules Tab",
      toggleComplete: () => setJourneyUnderstood((v) => !v),
    },
    {
      id: "collect",
      stepNum: 2,
      title: "Collect",
      subtitle: "Bills, Meters & Precursor Proofs",
      completed: collectDone,
      statusLabel: collectDone ? "Completed" : "Pending Precursor / Logs",
      summary:
        "Gather monthly electricity bills, coal/gas/diesel invoices, renewable certificates, production logs, and upstream precursor mill SEE certificates—confirmed by a human in Proof Vault.",
      liveSnapshot: `${confirmedProofs.length}/${vaultItems.length} Proof Vault documents confirmed · Precursor certs: ${
        form.precursor_tonnes === 0 || docs.precursor_mill_certs ? "Ready" : "Missing"
      }`,
      targetTab: "proof_vault",
      targetTabLabel: "Open Proof Vault",
      toggleComplete: () =>
        setDocs((prev) => ({
          ...prev,
          utility_bills: true,
          production_logs: true,
          precursor_mill_certs: !prev.precursor_mill_certs,
        })),
    },
    {
      id: "calculate",
      stepNum: 3,
      title: "Calculate",
      subtitle: "Fixed-Formula SEE & Col. A SEFA",
      completed: calculateDone,
      statusLabel: calculateDone ? "Completed" : "Awaiting Logs",
      summary:
        "Compute direct combustion CO2, precursor CO2, and 2026 Column A SEFA free-allocation deductions using fixed deterministic formulas (never generative AI).",
      liveSnapshot: result
        ? `Actual SEE: ${result.intensity_per_tonne.actual_see} tCO2e/t vs. EU Default ${result.intensity_per_tonne.eu_default_with_10pct_markup} tCO2e/t (Saves ₹${result.financial_impact.net_savings_inr_lakhs} L)`
        : "Calculating...",
      targetTab: "calculations",
      targetTabLabel: "Inspect Formula Audit",
      toggleComplete: null,
    },
    {
      id: "report",
      stepNum: 4,
      title: "Report",
      subtitle: "Verifier Audit & EU Buyer Filing",
      completed: reportDone,
      statusLabel: reportDone ? "Completed" : "Needs Verifier / Share",
      summary:
        "Export the Installation Communication Report, complete accredited EU/ISO 14065 verification, and coordinate with your EU importer ahead of the 30 September 2027 deadline for the 2026 declaration.",
      liveSnapshot: `Buyer Report Shared: ${journeyReportShared ? "Yes" : "Not yet"} · Verifier Sign-Off: ${
        docs.accredited_verifier_signoff ? "Signed" : "Pending"
      }`,
      targetTab: "overall_status",
      targetTabLabel: "Check Overall Status",
      toggleComplete: () => setJourneyReportShared((v) => !v),
    },
    {
      id: "reduce",
      stepNum: 5,
      title: "Reduce",
      subtitle: "Decarbonize & Green Finance",
      completed: reduceDone,
      statusLabel: reduceDone ? "Completed" : "Actionable Levers Ready",
      summary:
        "Lower future CBAM certificate costs via recycled scrap, coal-to-gas fuel switching, and solar power—and optionally share a consent-gated report with green lenders.",
      liveSnapshot: `Active Levers: ${form.scrap_increase_pct}% Scrap · ${form.coal_to_gas_pct}% Coal→Gas · ${form.solar_share_pct}% Solar`,
      targetTab: "green_finance",
      targetTabLabel: "Open Green Finance",
      toggleComplete: null,
    },
  ];

  const completedJourneyCount = journeySteps.filter((s) => s.completed).length;
  const journeyProgressPct = Math.round((completedJourneyCount / journeySteps.length) * 100);
  const currentStageObj =
    journeySteps.find((s) => s.id === selectedJourneyStage) || journeySteps[0];

  // Human-approved rule update handler
  const handleApproveRuleChange = () => {
    if (!pendingRuleChange.approverName.trim()) return;
    const nowStr = new Date().toLocaleString("en-IN", { hour12: false }) + " IST";

    setRulesList((prev) =>
      prev.map((r) =>
        r.id === pendingRuleChange.targetRuleId
          ? {
              ...r,
              currentRule: `${r.currentRule} [Update: ${pendingRuleChange.proposedText}]`,
              officialSource: pendingRuleChange.officialSource,
              lastChecked: pendingRuleChange.checkedDate,
              approvedBy: `${pendingRuleChange.approverName.trim()} (Human Approved)`,
              approvalStatus: "Approved",
            }
          : r
      )
    );

    setRuleApprovalLog((prev) => [
      {
        timestamp: nowStr,
        ruleId: pendingRuleChange.targetRuleId,
        summary: pendingRuleChange.proposedText,
        approvedBy: pendingRuleChange.approverName.trim(),
      },
      ...prev,
    ]);

    setPendingRuleChange((prev) => ({ ...prev, approverName: "" }));
  };

  return (
    <div>
      {/* TOP BAR */}
      <header className="topbar">
        <div className="brand">
          <div className="brand-badge">
            <ShieldCheck size={22} />
          </div>
          <div>
            <h1>CarbonSetu</h1>
            <p>EU CBAM 2026 Compliance & Carbon-Cost Copilot for Indian Exporters</p>
          </div>
        </div>

        <div className="top-actions">
          <button className="btn" onClick={() => setForm(SAMPLE_PRESETS.pune_steel)}>
            Pune Steel Plant
          </button>
          <button className="btn" onClick={() => setForm(SAMPLE_PRESETS.nalco_alu)}>
            Odisha Aluminium
          </button>
          <button className="btn" onClick={() => setForm(SAMPLE_PRESETS.exempt_msme)}>
            42t Buyer MSME Test
          </button>
          <button className="btn btn-primary" onClick={downloadCbamReport}>
            <Download size={16} /> Export EU Buyer Report
          </button>
        </div>
      </header>

      {/* NAVIGATION BAR */}
      <nav
        style={{
          maxWidth: 1320,
          margin: "18px auto 0",
          padding: "0 20px",
          display: "flex",
          gap: 8,
          flexWrap: "wrap",
        }}
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={isActive ? "btn btn-primary" : "btn"}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                padding: "9px 14px",
                fontWeight: isActive ? 700 : 500,
              }}
            >
              <Icon size={15} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <main className="container">
        {!backendOnline && (
          <div className="card" style={{ borderColor: "#f43f5e", marginBottom: 18 }}>
            <span className="pill pill-red">
              <AlertTriangle size={14} /> Backend offline — start uvicorn on port 8000
            </span>
          </div>
        )}

        {/* TAB 1: HOME */}
        {activeTab === "home" && (
          <>
            {result && (
              <section className="kpi-grid">
                <div className="card">
                  <div className="kpi-label">
                    <span>Actual SEE</span>
                    <span className="pill pill-amber">Unverified Estimate</span>
                  </div>
                  <div className="kpi-val mono">
                    {result.intensity_per_tonne.actual_see}{" "}
                    <span style={{ fontSize: "0.95rem", color: "#94a3b8" }}>tCO₂e/t</span>
                  </div>
                  <div className="kpi-sub">
                    vs. {result.intensity_per_tonne.eu_default_with_10pct_markup} tCO₂e/t EU Default (+10% penalty)
                  </div>
                </div>

                <div className="card">
                  <div className="kpi-label">
                    <span>Est. EU Buyer CBAM Tax</span>
                    <span className="pill pill-amber">€{result.certificate_price_eur}/tCO₂</span>
                  </div>
                  <div className="kpi-val mono">
                    €{result.financial_impact.actual_liability_eur.toLocaleString()}
                  </div>
                  <div className="kpi-sub">
                    {result.financial_impact.actual_certificates} certificates (Col. A SEFA:{" "}
                    {result.intensity_per_tonne.sefa_actual_col_a_2026} tCO₂e/t)
                  </div>
                </div>

                <div className="card" style={{ borderColor: "rgba(16, 185, 129, 0.5)" }}>
                  <div className="kpi-label">
                    <span>Est. Penalty Saved</span>
                    <span className="pill pill-green">Unverified Estimate</span>
                  </div>
                  <div className="kpi-val mono" style={{ color: "#10b981" }}>
                    ₹{result.financial_impact.net_savings_inr_lakhs} L
                  </div>
                  <div className="kpi-sub">
                    €{result.financial_impact.net_savings_eur.toLocaleString()} saved vs. EU default rate
                  </div>
                </div>

                <div className="card">
                  <div className="kpi-label">
                    <span>50t Importer Threshold</span>
                  </div>
                  <div style={{ marginTop: 6 }}>
                    {result.is_exempt_under_50t ? (
                      <span className="pill pill-green" style={{ fontSize: "0.82rem", padding: "6px 10px" }}>
                        <CheckCircle2 size={15} /> MAY BE EXEMPT (Buyer ≤ 50t/yr)
                      </span>
                    ) : (
                      <span className="pill pill-red" style={{ fontSize: "0.82rem", padding: "6px 10px" }}>
                        <AlertTriangle size={15} /> MANDATORY DECLARATION
                      </span>
                    )}
                  </div>
                  <div className="kpi-sub" style={{ marginTop: 10 }}>
                    Buyer annual CBAM total: {result.eu_buyer_annual_cbam_tonnes}t ·{" "}
                    {result.indirect_emissions_counted
                      ? "Direct + Indirect Power"
                      : "Direct + Precursors Only"}
                  </div>
                </div>
              </section>
            )}

            <section className="main-grid">
              <div className="card">
                <div className="section-title">
                  <Factory size={18} color="#10b981" /> Factory Production & Utility Logs
                </div>

                <div className="field">
                  <label>Indian Installation Name</label>
                  <input
                    value={form.factory_name}
                    onChange={(e) => updateField("factory_name", e.target.value)}
                  />
                </div>

                <div className="field">
                  <label>CBAM CN Product Category</label>
                  <select
                    value={form.product_code}
                    onChange={(e) => updateField("product_code", e.target.value)}
                  >
                    <option value="steel_hrc">Hot-Rolled Steel Coils (CN 7208)</option>
                    <option value="steel_fasteners">Steel Fasteners & Screws (CN 7318)</option>
                    <option value="aluminium_ext">Aluminium Extrusions (CN 7604)</option>
                    <option value="cement_portland">Portland Cement Clinker (CN 2523)</option>
                  </select>
                </div>

                <div className="two-col">
                  <div className="field">
                    <label>2026 Quarter</label>
                    <select
                      value={form.quarter}
                      onChange={(e) => updateField("quarter", e.target.value)}
                    >
                      <option value="Q1_2026">Q1 2026 (€75.36)</option>
                      <option value="Q2_2026">Q2 2026 (€75.28)</option>
                      <option value="Q3_2026">Q3 2026 (€82.32)</option>
                      <option value="Q4_2026_EST">Q4 2026 Est. (€85.84)</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>This Shipment (tonnes)</label>
                    <input
                      type="number"
                      value={form.export_tonnes}
                      onChange={(e) => updateField("export_tonnes", Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="field">
                  <label>EU Buyer&apos;s Total Annual CBAM Imports (tonnes — 50t limit check)</label>
                  <input
                    type="number"
                    value={form.eu_buyer_annual_cbam_tonnes}
                    onChange={(e) =>
                      updateField("eu_buyer_annual_cbam_tonnes", Number(e.target.value))
                    }
                  />
                </div>

                <div className="two-col">
                  <div className="field">
                    <label>Total Output (tonnes)</label>
                    <input
                      type="number"
                      value={form.total_production_tonnes}
                      onChange={(e) =>
                        updateField("total_production_tonnes", Number(e.target.value))
                      }
                    />
                  </div>
                  <div className="field">
                    <label>Bought Precursors (t)</label>
                    <input
                      type="number"
                      value={form.precursor_tonnes}
                      onChange={(e) => updateField("precursor_tonnes", Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="two-col">
                  <div className="field">
                    <label>Coal Consumed (t)</label>
                    <input
                      type="number"
                      value={form.coal_tonnes}
                      onChange={(e) => updateField("coal_tonnes", Number(e.target.value))}
                    />
                  </div>
                  <div className="field">
                    <label>Nat. Gas (1000 m³)</label>
                    <input
                      type="number"
                      value={form.natural_gas_1000m3}
                      onChange={(e) =>
                        updateField("natural_gas_1000m3", Number(e.target.value))
                      }
                    />
                  </div>
                </div>

                <div className="two-col">
                  <div className="field">
                    <label>Grid Power (MWh)</label>
                    <input
                      type="number"
                      value={form.electricity_mwh}
                      onChange={(e) => updateField("electricity_mwh", Number(e.target.value))}
                    />
                  </div>
                  <div className="field">
                    <label>Diesel (kL)</label>
                    <input
                      type="number"
                      value={form.diesel_kl}
                      onChange={(e) => updateField("diesel_kl", Number(e.target.value))}
                    />
                  </div>
                </div>

                <div
                  style={{
                    marginTop: 14,
                    paddingTop: 14,
                    borderTop: "1px solid var(--border)",
                  }}
                >
                  <div className="section-title" style={{ fontSize: "0.86rem" }}>
                    <FileSpreadsheet size={16} color="#06b6d4" /> Batch Upload Monthly ERP CSV
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <label className="btn" style={{ cursor: "pointer" }}>
                      Upload Factory CSV
                      <input
                        type="file"
                        accept=".csv"
                        onChange={handleCsvUpload}
                        style={{ display: "none" }}
                      />
                    </label>
                    <button className="btn" onClick={downloadSampleCsv}>
                      Sample CSV
                    </button>
                  </div>
                  {uploadNote && (
                    <p style={{ fontSize: "0.78rem", color: "#10b981", marginTop: 8 }}>
                      {uploadNote}
                    </p>
                  )}
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                {result && (
                  <div className="card">
                    <div className="section-title">
                      <Zap size={18} color="#f59e0b" /> Emission Intensity Comparison (tCO₂e per
                      tonne)
                    </div>

                    <div className="bar-row">
                      <div className="bar-meta">
                        <span>EU Default Value for India (+10% 2026 Penalty Mark-Up)</span>
                        <strong className="mono" style={{ color: "#f43f5e" }}>
                          {result.intensity_per_tonne.eu_default_with_10pct_markup} tCO₂e/t
                        </strong>
                      </div>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{
                            width: `${Math.min(
                              100,
                              (result.intensity_per_tonne.eu_default_with_10pct_markup /
                                maxIntensity) *
                                100
                            )}%`,
                            background: "#f43f5e",
                          }}
                        />
                      </div>
                    </div>

                    <div className="bar-row">
                      <div className="bar-meta">
                        <span>Your Plant Unverified Actual Estimate (CBAM Scope)</span>
                        <strong className="mono" style={{ color: "#10b981" }}>
                          {result.intensity_per_tonne.actual_see} tCO₂e/t
                        </strong>
                      </div>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{
                            width: `${Math.min(
                              100,
                              (result.intensity_per_tonne.actual_see / maxIntensity) * 100
                            )}%`,
                            background: "#10b981",
                          }}
                        />
                      </div>
                    </div>

                    <div className="bar-row" style={{ marginBottom: 0 }}>
                      <div className="bar-meta">
                        <span>2026 Actual SEFA Deduction (Col. A Process + Precursor BM*)</span>
                        <strong className="mono" style={{ color: "#06b6d4" }}>
                          {result.intensity_per_tonne.sefa_actual_col_a_2026} tCO₂e/t
                        </strong>
                      </div>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{
                            width: `${Math.min(
                              100,
                              (result.intensity_per_tonne.sefa_actual_col_a_2026 / maxIntensity) *
                                100
                            )}%`,
                            background: "#06b6d4",
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="card">
                  <div className="section-title">
                    <Sliders size={18} color="#10b981" /> Decarbonization & Carbon-Tax
                    Reduction Simulator
                  </div>

                  <div className="slider-box">
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.84rem" }}>
                      <span>1. Increase Scrap / Recycled Input (Cuts Precursor CO₂)</span>
                      <strong className="mono" style={{ color: "#10b981" }}>
                        {form.scrap_increase_pct}%
                      </strong>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="80"
                      value={form.scrap_increase_pct}
                      onChange={(e) =>
                        updateField("scrap_increase_pct", Number(e.target.value))
                      }
                    />
                  </div>

                  <div className="slider-box">
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.84rem" }}>
                      <span>2. Shift Thermal Kiln Fuel from Coal to Natural Gas</span>
                      <strong className="mono" style={{ color: "#10b981" }}>
                        {form.coal_to_gas_pct}%
                      </strong>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={form.coal_to_gas_pct}
                      onChange={(e) =>
                        updateField("coal_to_gas_pct", Number(e.target.value))
                      }
                    />
                  </div>

                  <div className="slider-box" style={{ marginBottom: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.84rem" }}>
                      <span>3. Captive Rooftop / Open-Access Solar Power Share</span>
                      <strong className="mono" style={{ color: "#06b6d4" }}>
                        {form.solar_share_pct}%
                      </strong>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={form.solar_share_pct}
                      onChange={(e) =>
                        updateField("solar_share_pct", Number(e.target.value))
                      }
                    />
                    {result && (
                      <div
                        style={{
                          marginTop: 6,
                          fontSize: "0.78rem",
                          color: result.indirect_emissions_counted ? "#10b981" : "#94a3b8",
                        }}
                      >
                        {result.indirect_emissions_counted
                          ? `2026 CBAM Electricity Scope Active: Saves €${result.solar_impact.cbam_tax_saved_eur.toLocaleString()} CBAM tax + ${result.solar_impact.plant_scope2_co2_saved_tonnes} tCO₂e plant footprint.`
                          : `CBAM Tax Saved: €0.00 (2026 metal rules exclude indirect electricity) · Plant Scope 2 Footprint Cut: ${result.solar_impact.plant_scope2_co2_saved_tonnes} tCO₂e.`}
                      </div>
                    )}
                  </div>
                </div>

                {result && (
                  <div className="card">
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 10,
                      }}
                    >
                      <div className="section-title" style={{ marginBottom: 0 }}>
                        <Sparkles size={18} color="#06b6d4" /> Auto-Drafted EU Buyer
                        Estimate Email
                      </div>
                      <button className="btn" onClick={copyEmail}>
                        <Send size={14} /> {copiedEmail ? "Copied!" : "Copy Email"}
                      </button>
                    </div>
                    <div className="report-box mono">{buyerEmailDraft}</div>
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        {/* TAB 2: OVERALL STATUS */}
        {activeTab === "overall_status" && result && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div
              className="card"
              style={{
                borderColor: "rgba(6, 182, 212, 0.45)",
                display: "flex",
                alignItems: "flex-start",
                gap: 12,
              }}
            >
              <Info size={20} color="#06b6d4" style={{ flexShrink: 0, marginTop: 2 }} />
              <div style={{ fontSize: "0.88rem", color: "#cbd5e1", lineHeight: 1.5 }}>
                <strong style={{ color: "#f8fafc" }}>What is Carbon Accounting?</strong>{" "}
                Carbon accounting is measuring greenhouse gas emissions of an organisation or product.
                In CarbonSetu, every readiness status and score is computed using{" "}
                <strong>fixed deterministic formulas</strong> (never generative AI) from your metered fuel,
                precursor, and audit document logs.
              </div>
            </div>

            <section className="kpi-grid">
              <div
                className="card"
                style={{
                  borderColor:
                    overallReadinessState === "Ready"
                      ? "rgba(16, 185, 129, 0.55)"
                      : overallReadinessState === "Overdue"
                      ? "rgba(244, 63, 94, 0.55)"
                      : "rgba(245, 158, 11, 0.55)",
                }}
              >
                <div className="kpi-label">
                  <span>Overall Compliance Status</span>
                </div>
                <div style={{ marginTop: 6 }}>
                  {overallReadinessState === "Ready" && (
                    <span className="pill pill-green" style={{ fontSize: "0.88rem", padding: "6px 12px" }}>
                      <CheckCircle2 size={16} /> READY FOR FILING
                    </span>
                  )}
                  {overallReadinessState === "Needs Attention" && (
                    <span className="pill pill-amber" style={{ fontSize: "0.88rem", padding: "6px 12px" }}>
                      <AlertTriangle size={16} /> NEEDS ATTENTION
                    </span>
                  )}
                  {overallReadinessState === "Overdue" && (
                    <span className="pill pill-red" style={{ fontSize: "0.88rem", padding: "6px 12px" }}>
                      <AlertTriangle size={16} /> OVERDUE ITEMS
                    </span>
                  )}
                </div>
                <div className="kpi-sub" style={{ marginTop: 10 }}>
                  {overdueCount} overdue · {attentionCount} needing action ·{" "}
                  {actionItems.length - overdueCount - attentionCount} ready
                </div>
              </div>

              <div className="card" style={{ borderColor: "rgba(245, 158, 11, 0.45)" }}>
                <div className="kpi-label">
                  <span>2026 Declaration Deadline</span>
                  <span className="pill pill-amber">Statutory</span>
                </div>
                <div className="kpi-val mono" style={{ fontSize: "1.35rem", color: "#f59e0b" }}>
                  30 Sept 2027
                </div>
                <div className="kpi-sub">
                  Final EU importer deadline for 2026 annual CBAM declaration & certificate surrender
                </div>
              </div>

              <div className="card">
                <div className="kpi-label">
                  <span>Missing Documents</span>
                </div>
                <div className="kpi-val mono">
                  {overdueCount + attentionCount}{" "}
                  <span style={{ fontSize: "0.95rem", color: "#94a3b8" }}>
                    of {actionItems.length} items
                  </span>
                </div>
                <div className="kpi-sub">
                  Toggle items below as documents arrive to recalculate readiness live
                </div>
              </div>

              <div className="card">
                <div className="kpi-label">
                  <span>Optional Readiness Score</span>
                  <button
                    className="btn"
                    style={{ padding: "3px 8px", fontSize: "0.72rem" }}
                    onClick={() => setShowReadinessScore((v) => !v)}
                  >
                    {showReadinessScore ? "Hide" : "Show"}
                  </button>
                </div>
                {showReadinessScore ? (
                  <>
                    <div className="kpi-val mono" style={{ color: "#10b981" }}>
                      {totalReadinessScore}
                      <span style={{ fontSize: "0.95rem", color: "#94a3b8" }}>/100</span>
                    </div>
                    <div className="kpi-sub">
                      Fixed formula: Data (30) + Intensity (30) + Progress (20) + Compliance (20)
                    </div>
                  </>
                ) : (
                  <div className="kpi-sub" style={{ marginTop: 12 }}>
                    Optional score hidden. Click <strong>Show</strong> to view fixed-formula score.
                  </div>
                )}
              </div>
            </section>

            <div className="card" style={{ borderColor: "rgba(245, 158, 11, 0.4)" }}>
              <div className="section-title">
                <Clock size={18} color="#f59e0b" /> Upcoming Deadlines, Alerts & Reminders
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
                <div className="slider-box" style={{ marginBottom: 0 }}>
                  <div style={{ fontSize: "0.78rem", color: "#f59e0b", fontWeight: 700 }}>
                    REMINDER 1 · 15 JAN 2027 (EXPORTER)
                  </div>
                  <div style={{ fontSize: "0.86rem", marginTop: 4 }}>
                    Lock Q1–Q4 2026 fuel, grid power, and production logs before sharing preliminary SEE with EU buyers.
                  </div>
                </div>
                <div className="slider-box" style={{ marginBottom: 0 }}>
                  <div style={{ fontSize: "0.78rem", color: "#06b6d4", fontWeight: 700 }}>
                    REMINDER 2 · 30 JUN 2027 (VERIFIER)
                  </div>
                  <div style={{ fontSize: "0.86rem", marginTop: 4 }}>
                    Complete accredited EU / ISO 14065 verifier site inspection so actual SEE replaces +10% default penalties.
                  </div>
                </div>
                <div className="slider-box" style={{ marginBottom: 0 }}>
                  <div style={{ fontSize: "0.78rem", color: "#f43f5e", fontWeight: 700 }}>
                    STATUTORY DEADLINE · 30 SEPTEMBER 2027
                  </div>
                  <div style={{ fontSize: "0.86rem", marginTop: 4 }}>
                    EU importer must file the 2026 annual CBAM declaration and surrender CBAM certificates by <strong>30 September 2027</strong>.
                  </div>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="section-title">
                <FileWarning size={18} color="#f43f5e" /> Document Checklist, Missing Evidence & Who Must Act
              </div>
              <p style={{ color: "#94a3b8", fontSize: "0.84rem", marginBottom: 14 }}>
                Click any document status button to mark it received or pending—status and score update immediately using fixed rules.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {actionItems.map((item) => {
                  const isReady = item.status === "Ready";
                  const isOverdue = item.status === "Overdue";
                  return (
                    <div
                      key={item.id}
                      className="slider-box"
                      style={{
                        marginBottom: 0,
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 12,
                      }}
                    >
                      <div style={{ flex: "1 1 380px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                          <strong style={{ fontSize: "0.9rem" }}>{item.title}</strong>
                          <span
                            className={
                              isReady ? "pill pill-green" : isOverdue ? "pill pill-red" : "pill pill-amber"
                            }
                          >
                            {item.status}
                          </span>
                        </div>
                        <div style={{ fontSize: "0.8rem", color: "#94a3b8", marginTop: 4 }}>
                          {item.reason}
                        </div>
                        <div
                          style={{
                            display: "flex",
                            gap: 16,
                            flexWrap: "wrap",
                            fontSize: "0.78rem",
                            color: "#cbd5e1",
                            marginTop: 6,
                          }}
                        >
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                            <UserCheck size={14} color="#06b6d4" />
                            <strong>Who must act:</strong> {item.owner}
                          </span>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                            <Clock size={14} color="#f59e0b" />
                            <strong>Target / Deadline:</strong> {item.dueDate}
                          </span>
                        </div>
                      </div>

                      <button
                        className={isReady ? "btn" : "btn btn-primary"}
                        onClick={() => toggleDoc(item.id)}
                        style={{ minWidth: 145 }}
                      >
                        {isReady ? "Mark Missing" : "Mark Received"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {showReadinessScore && (
              <div className="card" style={{ borderColor: "rgba(16, 185, 129, 0.45)" }}>
                <div className="section-title">
                  <Award size={18} color="#10b981" /> Optional Carbon Readiness Score (Fixed Formula:{" "}
                  {totalReadinessScore} / 100)
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                    gap: 12,
                    marginBottom: 16,
                  }}
                >
                  <div className="slider-box" style={{ marginBottom: 0 }}>
                    <div style={{ fontSize: "0.78rem", color: "#94a3b8" }}>1. DATA QUALITY</div>
                    <div className="mono" style={{ fontSize: "1.2rem", fontWeight: 700, color: "#10b981" }}>
                      {dataQualityPts} / 30 pts
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "#cbd5e1", marginTop: 4 }}>
                      10 pts each: Utility bills, production logs & precursor certificates.
                    </div>
                  </div>

                  <div className="slider-box" style={{ marginBottom: 0 }}>
                    <div style={{ fontSize: "0.78rem", color: "#94a3b8" }}>2. EMISSION INTENSITY</div>
                    <div className="mono" style={{ fontSize: "1.2rem", fontWeight: 700, color: "#10b981" }}>
                      {intensityPts} / 30 pts
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "#cbd5e1", marginTop: 4 }}>
                      Fixed ratio: Actual SEE ({actualSeeVal}) vs. EU Default ({defaultSeeVal}).
                    </div>
                  </div>

                  <div className="slider-box" style={{ marginBottom: 0 }}>
                    <div style={{ fontSize: "0.78rem", color: "#94a3b8" }}>3. DECARBONIZATION PROGRESS</div>
                    <div className="mono" style={{ fontSize: "1.2rem", fontWeight: 700, color: "#06b6d4" }}>
                      {progressPts} / 20 pts
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "#cbd5e1", marginTop: 4 }}>
                      Scrap ({form.scrap_increase_pct}%), Coal→Gas ({form.coal_to_gas_pct}%), Solar ({form.solar_share_pct}%).
                    </div>
                  </div>

                  <div className="slider-box" style={{ marginBottom: 0 }}>
                    <div style={{ fontSize: "0.78rem", color: "#94a3b8" }}>4. COMPLIANCE & AUDIT</div>
                    <div className="mono" style={{ fontSize: "1.2rem", fontWeight: 700, color: "#f59e0b" }}>
                      {compliancePts} / 20 pts
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "#cbd5e1", marginTop: 4 }}>
                      Methodology plan (7), verifier sign-off (8), buyer 50t confirmation (5).
                    </div>
                  </div>
                </div>

                <div className="report-box mono" style={{ marginBottom: 14 }}>
                  <strong style={{ color: "#10b981" }}>Fixed-Formula Score Reasons & Ways to Improve:</strong>
                  {scoreImprovements.length > 0 ? (
                    scoreImprovements.map((tip, idx) => `\n${idx + 1}. ${tip}`).join("")
                  ) : (
                    "\nAll fixed-formula readiness criteria are satisfied (100/100)."
                  )}
                </div>

                <div
                  style={{
                    fontSize: "0.82rem",
                    color: "#cbd5e1",
                    background: "rgba(15, 23, 42, 0.7)",
                    border: "1px solid var(--border)",
                    borderRadius: 10,
                    padding: 12,
                    lineHeight: 1.55,
                  }}
                >
                  <div>
                    • <strong>Green Lending Note:</strong> A better score may help get lower interest; the lender decides.
                  </div>
                  <div style={{ marginTop: 4 }}>
                    • <strong>Regulatory Note (India):</strong> Get legal advice on whether your score counts as an ESG rating that needs SEBI registration.
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CALCULATIONS */}
        {activeTab === "calculations" && result && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div className="card">
              <div className="section-title" style={{ fontSize: "1.05rem" }}>
                <Calculator size={19} color="#10b981" />
                <span>Step-by-Step Formula Audit Trail — {result.factory_name}</span>
                <span className="pill pill-amber" style={{ marginLeft: "auto" }}>
                  Reg. (EU) 2023/956 & Impl. Reg. 2025/2620
                </span>
              </div>
              <p style={{ color: "#94a3b8", fontSize: "0.88rem", marginTop: 4 }}>
                Carbon accounting is measuring greenhouse gas emissions of an organisation or product.
                Below is the fixed-formula breakdown showing how every number on the <strong>Home</strong> tab and{" "}
                <strong>EU Buyer Report</strong> is calculated.
              </p>
            </div>

            <div className="main-grid">
              <div className="card">
                <div className="section-title">
                  1. Direct Fuel, Precursor & Electricity Emissions (tCO₂e)
                </div>

                <div className="report-box mono" style={{ marginBottom: 14 }}>
                  <strong style={{ color: "#10b981" }}>Step 1A — Direct Combustion CO₂ (IPCC Factors):</strong>
                  {"\n"}Formula: (Eff_Coal × 2.42) + (Eff_Gas × 1.95) + (Diesel × 2.68)
                  {"\n"}Values : ({effCoal.toFixed(1)}t × 2.42) + ({effGas.toFixed(1)}k m³ × 1.95) + ({form.diesel_kl} kL × 2.68)
                  {"\n"}Result : <strong>{directFuelCo2.toFixed(2)} tCO₂e</strong>
                </div>

                <div className="report-box mono" style={{ marginBottom: 14 }}>
                  <strong style={{ color: "#10b981" }}>Step 1B — Embedded Precursor CO₂:</strong>
                  {"\n"}Formula: Precursor_Tonnes × Precursor_EF × (1 − 0.78 × Scrap_Increase%)
                  {"\n"}Values : {form.precursor_tonnes}t × {pCfg.precursor_ef} tCO₂e/t × {scrapFactor.toFixed(3)}
                  {"\n"}Result : <strong>{precursorCo2.toFixed(2)} tCO₂e</strong>
                </div>

                <div className="report-box mono" style={{ marginBottom: 0 }}>
                  <strong style={{ color: "#06b6d4" }}>Step 1C — Indirect Grid Electricity CO₂ (CEA 0.716 tCO₂e/MWh):</strong>
                  {"\n"}Formula: Grid_MWh × (1 − Solar%) × 0.716
                  {"\n"}Values : {form.electricity_mwh} MWh × {(1 - form.solar_share_pct / 100).toFixed(2)} × 0.716 ={" "}
                  <strong>{indirectCo2.toFixed(2)} tCO₂e</strong>
                  {"\n"}2026 CBAM Rule:{" "}
                  {result.indirect_emissions_counted
                    ? "INCLUDED in CBAM SEE (Cement sector)"
                    : "EXCLUDED from 2026 CBAM SEE (Iron/Steel & Aluminium)"}
                </div>
              </div>

              <div className="card">
                <div className="section-title">
                  2. Specific Embedded Emissions (SEE) & 2026 SEFA Benchmark
                </div>

                <div className="report-box mono" style={{ marginBottom: 14 }}>
                  <strong style={{ color: "#10b981" }}>Step 2A — Unverified Actual SEE (per tonne output):</strong>
                  {"\n"}Formula: (Direct_Fuel_CO₂ + Precursor_CO₂{result.indirect_emissions_counted ? " + Indirect_CO₂" : ""}) ÷ Total_Output
                  {"\n"}Values : ({directFuelCo2.toFixed(2)} + {precursorCo2.toFixed(2)}
                  {result.indirect_emissions_counted ? ` + ${indirectCo2.toFixed(2)}` : ""}) ÷ {form.total_production_tonnes}t
                  {"\n"}Result : <strong>{result.intensity_per_tonne.actual_see} tCO₂e/t</strong>
                </div>

                <div className="report-box mono" style={{ marginBottom: 14 }}>
                  <strong style={{ color: "#06b6d4" }}>Step 2B — 2026 Actual SEFA Free Allocation Deduction (Col. A):</strong>
                  {"\n"}Formula: 0.975 × (Process_BM* + Precursor_Ratio × Precursor_BM*)
                  {form.precursor_tonnes > 0
                    ? `\nValues : 0.975 × (${pCfg.process_bm_col_a} + ${precursorRatio.toFixed(3)} × ${pCfg.precursor_bm_col_a})`
                    : `\nValues : 0.975 × ${pCfg.eu_benchmark_col_b} (Integrated zero-precursor fallback)`}
                  {"\n"}Result : <strong>{result.intensity_per_tonne.sefa_actual_col_a_2026} tCO₂e/t</strong>
                </div>

                <div className="report-box mono" style={{ marginBottom: 0 }}>
                  <strong style={{ color: "#f43f5e" }}>Step 2C — Marked-Up India Default Value (+10% 2026 Penalty):</strong>
                  {"\n"}Formula: India_Default_Base × 1.10
                  {"\n"}Values : {pCfg.india_default_base} tCO₂e/t × 1.10 ={" "}
                  <strong>{result.intensity_per_tonne.eu_default_with_10pct_markup} tCO₂e/t</strong>
                  {"\n"}Col. B Default SEFA: 0.975 × {pCfg.eu_benchmark_col_b} ={" "}
                  <strong>{result.intensity_per_tonne.sefa_default_col_b_2026} tCO₂e/t</strong>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="section-title">
                3. CBAM Certificates, EU Buyer Tax (€) & Penalty Savings (₹ Lakhs)
              </div>
              <div className="report-box mono" style={{ marginBottom: 0 }}>
                <strong style={{ color: "#f59e0b" }}>Step 3A — 50-Tonne Cumulative EU Importer Check:</strong>
                {"\n"}max(Buyer_Annual_Imports, This_Shipment) = max({form.eu_buyer_annual_cbam_tonnes}t, {form.export_tonnes}t) ={" "}
                <strong>{result.eu_buyer_annual_cbam_tonnes}t</strong> →{" "}
                {result.is_exempt_under_50t ? "≤ 50t (MAY BE EXEMPT)" : "> 50t (MANDATORY SURRENDER due 30 September 2027)"}
                {"\n\n"}
                <strong style={{ color: "#10b981" }}>Step 3B — Actual Data Liability ({result.quarter} @ €{result.certificate_price_eur}/tCO₂e):</strong>
                {"\n"}Actual Certificates = max(0, {result.intensity_per_tonne.actual_see} − {result.intensity_per_tonne.sefa_actual_col_a_2026}) × {form.export_tonnes}t ={" "}
                <strong>{result.financial_impact.actual_certificates} certificates</strong>
                {"\n"}Est. Buyer Tax      = {result.financial_impact.actual_certificates} × €{result.certificate_price_eur} ={" "}
                <strong>€{result.financial_impact.actual_liability_eur.toLocaleString()}</strong>
                {"\n\n"}
                <strong style={{ color: "#f43f5e" }}>Step 3C — Default-Value Liability & Net Penalty Saved:</strong>
                {"\n"}Default Certificates = max(0, {result.intensity_per_tonne.eu_default_with_10pct_markup} − {result.intensity_per_tonne.sefa_default_col_b_2026}) × {form.export_tonnes}t ={" "}
                <strong>{result.financial_impact.default_certificates} certificates</strong>
                {"\n"}Default Buyer Tax    = {result.financial_impact.default_certificates} × €{result.certificate_price_eur} ={" "}
                <strong>€{result.financial_impact.default_liability_eur.toLocaleString()}</strong>
                {"\n"}Net Penalty Saved    = €{result.financial_impact.default_liability_eur.toLocaleString()} − €{result.financial_impact.actual_liability_eur.toLocaleString()} ={" "}
                <strong>
                  €{result.financial_impact.net_savings_eur.toLocaleString()} (₹{result.financial_impact.net_savings_inr_lakhs} Lakhs @ ₹107.89/€)
                </strong>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: PROOF VAULT */}
        {activeTab === "proof_vault" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div className="card">
              <div className="section-title" style={{ fontSize: "1.05rem" }}>
                <FolderLock size={19} color="#10b981" />
                <span>Proof Vault — Bills, Renewable Certificates & Verified Audit Trail</span>
                <span className="pill pill-amber" style={{ marginLeft: "auto" }}>
                  EU Importer Filing Deadline: 30 September 2027
                </span>
              </div>
              <p style={{ color: "#94a3b8", fontSize: "0.88rem", marginTop: 4 }}>
                Store electricity bills, fuel invoices, renewable energy certificates (I-REC / PPA), and precursor mill statements.
                AI reads uploaded files, <strong>requires your explicit confirmation</strong> before updating fixed-formula inputs, and records every change in the audit log.
              </p>
            </div>

            <div className="card" style={{ borderColor: "rgba(6, 182, 212, 0.45)" }}>
              <div className="section-title">
                <Upload size={18} color="#06b6d4" /> Upload Utility / Fuel / Renewable Bill for AI Reading
              </div>

              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
                <div className="field" style={{ minWidth: 240, marginBottom: 0 }}>
                  <label>Evidence Document Category</label>
                  <select
                    value={vaultCategory}
                    onChange={(e) => setVaultCategory(e.target.value)}
                  >
                    <option value="Electricity Bill">Electricity Bill (Grid MWh)</option>
                    <option value="Fuel Bill">Fuel Bill (Coal / Gas / Diesel)</option>
                    <option value="Renewable Energy Certificate">Renewable Energy Certificate (PPA / I-REC)</option>
                    <option value="Precursor Mill Certificate">Precursor Mill SEE Certificate</option>
                  </select>
                </div>

                <label className="btn btn-primary" style={{ cursor: "pointer" }}>
                  <FileCheck2 size={16} /> Select Bill / Certificate (PDF / Image / CSV)
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.csv"
                    onChange={handleVaultFileSelect}
                    style={{ display: "none" }}
                  />
                </label>
                {vaultFileName && (
                  <span style={{ fontSize: "0.82rem", color: "#94a3b8" }}>
                    Selected: <strong>{vaultFileName}</strong>
                  </span>
                )}
              </div>

              {pendingAiRead && (
                <div
                  className="slider-box"
                  style={{
                    marginTop: 16,
                    marginBottom: 0,
                    borderColor: "#f59e0b",
                    background: "rgba(245, 158, 11, 0.08)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <Eye size={17} color="#f59e0b" />
                    <strong style={{ color: "#f8fafc" }}>
                      AI Document Reader Staging — Human Confirmation Required
                    </strong>
                    <span className="pill pill-amber">Confidence: {pendingAiRead.confidence}</span>
                  </div>
                  <p style={{ fontSize: "0.82rem", color: "#cbd5e1", marginTop: 6 }}>
                    File: <strong>{pendingAiRead.docName}</strong> ({pendingAiRead.issuer}) · Detected{" "}
                    <strong>{pendingAiRead.label}</strong> ={" "}
                    <span className="mono">{pendingAiRead.aiExtractedValue} {pendingAiRead.unit}</span>.
                    Verify or adjust the value below before syncing to the fixed-formula calculator:
                  </p>

                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginTop: 10 }}>
                    <input
                      type="number"
                      value={pendingAiRead.userConfirmedValue}
                      onChange={(e) =>
                        setPendingAiRead((prev) => ({
                          ...prev,
                          userConfirmedValue: e.target.value,
                        }))
                      }
                      style={{ maxWidth: 160 }}
                    />
                    <span className="mono" style={{ fontSize: "0.85rem", color: "#94a3b8" }}>
                      {pendingAiRead.unit}
                    </span>
                    <button className="btn btn-primary" onClick={confirmAiReading}>
                      <CheckCircle2 size={15} /> Confirm & Sync Value
                    </button>
                    <button className="btn" onClick={() => setPendingAiRead(null)}>
                      Discard
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="card">
              <div className="section-title">
                <FileCheck2 size={18} color="#10b981" /> Stored Bills, Renewable Certificates & Evidence ({vaultItems.length})
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {vaultItems.map((item) => {
                  const isConfirmed = item.status === "Confirmed by User";
                  const isEditing = editingItemId === item.id;
                  return (
                    <div
                      key={item.id}
                      className="slider-box"
                      style={{
                        marginBottom: 0,
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 12,
                      }}
                    >
                      <div style={{ flex: "1 1 420px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                          <span className="pill pill-green" style={{ fontSize: "0.72rem" }}>
                            {item.category}
                          </span>
                          <strong style={{ fontSize: "0.92rem" }}>{item.docName}</strong>
                          <span className={isConfirmed ? "pill pill-green" : "pill pill-amber"}>
                            {item.status}
                          </span>
                        </div>

                        <div style={{ fontSize: "0.82rem", color: "#cbd5e1", marginTop: 5 }}>
                          <strong>Verified Reading:</strong>{" "}
                          <span className="mono" style={{ color: "#10b981" }}>
                            {item.extractedMetric}
                          </span>{" "}
                          · Issuer: {item.issuer} ({item.period})
                        </div>

                        <div style={{ fontSize: "0.76rem", color: "#94a3b8", marginTop: 4 }}>
                          AI OCR Confidence: {item.aiConfidence} · Last updated by{" "}
                          <strong>{item.lastEditedBy}</strong> at {item.lastEditedAt}
                        </div>

                        {isEditing && (
                          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
                            <input
                              type="number"
                              value={editDraftValue}
                              onChange={(e) => setEditDraftValue(e.target.value)}
                              style={{ maxWidth: 130 }}
                              placeholder="New value"
                            />
                            <input
                              type="text"
                              value={editReason}
                              onChange={(e) => setEditReason(e.target.value)}
                              style={{ minWidth: 220 }}
                              placeholder="Reason for edit (e.g., meter correction)"
                            />
                            <button className="btn btn-primary" onClick={() => saveVaultItemEdit(item)}>
                              Save & Log Edit
                            </button>
                            <button className="btn" onClick={() => setEditingItemId(null)}>
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>

                      <div style={{ display: "flex", gap: 8 }}>
                        {!isConfirmed && (
                          <button className="btn btn-primary" onClick={() => confirmExistingItem(item)}>
                            Confirm AI Read
                          </button>
                        )}
                        <button className="btn" onClick={() => startEditingVaultItem(item)}>
                          <Edit3 size={14} /> Edit Value
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card">
              <div className="section-title">
                <History size={18} color="#f59e0b" /> Verifier Audit Trail — Edit & Confirmation History
              </div>
              <p style={{ color: "#94a3b8", fontSize: "0.82rem", marginBottom: 12 }}>
                Every AI confirmation and manual correction is timestamped for accredited EU / ISO 14065 verifier review.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {editHistory.map((log, index) => (
                  <div
                    key={index}
                    className="report-box mono"
                    style={{ marginBottom: 0, padding: "10px 14px", fontSize: "0.8rem" }}
                  >
                    <strong style={{ color: "#06b6d4" }}>[{log.timestamp}]</strong> {log.docId} ({log.docName}) —{" "}
                    <strong style={{ color: "#10b981" }}>{log.action}</strong>
                    {"\n"}Before: {log.oldVal}  →  After: <strong>{log.newVal}</strong> · By: {log.actor}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: GREEN FINANCE */}
        {activeTab === "green_finance" && result && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div className="card">
              <div className="section-title" style={{ fontSize: "1.05rem" }}>
                <Landmark size={19} color="#10b981" />
                <span>Green Finance — Consent-Gated Bank Emissions & Transition Report</span>
                <span
                  className={bankConsentGranted ? "pill pill-green" : "pill pill-red"}
                  style={{ marginLeft: "auto" }}
                >
                  {bankConsentGranted ? "Consent Active (Unlocked)" : "Locked — Consent Required"}
                </span>
              </div>
              <p style={{ color: "#94a3b8", fontSize: "0.88rem", marginTop: 4 }}>
                Carbon accounting is measuring greenhouse gas emissions of an organisation or product.
                Package your fixed-formula emissions, user-confirmed Proof Vault documents, and decarbonization roadmap for a bank or green lender—<strong>shared only when you grant explicit consent</strong>.
              </p>
            </div>

            <div className="main-grid">
              <div className="card">
                <div className="section-title">
                  <Lock size={18} color="#f59e0b" /> 1. Lender Details & Borrower Consent Gate
                </div>

                <div className="field">
                  <label>Recipient Bank / Green Finance Institution</label>
                  <input
                    value={lenderName}
                    onChange={(e) => setLenderName(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label>Decarbonization CapEx / Working Capital Purpose</label>
                  <input
                    value={facilityPurpose}
                    onChange={(e) => setFacilityPurpose(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label>Requested Green Loan / Facility Size (₹ Lakhs)</label>
                  <input
                    type="number"
                    value={requestedCapexInrLakhs}
                    onChange={(e) => setRequestedCapexInrLakhs(Number(e.target.value))}
                  />
                </div>

                <div className="slider-box" style={{ marginTop: 12 }}>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 10,
                      cursor: "pointer",
                      fontSize: "0.84rem",
                      color: "#f8fafc",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={shareIncludeReadinessScore}
                      onChange={(e) => setShareIncludeReadinessScore(e.target.checked)}
                      style={{ marginTop: 3 }}
                    />
                    <span>
                      Include Optional Carbon Readiness Score ({totalReadinessScore}/100) in the bank report
                    </span>
                  </label>
                </div>

                <div
                  className="slider-box"
                  style={{
                    borderColor: bankConsentGranted ? "#10b981" : "#f43f5e",
                    background: bankConsentGranted
                      ? "rgba(16, 185, 129, 0.08)"
                      : "rgba(244, 63, 94, 0.08)",
                    marginBottom: 14,
                  }}
                >
                  <label
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 10,
                      cursor: "pointer",
                      fontSize: "0.85rem",
                      color: "#f8fafc",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={bankConsentGranted}
                      onChange={(e) => setBankConsentGranted(e.target.checked)}
                      style={{ marginTop: 3 }}
                    />
                    <span>
                      <strong>Explicit Borrower Consent:</strong> I authorize CarbonSetu to generate and share{" "}
                      <strong>{form.factory_name}</strong>&apos;s fixed-formula emissions summary,{" "}
                      {confirmedProofs.length} confirmed Proof Vault records, and decarbonization plan with{" "}
                      <strong>{lenderName}</strong>. I can revoke this consent at any time.
                    </span>
                  </label>
                </div>

                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button
                    className="btn btn-primary"
                    disabled={!bankConsentGranted}
                    onClick={downloadAndLogBankReport}
                    style={{
                      opacity: bankConsentGranted ? 1 : 0.45,
                      cursor: bankConsentGranted ? "pointer" : "not-allowed",
                    }}
                  >
                    <Share2 size={16} /> Export & Log Consented Bank Report
                  </button>
                  {bankConsentGranted && (
                    <button className="btn" onClick={() => setBankConsentGranted(false)}>
                      Revoke Consent
                    </button>
                  )}
                </div>

                <div
                  style={{
                    marginTop: 16,
                    fontSize: "0.8rem",
                    color: "#cbd5e1",
                    background: "rgba(15, 23, 42, 0.7)",
                    border: "1px solid var(--border)",
                    borderRadius: 10,
                    padding: 12,
                    lineHeight: 1.55,
                  }}
                >
                  <div>
                    • <strong>Lender Discretion:</strong> A better score may help get lower interest; the lender decides.
                  </div>
                  <div style={{ marginTop: 4 }}>
                    • <strong>SEBI Regulatory Note:</strong> Get legal advice on whether your score counts as an ESG rating that needs SEBI registration.
                  </div>
                  <div style={{ marginTop: 4 }}>
                    • <strong>Statutory CBAM Timeline:</strong> EU importer&apos;s 2026 annual CBAM declaration deadline is <strong>30 September 2027</strong>.
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <div className="card">
                  <div className="section-title">
                    2. Bank Package Summary (Emissions · Proofs · Reduction Plan)
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                      gap: 10,
                      marginBottom: 14,
                    }}
                  >
                    <div className="slider-box" style={{ marginBottom: 0 }}>
                      <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>FIXED-FORMULA SEE</div>
                      <div className="mono" style={{ fontSize: "1.15rem", fontWeight: 700, color: "#10b981" }}>
                        {result.intensity_per_tonne.actual_see} tCO₂e/t
                      </div>
                      <div style={{ fontSize: "0.75rem", color: "#cbd5e1" }}>
                        Saves ₹{result.financial_impact.net_savings_inr_lakhs} L vs default
                      </div>
                    </div>

                    <div className="slider-box" style={{ marginBottom: 0 }}>
                      <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>CONFIRMED PROOFS</div>
                      <div className="mono" style={{ fontSize: "1.15rem", fontWeight: 700, color: "#06b6d4" }}>
                        {confirmedProofs.length} / {vaultItems.length} Docs
                      </div>
                      <div style={{ fontSize: "0.75rem", color: "#cbd5e1" }}>
                        User-verified bills & RECs
                      </div>
                    </div>

                    <div className="slider-box" style={{ marginBottom: 0 }}>
                      <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>REDUCTION PLAN</div>
                      <div className="mono" style={{ fontSize: "1.15rem", fontWeight: 700, color: "#f59e0b" }}>
                        {form.solar_share_pct}% Solar · {form.scrap_increase_pct}% Scrap
                      </div>
                      <div style={{ fontSize: "0.75rem", color: "#cbd5e1" }}>
                        {form.coal_to_gas_pct}% Coal→Gas shift
                      </div>
                    </div>
                  </div>

                  <div className="section-title" style={{ fontSize: "0.88rem", marginTop: 6 }}>
                    {bankConsentGranted ? (
                      <>
                        <Unlock size={16} color="#10b981" /> Unlocked Bank Report Preview
                      </>
                    ) : (
                      <>
                        <Lock size={16} color="#f43f5e" /> Locked Bank Report Preview (Grant Consent to Unlock)
                      </>
                    )}
                  </div>

                  {bankConsentGranted ? (
                    <div className="report-box mono" style={{ marginBottom: 0 }}>
                      {bankReportText}
                    </div>
                  ) : (
                    <div
                      className="slider-box"
                      style={{
                        marginBottom: 0,
                        textAlign: "center",
                        padding: "28px 16px",
                        color: "#94a3b8",
                      }}
                    >
                      <Lock size={24} color="#f43f5e" style={{ marginBottom: 8 }} />
                      <div style={{ fontSize: "0.9rem", color: "#f8fafc", fontWeight: 600 }}>
                        Bank Report Sharing Is Disabled Until You Grant Consent
                      </div>
                      <div style={{ fontSize: "0.82rem", marginTop: 4 }}>
                        Tick the <strong>Explicit Borrower Consent</strong> box on the left to preview, export, or share your emissions, Proof Vault records, and reduction plan with <strong>{lenderName}</strong>.
                      </div>
                    </div>
                  )}
                </div>

                {bankShareLog.length > 0 && (
                  <div className="card">
                    <div className="section-title">
                      <History size={18} color="#10b981" /> Consented Bank Sharing Audit Log
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {bankShareLog.map((entry, idx) => (
                        <div
                          key={idx}
                          className="report-box mono"
                          style={{ marginBottom: 0, padding: "10px 14px", fontSize: "0.8rem" }}
                        >
                          <strong style={{ color: "#10b981" }}>[{entry.timestamp}]</strong> Shared with{" "}
                          <strong>{entry.lender}</strong> · Proofs attached: {entry.proofCount} · Readiness Score Included:{" "}
                          {entry.includedScore}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: CBAM JOURNEY */}
        {activeTab === "cbam_journey" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div className="card" style={{ borderColor: "rgba(16, 185, 129, 0.45)" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 10,
                }}
              >
                <div className="section-title" style={{ marginBottom: 0, fontSize: "1.08rem" }}>
                  <Milestone size={20} color="#10b981" />
                  <span>EU CBAM Exporter Journey — {form.factory_name}</span>
                </div>
                <span className="pill pill-green" style={{ fontSize: "0.85rem", padding: "6px 12px" }}>
                  {completedJourneyCount} of {journeySteps.length} Stages Complete ({journeyProgressPct}%)
                </span>
              </div>

              <p style={{ color: "#94a3b8", fontSize: "0.86rem", marginTop: 8 }}>
                Follow the 5-stage compliance workflow from understanding carbon accounting (measuring greenhouse gas emissions of an organisation or product) through reporting before the{" "}
                <strong style={{ color: "#f8fafc" }}>30 September 2027</strong> deadline for your EU importer&apos;s 2026 declaration.
              </p>

              <div style={{ marginTop: 14 }}>
                <div className="bar-meta" style={{ marginBottom: 6 }}>
                  <span style={{ fontSize: "0.82rem", color: "#cbd5e1" }}>
                    Overall CBAM Compliance & Decarbonization Progress
                  </span>
                  <strong className="mono" style={{ color: "#10b981" }}>
                    {journeyProgressPct}%
                  </strong>
                </div>
                <div className="bar-track" style={{ height: 12 }}>
                  <div
                    className="bar-fill"
                    style={{
                      width: `${journeyProgressPct}%`,
                      background: "linear-gradient(90deg, #06b6d4 0%, #10b981 100%)",
                      transition: "width 0.3s ease",
                    }}
                  />
                </div>
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: 12,
              }}
            >
              {journeySteps.map((step) => {
                const isSelected = selectedJourneyStage === step.id;
                return (
                  <div
                    key={step.id}
                    onClick={() => setSelectedJourneyStage(step.id)}
                    className="card"
                    style={{
                      cursor: "pointer",
                      borderColor: isSelected
                        ? "#10b981"
                        : step.completed
                        ? "rgba(16, 185, 129, 0.4)"
                        : "var(--border)",
                      background: isSelected ? "rgba(16, 185, 129, 0.08)" : undefined,
                      padding: 16,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 8,
                      }}
                    >
                      <span
                        className="mono"
                        style={{
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          color: step.completed ? "#10b981" : "#94a3b8",
                        }}
                      >
                        STAGE {step.stepNum} / 5
                      </span>
                      <span className={step.completed ? "pill pill-green" : "pill pill-amber"}>
                        {step.completed ? "Done" : "Pending"}
                      </span>
                    </div>

                    <div style={{ fontSize: "1.05rem", fontWeight: 700, color: "#f8fafc" }}>
                      {step.title}
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "#94a3b8", marginTop: 3 }}>
                      {step.subtitle}
                    </div>

                    <div
                      style={{
                        marginTop: 12,
                        fontSize: "0.78rem",
                        color: "#06b6d4",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <span>View stage details</span>
                      <ArrowRight size={13} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="card" style={{ borderColor: "rgba(6, 182, 212, 0.45)" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 10,
                }}
              >
                <div className="section-title" style={{ marginBottom: 0 }}>
                  <BookOpen size={18} color="#06b6d4" />
                  <span>
                    Stage {currentStageObj.stepNum}: {currentStageObj.title} — {currentStageObj.subtitle}
                  </span>
                </div>
                <span className={currentStageObj.completed ? "pill pill-green" : "pill pill-amber"}>
                  {currentStageObj.statusLabel}
                </span>
              </div>

              <p style={{ color: "#cbd5e1", fontSize: "0.9rem", marginTop: 10, lineHeight: 1.55 }}>
                {currentStageObj.summary}
              </p>

              <div className="report-box mono" style={{ marginTop: 12, marginBottom: 14 }}>
                <strong style={{ color: "#10b981" }}>Live Plant Status for Stage {currentStageObj.stepNum}:</strong>
                {"\n"}
                {currentStageObj.liveSnapshot}
              </div>

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button
                  className="btn btn-primary"
                  onClick={() => setActiveTab(currentStageObj.targetTab)}
                >
                  {currentStageObj.targetTabLabel} <ArrowRight size={15} />
                </button>
                {currentStageObj.toggleComplete && (
                  <button className="btn" onClick={currentStageObj.toggleComplete}>
                    {currentStageObj.completed ? "Mark Stage Incomplete" : "Mark Stage Complete"}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 8: RULES (OFFICIAL SOURCE, LAST-CHECKED DATE, HUMAN APPROVAL OF CHANGE, ALL UPDATED RULES) */}
        {activeTab === "rules" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div className="card" style={{ borderColor: "rgba(6, 182, 212, 0.45)" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 10,
                }}
              >
                <div className="section-title" style={{ marginBottom: 0, fontSize: "1.08rem" }}>
                  <Scale size={20} color="#06b6d4" />
                  <span>EU CBAM 2026 Regulatory Rulebook & Governance</span>
                </div>
                <span className="pill pill-green">Last Checked: 12 December 2026</span>
              </div>
              <p style={{ color: "#94a3b8", fontSize: "0.88rem", marginTop: 8, lineHeight: 1.5 }}>
                All calculation formulas and compliance checks in CarbonSetu use fixed deterministic rules derived from official European Union legislation. No rule change takes effect until reviewed and approved by a human compliance officer.
              </p>
            </div>

            {/* ALL UPDATED 2026 CBAM RULES */}
            <div className="card">
              <div className="section-title">
                <CheckCircle2 size={18} color="#10b981" /> Active & Updated 2026 EU CBAM Rules ({rulesList.length})
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {rulesList.map((r) => (
                  <div key={r.id} className="slider-box" style={{ marginBottom: 0 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 8,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <span className="mono" style={{ fontSize: "0.78rem", color: "#06b6d4", fontWeight: 700 }}>
                          {r.id}
                        </span>
                        <strong style={{ fontSize: "0.94rem", color: "#f8fafc" }}>{r.topic}</strong>
                      </div>
                      <span className="pill pill-green">{r.approvalStatus}</span>
                    </div>

                    <p style={{ fontSize: "0.85rem", color: "#cbd5e1", marginTop: 6, lineHeight: 1.55 }}>
                      {r.currentRule}
                    </p>

                    <div
                      style={{
                        display: "flex",
                        gap: 16,
                        flexWrap: "wrap",
                        fontSize: "0.77rem",
                        color: "#94a3b8",
                        marginTop: 8,
                        paddingTop: 8,
                        borderTop: "1px solid rgba(148, 163, 184, 0.15)",
                      }}
                    >
                      <span>
                        <strong>Official Source:</strong>{" "}
                        <a
                          href={r.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: "#06b6d4", textDecoration: "underline", display: "inline-flex", alignItems: "center", gap: 3 }}
                        >
                          {r.officialSource} <ExternalLink size={12} />
                        </a>
                      </span>
                      <span>
                        <strong>Last Checked:</strong> {r.lastChecked}
                      </span>
                      <span>
                        <strong>Governance:</strong> {r.approvedBy}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* HUMAN APPROVAL OF REGULATORY RULE CHANGE */}
            <div className="main-grid">
              <div className="card" style={{ borderColor: "rgba(245, 158, 11, 0.45)" }}>
                <div className="section-title">
                  <RefreshCw size={18} color="#f59e0b" /> Human Approval Gate for Rule Updates
                </div>
                <p style={{ color: "#94a3b8", fontSize: "0.83rem", marginBottom: 12 }}>
                  When the European Commission publishes a quarterly certificate price or benchmark revision, a human compliance officer must verify the official source and sign off before updating the rulebook.
                </p>

                <div className="field">
                  <label>Rule ID to Update</label>
                  <select
                    value={pendingRuleChange.targetRuleId}
                    onChange={(e) =>
                      setPendingRuleChange((prev) => ({ ...prev, targetRuleId: e.target.value }))
                    }
                  >
                    {rulesList.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.id} — {r.topic}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label>Proposed Regulatory Update Text</label>
                  <input
                    value={pendingRuleChange.proposedText}
                    onChange={(e) =>
                      setPendingRuleChange((prev) => ({ ...prev, proposedText: e.target.value }))
                    }
                  />
                </div>

                <div className="two-col">
                  <div className="field">
                    <label>Official Source Citation</label>
                    <input
                      value={pendingRuleChange.officialSource}
                      onChange={(e) =>
                        setPendingRuleChange((prev) => ({ ...prev, officialSource: e.target.value }))
                      }
                    />
                  </div>
                  <div className="field">
                    <label>Last-Checked Date</label>
                    <input
                      type="date"
                      value={pendingRuleChange.checkedDate}
                      onChange={(e) =>
                        setPendingRuleChange((prev) => ({ ...prev, checkedDate: e.target.value }))
                      }
                    />
                  </div>
                </div>

                <div className="field">
                  <label>Human Approver Name & Role (Required to Approve)</label>
                  <input
                    placeholder="e.g., Sneha Bhosale — Export Compliance Lead"
                    value={pendingRuleChange.approverName}
                    onChange={(e) =>
                      setPendingRuleChange((prev) => ({ ...prev, approverName: e.target.value }))
                    }
                  />
                </div>

                <button
                  className="btn btn-primary"
                  disabled={!pendingRuleChange.approverName.trim()}
                  onClick={handleApproveRuleChange}
                  style={{
                    opacity: pendingRuleChange.approverName.trim() ? 1 : 0.45,
                    cursor: pendingRuleChange.approverName.trim() ? "pointer" : "not-allowed",
                  }}
                >
                  <UserCheck size={16} /> Approve & Publish Rule Update
                </button>
              </div>

              <div className="card">
                <div className="section-title">
                  <History size={18} color="#10b981" /> Human Rule-Approval Log & Platform Guardrails
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 14 }}>
                  {ruleApprovalLog.map((entry, idx) => (
                    <div
                      key={idx}
                      className="report-box mono"
                      style={{ marginBottom: 0, padding: "10px 14px", fontSize: "0.8rem" }}
                    >
                      <strong style={{ color: "#10b981" }}>[{entry.timestamp}]</strong> {entry.ruleId} — Approved by{" "}
                      <strong>{entry.approvedBy}</strong>
                      {"\n"}
                      {entry.summary}
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    fontSize: "0.81rem",
                    color: "#cbd5e1",
                    background: "rgba(15, 23, 42, 0.7)",
                    border: "1px solid var(--border)",
                    borderRadius: 10,
                    padding: 12,
                    lineHeight: 1.55,
                  }}
                >
                  <div>
                    • <strong>Carbon Accounting Definition:</strong> Carbon accounting is measuring greenhouse gas emissions of an organisation or product.
                  </div>
                  <div style={{ marginTop: 4 }}>
                    • <strong>Fixed Formulas Only:</strong> All emissions, SEFA benchmarks, and scores are computed with fixed formulas—never generative AI.
                  </div>
                  <div style={{ marginTop: 4 }}>
                    • <strong>Key Statutory Deadline:</strong> <strong>30 September 2027</strong> for the EU importer&apos;s 2026 annual CBAM declaration.
                  </div>
                  <div style={{ marginTop: 4 }}>
                    • <strong>Green Lending & SEBI Disclosures:</strong> A better score may help get lower interest; the lender decides. Get legal advice on whether your score counts as an ESG rating that needs SEBI registration.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PLACEHOLDER PANEL FOR THE FINAL REMAINING TAB (AI ADVICE) */}
        {activeTab === "ai_advice" && (
          <div className="card" style={{ padding: 28 }}>
            <div className="section-title" style={{ fontSize: "1.1rem" }}>
              {activeTabObj && <activeTabObj.icon size={20} color="#10b981" />}
              <span>{activeTabObj?.label}</span>
              <span className="pill pill-amber" style={{ marginLeft: "auto" }}>
                Ready to Build
              </span>
            </div>
            <p style={{ color: "#94a3b8", fontSize: "0.92rem", marginTop: 8 }}>
              Connected to <strong>{form.factory_name}</strong> ({result?.product || form.product_code}).
              Tell me what exact sections, data, or features you want in <strong>AI Advice</strong> and we will finish the final tab!
            </p>
          </div>
        )}
      </main>
    </div>
  );
}