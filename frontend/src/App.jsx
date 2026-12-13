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
  Search,
  Menu,
  X,
  Sun,
  Moon,
  Globe,
  MapPin,
} from "lucide-react";
import {
  EmissionsBreakdownChart,
  ComplianceAlertsCard,
  CopilotDrawer,
  generateCopilotReply,
} from "./components/CbamChartsAndCopilot";
import { LANGUAGES, getT } from "./i18n";
import { COUNTRY_LIST, getCountryConfig, formatMoney } from "./jurisdictions";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const TABS = [
  { id: "home", icon: Home },
  { id: "overall_status", icon: LayoutDashboard },
  { id: "calculations", icon: Calculator },
  { id: "ai_advice", icon: Bot, isAi: true },
  { id: "proof_vault", icon: FolderLock },
  { id: "green_finance", icon: Landmark },
  { id: "cbam_journey", icon: Milestone },
  { id: "rules", icon: Scale },
];

const PRODUCT_PARAMS = {
  steel_hrc: {
    name: "Hot-Rolled Steel Coils (CN 7208)",
    sector: "Iron & Steel",
    india_default_base: 4.28,
    uk_default_see: 2.45,
    eu_benchmark_col_b: 1.37,
    process_bm_col_a: 0.132,
    precursor_bm_col_a: 1.288,
    precursor_ef: 1.85,
    indirect_included_eu: false,
    uk_rate_gbp: 9.69,
    est_price_gbp_per_tonne: 620,
  },
  steel_fasteners: {
    name: "Steel Fasteners & Screws (CN 7318)",
    sector: "Iron & Steel",
    india_default_base: 2.95,
    uk_default_see: 2.6,
    eu_benchmark_col_b: 1.48,
    process_bm_col_a: 0.195,
    precursor_bm_col_a: 1.24,
    precursor_ef: 1.62,
    indirect_included_eu: false,
    uk_rate_gbp: 9.69,
    est_price_gbp_per_tonne: 1150,
  },
  aluminium_ext: {
    name: "Aluminium Extrusions (CN 7604)",
    sector: "Aluminium",
    india_default_base: 3.44,
    uk_default_see: 6.8,
    eu_benchmark_col_b: 1.48,
    process_bm_col_a: 0.21,
    precursor_bm_col_a: 1.39,
    precursor_ef: 2.15,
    indirect_included_eu: false,
    uk_rate_gbp: 9.79,
    est_price_gbp_per_tonne: 2350,
  },
  cement_portland: {
    name: "Portland Cement Clinker (CN 2523)",
    sector: "Cement",
    india_default_base: 0.85,
    uk_default_see: 1.375,
    eu_benchmark_col_b: 0.69,
    process_bm_col_a: 0.69,
    precursor_bm_col_a: 0.0,
    precursor_ef: 0.0,
    indirect_included_eu: true,
    uk_rate_gbp: 8.78,
    est_price_gbp_per_tonne: 95,
  },
};

const EU_QUARTER_PRICES = {
  Q1_2026: 75.36,
  Q2_2026: 75.28,
  Q3_2026: 82.32,
  Q4_2026_EST: 85.84,
};

