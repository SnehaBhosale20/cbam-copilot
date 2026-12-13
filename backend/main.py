import io
import pandas as pd
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="CarbonSetu — Global CBAM Multi-Jurisdiction Compliance Copilot API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Official 2026 EU CBAM Certificate Prices (EUR / tCO2e)
QUARTERLY_PRICES_EUR = {
    "Q1_2026": 75.36,
    "Q2_2026": 75.28,
    "Q3_2026": 82.32,
    "Q4_2026_EST": 85.84,
}

# Product-level emissions & benchmark parameters
PRODUCT_CONFIG = {
    "steel_hrc": {
        "name": "Hot-Rolled Steel Coils (CN 7208)",
        "sector": "Iron & Steel",
        "india_default_base": 4.28,
        "uk_default_see": 2.45,
        "eu_benchmark_col_b_default": 1.37,
        "process_benchmark_col_a": 0.132,
        "precursor_benchmark_col_a": 1.288,
        "precursor_ef": 1.85,
        "indirect_included_eu": False,
        "uk_rate_gbp": 9.69,
        "est_price_gbp_per_tonne": 620.0,
    },
    "steel_fasteners": {
        "name": "Steel Fasteners & Screws (CN 7318)",
        "sector": "Iron & Steel",
        "india_default_base": 2.95,
        "uk_default_see": 2.60,
        "eu_benchmark_col_b_default": 1.48,
        "process_benchmark_col_a": 0.195,
        "precursor_benchmark_col_a": 1.240,
        "precursor_ef": 1.62,
        "indirect_included_eu": False,
        "uk_rate_gbp": 9.69,
        "est_price_gbp_per_tonne": 1150.0,
    },
    "aluminium_ext": {
        "name": "Aluminium Extrusions (CN 7604)",
        "sector": "Aluminium",
        "india_default_base": 3.44,
        "uk_default_see": 6.80,
        "eu_benchmark_col_b_default": 1.48,
        "process_benchmark_col_a": 0.210,
        "precursor_benchmark_col_a": 1.390,
        "precursor_ef": 2.15,
        "indirect_included_eu": False,
        "uk_rate_gbp": 9.79,
        "est_price_gbp_per_tonne": 2350.0,
    },
    "cement_portland": {
        "name": "Portland Cement Clinker (CN 2523)",
        "sector": "Cement",
        "india_default_base": 0.85,
        "uk_default_see": 1.375,
        "eu_benchmark_col_b_default": 0.69,
        "process_benchmark_col_a": 0.690,
        "precursor_benchmark_col_a": 0.0,
        "precursor_ef": 0.0,
        "indirect_included_eu": True,
        "uk_rate_gbp": 8.78,
        "est_price_gbp_per_tonne": 95.0,
    },
}

