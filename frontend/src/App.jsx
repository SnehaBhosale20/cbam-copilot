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
  LayoutDashboard,
  Calculator,
  Bot,
  FolderLock,
  Landmark,
  Milestone,
  Scale,
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const TABS = [
  { id: "overall_status", label: "Overall Status", icon: LayoutDashboard },
  { id: "calculations", label: "Calculations", icon: Calculator },
  { id: "ai_advice", label: "AI Advice", icon: Bot },
  { id: "proof_vault", label: "Proof Vault", icon: FolderLock },
  { id: "green_finance", label: "Green Finance", icon: Landmark },
  { id: "cbam_journey", label: "CBAM Journey", icon: Milestone },
  { id: "rules", label: "Rules", icon: Scale },
];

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

export default function App() {
  const [activeTab, setActiveTab] = useState("calculations");
  const [form, setForm] = useState(SAMPLE_PRESETS.pune_steel);
  const [result, setResult] = useState(null);
  const [backendOnline, setBackendOnline] = useState(true);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [uploadNote, setUploadNote] = useState("");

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
   50t Importer Threshold   : ${result.is_exempt_under_50t ? "MAY BE EXEMPT (EU buyer cumulative imports <= 50t/yr)" : "SUBJECT TO CBAM SURRENDER (> 50t/yr)"}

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

4. 2026 AUDIT READINESS CHECKLIST
   [x] Fuel & power meter logs compiled for ${form.total_production_tonnes}t total output
   [x] Precursor mill certificates logged (${form.precursor_tonnes}t input)
   [ ] Accredited EU/ISO 14065 verifier physical site inspection & sign-off
====================================================================`;

    const blob = new Blob([reportText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `EU_CBAM_Unverified_Estimate_${form.quarter}.txt`;
    a.click();
  };

  const buyerEmailDraft = result
    ? `Subject: Unverified 2026 EU CBAM Embedded Emissions Estimate — ${result.factory_name} (${result.quarter})

Dear EU Procurement & Compliance Team,

Please find our preliminary, unverified Specific Embedded Emissions (SEE) estimate for ${form.export_tonnes} tonnes of ${result.product} shipped in ${result.quarter} (report available for download via Export EU Buyer Report).

Based on our plant-level fuel, power, and precursor logs (currently pending accredited EU/ISO 14065 verifier sign-off), our estimated SEE is ${result.intensity_per_tonne.actual_see} tCO2e/t compared to the marked-up India default value of ${result.intensity_per_tonne.eu_default_with_10pct_markup} tCO2e/t. Once verified, using our installation data instead of default values is estimated to reduce your CBAM certificate liability on this shipment from EUR ${result.financial_impact.default_liability_eur.toLocaleString()} to EUR ${result.financial_impact.actual_liability_eur.toLocaleString()} — saving approx. EUR ${result.financial_impact.net_savings_eur.toLocaleString()} (INR ${result.financial_impact.net_savings_inr_lakhs} Lakhs).

Please confirm your cumulative annual CBAM import tonnage (50-tonne de minimis threshold check) and let us know your verifier submission timeline.

Best regards,
Export Compliance Desk | ${result.factory_name}`
    : "";

  const copyEmail = () => {
    navigator.clipboard.writeText(buyerEmailDraft);
    setCopiedEmail(true);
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

      {/* 7-TAB NAVIGATION BAR */}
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

        {/* TAB 2: CALCULATIONS (EXISTING FULL WORKSPACE) */}
        {activeTab === "calculations" && (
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
                      </button