const SAMPLE_PRESETS = {
  pune_steel: {
    factory_name: "Chakan Precision Steels Pvt. Ltd., Pune",
    product_code: "steel_hrc",
    quarter: "Q3_2026",
    export_tonnes: 1200,
    eu_buyer_annual_cbam_tonnes: 4500,
    buyer_annual_value_gbp: 820000,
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
    buyer_annual_value_gbp: 1550000,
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
    buyer_annual_value_gbp: 34000,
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

// Deterministic local mirror of backend/main.py used only while backend wakes up or redeploys
function computeLocalMultiCountry(form, countryCode) {
  const jur = getCountryConfig(countryCode);
  const cfg = PRODUCT_PARAMS[form.product_code] || PRODUCT_PARAMS.steel_hrc;
  const code = jur.code;

  const totalProd = Math.max(1, Number(form.total_production_tonnes) || 1);
  const coalShifted = form.coal_tonnes * (form.coal_to_gas_pct / 100);
  const effCoal = form.coal_tonnes - coalShifted;
  const effGas = form.natural_gas_1000m3 + coalShifted * 1.18;
  const directFuelCo2 = effCoal * 2.42 + effGas * 1.95 + form.diesel_kl * 2.68;

  const scrapFactor = 1 - (form.scrap_increase_pct / 100) * 0.78;
  const precursorCo2 = form.precursor_tonnes * cfg.precursor_ef * scrapFactor;

  const baselineIndirectCo2 = form.electricity_mwh * 0.716;
  const effGridMwh = form.electricity_mwh * (1 - form.solar_share_pct / 100);
  const indirectCo2 = effGridMwh * 0.716;
  const plantScope2Saved = baselineIndirectCo2 - indirectCo2;

  const directSee = (directFuelCo2 + precursorCo2) / totalProd;
  const indirectSee = indirectCo2 / totalProd;

  const indirectCounted =
    code === "EU" || code === "EEA_NO_IS"
      ? cfg.indirect_included_eu
      : code === "TW";

  const cbamSee = directSee + (indirectCounted ? indirectSee : 0);

  let unitPriceLocal = EU_QUARTER_PRICES[form.quarter] || 82.32;
  let sefaActual = 0;
  let sefaDefault = 0;
  let defaultSee = cfg.india_default_base * jur.defaultMarkup;

  if (code === "EU" || code === "EEA_NO_IS") {
    if (code === "EEA_NO_IS" && ["Q1_2026", "Q2_2026", "Q3_2026"].includes(form.quarter)) {
      unitPriceLocal = EU_QUARTER_PRICES.Q4_2026_EST;
    }
    if (form.precursor_tonnes > 0) {
      const ratio = Math.min(1.05, form.precursor_tonnes / totalProd);
      sefaActual = jur.cbamFactor * (cfg.process_bm_col_a + ratio * cfg.precursor_bm_col_a);
    } else {
      sefaActual = jur.cbamFactor * cfg.eu_benchmark_col_b;
    }
    sefaDefault = jur.cbamFactor * cfg.eu_benchmark_col_b;
  } else if (code === "UK") {
    unitPriceLocal = cfg.uk_rate_gbp;
    sefaActual = 0;
    sefaDefault = 0;
    defaultSee = cfg.uk_default_see;
  } else if (code === "AU") {
    unitPriceLocal = 38.0;
    sefaActual = jur.cbamFactor * cfg.eu_benchmark_col_b;
    sefaDefault = jur.cbamFactor * cfg.eu_benchmark_col_b;
  } else {
    unitPriceLocal = 300.0;
    sefaActual = jur.cbamFactor * cfg.eu_benchmark_col_b;
    sefaDefault = jur.cbamFactor * cfg.eu_benchmark_col_b;
  }

  const effBuyerTonnes = Math.max(form.eu_buyer_annual_cbam_tonnes, form.export_tonnes);
  const estShipGbp = form.export_tonnes * cfg.est_price_gbp_per_tonne;
  const effBuyerGbp = Math.max(form.buyer_annual_value_gbp || 0, estShipGbp);

  const isExempt =
    jur.thresholdType === "value_gbp"
      ? effBuyerGbp < jur.thresholdValue
      : effBuyerTonnes <= jur.thresholdValue;

  const actualUnits = isExempt ? 0 : Math.max(0, cbamSee - sefaActual) * form.export_tonnes;
  const defaultUnits = isExempt ? 0 : Math.max(0, defaultSee - sefaDefault) * form.export_tonnes;

  const actualCost = actualUnits * unitPriceLocal;
  const defaultCost = defaultUnits * unitPriceLocal;
  const savingsLocal = Math.max(0, defaultCost - actualCost);
  const savingsInrLakhs = (savingsLocal * jur.fxToInr) / 100000;

  const noSolarIndirectSee = baselineIndirectCo2 / totalProd;
  const noSolarSee = directSee + (indirectCounted ? noSolarIndirectSee : 0);
  const noSolarUnits = isExempt ? 0 : Math.max(0, noSolarSee - sefaActual) * form.export_tonnes;
  const solarTaxSaved = Math.max(0, (noSolarUnits - actualUnits) * unitPriceLocal);

  return {
    country_code: code,
    jurisdiction: {
      code,
      name: jur.name.en,
      short_name: jur.shortName.en,
      legal_status: jur.statusBadge.en,
      is_modeling_only: jur.isModelingOnly,
      currency_code: jur.currencyCode,
      currency_symbol: jur.currencySymbol,
      fx_to_inr: jur.fxToInr,
      unit_price_local: unitPriceLocal,
      filing_deadline: jur.deadline.en,
      authority: jur.authority.en,
      instrument_label: code === "UK" ? "chargeable tCO₂e" : "CBAM certificates",
      threshold_type: jur.thresholdType,
      threshold_value: jur.thresholdValue,
      threshold_metric_value: jur.thresholdType === "value_gbp" ? Math.round(effBuyerGbp) : Math.round(effBuyerTonnes),
      cbam_factor: jur.cbamFactor,
      default_markup_pct: Math.round((jur.defaultMarkup - 1) * 100),
      pricing_model: jur.pricingModel,
    },
    factory_name: form.factory_name,
    product: cfg.name,
    sector: cfg.sector,
    quarter: form.quarter,
    verification_status: jur.isModelingOnly
      ? "PLANNING ESTIMATE (Proposed / Pilot Framework)"
      : `UNVERIFIED ESTIMATE (Pending Accredited Verifier for ${jur.shortName.en} CBAM)`,
    certificate_price_eur: unitPriceLocal,
    is_exempt_under_50t: isExempt,
    eu_buyer_annual_cbam_tonnes: effBuyerTonnes,
    buyer_annual_value_gbp: Math.round(effBuyerGbp),
    indirect_emissions_counted: indirectCounted,
    intensity_per_tonne: {
      actual_see: Number(cbamSee.toFixed(3)),
      direct_see: Number(directSee.toFixed(3)),
      indirect_see: Number(indirectSee.toFixed(3)),
      total_plant_footprint_see: Number((directSee + indirectSee).toFixed(3)),
      eu_default_with_10pct_markup: Number(defaultSee.toFixed(3)),
      sefa_actual_col_a_2026: Number(sefaActual.toFixed(3)),
      sefa_default_col_b_2026: Number(sefaDefault.toFixed(3)),
    },
    solar_impact: {
      cbam_tax_saved_eur: Number(solarTaxSaved.toFixed(2)),
      cbam_tax_saved_local: Number(solarTaxSaved.toFixed(2)),
      plant_scope2_co2_saved_tonnes: Number(plantScope2Saved.toFixed(2)),
    },
    financial_impact: {
      actual_certificates: Number(actualUnits.toFixed(2)),
      default_certificates: Number(defaultUnits.toFixed(2)),
      actual_liability_eur: Number(actualCost.toFixed(2)),
      default_liability_eur: Number(defaultCost.toFixed(2)),
      net_savings_eur: Number(savingsLocal.toFixed(2)),
      actual_liability_local: Number(actualCost.toFixed(2)),
      default_liability_local: Number(defaultCost.toFixed(2)),
      net_savings_local: Number(savingsLocal.toFixed(2)),
      net_savings_inr_lakhs: Number(savingsInrLakhs.toFixed(2)),
    },
  };
}

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("carbonsetu_theme") || "light");
  const [lang, setLang] = useState(() => localStorage.getItem("carbonsetu_lang") || "en");
  const [countryCode, setCountryCode] = useState(
    () => localStorage.getItem("carbonsetu_country") || "EU"
  );

  const isDark = theme === "dark";
  const t = getT(lang);
  const country = getCountryConfig(countryCode);
  const countryName = country.name[lang] || country.name.en;
  const countryShort = country.shortName[lang] || country.shortName.en;
  const countryDeadline = country.deadline[lang] || country.deadline.en;
  const countryDeadlineFull = country.deadlineFull[lang] || country.deadlineFull.en;
  const countryStatusBadge = country.statusBadge[lang] || country.statusBadge.en;
  const countryAuthority = country.authority[lang] || country.authority.en;

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("carbonsetu_theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("carbonsetu_lang", lang);
    setCopilotMessages((prev) =>
      prev.length === 1 && prev[0].isInitial
        ? [{ role: "ai", text: getT(lang).copilot.initialGreeting, isInitial: true }]
        : prev
    );
  }, [lang]);

  useEffect(() => {
    localStorage.setItem("carbonsetu_country", countryCode);
  }, [countryCode]);

  const [activeTab, setActiveTab] = useState("home");
  const [form, setForm] = useState(SAMPLE_PRESETS.pune_steel);
  const [result, setResult] = useState(() =>
    computeLocalMultiCountry(SAMPLE_PRESETS.pune_steel, localStorage.getItem("carbonsetu_country") || "EU")
  );
  const [backendOnline, setBackendOnline] = useState(true);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [uploadNote, setUploadNote] = useState("");

  // Layout & Copilot state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const [vaultFilter, setVaultFilter] = useState("all");
  const [copilotMessages, setCopilotMessages] = useState(() => [
    {
      role: "ai",
      text: getT(localStorage.getItem("carbonsetu_lang") || "en").copilot.initialGreeting,
      isInitial: true,
    },
  ]);

  // Shared document readiness checklist
  const [docs, setDocs] = useState({
    utility_bills: true,
    production_logs: true,
    precursor_mill_certs: false,
    monitoring_methodology: false,
    accredited_verifier_signoff: false,
    importer_50t_confirmation: false,
  });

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

  // Green Finance state
  const [lenderName, setLenderName] = useState("SIDBI / Green MSME Working Capital Desk");
  const [facilityPurpose, setFacilityPurpose] = useState(
    "Captive Solar PPA + Electric Induction / Scrap Sorting Upgrade"
  );
  const [requestedCapexInrLakhs, setRequestedCapexInrLakhs] = useState(145);
  const [bankConsentGranted, setBankConsentGranted] = useState(false);
  const [shareIncludeReadinessScore, setShareIncludeReadinessScore] = useState(false);
  const [bankShareLog, setBankShareLog] = useState([]);

  // CBAM Journey state
  const [journeyUnderstood, setJourneyUnderstood] = useState(true);
  const [journeyReportShared, setJourneyReportShared] = useState(false);
  const [selectedJourneyStage, setSelectedJourneyStage] = useState("understand");

  // Per-country human-approved rule updates
  const [customRuleUpdates, setCustomRuleUpdates] = useState({});
  const [pendingRuleChange, setPendingRuleChange] = useState({
    targetRuleId: "EU-01",
    proposedText:
      "Verified latest official tariff / certificate price schedule published by destination customs authority.",
    officialSource: "Official Government Gazette / Customs Portal",
    checkedDate: "2026-12-13",
    approverName: "",
  });
  const [ruleApprovalLog, setRuleApprovalLog] = useState([
    {
      timestamp: "2026-12-13 16:00 IST",
      ruleId: "EU / UK / EEA / AU / TW",
      summary: "Verified global CBAM rules against EUR-Lex, HMRC Finance Act 2026, EEA Decision 283/2026, DCCEEW & MOENV",
      approvedBy: "Compliance Lead",
    },
  ]);

  // Sync default rule target ID when switching countries
  useEffect(() => {
    const firstRuleId = country.rules?.[0]?.id || "EU-01";
    setPendingRuleChange((prev) => ({
      ...prev,
      targetRuleId: firstRuleId,
      officialSource: country.authority.en,
    }));
  }, [countryCode]);

  // Live calculation synced with FastAPI backend (+ instant deterministic fallback while Render wakes/redeploys)
  useEffect(() => {
    const localMirror = computeLocalMultiCountry(form, countryCode);
    setResult(localMirror);

    const timer = setTimeout(() => {
      fetch(`${API_BASE}/api/calculate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, country_code: countryCode }),
      })
        .then((res) => res.json())
        .then((data) => {
          setBackendOnline(true);
          if (data && data.country_code === countryCode && data.jurisdiction) {
            setResult(data);
          } else {
            setResult(localMirror);
          }
        })
        .catch(() => {
          setBackendOnline(false);
          setResult(localMirror);
        });
    }, 120);
    return () => clearTimeout(timer);
  }, [form, countryCode]);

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

  const sendCopilotMessage = (promptText) => {
    const reply = generateCopilotReply(promptText, {
      form,
      result,
      docs,
      vaultItems,
      lang,
      country,
    });
    setCopilotMessages((prev) => [
      ...prev,
      { role: "user", text: promptText },
      { role: "ai", text: reply },
    ]);
    setCopilotOpen(true);
  };

  // Currency & numeric helpers for active jurisdiction
  const currSym = result?.jurisdiction?.currency_symbol || country.currencySymbol;
  const currCode = result?.jurisdiction?.currency_code || country.currencyCode;
  const unitPriceLocal = result?.jurisdiction?.unit_price_local ?? result?.certificate_price_eur ?? 82.32;
  const actualCostLocal = result?.financial_impact?.actual_liability_local ?? result?.financial_impact?.actual_liability_eur ?? 0;
  const defaultCostLocal = result?.financial_impact?.default_liability_local ?? result?.financial_impact?.default_liability_eur ?? 0;
  const savingsLocal = result?.financial_impact?.net_savings_local ?? result?.financial_impact?.net_savings_eur ?? 0;
  const solarSavedLocal = result?.solar_impact?.cbam_tax_saved_local ?? result?.solar_impact?.cbam_tax_saved_eur ?? 0;
  const markupPct = result?.jurisdiction?.default_markup_pct ?? Math.round((country.defaultMarkup - 1) * 100);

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
      const res = await fetch(`${API_BASE}/api/upload-csv?country_code=${countryCode}`, {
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
      if (data.cbam_result?.country_code === countryCode) {
        setResult(data.cbam_result);
      }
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
    const thresholdLine =
      countryCode === "UK"
        ? `UK Buyer 12-Month Value  : GBP ${Number(result.buyer_annual_value_gbp || form.buyer_annual_value_gbp).toLocaleString()} (Threshold: GBP 50,000)`
        : `Buyer Annual CBAM Total  : ${result.eu_buyer_annual_cbam_tonnes} tonnes (Threshold: ${country.thresholdValue}t/yr)`;

    const reportText = `====================================================================
${country.name.en.toUpperCase()} — INSTALLATION COMMUNICATION REPORT
Generated by CarbonSetu Global CBAM Compliance Copilot
Legal Status: ${country.statusBadge.en}
Authority   : ${country.authority.en}
====================================================================
1. INSTALLATION & PRODUCT IDENTIFICATION
   Destination Jurisdiction : ${country.name.en}
   Installation Name        : ${result.factory_name}
   Product & CN Code        : ${result.product}
   Sector                   : ${result.sector}
   Reporting Period         : ${result.quarter}
   Verification Status      : ${result.verification_status}
   This Shipment Volume     : ${form.export_tonnes} tonnes
   ${thresholdLine}
   Exemption Verdict        : ${result.is_exempt_under_50t ? country.exemptLabel.en : country.mandatoryLabel.en}

2. SPECIFIC EMBEDDED EMISSIONS (tCO2e / tonne)
   Actual SEE (Jurisdiction Scope) : ${result.intensity_per_tonne.actual_see} tCO2e/t
   - Direct Process & Precursor    : ${result.intensity_per_tonne.direct_see} tCO2e/t
   - Indirect Electricity SEE      : ${result.intensity_per_tonne.indirect_see} tCO2e/t (${result.indirect_emissions_counted ? "Included in Scope" : "Excluded from Tax Scope"})
   Default Reference SEE           : ${result.intensity_per_tonne.eu_default_with_10pct_markup} tCO2e/t${markupPct > 0 ? ` (includes +${markupPct}% markup)` : ""}
   Free Allocation Deduction (SEFA): ${countryCode === "UK" ? "Netted directly into HMRC Sector Rate" : `${result.intensity_per_tonne.sefa_actual_col_a_2026} tCO2e/t`}

3. FINANCIAL ESTIMATE (${currCode} ${unitPriceLocal}/tCO2e)
   Chargeable Units (Actual)  : ${result.financial_impact.actual_certificates} ${result.jurisdiction?.instrument_label || "units"}
   Chargeable Units (Default) : ${result.financial_impact.default_certificates} ${result.jurisdiction?.instrument_label || "units"}
   Est. Buyer Cost (Actual)   : ${currCode} ${actualCostLocal.toLocaleString()}
   Est. Buyer Cost (Default)  : ${currCode} ${defaultCostLocal.toLocaleString()}
   EST. DEFAULT PENALTY SAVED : ${currCode} ${savingsLocal.toLocaleString()} (INR ${result.financial_impact.net_savings_inr_lakhs} Lakhs)

4. FILING DEADLINE & AUDIT READINESS
   Destination Filing Deadline: ${country.deadlineFull.en}
   [x] Fuel & power meter logs compiled for ${form.total_production_tonnes}t total output
   [${docs.precursor_mill_certs ? "x" : " "}] Precursor mill certificates logged (${form.precursor_tonnes}t input)
   [${docs.accredited_verifier_signoff ? "x" : " "}] Accredited ISO 14065 verifier sign-off
====================================================================`;

    const blob = new Blob([reportText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${countryCode}_CBAM_Estimate_${form.quarter}.txt`;
    a.click();
    setJourneyReportShared(true);
  };

  const buyerEmailDraft = result
    ? `Subject: ${country.shortName.en} CBAM Embedded Emissions Estimate — ${result.factory_name} (${result.quarter})

Dear ${country.shortName.en} Procurement & Compliance Team,

Please find our preliminary Specific Embedded Emissions (SEE) estimate for ${form.export_tonnes} tonnes of ${result.product} prepared under ${country.authority.en} (${country.statusBadge.en}).

Based on our metered fuel, power, and precursor logs, our estimated SEE in ${country.shortName.en} scope is ${result.intensity_per_tonne.actual_see} tCO2e/t compared to the applicable default value of ${result.intensity_per_tonne.eu_default_with_10pct_markup} tCO2e/t. Using our installation data instead of default values reduces estimated buyer CBAM exposure on this shipment from ${formatMoney(defaultCostLocal, currSym)} to ${formatMoney(actualCostLocal, currSym)} — saving approx. ${formatMoney(savingsLocal, currSym)} (INR ${result.financial_impact.net_savings_inr_lakhs} Lakhs).

Please confirm your ${countryCode === "UK" ? "rolling 12-month import value (£50,000 HMRC threshold)" : `cumulative annual CBAM import volume (${country.thresholdValue}t threshold)`} ahead of the ${country.deadline.en} filing deadline.

Best regards,
Export Compliance Desk | ${result.factory_name}`
    : "";

  const copyEmail = () => {
    navigator.clipboard.writeText(buyerEmailDraft);
    setCopiedEmail(true);
    setJourneyReportShared(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const activeTabMeta = t.tabs[activeTab] || t.tabs.home;

  // Step-by-step intermediate values for Calculations tab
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

  // Overall Status checklist (adapts to selected country)
  const aiT = t.overall.actionItems;
  const actionItems = [
    {
      id: "utility_bills",
      title: aiT.utility_bills.title,
      owner: aiT.utility_bills.owner,
      dueDate: aiT.utility_bills.dueDate,
      statusKey: docs.utility_bills ? "Ready" : "Overdue",
      statusLabel: docs.utility_bills ? t.overall.statusReady : t.overall.statusOverdue,
      reason: aiT.utility_bills.reason,
    },
    {
      id: "production_logs",
      title: aiT.production_logs.title,
      owner: aiT.production_logs.owner,
      dueDate: aiT.production_logs.dueDate,
      statusKey: docs.production_logs ? "Ready" : "Overdue",
      statusLabel: docs.production_logs ? t.overall.statusReady : t.overall.statusOverdue,
      reason: aiT.production_logs.reason,
    },
    {
      id: "precursor_mill_certs",
      title: aiT.precursor_mill_certs.title,
      owner: aiT.precursor_mill_certs.owner,
      dueDate: aiT.precursor_mill_certs.dueDate,
      statusKey: form.precursor_tonnes === 0 || docs.precursor_mill_certs ? "Ready" : "Needs Attention",
      statusLabel:
        form.precursor_tonnes === 0 || docs.precursor_mill_certs
          ? t.overall.statusReady
          : t.overall.statusNeedsAttention,
      reason:
        form.precursor_tonnes === 0
          ? aiT.precursor_mill_certs.reasonZero
          : `${form.precursor_tonnes}t — ${aiT.precursor_mill_certs.reason}`,
    },
    {
      id: "monitoring_methodology",
      title: `${countryShort} CBAM — ${aiT.monitoring_methodology.title}`,
      owner: aiT.monitoring_methodology.owner,
      dueDate: aiT.monitoring_methodology.dueDate,
      statusKey: docs.monitoring_methodology ? "Ready" : "Needs Attention",
      statusLabel: docs.monitoring_methodology ? t.overall.statusReady : t.overall.statusNeedsAttention,
      reason: aiT.monitoring_methodology.reason,
    },
    {
      id: "accredited_verifier_signoff",
      title: aiT.accredited_verifier_signoff.title,
      owner: aiT.accredited_verifier_signoff.owner,
      dueDate: countryDeadline,
      statusKey: result?.is_exempt_under_50t || docs.accredited_verifier_signoff ? "Ready" : "Needs Attention",
      statusLabel:
        result?.is_exempt_under_50t || docs.accredited_verifier_signoff
          ? t.overall.statusReady
          : t.overall.statusNeedsAttention,
      reason: result?.is_exempt_under_50t
        ? country.exemptLabel[lang] || country.exemptLabel.en
        : aiT.accredited_verifier_signoff.reason,
    },
    {
      id: "importer_50t_confirmation",
      title: `${countryShort} Importer Return & Threshold Confirmation (${country.thresholdTitle[lang] || country.thresholdTitle.en})`,
      owner: `${countryShort} Importer / Declarant`,
      dueDate: countryDeadline,
      statusKey: docs.importer_50t_confirmation ? "Ready" : "Needs Attention",
      statusLabel: docs.importer_50t_confirmation ? t.overall.statusReady : t.overall.statusNeedsAttention,
      reason: countryDeadlineFull,
    },
  ];

  const overdueCount = actionItems.filter((a) => a.statusKey === "Overdue").length;
  const attentionCount = actionItems.filter((a) => a.statusKey === "Needs Attention").length;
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
  if (!docs.precursor_mill_certs && form.precursor_tonnes > 0) scoreImprovements.push(t.overall.tipPrecursor);
  if (!docs.monitoring_methodology) scoreImprovements.push(t.overall.tipMethod);
  if (!docs.accredited_verifier_signoff && !result?.is_exempt_under_50t) scoreImprovements.push(t.overall.tipVerifier);
  if (!docs.importer_50t_confirmation) scoreImprovements.push(t.overall.tipImporter);
  if (progressPts < 15) scoreImprovements.push(`+${20 - progressPts} ${t.overall.tipProgress}`);

  // Green Finance Bank Report Text
  const confirmedProofs = vaultItems.filter((v) => v.status === "Confirmed by User");
  const bankReportText = result
    ? `====================================================================
GREEN FINANCE BORROWER EMISSIONS & DECARBONIZATION REPORT
Consent-Controlled Disclosure — Prepared via CarbonSetu
Target Export Jurisdiction: ${country.name.en} (${country.statusBadge.en})
====================================================================
1. BORROWER & FACILITY PROFILE
   Borrower Installation    : ${result.factory_name}
   Export Product & CN Code : ${result.product} (${result.sector})
   Destination Market       : ${country.name.en} (${country.authority.en})
   Target Lender / Desk     : ${lenderName}
   Proposed Facility Purpose: ${facilityPurpose}
   Requested CapEx Facility : INR ${requestedCapexInrLakhs} Lakhs

2. CARBON ACCOUNTING SUMMARY (FIXED-FORMULA MEASUREMENT)
   Definition               : Carbon accounting is measuring greenhouse gas emissions of an organisation or product.
   Direct Process & Precursor : ${result.intensity_per_tonne.direct_see} tCO2e/t
   Indirect Grid Power SEE  : ${result.intensity_per_tonne.indirect_see} tCO2e/t
   ${country.shortName.en} Scope SEE        : ${result.intensity_per_tonne.actual_see} tCO2e/t
   ${country.shortName.en} Default Benchmark: ${result.intensity_per_tonne.eu_default_with_10pct_markup} tCO2e/t
   Est. CBAM Penalty Avoided: ${currCode} ${savingsLocal.toLocaleString()} (INR ${result.financial_impact.net_savings_inr_lakhs} Lakhs)
   Destination Deadline     : ${country.deadlineFull.en}${
     shareIncludeReadinessScore
       ? `\n   Optional Readiness Score : ${totalReadinessScore}/100 (Fixed formula)`
       : "\n   Optional Readiness Score : Withheld by borrower consent preference"
   }

3. VERIFIED PROOF VAULT EVIDENCE (${confirmedProofs.length} USER-CONFIRMED DOCUMENTS)
${
  confirmedProofs.length > 0
    ? confirmedProofs
        .map((p) => `   - [${p.id}] ${p.category}: ${p.docName} | ${p.extractedMetric} | Confirmed: ${p.lastEditedAt}`)
        .join("\n")
    : "   - No user-confirmed documents attached yet."
}

4. DECARBONIZATION & TRANSITION REDUCTION PLAN
   - Lever 1 (Recycled Scrap Input)   : ${form.scrap_increase_pct}% increase modeled
   - Lever 2 (Coal-to-Gas Fuel Shift) : ${form.coal_to_gas_pct}% thermal kiln fuel transition modeled
   - Lever 3 (Captive / PPA Solar)    : ${form.solar_share_pct}% renewable electricity share (cuts ${result.solar_impact.plant_scope2_co2_saved_tonnes} tCO2e Scope 2)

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
    a.download = `Green_Finance_${countryCode}_Bank_Report_${form.quarter}.txt`;
    a.click();

    setBankShareLog((prev) => [
      {
        timestamp: nowStr,
        lender: `${lenderName} (${countryCode})`,
        includedScore: shareIncludeReadinessScore ? `Yes (${totalReadinessScore}/100)` : "No",
        proofCount: confirmedProofs.length,
      },
      ...prev,
    ]);
  };

  // CBAM Journey (country-adaptive)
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

  const js = t.journey.steps;
  const journeySteps = [
    {
      id: "understand",
      stepNum: 1,
      title: js.understand.title,
      subtitle: `${countryShort} · ${country.thresholdTitle[lang] || country.thresholdTitle.en}`,
      completed: journeyUnderstood,
      statusLabel: journeyUnderstood ? t.journey.completed : js.understand.pendingLabel,
      summary: js.understand.summary,
      liveSnapshot: `${countryName} · ${countryStatusBadge} · ${
        result?.is_exempt_under_50t
          ? country.exemptLabel[lang] || country.exemptLabel.en
          : country.mandatoryLabel[lang] || country.mandatoryLabel.en
      }`,
      targetTab: "rules",
      targetTabLabel: js.understand.targetTabLabel,
      toggleComplete: () => setJourneyUnderstood((v) => !v),
    },
    {
      id: "collect",
      stepNum: 2,
      title: js.collect.title,
      subtitle: js.collect.subtitle,
      completed: collectDone,
      statusLabel: collectDone ? t.journey.completed : js.collect.pendingLabel,
      summary: js.collect.summary,
      liveSnapshot: `${confirmedProofs.length}/${vaultItems.length} Proof Vault docs confirmed · Precursors: ${
        form.precursor_tonnes === 0 || docs.precursor_mill_certs ? "Ready" : "Missing"
      }`,
      targetTab: "proof_vault",
      targetTabLabel: js.collect.targetTabLabel,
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
      title: js.calculate.title,
      subtitle: `${countryShort} (${currCode})`,
      completed: calculateDone,
      statusLabel: calculateDone ? t.journey.completed : js.calculate.pendingLabel,
      summary: js.calculate.summary,
      liveSnapshot: result
        ? `Actual SEE: ${result.intensity_per_tonne.actual_see} tCO2e/t vs. Default ${result.intensity_per_tonne.eu_default_with_10pct_markup} tCO2e/t · Tax: ${formatMoney(actualCostLocal, currSym)} · Saves: ${formatMoney(savingsLocal, currSym)} (₹${result.financial_impact.net_savings_inr_lakhs} L)`
        : "...",
      targetTab: "calculations",
      targetTabLabel: js.calculate.targetTabLabel,
      toggleComplete: null,
    },
    {
      id: "report",
      stepNum: 4,
      title: js.report.title,
      subtitle: `${countryDeadline}`,
      completed: reportDone,
      statusLabel: reportDone ? t.journey.completed : js.report.pendingLabel,
      summary: `${js.report.summary} (${countryDeadlineFull})`,
      liveSnapshot: `${countryShort} Report Shared: ${journeyReportShared ? "Yes" : "No"} · Verifier: ${
        docs.accredited_verifier_signoff ? "Signed" : "Pending"
      } · Deadline: ${countryDeadline}`,
      targetTab: "overall_status",
      targetTabLabel: js.report.targetTabLabel,
      toggleComplete: () => setJourneyReportShared((v) => !v),
    },
    {
      id: "reduce",
      stepNum: 5,
      title: js.reduce.title,
      subtitle: js.reduce.subtitle,
      completed: reduceDone,
      statusLabel: reduceDone ? t.journey.completed : js.reduce.pendingLabel,
      summary: js.reduce.summary,
      liveSnapshot: `${form.scrap_increase_pct}% Scrap · ${form.coal_to_gas_pct}% Coal→Gas · ${form.solar_share_pct}% Solar`,
      targetTab: "green_finance",
      targetTabLabel: js.reduce.targetTabLabel,
      toggleComplete: null,
    },
  ];

  const completedJourneyCount = journeySteps.filter((s) => s.completed).length;
  const journeyProgressPct = Math.round((completedJourneyCount / journeySteps.length) * 100);
  const currentStageObj =
    journeySteps.find((s) => s.id === selectedJourneyStage) || journeySteps[0];

  // Active country's rulebook (combining built-in country rules + any human-approved updates)
  const activeCountryRules = (country.rules || []).map((r) => {
    const update = customRuleUpdates[r.id];
    const topicText = r.topic[lang] || r.topic.en;
    const baseRuleText = r.currentRule[lang] || r.currentRule.en;
    return {
      ...r,
      topicText,
      ruleText: update ? `${baseRuleText} [Update: ${update.text}]` : baseRuleText,
      officialSource: update?.source || r.officialSource,
      lastChecked: update?.date || r.lastChecked,
      approvedBy: update?.approver || r.approvedBy,
    };
  });

  const handleApproveRuleChange = () => {
    if (!pendingRuleChange.approverName.trim()) return;
    const nowStr = new Date().toLocaleString("en-IN", { hour12: false }) + " IST";

    setCustomRuleUpdates((prev) => ({
      ...prev,
      [pendingRuleChange.targetRuleId]: {
        text: pendingRuleChange.proposedText,
        source: pendingRuleChange.officialSource,
        date: pendingRuleChange.checkedDate,
        approver: `${pendingRuleChange.approverName.trim()} (Human Approved)`,
      },
    }));

    setRuleApprovalLog((prev) => [
      {
        timestamp: nowStr,
        ruleId: `${countryCode} / ${pendingRuleChange.targetRuleId}`,
        summary: pendingRuleChange.proposedText,
        approvedBy: pendingRuleChange.approverName.trim(),
      },
      ...prev,
    ]);

    setPendingRuleChange((prev) => ({ ...prev, approverName: "" }));
  };

  // Filtered vault & rules
  const searchLower = globalSearch.trim().toLowerCase();
  const filteredVaultItems = vaultItems.filter((item) => {
    const matchesFilter =
      vaultFilter === "all" ||
      (vaultFilter === "confirmed" && item.status === "Confirmed by User") ||
      (vaultFilter === "pending" && item.status !== "Confirmed by User");
    const matchesSearch =
      !searchLower ||
      item.docName.toLowerCase().includes(searchLower) ||
      item.category.toLowerCase().includes(searchLower) ||
      item.issuer.toLowerCase().includes(searchLower) ||
      item.id.toLowerCase().includes(searchLower);
    return matchesFilter && matchesSearch;
  });

  const filteredRules = activeCountryRules.filter(
    (r) =>
      !searchLower ||
      r.id.toLowerCase().includes(searchLower) ||
      r.topicText.toLowerCase().includes(searchLower) ||
      r.ruleText.toLowerCase().includes(searchLower)
  );

  // Country-adaptive AI Advice cards
  const advisoryCards = [
    {
      id: "adv-precursor",
      priority:
        form.precursor_tonnes > 0 && !docs.precursor_mill_certs
          ? t.aiAdvice.highImpact
          : t.aiAdvice.verified,
      tone: form.precursor_tonnes > 0 && !docs.precursor_mill_certs ? "amber" : "green",
      title: `${countryShort} — ${t.aiAdvice.card1Title}`,
      detail:
        form.precursor_tonnes > 0
          ? lang === "hi"
            ? `${countryName} के लिए अपस्ट्रीम प्रीकर्सर से ${precursorCo2.toFixed(1)} tCO₂e उत्सर्जन होता है (${form.precursor_tonnes} टन)। ${countryDeadline} से पहले सप्लायर से सत्यापित SEE प्रमाणपत्र मँगाएँ।`
            : lang === "mr"
            ? `${countryName} साठी अपस्ट्रीम प्रीकर्सरमुळे ${precursorCo2.toFixed(1)} tCO₂e उत्सर्जन होते (${form.precursor_tonnes} टन). ${countryDeadline} पूर्वी पुरवठादाराकडून सत्यापित SEE प्रमाणपत्र मागवा.`
            : `For ${countryName}, upstream precursors contribute ${precursorCo2.toFixed(1)} tCO₂e (${form.precursor_tonnes} t input). Request verified SEE statements from your supplier ahead of ${countryDeadline}.`
          : t.aiAdvice.card1Zero,
      prompt: t.copilot.chips[1],
      actionLabel: t.aiAdvice.card1Btn,
    },
    {
      id: "adv-decarb",
      priority: t.aiAdvice.costLever,
      tone: "indigo",
      title: `${countryShort} — ${t.aiAdvice.card2Title}`,
      detail: result?.indirect_emissions_counted
        ? lang === "hi"
          ? `${countryName} में प्रत्यक्ष ईंधन और बिजली दोनों शामिल हैं। सोलर (${form.solar_share_pct}%) और कोयला-से-गैस (${form.coal_to_gas_pct}%) से ${formatMoney(actualCostLocal, currSym)} कर सीधे घटता है।`
          : lang === "mr"
          ? `${countryName} मध्ये थेट इंधन आणि वीज दोन्ही समाविष्ट आहेत. सौर (${form.solar_share_pct}%) व कोळसा-ते-वायू (${form.coal_to_gas_pct}%) मुळे ${formatMoney(actualCostLocal, currSym)} कर थेट कमी होतो.`
          : `Under ${countryName}, both direct fuel and indirect electricity count. Captive solar (${form.solar_share_pct}%) and coal-to-gas (${form.coal_to_gas_pct}%) directly cut your ${formatMoney(actualCostLocal, currSym)} tax exposure.`
        : lang === "hi"
        ? `${countryName} में इस उत्पाद के लिए केवल प्रत्यक्ष ईंधन और प्रीकर्सर कर दायरे में हैं। स्क्रैप (${form.scrap_increase_pct}%) या कोयला-से-गैस (${form.coal_to_gas_pct}%) कर घटाता है; सोलर (${form.solar_share_pct}%) प्लांट स्कोप 2 घटाता है।`
        : lang === "mr"
        ? `${countryName} मध्ये या उत्पादनासाठी फक्त थेट इंधन व प्रीकर्सर कर व्याप्तीत आहेत. स्क्रॅप (${form.scrap_increase_pct}%) किंवा कोळसा-ते-वायू (${form.coal_to_gas_pct}%) कर कमी करतो; सौर (${form.solar_share_pct}%) स्कोप 2 कमी करतो.`
        : `Under ${countryName} rules for ${result?.sector || "Metals"}, only direct fuel & precursor cuts reduce CBAM tax. Increasing scrap (${form.scrap_increase_pct}%) or coal-to-gas (${form.coal_to_gas_pct}%) cuts tax; solar (${form.solar_share_pct}%) cuts plant Scope 2.`,
      prompt: t.copilot.chips[2],
      actionLabel: t.aiAdvice.card2Btn,
    },
    {
      id: "adv-threshold",
      priority: result?.is_exempt_under_50t ? t.aiAdvice.exemptCheck : t.aiAdvice.filingRequired,
      tone: result?.is_exempt_under_50t ? "green" : "red",
      title: `${country.thresholdTitle[lang] || country.thresholdTitle.en} · ${countryDeadline}`,
      detail: result?.is_exempt_under_50t
        ? `${country.exemptLabel[lang] || country.exemptLabel.en} — ${countryAuthority}.`
        : lang === "hi"
        ? `${country.mandatoryLabel.hi} (${countryAuthority})। ${formatMoney(savingsLocal, currSym)} की बचत सुरक्षित रखने के लिए ${countryDeadline} से पहले सत्यापन पूरा कराएँ।`
        : lang === "mr"
        ? `${country.mandatoryLabel.mr} (${countryAuthority}). ${formatMoney(savingsLocal, currSym)} ची बचत टिकवण्यासाठी ${countryDeadline} पूर्वी पडताळणी पूर्ण करा.`
        : `${country.mandatoryLabel.en} (${countryAuthority}). Preserve ${formatMoney(savingsLocal, currSym)} in savings by completing accredited verification ahead of ${countryDeadline}.`,
      prompt: t.copilot.chips[0],
      actionLabel: t.aiAdvice.card3Btn,
    },
  ];

  const selectTab = (tabId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  const countryReminders = country.reminders[lang] || country.reminders.en;

  return (
    <div className="app-shell">
      {mobileMenuOpen && (
        <div className="backdrop" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* FIXED LEFT SIDEBAR (240px Midnight Slate) */}
      <aside className={`sidebar ${mobileMenuOpen ? "mobile-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="sidebar-logo">
            <ShieldCheck size={19} />
          </div>
          <div>
            <h1>CarbonSetu</h1>
            <p>{countryShort} · {t.brandSub}</p>
          </div>
        </div>

        <div className="sidebar-section-label">{t.workspaceLabel}</div>
        <nav className="sidebar-nav">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const tabText = t.tabs[tab.id];
            return (
              <button
                key={tab.id}
                onClick={() => selectTab(tab.id)}
                className={`nav-item ${isActive ? "active" : ""} ${tab.isAi ? "ai-tab" : ""}`}
              >
                <Icon size={16} />
                <span>{tabText?.label}</span>
                {tab.isAi && <span className="nav-badge">AI</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div style={{ color: "#94A3B8", fontWeight: 600, fontSize: 10.5, textTransform: "uppercase", letterSpacing: "0.06em" }}>
            {t.demoPresets}
          </div>
          <div className="preset-group">
            <button className="preset-btn" onClick={() => setForm(SAMPLE_PRESETS.pune_steel)}>
              {t.presetSteel}
            </button>
            <button className="preset-btn" onClick={() => setForm(SAMPLE_PRESETS.nalco_alu)}>
              {t.presetAlu}
            </button>
            <button className="preset-btn" onClick={() => setForm(SAMPLE_PRESETS.exempt_msme)}>
              {t.presetMsme}
            </button>
          </div>
          <div style={{ marginTop: 10, display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 11, color: "#94A3B8" }}>
            <span>{t.fastApiEngine}</span>
            <span style={{ color: backendOnline ? "#34D399" : "#FBBF24", fontWeight: 600 }}>
              ● {backendOnline ? t.live : "Local Engine"}
            </span>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT SHELL */}
      <div className={`main-shell ${copilotOpen ? "copilot-open" : ""}`}>
        {/* STICKY TOP HEADER BAR */}
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X size={17} /> : <Menu size={17} />}
            </button>
            <div className="search-wrap">
              <Search size={15} />
              <input
                className="search-input"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder={t.searchPlaceholder}
              />
            </div>
          </div>

          <div className="topbar-right">
            {/* LANGUAGE SWITCHER */}
            <div style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              <Globe size={15} color="var(--text-muted)" />
              <select
                className="period-select"
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                aria-label="Select Language"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            {/* COUNTRY / JURISDICTION SELECTOR — BESIDE DARK MODE */}
            <div style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              <MapPin size={15} color="var(--emerald)" />
              <select
                className="period-select"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                aria-label="Select Destination Country / Jurisdiction"
                style={{ fontWeight: 600, borderColor: "var(--emerald-border)" }}
              >
                {COUNTRY_LIST.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.badge} · {c.name[lang] || c.name.en} ({c.currencySymbol})
                  </option>
                ))}
              </select>
            </div>

            {/* DARK / LIGHT MODE TOGGLE */}
            <button
              className="btn"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDark ? <Sun size={15} color="#FBBF24" /> : <Moon size={15} />}
              <span>{isDark ? t.lightMode : t.darkMode}</span>
            </button>

            {(countryCode === "EU" || countryCode === "EEA_NO_IS") && (
              <select
                className="period-select mono"
                value={form.quarter}
                onChange={(e) => updateField("quarter", e.target.value)}
                aria-label="Reporting Period"
              >
                <option value="Q1_2026">FY 2026 · Q1 (€75.36)</option>
                <option value="Q2_2026">FY 2026 · Q2 (€75.28)</option>
                <option value="Q3_2026">FY 2026 · Q3 (€82.32)</option>
                <option value="Q4_2026_EST">FY 2026 · Q4 Est. (€85.84)</option>
              </select>
            )}

            <button className="btn btn-primary" onClick={downloadCbamReport}>
              <Download size={15} /> {countryShort} · {t.exportReport}
            </button>

            <button
              className={copilotOpen ? "btn btn-indigo" : "btn btn-indigo-soft"}
              onClick={() => setCopilotOpen((v) => !v)}
            >
              <Sparkles size={15} /> {t.askCopilot}
            </button>
          </div>
        </header>

        {/* WORKSPACE BODY */}
        <main className="workspace">
          <div className="page-header">
            <div>
              <h2 className="page-title">{activeTabMeta.label}</h2>
              <p className="page-sub">
                {form.factory_name} · <strong>{countryName}</strong> ({countryAuthority})
              </p>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <span className={country.isModelingOnly ? "pill pill-indigo" : "pill pill-green"}>
                {countryStatusBadge}
              </span>
              <span className="pill pill-slate mono">{countryDeadline}</span>
              {result && (
                <span className={result.is_exempt_under_50t ? "pill pill-green" : "pill pill-amber"}>
                  {result.is_exempt_under_50t
                    ? country.exemptLabel[lang] || country.exemptLabel.en
                    : country.mandatoryLabel[lang] || country.mandatoryLabel.en}
                </span>
              )}
            </div>
          </div>

          {country.isModelingOnly && (
            <div
              className="card"
              style={{
                borderColor: "var(--indigo-border)",
                background: "var(--indigo-bg)",
                marginBottom: 16,
                padding: "11px 16px",
                display: "flex",
                alignItems: "center",
                gap: 10,
                fontSize: 12.8,
                color: "var(--text-main)",
              }}
            >
              <Info size={16} color="var(--indigo-text)" style={{ flexShrink: 0 }} />
              <span>
                <strong>{countryName} ({countryStatusBadge}):</strong>{" "}
                {lang === "hi"
                  ? "यह देश अभी प्रस्तावित/पायलट समीक्षा चरण में है। सभी आंकड़े नवीनतम सरकारी परामर्श के आधार पर निश्चित-सूत्र योजना अनुमान हैं।"
                  : lang === "mr"
                  ? "हा देश सध्या प्रस्तावित/पायलट आढावा टप्प्यात आहे. सर्व आकडे नवीनतम शासकीय सल्लामसलतीवर आधारित निश्चित-सूत्र नियोजन अंदाज आहेत."
                  : "This jurisdiction is in proposed / pilot policy review. All calculations shown are deterministic planning estimates modeled on published government consultation parameters."}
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
                      <span>{countryShort} · {t.kpi.actualSee}</span>
                      <span className="pill pill-amber">{t.kpi.unverified}</span>
                    </div>
                    <div className="kpi-val mono">
                      {result.intensity_per_tonne.actual_see}{" "}
                      <span style={{ fontSize: 13, fontWeight: 500, color: "var(--text-muted)" }}>tCO₂e/t</span>
                    </div>
                    <div className="kpi-sub">
                      {t.kpi.direct}: <span className="mono">{result.intensity_per_tonne.direct_see}</span> · {t.kpi.indirect}:{" "}
                      <span className="mono">{result.intensity_per_tonne.indirect_see}</span> · Default
                      {markupPct > 0 ? ` (+${markupPct}%)` : ""}:{" "}
                      <span className="mono">{result.intensity_per_tonne.eu_default_with_10pct_markup}</span>
                    </div>
                  </div>

                  <div className="card">
                    <div className="kpi-label">
                      <span>{countryShort} · {t.kpi.buyerTax}</span>
                      <span className="pill pill-slate mono">
                        {formatMoney(unitPriceLocal, currSym)}/t
                      </span>
                    </div>
                    <div className="kpi-val mono">
                      {formatMoney(actualCostLocal, currSym)}
                    </div>
                    <div className="kpi-sub">
                      <span className="mono">{result.financial_impact.actual_certificates}</span>{" "}
                      {result.jurisdiction?.instrument_label || t.kpi.certificates} ·{" "}
                      {countryCode === "UK"
                        ? "UK ETS free allowance netted in HMRC rate"
                        : `SEFA: ${result.intensity_per_tonne.sefa_actual_col_a_2026} tCO₂e/t`}
                    </div>
                  </div>

                  <div className="card" style={{ borderColor: "var(--emerald-border)" }}>
                    <div className="kpi-label">
                      <span>{t.kpi.penaltySaved}</span>
                      <span className="pill pill-green">{t.kpi.vsDefault}</span>
                    </div>
                    <div className="kpi-val mono" style={{ color: "var(--emerald-text)" }}>
                      ₹{result.financial_impact.net_savings_inr_lakhs} L
                    </div>
                    <div className="kpi-sub">
                      <span className="mono">{formatMoney(savingsLocal, currSym)}</span> {t.kpi.savedVsDefault} (
                      {formatMoney(defaultCostLocal, currSym)})
                    </div>
                  </div>

                  <div className="card">
                    <div className="kpi-label">
                      <span>{country.thresholdTitle[lang] || country.thresholdTitle.en}</span>
                      <span className="pill pill-slate mono">{form.export_tonnes} {t.kpi.shipLabel}</span>
                    </div>
                    <div style={{ marginTop: 4 }}>
                      {result.is_exempt_under_50t ? (
                        <span className="pill pill-green" style={{ fontSize: 12, padding: "5px 10px" }}>
                          <CheckCircle2 size={14} /> {country.exemptLabel[lang] || country.exemptLabel.en}
                        </span>
                      ) : (
                        <span className="pill pill-red" style={{ fontSize: 12, padding: "5px 10px" }}>
                          <AlertTriangle size={14} /> {country.mandatoryLabel[lang] || country.mandatoryLabel.en}
                        </span>
                      )}
                    </div>
                    <div className="kpi-sub" style={{ marginTop: 8 }}>
                      {countryCode === "UK" ? (
                        <>
                          12-mo UK import value:{" "}
                          <strong className="mono">
                            £{Number(result.buyer_annual_value_gbp || form.buyer_annual_value_gbp).toLocaleString()}
                          </strong>
                        </>
                      ) : (
                        <>
                          {t.kpi.buyerAnnualTotal}: <strong className="mono">{result.eu_buyer_annual_cbam_tonnes} t</strong>
                        </>
                      )}{" "}
                      · {result.indirect_emissions_counted ? t.kpi.directIndirect : t.kpi.directPrecursors}
                    </div>
                  </div>
                </section>
              )}

              {/* ANALYTICS ROW (7/5 SPLIT): RECHARTS + COMPLIANCE ALERTS */}
              {result && (
                <section className="analytics-grid">
                  <EmissionsBreakdownChart
                    result={result}
                    form={form}
                    t={t}
                    isDark={isDark}
                    country={country}
                    lang={lang}
                  />
                  <ComplianceAlertsCard
                    form={form}
                    result={result}
                    docs={docs}
                    vaultItems={vaultItems}
                    onFixWithCopilot={sendCopilotMessage}
                    onNavigate={selectTab}
                    t={t}
                    country={country}
                    lang={lang}
                  />
                </section>
              )}

              {/* FACTORY INPUTS + SIMULATOR / BUYER EMAIL */}
              <section className="main-grid">
                <div className="card">
                  <div className="section-title">
                    <Factory size={17} color="#059669" /> {t.home.factoryLogs}
                  </div>

                  <div className="field">
                    <label>{t.home.installationName}</label>
                    <input
                      value={form.factory_name}
                      onChange={(e) => updateField("factory_name", e.target.value)}
                    />
                  </div>

                  <div className="field">
                    <label>{t.home.productCategory}</label>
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
                      <label>{t.home.quarter}</label>
                      <select
                        value={form.quarter}
                        onChange={(e) => updateField("quarter", e.target.value)}
                      >
                        <option value="Q1_2026">Q1 2026</option>
                        <option value="Q2_2026">Q2 2026</option>
                        <option value="Q3_2026">Q3 2026</option>
                        <option value="Q4_2026_EST">Q4 2026 / 2027 Est.</option>
                      </select>
                    </div>
                    <div className="field">
                      <label>{t.home.thisShipment}</label>
                      <input
                        className="mono"
                        type="number"
                        value={form.export_tonnes}
                        onChange={(e) => updateField("export_tonnes", Number(e.target.value))}
                      />
                    </div>
                  </div>

                  {countryCode === "UK" ? (
                    <div className="field">
                      <label>UK Buyer&apos;s Rolling 12-Month CBAM Import Value (£ GBP — £50,000 HMRC check)</label>
                      <input
                        className="mono"
                        type="number"
                        value={form.buyer_annual_value_gbp}
                        onChange={(e) =>
                          updateField("buyer_annual_value_gbp", Number(e.target.value))
                        }
                      />
                    </div>
                  ) : (
                    <div className="field">
                      <label>
                        {countryShort} · {t.home.buyerAnnualLabel} ({country.thresholdValue}t)
                      </label>
                      <input
                        className="mono"
                        type="number"
                        value={form.eu_buyer_annual_cbam_tonnes}
                        onChange={(e) =>
                          updateField("eu_buyer_annual_cbam_tonnes", Number(e.target.value))
                        }
                      />
                    </div>
                  )}

                  <div className="two-col">
                    <div className="field">
                      <label>{t.home.totalOutput}</label>
                      <input
                        className="mono"
                        type="number"
                        value={form.total_production_tonnes}
                        onChange={(e) =>
                          updateField("total_production_tonnes", Number(e.target.value))
                        }
                      />
                    </div>
                    <div className="field">
                      <label>{t.home.boughtPrecursors}</label>
                      <input
                        className="mono"
                        type="number"
                        value={form.precursor_tonnes}
                        onChange={(e) => updateField("precursor_tonnes", Number(e.target.value))}
                      />
                    </div>
                  </div>

                  <div className="two-col">
                    <div className="field">
                      <label>{t.home.coalConsumed}</label>
                      <input
                        className="mono"
                        type="number"
                        value={form.coal_tonnes}
                        onChange={(e) => updateField("coal_tonnes", Number(e.target.value))}
                      />
                    </div>
                    <div className="field">
                      <label>{t.home.natGas}</label>
                      <input
                        className="mono"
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
                      <label>{t.home.gridPower}</label>
                      <input
                        className="mono"
                        type="number"
                        value={form.electricity_mwh}
                        onChange={(e) => updateField("electricity_mwh", Number(e.target.value))}
                      />
                    </div>
                    <div className="field">
                      <label>{t.home.diesel}</label>
                      <input
                        className="mono"
                        type="number"
                        value={form.diesel_kl}
                        onChange={(e) => updateField("diesel_kl", Number(e.target.value))}
                      />
                    </div>
                  </div>

                  <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid var(--border)" }}>
                    <div className="section-title" style={{ fontSize: 13 }}>
                      <FileSpreadsheet size={15} color="#059669" /> {t.home.batchCsv}
                    </div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <label className="btn" style={{ cursor: "pointer" }}>
                        {t.home.uploadCsv}
                        <input
                          type="file"
                          accept=".csv"
                          onChange={handleCsvUpload}
                          style={{ display: "none" }}
                        />
                      </label>
                      <button className="btn" onClick={downloadSampleCsv}>
                        {t.home.sampleCsv}
                      </button>
                    </div>
                    {uploadNote && (
                      <p style={{ fontSize: 12, color: "var(--emerald-text)", marginTop: 8, fontWeight: 500 }}>
                        {uploadNote}
                      </p>
                    )}
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <div className="card">
                    <div className="section-title">
                      <Sliders size={17} color="#059669" /> {t.home.simulatorTitle} ({countryShort})
                    </div>

                    <div className="slider-box">
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                        <span>{t.home.scrapLever}</span>
                        <strong className="mono" style={{ color: "var(--emerald-text)" }}>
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
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                        <span>{t.home.coalGasLever}</span>
                        <strong className="mono" style={{ color: "var(--emerald-text)" }}>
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
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                        <span>{t.home.solarLever}</span>
                        <strong className="mono" style={{ color: "var(--text-main)" }}>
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
                            fontSize: 12,
                            color: result.indirect_emissions_counted ? "var(--emerald-text)" : "var(--text-muted)",
                          }}
                        >
                          {result.indirect_emissions_counted
                            ? `${countryShort} Scope 2 Active: ${t.chart.savesPrefix} ${formatMoney(solarSavedLocal, currSym)} CBAM tax + ${result.solar_impact.plant_scope2_co2_saved_tonnes} tCO₂e plant footprint.`
                            : `${countryShort} CBAM Tax Saved: ${formatMoney(0, currSym)} (indirect electricity excluded for this sector/country) · Plant Scope 2 Cut: ${result.solar_impact.plant_scope2_co2_saved_tonnes} tCO₂e.`}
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
                          gap: 8,
                          flexWrap: "wrap",
                        }}
                      >
                        <div className="section-title" style={{ marginBottom: 0 }}>
                          <Sparkles size={17} color="#4F46E5" /> {countryShort} · {t.home.buyerEmailTitle}
                        </div>
                        <button className="btn btn-sm" onClick={copyEmail}>
                          <Send size={13} /> {copiedEmail ? t.home.copied : t.home.copyEmail}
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
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="card" style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                <Info size={18} color="#4F46E5" style={{ flexShrink: 0, marginTop: 2 }} />
                <div style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.55 }}>
                  <strong style={{ color: "var(--text-main)" }}>{t.sections.overallWhatIs}</strong>{" "}
                  {t.overall.whatIsBody}
                </div>
              </div>

              <section className="kpi-grid">
                <div className="card">
                  <div className="kpi-label">
                    <span>{t.sections.overallStatusCard}</span>
                  </div>
                  <div style={{ marginTop: 4 }}>
                    {overallReadinessState === "Ready" && (
                      <span className="pill pill-green" style={{ fontSize: 12.5, padding: "5px 11px" }}>
                        <CheckCircle2 size={14} /> {t.overall.readyForFiling}
                      </span>
                    )}
                    {overallReadinessState === "Needs Attention" && (
                      <span className="pill pill-amber" style={{ fontSize: 12.5, padding: "5px 11px" }}>
                        <AlertTriangle size={14} /> {t.overall.needsAttention}
                      </span>
                    )}
                    {overallReadinessState === "Overdue" && (
                      <span className="pill pill-red" style={{ fontSize: 12.5, padding: "5px 11px" }}>
                        <AlertTriangle size={14} /> {t.overall.overdueItems}
                      </span>
                    )}
                  </div>
                  <div className="kpi-sub" style={{ marginTop: 8 }}>
                    {overdueCount} {t.overall.overdue} · {attentionCount} {t.overall.needingAction} ·{" "}
                    {actionItems.length - overdueCount - attentionCount} {t.overall.ready}
                  </div>
                </div>

                <div className="card">
                  <div className="kpi-label">
                    <span>{countryShort} · {t.sections.declarationDeadline}</span>
                    <span className="pill pill-amber">{t.overall.statutory}</span>
                  </div>
                  <div className="kpi-val mono" style={{ fontSize: 20, color: "var(--amber-text)" }}>
                    {countryDeadline}
                  </div>
                  <div className="kpi-sub">{countryDeadlineFull}</div>
                </div>

                <div className="card">
                  <div className="kpi-label">
                    <span>{t.sections.missingDocs}</span>
                  </div>
                  <div className="kpi-val mono">
                    {overdueCount + attentionCount}{" "}
                    <span style={{ fontSize: 13, fontWeight: 500, color: "var(--text-muted)" }}>
                      {t.overall.ofItems} {actionItems.length} {t.overall.itemsWord}
                    </span>
                  </div>
                  <div className="kpi-sub">{t.overall.toggleHint}</div>
                </div>

                <div className="card">
                  <div className="kpi-label">
                    <span>{t.sections.optionalScore}</span>
                    <button
                      className="btn btn-sm"
                      style={{ padding: "2px 8px", fontSize: 11 }}
                      onClick={() => setShowReadinessScore((v) => !v)}
                    >
                      {showReadinessScore ? t.overall.hide : t.overall.show}
                    </button>
                  </div>
                  {showReadinessScore ? (
                    <>
                      <div className="kpi-val mono" style={{ color: "var(--emerald-text)" }}>
                        {totalReadinessScore}
                        <span style={{ fontSize: 13, fontWeight: 500, color: "var(--text-muted)" }}>/100</span>
                      </div>
                      <div className="kpi-sub">{t.overall.scoreFormulaSub}</div>
                    </>
                  ) : (
                    <div className="kpi-sub" style={{ marginTop: 10 }}>
                      {t.overall.scoreHiddenHint}
                    </div>
                  )}
                </div>
              </section>

              <div className="card">
                <div className="section-title">
                  <Clock size={17} color="#D97706" /> {countryName} — {t.sections.upcomingDeadlines}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 12 }}>
                  {countryReminders.map((rem, idx) => (
                    <div key={idx} className="slider-box" style={{ marginBottom: 0 }}>
                      <div
                        style={{
                          fontSize: 11.5,
                          color: idx === 2 ? "var(--red-text)" : idx === 1 ? "var(--indigo-text)" : "var(--amber-text)",
                          fontWeight: 700,
                        }}
                      >
                        {rem.head}
                      </div>
                      <div style={{ fontSize: 12.8, marginTop: 5, color: "var(--text-secondary)" }}>
                        {rem.body}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <div className="section-title">
                  <FileWarning size={17} color="#DC2626" /> {t.sections.docChecklist}
                </div>
                <p style={{ color: "var(--text-muted)", fontSize: 12.8, marginTop: -6, marginBottom: 14 }}>
                  {t.overall.checklistHint}
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {actionItems.map((item) => {
                    const isReady = item.statusKey === "Ready";
                    const isOverdue = item.statusKey === "Overdue";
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
                            <strong style={{ fontSize: 13.5, color: "var(--text-main)" }}>{item.title}</strong>
                            <span
                              className={
                                isReady ? "pill pill-green" : isOverdue ? "pill pill-red" : "pill pill-amber"
                              }
                            >
                              {item.statusLabel}
                            </span>
                          </div>
                          <div style={{ fontSize: 12.3, color: "var(--text-muted)", marginTop: 4 }}>
                            {item.reason}
                          </div>
                          <div
                            style={{
                              display: "flex",
                              gap: 16,
                              flexWrap: "wrap",
                              fontSize: 12,
                              color: "var(--text-secondary)",
                              marginTop: 6,
                            }}
                          >
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                              <UserCheck size={13} color="#059669" />
                              <strong>{t.overall.ownerLabel}:</strong> {item.owner}
                            </span>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                              <Clock size={13} color="#D97706" />
                              <strong>{t.overall.deadlineLabel}:</strong> {item.dueDate}
                            </span>
                          </div>
                        </div>

                        <button
                          className={isReady ? "btn btn-sm" : "btn btn-primary btn-sm"}
                          onClick={() => toggleDoc(item.id)}
                          style={{ minWidth: 130 }}
                        >
                          {isReady ? t.overall.markMissing : t.overall.markReceived}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {showReadinessScore && (
                <div className="card" style={{ borderColor: "var(--emerald-border)" }}>
                  <div className="section-title">
                    <Award size={17} color="#059669" /> {t.sections.optionalScore} ({t.overall.fixedFormulaLabel}:{" "}
                    <span className="mono">{totalReadinessScore} / 100</span>)
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                      gap: 12,
                      marginBottom: 14,
                    }}
                  >
                    <div className="slider-box" style={{ marginBottom: 0 }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>{t.overall.cat1}</div>
                      <div className="mono" style={{ fontSize: 19, fontWeight: 700, color: "var(--emerald-text)", marginTop: 3 }}>
                        {dataQualityPts} / 30 {t.overall.pts}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 4 }}>
                        {t.overall.cat1Sub}
                      </div>
                    </div>

                    <div className="slider-box" style={{ marginBottom: 0 }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>{t.overall.cat2}</div>
                      <div className="mono" style={{ fontSize: 19, fontWeight: 700, color: "var(--emerald-text)", marginTop: 3 }}>
                        {intensityPts} / 30 {t.overall.pts}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 4 }}>
                        {t.overall.cat2Sub} ({actualSeeVal} vs {defaultSeeVal})
                      </div>
                    </div>

                    <div className="slider-box" style={{ marginBottom: 0 }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>{t.overall.cat3}</div>
                      <div className="mono" style={{ fontSize: 19, fontWeight: 700, color: "var(--indigo-text)", marginTop: 3 }}>
                        {progressPts} / 20 {t.overall.pts}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 4 }}>
                        {form.scrap_increase_pct}% · {form.coal_to_gas_pct}% · {form.solar_share_pct}%
                      </div>
                    </div>

                    <div className="slider-box" style={{ marginBottom: 0 }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>{t.overall.cat4}</div>
                      <div className="mono" style={{ fontSize: 19, fontWeight: 700, color: "var(--amber-text)", marginTop: 3 }}>
                        {compliancePts} / 20 {t.overall.pts}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 4 }}>
                        {t.overall.cat4Sub}
                      </div>
                    </div>
                  </div>

                  <div className="report-box mono" style={{ marginBottom: 12 }}>
                    <strong style={{ color: "var(--emerald-text)" }}>{t.overall.reasonsTitle}</strong>
                    {scoreImprovements.length > 0
                      ? scoreImprovements.map((tip, idx) => `\n${idx + 1}. ${tip}`).join("")
                      : `\n${t.overall.allSatisfied}`}
                  </div>

                  <div className="note-box">
                    <div>
                      • <strong>{t.overall.lendingNoteLabel}</strong> {t.overall.lendingNoteText}
                    </div>
                    <div style={{ marginTop: 4 }}>
                      • <strong>{t.overall.sebiNoteLabel}</strong> {t.overall.sebiNoteText}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: CALCULATIONS */}
          {activeTab === "calculations" && result && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="card">
                <div className="section-title" style={{ marginBottom: 6 }}>
                  <Calculator size={17} color="#059669" />
                  <span>{t.sections.formulaTrail} — {countryName}</span>
                  <span className="pill pill-amber" style={{ marginLeft: "auto" }}>
                    {countryAuthority}
                  </span>
                </div>
                <p style={{ color: "var(--text-muted)", fontSize: 13, margin: 0 }}>
                  {t.calc.intro}
                </p>
              </div>

              <div className="main-grid">
                <div className="card">
                  <div className="section-title">{t.calc.sec1}</div>

                  <div className="report-box mono" style={{ marginBottom: 12 }}>
                    <strong style={{ color: "var(--emerald-text)" }}>{t.calc.step1a}</strong>
                    {"\n"}({effCoal.toFixed(1)}t × 2.42) + ({effGas.toFixed(1)}k m³ × 1.95) + ({form.diesel_kl} kL × 2.68)
                    {"\n"}= <strong>{directFuelCo2.toFixed(2)} tCO₂e</strong>
                  </div>

                  <div className="report-box mono" style={{ marginBottom: 12 }}>
                    <strong style={{ color: "var(--emerald-text)" }}>{t.calc.step1b}</strong>
                    {"\n"}{form.precursor_tonnes}t × {pCfg.precursor_ef} tCO₂e/t × {scrapFactor.toFixed(3)}
                    {"\n"}= <strong>{precursorCo2.toFixed(2)} tCO₂e</strong>
                  </div>

                  <div className="report-box mono" style={{ marginBottom: 0 }}>
                    <strong style={{ color: "var(--indigo-text)" }}>{t.calc.step1c}</strong>
                    {"\n"}{form.electricity_mwh} MWh × {(1 - form.solar_share_pct / 100).toFixed(2)} × 0.716 ={" "}
                    <strong>{indirectCo2.toFixed(2)} tCO₂e</strong>
                    {"\n"}{countryShort} Rule:{" "}
                    {result.indirect_emissions_counted
                      ? "INCLUDED in chargeable SEE scope"
                      : "EXCLUDED from chargeable CBAM tax scope"}
                  </div>
                </div>

                <div className="card">
                  <div className="section-title">2. {countryShort} SEE, Benchmarks & Default Value</div>

                  <div className="report-box mono" style={{ marginBottom: 12 }}>
                    <strong style={{ color: "var(--emerald-text)" }}>{t.calc.step2a}</strong>
                    {"\n"}({directFuelCo2.toFixed(2)} + {precursorCo2.toFixed(2)}
                    {result.indirect_emissions_counted ? ` + ${indirectCo2.toFixed(2)}` : ""}) ÷ {form.total_production_tonnes}t
                    {"\n"}= <strong>{result.intensity_per_tonne.actual_see} tCO₂e/t</strong>
                  </div>

                  <div className="report-box mono" style={{ marginBottom: 12 }}>
                    <strong style={{ color: "var(--indigo-text)" }}>
                      Step 2B — Free Allocation / Baseline Adjustment ({countryShort}):
                    </strong>
                    {countryCode === "UK"
                      ? `\nUK CBAM Net Sector Rate (${formatMoney(unitPriceLocal, currSym)}/tCO₂e) already deducts UK ETS free allowances → SEFA deduction = 0.000`
                      : `\nFactor (${country.cbamFactor}) × Benchmark = ${result.intensity_per_tonne.sefa_actual_col_a_2026} tCO₂e/t`}
                  </div>

                  <div className="report-box mono" style={{ marginBottom: 0 }}>
                    <strong style={{ color: "var(--red-text)" }}>
                      Step 2C — {countryShort} Default Reference SEE:
                    </strong>
                    {countryCode === "UK"
                      ? `\nHMRC Global Default for ${result.product} = ${result.intensity_per_tonne.eu_default_with_10pct_markup} tCO₂e/t`
                      : `\nIndia Base (${pCfg.india_default_base}) × ${country.defaultMarkup.toFixed(2)} (+${markupPct}% markup) = ${result.intensity_per_tonne.eu_default_with_10pct_markup} tCO₂e/t`}
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="section-title">
                  3. {countryShort} Liability ({currCode}) & Penalty Savings (₹ Lakhs)
                </div>
                <div className="report-box mono" style={{ marginBottom: 0 }}>
                  <strong style={{ color: "var(--amber-text)" }}>
                    Step 3A — {country.thresholdTitle.en} Check:
                  </strong>
                  {"\n"}
                  {countryCode === "UK"
                    ? `Buyer 12-Month Import Value = £${Number(result.buyer_annual_value_gbp || form.buyer_annual_value_gbp).toLocaleString()} (Threshold: £50,000)`
                    : `max(${form.eu_buyer_annual_cbam_tonnes}t, ${form.export_tonnes}t) = ${result.eu_buyer_annual_cbam_tonnes}t (Threshold: ${country.thresholdValue}t)`}
                  {" → "}
                  <strong>
                    {result.is_exempt_under_50t
                      ? country.exemptLabel[lang] || country.exemptLabel.en
                      : country.mandatoryLabel[lang] || country.mandatoryLabel.en}
                  </strong>
                  {"\n\n"}
                  <strong style={{ color: "var(--emerald-text)" }}>
                    Step 3B — Actual Data Liability (@ {formatMoney(unitPriceLocal, currSym)}/tCO₂e):
                  </strong>
                  {"\n"}max(0, {result.intensity_per_tonne.actual_see} − {result.intensity_per_tonne.sefa_actual_col_a_2026}) × {form.export_tonnes}t ={" "}
                  <strong>{result.financial_impact.actual_certificates} {result.jurisdiction?.instrument_label}</strong> →{" "}
                  <strong>{formatMoney(actualCostLocal, currSym)}</strong>
                  {"\n\n"}
                  <strong style={{ color: "var(--red-text)" }}>
                    Step 3C — Default Liability & Net Penalty Saved:
                  </strong>
                  {"\n"}max(0, {result.intensity_per_tonne.eu_default_with_10pct_markup} − {result.intensity_per_tonne.sefa_default_col_b_2026}) × {form.export_tonnes}t ={" "}
                  <strong>{result.financial_impact.default_certificates} {result.jurisdiction?.instrument_label}</strong> →{" "}
                  <strong>{formatMoney(defaultCostLocal, currSym)}</strong>
                  {"\n"}{t.chart.savesPrefix}:{" "}
                  <strong>
                    {formatMoney(savingsLocal, currSym)} (₹{result.financial_impact.net_savings_inr_lakhs} L @ ₹{country.fxToInr}/{currCode})
                  </strong>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: AI ADVICE */}
          {activeTab === "ai_advice" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="card" style={{ borderColor: "var(--indigo-border)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                  <div className="section-title" style={{ marginBottom: 0 }}>
                    <Bot size={18} color="#4F46E5" />
                    <span>{t.sections.aiAdvisorTitle} — {countryName}</span>
                    <span className="pill pill-indigo">{countryShort} · {currCode}</span>
                  </div>
                  <button className="btn btn-indigo btn-sm" onClick={() => setCopilotOpen(true)}>
                    <Sparkles size={14} /> {t.sections.openCopilotBtn}
                  </button>
                </div>
                <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 8, marginBottom: 0 }}>
                  {t.aiAdvice.intro}
                </p>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 14 }}>
                {advisoryCards.map((card) => (
                  <div key={card.id} className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12 }}>
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 8 }}>
                        <strong style={{ fontSize: 14, color: "var(--text-main)" }}>{card.title}</strong>
                        <span
                          className={
                            card.tone === "green"
                              ? "pill pill-green"
                              : card.tone === "red"
                              ? "pill pill-red"
                              : card.tone === "indigo"
                              ? "pill pill-indigo"
                              : "pill pill-amber"
                          }
                        >
                          {card.priority}
                        </span>
                      </div>
                      <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: 0, lineHeight: 1.55 }}>
                        {card.detail}
                      </p>
                    </div>
                    <div>
                      <button
                        className="btn btn-indigo-soft btn-sm"
                        onClick={() => sendCopilotMessage(card.prompt)}
                      >
                        <Sparkles size={13} /> {card.actionLabel}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="card">
                <div className="section-title">
                  <Sparkles size={17} color="#4F46E5" /> {t.sections.oneClickPrompts}
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {t.copilot.chips.map((p) => (
                    <button key={p} className="btn btn-sm" onClick={() => sendCopilotMessage(p)}>
                      <Sparkles size={13} color="#4F46E5" /> {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: PROOF VAULT */}
          {activeTab === "proof_vault" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="card">
                <div className="section-title" style={{ marginBottom: 6 }}>
                  <FolderLock size={17} color="#059669" />
                  <span>{t.sections.proofVaultTitle}</span>
                  <span className="pill pill-amber" style={{ marginLeft: "auto" }}>
                    {countryShort}: {countryDeadline}
                  </span>
                </div>
                <p style={{ color: "var(--text-muted)", fontSize: 13, margin: 0 }}>
                  {t.vault.intro}
                </p>
              </div>

              <div className="card">
                <div className="section-title">
                  <Upload size={17} color="#059669" /> {t.sections.uploadBillTitle}
                </div>

                <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
                  <div className="field" style={{ minWidth: 250, marginBottom: 0 }}>
                    <label>{t.vault.categoryLabel}</label>
                    <select
                      value={vaultCategory}
                      onChange={(e) => setVaultCategory(e.target.value)}
                    >
                      <option value="Electricity Bill">{t.vault.catElectricity}</option>
                      <option value="Fuel Bill">{t.vault.catFuel}</option>
                      <option value="Renewable Energy Certificate">{t.vault.catRec}</option>
                      <option value="Precursor Mill Certificate">{t.vault.catPrecursor}</option>
                    </select>
                  </div>

                  <label className="btn btn-primary" style={{ cursor: "pointer" }}>
                    <FileCheck2 size={15} /> {t.vault.selectFileBtn}
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.csv"
                      onChange={handleVaultFileSelect}
                      style={{ display: "none" }}
                    />
                  </label>
                  {vaultFileName && (
                    <span style={{ fontSize: 12.5, color: "var(--text-muted)" }}>
                      {t.vault.selectedLabel}: <strong>{vaultFileName}</strong>
                    </span>
                  )}
                </div>

                {pendingAiRead && (
                  <div
                    className="slider-box"
                    style={{
                      marginTop: 14,
                      marginBottom: 0,
                      borderColor: "var(--amber-border)",
                      background: "var(--amber-bg)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <Eye size={16} color="var(--amber-text)" />
                      <strong style={{ color: "var(--text-main)" }}>{t.vault.stagingTitle}</strong>
                      <span className="pill pill-indigo">
                        {t.vault.ocrConfidence}: {pendingAiRead.confidence}
                      </span>
                    </div>
                    <p style={{ fontSize: 12.5, color: "var(--text-secondary)", marginTop: 6 }}>
                      <strong>{pendingAiRead.docName}</strong> ({pendingAiRead.issuer}) ·{" "}
                      <strong>{pendingAiRead.label}</strong> ={" "}
                      <span className="mono">{pendingAiRead.aiExtractedValue} {pendingAiRead.unit}</span>
                    </p>

                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginTop: 10 }}>
                      <input
                        className="mono"
                        type="number"
                        value={pendingAiRead.userConfirmedValue}
                        onChange={(e) =>
                          setPendingAiRead((prev) => ({
                            ...prev,
                            userConfirmedValue: e.target.value,
                          }))
                        }
                        style={{ maxWidth: 150, padding: "7px 10px", border: "1px solid var(--border)", borderRadius: 8, background: "var(--bg-card)", color: "var(--text-main)" }}
                      />
                      <span className="mono" style={{ fontSize: 12.5, color: "var(--text-muted)" }}>
                        {pendingAiRead.unit}
                      </span>
                      <button className="btn btn-primary btn-sm" onClick={confirmAiReading}>
                        <CheckCircle2 size={14} /> {t.vault.confirmSyncBtn}
                      </button>
                      <button className="btn btn-sm" onClick={() => setPendingAiRead(null)}>
                        {t.vault.discardBtn}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="card">
                <div className="table-toolbar">
                  <div className="section-title" style={{ marginBottom: 0 }}>
                    <FileCheck2 size={17} color="#059669" /> {t.sections.storedLedgerTitle} ({filteredVaultItems.length})
                  </div>
                  <div className="filter-tabs">
                    {[
                      { id: "all", label: t.vault.filterAll },
                      { id: "confirmed", label: t.vault.filterConfirmed },
                      { id: "pending", label: t.vault.filterPending },
                    ].map((f) => (
                      <button
                        key={f.id}
                        className={`filter-tab ${vaultFilter === f.id ? "active" : ""}`}
                        onClick={() => setVaultFilter(f.id)}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>{t.vault.thId}</th>
                        <th>{t.vault.thDoc}</th>
                        <th>{t.vault.thIssuer}</th>
                        <th>{t.vault.thReading}</th>
                        <th>{t.vault.thOcr}</th>
                        <th>{t.vault.thStatus}</th>
                        <th>{t.vault.thActions}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredVaultItems.map((item) => {
                        const isConfirmed = item.status === "Confirmed by User";
                        const isEditing = editingItemId === item.id;
                        return (
                          <tr key={item.id}>
                            <td className="mono" style={{ fontWeight: 600 }}>{item.id}</td>
                            <td>
                              <div style={{ fontWeight: 600, color: "var(--text-main)" }}>{item.docName}</div>
                              <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>{item.category}</div>
                            </td>
                            <td>
                              <div>{item.issuer}</div>
                              <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>{item.period} · {item.lastEditedAt}</div>
                            </td>
                            <td className="mono" style={{ color: "var(--emerald-text)", fontWeight: 600 }}>
                              {isEditing ? (
                                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                  <input
                                    type="number"
                                    value={editDraftValue}
                                    onChange={(e) => setEditDraftValue(e.target.value)}
                                    style={{ width: 110, padding: "5px 8px", border: "1px solid var(--border)", borderRadius: 6, background: "var(--bg-card)", color: "var(--text-main)" }}
                                  />
                                  <input
                                    type="text"
                                    value={editReason}
                                    onChange={(e) => setEditReason(e.target.value)}
                                    placeholder={t.vault.editReasonPlaceholder}
                                    style={{ width: 160, padding: "5px 8px", border: "1px solid var(--border)", borderRadius: 6, background: "var(--bg-card)", color: "var(--text-main)" }}
                                  />
                                  <div style={{ display: "flex", gap: 6 }}>
                                    <button className="btn btn-primary btn-sm" onClick={() => saveVaultItemEdit(item)}>
                                      {t.vault.btnSave}
                                    </button>
                                    <button className="btn btn-sm" onClick={() => setEditingItemId(null)}>
                                      {t.vault.btnCancel}
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                item.extractedMetric
                              )}
                            </td>
                            <td className="mono">{item.aiConfidence}</td>
                            <td>
                              <span className={isConfirmed ? "pill pill-green" : "pill pill-amber"}>
                                {isConfirmed ? t.vault.statusVerified : t.vault.statusPending}
                              </span>
                            </td>
                            <td>
                              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                                {!isConfirmed && (
                                  <button className="btn btn-primary btn-sm" onClick={() => confirmExistingItem(item)}>
                                    {t.vault.btnConfirm}
                                  </button>
                                )}
                                <button className="btn btn-sm" onClick={() => startEditingVaultItem(item)}>
                                  <Edit3 size={13} /> {t.vault.btnEdit}
                                </button>
                                <button
                                  className="btn btn-indigo-soft btn-sm"
                                  onClick={() =>
                                    sendCopilotMessage(
                                      `Audit Proof Vault item ${item.id} (${item.docName} — ${item.extractedMetric})`
                                    )
                                  }
                                >
                                  {t.vault.btnAudit}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="card">
                <div className="section-title">
                  <History size={17} color="#D97706" /> {t.sections.auditTrailTitle}
                </div>
                <p style={{ color: "var(--text-muted)", fontSize: 12.5, marginTop: -6, marginBottom: 12 }}>
                  {t.vault.auditTrailDesc}
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {editHistory.map((log, index) => (
                    <div key={index} className="report-box mono" style={{ marginBottom: 0, padding: "10px 14px" }}>
                      <strong style={{ color: "var(--indigo-text)" }}>[{log.timestamp}]</strong> {log.docId} ({log.docName}) —{" "}
                      <strong style={{ color: "var(--emerald-text)" }}>{log.action}</strong>
                      {"\n"}{log.oldVal} → <strong>{log.newVal}</strong> · {log.actor}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: GREEN FINANCE */}
          {activeTab === "green_finance" && result && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="card">
                <div className="section-title" style={{ marginBottom: 6 }}>
                  <Landmark size={17} color="#059669" />
                  <span>{t.sections.greenFinanceTitle} ({countryShort})</span>
                  <span
                    className={bankConsentGranted ? "pill pill-green" : "pill pill-red"}
                    style={{ marginLeft: "auto" }}
                  >
                    {bankConsentGranted ? t.finance.unlockedBadge : t.finance.lockedBadge}
                  </span>
                </div>
                <p style={{ color: "var(--text-muted)", fontSize: 13, margin: 0 }}>
                  {t.finance.intro}
                </p>
              </div>

              <div className="main-grid">
                <div className="card">
                  <div className="section-title">
                    <Lock size={17} color="#D97706" /> {t.sections.lenderGateTitle}
                  </div>

                  <div className="field">
                    <label>{t.finance.lenderLabel}</label>
                    <input value={lenderName} onChange={(e) => setLenderName(e.target.value)} />
                  </div>

                  <div className="field">
                    <label>{t.finance.purposeLabel}</label>
                    <input value={facilityPurpose} onChange={(e) => setFacilityPurpose(e.target.value)} />
                  </div>

                  <div className="field">
                    <label>{t.finance.capexLabel}</label>
                    <input
                      className="mono"
                      type="number"
                      value={requestedCapexInrLakhs}
                      onChange={(e) => setRequestedCapexInrLakhs(Number(e.target.value))}
                    />
                  </div>

                  <div className="slider-box" style={{ marginTop: 12 }}>
                    <label style={{ display: "flex", alignItems: "flex-start", gap: 10, cursor: "pointer", fontSize: 13 }}>
                      <input
                        type="checkbox"
                        checked={shareIncludeReadinessScore}
                        onChange={(e) => setShareIncludeReadinessScore(e.target.checked)}
                        style={{ marginTop: 3 }}
                      />
                      <span>
                        {t.finance.includeScoreLabel} (<strong className="mono">{totalReadinessScore}/100</strong>)
                      </span>
                    </label>
                  </div>

                  <div
                    className="slider-box"
                    style={{
                      borderColor: bankConsentGranted ? "var(--emerald-border)" : "var(--red-border)",
                      background: bankConsentGranted ? "var(--emerald-bg)" : "var(--red-bg)",
                      marginBottom: 14,
                    }}
                  >
                    <label style={{ display: "flex", alignItems: "flex-start", gap: 10, cursor: "pointer", fontSize: 12.8 }}>
                      <input
                        type="checkbox"
                        checked={bankConsentGranted}
                        onChange={(e) => setBankConsentGranted(e.target.checked)}
                        style={{ marginTop: 3 }}
                      />
                      <span>
                        <strong>{t.finance.consentLabel}</strong> {t.finance.consentBody}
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
                      <Share2 size={15} /> {t.finance.exportBtn}
                    </button>
                    {bankConsentGranted && (
                      <button className="btn" onClick={() => setBankConsentGranted(false)}>
                        {t.finance.revokeBtn}
                      </button>
                    )}
                  </div>

                  <div className="note-box" style={{ marginTop: 14 }}>
                    <div>
                      • <strong>{t.finance.lenderDiscretionLabel}</strong> {t.finance.lenderDiscretionText}
                    </div>
                    <div style={{ marginTop: 4 }}>
                      • <strong>{t.finance.sebiNoteLabel}</strong> {t.finance.sebiNoteText}
                    </div>
                    <div style={{ marginTop: 4 }}>
                      • <strong>{countryShort} {t.finance.timelineLabel}</strong> {countryDeadlineFull}
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <div className="card">
                    <div className="section-title">{t.sections.bankPackageTitle}</div>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(165px, 1fr))",
                        gap: 10,
                        marginBottom: 14,
                      }}
                    >
                      <div className="slider-box" style={{ marginBottom: 0 }}>
                        <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>{t.finance.kpiSee}</div>
                        <div className="mono" style={{ fontSize: 17, fontWeight: 700, color: "var(--emerald-text)", marginTop: 3 }}>
                          {result.intensity_per_tonne.actual_see} tCO₂e/t
                        </div>
                        <div style={{ fontSize: 11.5, color: "var(--text-secondary)" }}>
                          {t.chart.savesPrefix} {formatMoney(savingsLocal, currSym)} (₹{result.financial_impact.net_savings_inr_lakhs} L)
                        </div>
                      </div>

                      <div className="slider-box" style={{ marginBottom: 0 }}>
                        <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>{t.finance.kpiProofs}</div>
                        <div className="mono" style={{ fontSize: 17, fontWeight: 700, color: "var(--indigo-text)", marginTop: 3 }}>
                          {confirmedProofs.length} / {vaultItems.length} {t.finance.docsWord}
                        </div>
                        <div style={{ fontSize: 11.5, color: "var(--text-secondary)" }}>
                          {t.finance.verifiedBillsSub}
                        </div>
                      </div>

                      <div className="slider-box" style={{ marginBottom: 0 }}>
                        <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>{t.finance.kpiPlan}</div>
                        <div className="mono" style={{ fontSize: 15, fontWeight: 700, color: "var(--amber-text)", marginTop: 3 }}>
                          {form.solar_share_pct}% · {form.scrap_increase_pct}% · {form.coal_to_gas_pct}%
                        </div>
                        <div style={{ fontSize: 11.5, color: "var(--text-secondary)" }}>
                          Solar · Scrap · Coal→Gas
                        </div>
                      </div>
                    </div>

                    <div className="section-title" style={{ fontSize: 13.5, marginTop: 6 }}>
                      {bankConsentGranted ? (
                        <>
                          <Unlock size={15} color="#059669" /> {t.finance.unlockedPreview}
                        </>
                      ) : (
                        <>
                          <Lock size={15} color="#DC2626" /> {t.finance.lockedPreview}
                        </>
                      )}
                    </div>

                    {bankConsentGranted ? (
                      <div className="report-box mono" style={{ marginBottom: 0 }}>
                        {bankReportText}
                      </div>
                    ) : (
                      <div className="slider-box" style={{ marginBottom: 0, textAlign: "center", padding: "26px 16px" }}>
                        <Lock size={22} color="var(--red-text)" style={{ marginBottom: 8 }} />
                        <div style={{ fontSize: 13.5, color: "var(--text-main)", fontWeight: 600 }}>
                          {t.finance.lockedTitle}
                        </div>
                        <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginTop: 4 }}>
                          {t.finance.lockedDesc}
                        </div>
                      </div>
                    )}
                  </div>

                  {bankShareLog.length > 0 && (
                    <div className="card">
                      <div className="section-title">
                        <History size={17} color="#059669" /> {t.finance.shareLogTitle}
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {bankShareLog.map((entry, idx) => (
                          <div key={idx} className="report-box mono" style={{ marginBottom: 0, padding: "10px 14px" }}>
                            <strong style={{ color: "var(--emerald-text)" }}>[{entry.timestamp}]</strong>{" "}
                            <strong>{entry.lender}</strong> · {entry.proofCount} {t.finance.docsWord} · Score:{" "}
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
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                  <div className="section-title" style={{ marginBottom: 0 }}>
                    <Milestone size={18} color="#059669" />
                    <span>{countryShort} · {t.sections.journeyTitle} — {form.factory_name}</span>
                  </div>
                  <span className="pill pill-green mono">
                    {completedJourneyCount} {t.journey.ofWord} {journeySteps.length} {t.journey.stagesComplete} ({journeyProgressPct}%)
                  </span>
                </div>

                <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 8 }}>
                  {t.journey.intro} ({countryName}: <strong>{countryDeadline}</strong>)
                </p>

                <div style={{ marginTop: 12 }}>
                  <div className="bar-meta">
                    <span>{t.journey.progressLabel}</span>
                    <strong className="mono" style={{ color: "var(--emerald-text)" }}>
                      {journeyProgressPct}%
                    </strong>
                  </div>
                  <div className="bar-track" style={{ height: 10 }}>
                    <div
                      className="bar-fill"
                      style={{
                        width: `${journeyProgressPct}%`,
                        background: "#059669",
                      }}
                    />
                  </div>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 12 }}>
                {journeySteps.map((step) => {
                  const isSelected = selectedJourneyStage === step.id;
                  return (
                    <div
                      key={step.id}
                      onClick={() => setSelectedJourneyStage(step.id)}
                      className="card"
                      style={{
                        cursor: "pointer",
                        borderColor: isSelected ? "var(--emerald)" : step.completed ? "var(--emerald-border)" : "var(--border)",
                        background: isSelected ? "var(--emerald-bg)" : "var(--bg-card)",
                        padding: 15,
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                        <span className="mono" style={{ fontSize: 11.5, fontWeight: 700, color: step.completed ? "var(--emerald-text)" : "var(--text-muted)" }}>
                          {t.journey.stageWord} {step.stepNum} / 5
                        </span>
                        <span className={step.completed ? "pill pill-green" : "pill pill-amber"}>
                          {step.completed ? t.journey.done : t.journey.pending}
                        </span>
                      </div>

                      <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text-main)" }}>{step.title}</div>
                      <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 3 }}>{step.subtitle}</div>

                      <div style={{ marginTop: 10, fontSize: 12, color: "var(--emerald-text)", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 4 }}>
                        <span>{t.journey.viewDetails}</span>
                        <ArrowRight size={13} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                  <div className="section-title" style={{ marginBottom: 0 }}>
                    <BookOpen size={17} color="#059669" />
                    <span>
                      {t.journey.stageWord} {currentStageObj.stepNum}: {currentStageObj.title} — {currentStageObj.subtitle}
                    </span>
                  </div>
                  <span className={currentStageObj.completed ? "pill pill-green" : "pill pill-amber"}>
                    {currentStageObj.statusLabel}
                  </span>
                </div>

                <p style={{ color: "var(--text-secondary)", fontSize: 13.2, marginTop: 10, lineHeight: 1.55 }}>
                  {currentStageObj.summary}
                </p>

                <div className="report-box mono" style={{ marginTop: 10, marginBottom: 14 }}>
                  <strong style={{ color: "var(--emerald-text)" }}>
                    {t.journey.liveStatusFor} {currentStageObj.stepNum}:
                  </strong>
                  {"\n"}
                  {currentStageObj.liveSnapshot}
                </div>

                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button className="btn btn-primary" onClick={() => selectTab(currentStageObj.targetTab)}>
                    {currentStageObj.targetTabLabel} <ArrowRight size={15} />
                  </button>
                  {currentStageObj.toggleComplete && (
                    <button className="btn" onClick={currentStageObj.toggleComplete}>
                      {currentStageObj.completed ? t.journey.markIncomplete : t.journey.markComplete}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: RULES (COUNTRY-ADAPTIVE RULEBOOK) */}
          {activeTab === "rules" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                  <div className="section-title" style={{ marginBottom: 0 }}>
                    <Scale size={18} color="#059669" />
                    <span>{countryName} — {t.sections.rulesTitle}</span>
                  </div>
                  <span className={country.isModelingOnly ? "pill pill-indigo" : "pill pill-green"}>
                    {countryStatusBadge}
                  </span>
                </div>
                <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 8, marginBottom: 0 }}>
                  {t.rules.intro}
                </p>
              </div>

              <div className="card">
                <div className="section-title">
                  <CheckCircle2 size={17} color="#059669" /> {countryName} ({filteredRules.length})
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {filteredRules.map((r) => (
                    <div key={r.id} className="slider-box" style={{ marginBottom: 0 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                          <span className="mono" style={{ fontSize: 12, color: "var(--indigo-text)", fontWeight: 700 }}>
                            {r.id}
                          </span>
                          <strong style={{ fontSize: 13.8, color: "var(--text-main)" }}>
                            {r.topicText}
                          </strong>
                        </div>
                        <span className="pill pill-green">{t.rules.approved}</span>
                      </div>

                      <p style={{ fontSize: 12.8, color: "var(--text-secondary)", marginTop: 6, lineHeight: 1.55 }}>
                        {r.ruleText}
                      </p>

                      <div
                        style={{
                          display: "flex",
                          gap: 16,
                          flexWrap: "wrap",
                          fontSize: 11.8,
                          color: "var(--text-muted)",
                          marginTop: 8,
                          paddingTop: 8,
                          borderTop: "1px solid var(--border)",
                        }}
                      >
                        <span>
                          <strong>{t.rules.officialSource}:</strong>{" "}
                          <a
                            href={r.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            style={{ color: "var(--indigo-text)", textDecoration: "underline", display: "inline-flex", alignItems: "center", gap: 3 }}
                          >
                            {r.officialSource} <ExternalLink size={11} />
                          </a>
                        </span>
                        <span>
                          <strong>{t.rules.lastChecked}:</strong> {r.lastChecked}
                        </span>
                        <span>
                          <strong>{t.rules.governance}:</strong> {r.approvedBy}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="main-grid">
                <div className="card">
                  <div className="section-title">
                    <RefreshCw size={17} color="#D97706" /> {t.sections.humanApprovalTitle} ({countryShort})
                  </div>
                  <p style={{ color: "var(--text-muted)", fontSize: 12.5, marginTop: -6, marginBottom: 12 }}>
                    {t.rules.humanGateDesc}
                  </p>

                  <div className="field">
                    <label>{t.rules.ruleIdLabel}</label>
                    <select
                      value={pendingRuleChange.targetRuleId}
                      onChange={(e) =>
                        setPendingRuleChange((prev) => ({ ...prev, targetRuleId: e.target.value }))
                      }
                    >
                      {activeCountryRules.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.id} — {r.topicText}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label>{t.rules.proposedTextLabel}</label>
                    <input
                      value={pendingRuleChange.proposedText}
                      onChange={(e) =>
                        setPendingRuleChange((prev) => ({ ...prev, proposedText: e.target.value }))
                      }
                    />
                  </div>

                  <div className="two-col">
                    <div className="field">
                      <label>{t.rules.sourceCitationLabel}</label>
                      <input
                        value={pendingRuleChange.officialSource}
                        onChange={(e) =>
                          setPendingRuleChange((prev) => ({ ...prev, officialSource: e.target.value }))
                        }
                      />
                    </div>
                    <div className="field">
                      <label>{t.rules.checkedDateLabel}</label>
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
                    <label>{t.rules.approverLabel}</label>
                    <input
                      placeholder={t.rules.approverPlaceholder}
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
                    <UserCheck size={15} /> {t.rules.approveBtn}
                  </button>
                </div>

                <div className="card">
                  <div className="section-title">
                    <History size={17} color="#059669" /> {t.rules.approvalLogTitle}
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 14 }}>
                    {ruleApprovalLog.map((entry, idx) => (
                      <div key={idx} className="report-box mono" style={{ marginBottom: 0, padding: "10px 14px" }}>
                        <strong style={{ color: "var(--emerald-text)" }}>[{entry.timestamp}]</strong> {entry.ruleId} —{" "}
                        <strong>{entry.approvedBy}</strong>
                        {"\n"}
                        {entry.summary}
                      </div>
                    ))}
                  </div>

                  <div className="note-box">
                    <div>
                      • <strong>{t.rules.defLabel}</strong> {t.rules.defText}
                    </div>
                    <div style={{ marginTop: 4 }}>
                      • <strong>{t.rules.fixedLabel}</strong> {t.rules.fixedText}
                    </div>
                    <div style={{ marginTop: 4 }}>
                      • <strong>{countryShort} {t.rules.deadlineLabel}</strong> {countryDeadlineFull}
                    </div>
                    <div style={{ marginTop: 4 }}>
                      • <strong>{t.rules.disclosuresLabel}</strong> {t.rules.disclosuresText}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* RIGHT-SIDE DOCKED CBAM COPILOT DRAWER (360px) */}
      <CopilotDrawer
        open={copilotOpen}
        onClose={() => setCopilotOpen(false)}
        messages={copilotMessages}
        onSendMessage={sendCopilotMessage}
        factoryName={form.factory_name}
        t={t}
        country={country}
        lang={lang}
      />
    </div>
  );
}