# Multi-Jurisdiction CBAM Rule Configurations
JURISDICTIONS = {
    "EU": {
        "code": "EU",
        "name": "European Union (EU CBAM)",
        "short_name": "EU",
        "legal_status": "Active Law (1 Jan 2026)",
        "is_modeling_only": False,
        "currency_code": "EUR",
        "currency_symbol": "€",
        "fx_to_inr": 107.89,
        "threshold_type": "tonnes",
        "threshold_value": 50.0,
        "threshold_label": "50t/yr cumulative mass",
        "cbam_factor": 0.975,
        "default_markup": 1.10,
        "filing_deadline": "30 September 2027",
        "authority": "European Commission (Reg. 2023/956 & 2025/2083)",
        "instrument_label": "CBAM certificates",
        "pricing_model": "eu_certificates",
    },
    "UK": {
        "code": "UK",
        "name": "United Kingdom (UK CBAM)",
        "short_name": "UK",
        "legal_status": "Enacted Law — Finance Act 2026 (Starts 1 Jan 2027)",
        "is_modeling_only": False,
        "currency_code": "GBP",
        "currency_symbol": "£",
        "fx_to_inr": 114.50,
        "threshold_type": "value_gbp",
        "threshold_value": 50000.0,
        "threshold_label": "£50,000 rolling 12-month import value",
        "cbam_factor": 0.0,
        "default_markup": 1.00,
        "filing_deadline": "31 May 2028",
        "authority": "HMRC (Finance Act 2026)",
        "instrument_label": "chargeable tCO₂e",
        "pricing_model": "uk_net_sector_tax",
    },
    "EEA_NO_IS": {
        "code": "EEA_NO_IS",
        "name": "Norway & Iceland (EEA CBAM)",
        "short_name": "Norway/Iceland",
        "legal_status": "Enacted Law — EEA Decision 283/2026 (Starts 1 Jan 2027)",
        "is_modeling_only": False,
        "currency_code": "EUR",
        "currency_symbol": "€",
        "fx_to_inr": 107.89,
        "threshold_type": "tonnes",
        "threshold_value": 50.0,
        "threshold_label": "50t/yr combined (EU + Norway + Iceland)",
        "cbam_factor": 0.950,
        "default_markup": 1.20,
        "filing_deadline": "30 September 2028",
        "authority": "Norwegian Customs / EEA Joint Committee (TIN Required)",
        "instrument_label": "CBAM certificates",
        "pricing_model": "eu_certificates",
    },
    "AU": {
        "code": "AU",
        "name": "Australia (Proposed BCA)",
        "short_name": "Australia",
        "legal_status": "Proposed — Carbon Leakage Review (Planning Estimate)",
        "is_modeling_only": True,
        "currency_code": "AUD",
        "currency_symbol": "A$",
        "fx_to_inr": 58.20,
        "threshold_type": "tonnes",
        "threshold_value": 100.0,
        "threshold_label": "100t/yr illustrative threshold (2026–27 Review)",
        "cbam_factor": 0.850,
        "default_markup": 1.15,
        "filing_deadline": "TBD (2026–27 Safeguard Review)",
        "authority": "DCCEEW Safeguard Mechanism Review",
        "instrument_label": "excess tCO₂e (modeled)",
        "pricing_model": "au_safeguard_model",
        "flat_price_local": 38.0,
    },
    "TW": {
        "code": "TW",
        "name": "Taiwan (TW-CBAM Pilot)",
        "short_name": "Taiwan",
        "legal_status": "Planned Pilot — Target 2027 (Pilot Estimate)",
        "is_modeling_only": True,
        "currency_code": "TWD",
        "currency_symbol": "NT$",
        "fx_to_inr": 2.68,
        "threshold_type": "tonnes",
        "threshold_value": 50.0,
        "threshold_label": "50t/yr pilot threshold (Steel & Cement)",
        "cbam_factor": 0.600,
        "default_markup": 1.15,
        "filing_deadline": "TBD (2027 Pilot Reporting)",
        "authority": "Taiwan Ministry of Environment (MOENV)",
        "instrument_label": "fee-adjusted tCO₂e",
        "pricing_model": "tw_carbon_fee_model",
        "flat_price_local": 300.0,
    },
}

# Standard Emission Factors (IPCC / India CEA Baseline)
EF_COAL_T = 2.42
EF_GAS_1000M3 = 1.95
EF_DIESEL_KL = 2.68
EF_INDIA_GRID_MWH = 0.716


class CalculationRequest(BaseModel):
    country_code: str = "EU"
    factory_name: str = "Chakan Precision Steels Pvt. Ltd., Pune"
    product_code: str = "steel_hrc"
    quarter: str = "Q3_2026"
    export_tonnes: float = Field(1200.0, ge=0)
    eu_buyer_annual_cbam_tonnes: float = Field(4500.0, ge=0)
    buyer_annual_value_gbp: float = Field(450000.0, ge=0)
    total_production_tonnes: float = Field(5000.0, gt=0)
    coal_tonnes: float = Field(120.0, ge=0)
    natural_gas_1000m3: float = Field(380.0, ge=0)
    diesel_kl: float = Field(45.0, ge=0)
    electricity_mwh: float = Field(1450.0, ge=0)
    precursor_tonnes: float = Field(5200.0, ge=0)
    solar_share_pct: float = Field(0.0, ge=0, le=100)
    scrap_increase_pct: float = Field(0.0, ge=0, le=80)
    coal_to_gas_pct: float = Field(0.0, ge=0, le=100)


def run_cbam_calculation(req: CalculationRequest) -> dict:
    jur = JURISDICTIONS.get(req.country_code, JURISDICTIONS["EU"])
    cfg = PRODUCT_CONFIG.get(req.product_code, PRODUCT_CONFIG["steel_hrc"])
    code = jur["code"]

    # Decarbonization fuel & precursor adjustments (fixed deterministic IPCC / CEA formulas)
    coal_shifted = req.coal_tonnes * (req.coal_to_gas_pct / 100.0)
    effective_coal = req.coal_tonnes - coal_shifted
    effective_gas = req.natural_gas_1000m3 + (coal_shifted * 1.18)

    direct_fuel_co2 = (
        effective_coal * EF_COAL_T
        + effective_gas * EF_GAS_1000M3
        + req.diesel_kl * EF_DIESEL_KL
    )

    scrap_factor = 1.0 - (req.scrap_increase_pct / 100.0) * 0.78
    precursor_co2 = req.precursor_tonnes * cfg["precursor_ef"] * scrap_factor

    baseline_indirect_co2 = req.electricity_mwh * EF_INDIA_GRID_MWH
    effective_grid_mwh = req.electricity_mwh * (1.0 - req.solar_share_pct / 100.0)
    indirect_co2 = effective_grid_mwh * EF_INDIA_GRID_MWH
    plant_scope2_co2_saved = baseline_indirect_co2 - indirect_co2

    direct_see = (direct_fuel_co2 + precursor_co2) / req.total_production_tonnes
    indirect_see = indirect_co2 / req.total_production_tonnes
    total_plant_footprint_see = direct_see + indirect_see

    # Indirect electricity inclusion rule per jurisdiction
    if code in ("EU", "EEA_NO_IS"):
        indirect_counted = cfg["indirect_included_eu"]
    elif code == "TW":
        indirect_counted = True  # Taiwan carbon fee covers Scope 1 + Scope 2 electricity
    else:
        indirect_counted = False  # UK initial 2027 scope & Australia Scope 1 Safeguard focus

    cbam_countable_see = direct_see + (indirect_see if indirect_counted else 0.0)

    # Jurisdiction-specific Carbon Price, Free Allocation Deduction (SEFA), and Default SEE
    if code in ("EU", "EEA_NO_IS"):
        unit_price_local = QUARTERLY_PRICES_EUR.get(req.quarter, 82.32)
        if code == "EEA_NO_IS" and req.quarter in ("Q1_2026", "Q2_2026", "Q3_2026"):
            # EEA CBAM starts Jan 2027 — reflect 2027 forward estimate if 2026 Q1-Q3 is picked
            unit_price_local = QUARTERLY_PRICES_EUR.get("Q4_2026_EST", 85.84)

        cbam_factor = jur["cbam_factor"]
        if req.precursor_tonnes > 0:
            effective_precursor_ratio = min(1.05, req.precursor_tonnes / req.total_production_tonnes)
            sefa_actual = cbam_factor * (
                cfg["process_benchmark_col_a"]
                + effective_precursor_ratio * cfg["precursor_benchmark_col_a"]
            )
        else:
            sefa_actual = cbam_factor * cfg["eu_benchmark_col_b_default"]

        sefa_default = cbam_factor * cfg["eu_benchmark_col_b_default"]
        default_see = cfg["india_default_base"] * jur["default_markup"]

    elif code == "UK":
        # UK CBAM uses HMRC net sector rates (already net of UK ETS free allocation)
        unit_price_local = cfg["uk_rate_gbp"]
        sefa_actual = 0.0
        sefa_default = 0.0
        default_see = cfg["uk_default_see"]

    elif code == "AU":
        # Australia proposed BCA (Safeguard Mechanism baseline differential model)
        unit_price_local = jur["flat_price_local"]
        sefa_actual = jur["cbam_factor"] * cfg["eu_benchmark_col_b_default"]
        sefa_default = jur["cbam_factor"] * cfg["eu_benchmark_col_b_default"]
        default_see = cfg["india_default_base"] * jur["default_markup"]

    else:  # TW (Taiwan Carbon Fee / TW-CBAM Pilot Model)
        unit_price_local = jur["flat_price_local"]
        sefa_actual = jur["cbam_factor"] * cfg["eu_benchmark_col_b_default"]
        sefa_default = jur["cbam_factor"] * cfg["eu_benchmark_col_b_default"]
        default_see = cfg["india_default_base"] * jur["default_markup"]

    # Threshold / De Minimis Exemption Check
    effective_buyer_annual_tonnes = max(req.eu_buyer_annual_cbam_tonnes, req.export_tonnes)
    est_shipment_value_gbp = req.export_tonnes * cfg["est_price_gbp_per_tonne"]
    effective_buyer_annual_value_gbp = max(req.buyer_annual_value_gbp, est_shipment_value_gbp)

    if jur["threshold_type"] == "value_gbp":
        is_exempt = effective_buyer_annual_value_gbp < jur["threshold_value"]
        threshold_metric_value = round(effective_buyer_annual_value_gbp, 2)
    else:
        is_exempt = effective_buyer_annual_tonnes <= jur["threshold_value"]
        threshold_metric_value = round(effective_buyer_annual_tonnes, 2)

    if is_exempt:
        actual_units = 0.0
        default_units = 0.0
    else:
        actual_units = max(0.0, cbam_countable_see - sefa_actual) * req.export_tonnes
        default_units = max(0.0, default_see - sefa_default) * req.export_tonnes

    actual_cost_local = actual_units * unit_price_local
    default_cost_local = default_units * unit_price_local
    savings_local = max(0.0, default_cost_local - actual_cost_local)
    actual_inr_lakhs = (actual_cost_local * jur["fx_to_inr"]) / 100000.0
    savings_inr_lakhs = (savings_local * jur["fx_to_inr"]) / 100000.0

    # Zero-solar baseline for solar savings attribution
    no_solar_indirect_see = baseline_indirect_co2 / req.total_production_tonnes
    no_solar_cbam_see = direct_see + (no_solar_indirect_see if indirect_counted else 0.0)
    no_solar_units = (
        0.0
        if is_exempt
        else max(0.0, no_solar_cbam_see - sefa_actual) * req.export_tonnes
    )
    solar_tax_saved_local = max(0.0, (no_solar_units - actual_units) * unit_price_local)

    verification_text = (
        "PLANNING ESTIMATE (Proposed / Pilot Framework — Subject to Final Legislation)"
        if jur["is_modeling_only"]
        else f"UNVERIFIED ESTIMATE (Pending Accredited Verifier for {jur['short_name']} CBAM)"
    )

    return {
        "country_code": code,
        "jurisdiction": {
            "code": code,
            "name": jur["name"],
            "short_name": jur["short_name"],
            "legal_status": jur["legal_status"],
            "is_modeling_only": jur["is_modeling_only"],
            "currency_code": jur["currency_code"],
            "currency_symbol": jur["currency_symbol"],
            "fx_to_inr": jur["fx_to_inr"],
            "unit_price_local": unit_price_local,
            "filing_deadline": jur["filing_deadline"],
            "authority": jur["authority"],
            "instrument_label": jur["instrument_label"],
            "threshold_type": jur["threshold_type"],
            "threshold_value": jur["threshold_value"],
            "threshold_label": jur["threshold_label"],
            "threshold_metric_value": threshold_metric_value,
            "cbam_factor": jur["cbam_factor"],
            "default_markup_pct": round((jur["default_markup"] - 1.0) * 100),
            "pricing_model": jur["pricing_model"],
        },
        "factory_name": req.factory_name,
        "product": cfg["name"],
        "sector": cfg["sector"],
        "quarter": req.quarter,
        "verification_status": verification_text,
        "certificate_price_eur": unit_price_local,
        "is_exempt_under_50t": is_exempt,
        "eu_buyer_annual_cbam_tonnes": effective_buyer_annual_tonnes,
        "buyer_annual_value_gbp": round(effective_buyer_annual_value_gbp, 2),
        "indirect_emissions_counted": indirect_counted,
        "intensity_per_tonne": {
            "actual_see": round(cbam_countable_see, 3),
            "direct_see": round(direct_see, 3),
            "indirect_see": round(indirect_see, 3),
            "total_plant_footprint_see": round(total_plant_footprint_see, 3),
            "eu_default_with_10pct_markup": round(default_see, 3),
            "sefa_actual_col_a_2026": round(sefa_actual, 3),
            "sefa_default_col_b_2026": round(sefa_default, 3),
        },
        "solar_impact": {
            "cbam_tax_saved_eur": round(solar_tax_saved_local, 2),
            "cbam_tax_saved_local": round(solar_tax_saved_local, 2),
            "plant_scope2_co2_saved_tonnes": round(plant_scope2_co2_saved, 2),
        },
        "financial_impact": {
            "actual_certificates": round(actual_units, 2),
            "default_certificates": round(default_units, 2),
            "actual_liability_eur": round(actual_cost_local, 2),
            "default_liability_eur": round(default_cost_local, 2),
            "net_savings_eur": round(savings_local, 2),
            "actual_liability_local": round(actual_cost_local, 2),
            "default_liability_local": round(default_cost_local, 2),
            "net_savings_local": round(savings_local, 2),
            "actual_liability_inr_lakhs": round(actual_inr_lakhs, 2),
            "net_savings_inr_lakhs": round(savings_inr_lakhs, 2),
        },
    }


@app.get("/")
def health():
    return {
        "status": "ok",
        "service": "CarbonSetu Global CBAM Compliance Copilot",
        "supported_countries": list(JURISDICTIONS.keys()),
    }


@app.get("/api/jurisdictions")
def list_jurisdictions():
    return {"jurisdictions": list(JURISDICTIONS.values())}


@app.post("/api/calculate")
def calculate(req: CalculationRequest):
    return run_cbam_calculation(req)


@app.post("/api/upload-csv")
async def upload_csv(file: UploadFile = File(...), country_code: str = "EU"):
    try:
        raw = await file.read()
        df = pd.read_csv(io.BytesIO(raw))
        required_cols = {
            "production_tonnes",
            "export_tonnes",
            "coal_tonnes",
            "natural_gas_1000m3",
            "diesel_kl",
            "electricity_mwh",
            "precursor_tonnes",
        }
        if not required_cols.issubset(set(df.columns)):
            raise HTTPException(
                status_code=400,
                detail=f"CSV missing required columns: {sorted(list(required_cols - set(df.columns)))}",
            )

        factory_name = (
            str(df["factory_name"].iloc[0])
            if "factory_name" in df.columns
            else "Uploaded Indian Installation"
        )
        product_code = (
            str(df["product_code"].iloc[0])
            if "product_code" in df.columns
            else "steel_hrc"
        )
        export_sum = float(df["export_tonnes"].sum())
        buyer_annual = (
            float(df["eu_buyer_annual_cbam_tonnes"].max())
            if "eu_buyer_annual_cbam_tonnes" in df.columns
            else max(export_sum, 4500.0)
        )

        agg_req = CalculationRequest(
            country_code=country_code,
            factory_name=factory_name,
            product_code=product_code,
            quarter="Q3_2026",
            export_tonnes=export_sum,
            eu_buyer_annual_cbam_tonnes=buyer_annual,
            total_production_tonnes=float(df["production_tonnes"].sum()),
            coal_tonnes=float(df["coal_tonnes"].sum()),
            natural_gas_1000m3=float(df["natural_gas_1000m3"].sum()),
            diesel_kl=float(df["diesel_kl"].sum()),
            electricity_mwh=float(df["electricity_mwh"].sum()),
            precursor_tonnes=float(df["precursor_tonnes"].sum()),
        )
        return {
            "months_parsed": len(df),
            "cbam_result": run_cbam_calculation(agg_req),
        }
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))