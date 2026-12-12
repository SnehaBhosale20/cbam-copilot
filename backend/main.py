import io
import pandas as pd
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="CarbonSetu — EU CBAM 2026 Compliance Copilot API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Official 2026 EU CBAM Certificate Prices (EUR / tCO2e) — Q4 2026 estimated ahead of Jan 2027 publication
QUARTERLY_PRICES_EUR = {
    "Q1_2026": 75.36,
    "Q2_2026": 75.28,
    "Q3_2026": 82.32,
    "Q4_2026_EST": 85.84,
}

# 2026 EU CBAM Regulatory Parameters (Reg. 2023/956, Reg. 2025/2083 & Impl. Reg. 2025/2620)
CBAM_FACTOR_2026 = 0.975          # 97.5% free allocation retained in 2026
DEFAULT_MARKUP_2026 = 1.10        # +10% penalty mark-up on India default values in 2026
EXEMPTION_TONNES = 50.0           # 50-tonne cumulative annual EU importer threshold
EUR_TO_INR = 107.89

# Column A (actual bottom-up process + precursor benchmarks) vs Column B (default-value benchmarks)
PRODUCT_CONFIG = {
    "steel_hrc": {
        "name": "Hot-Rolled Steel Coils (CN 7208)",
        "sector": "Iron & Steel",
        "india_default_base": 4.28,
        "eu_benchmark_col_b_default": 1.37,     # Column B: used ONLY when declaring default values
        "process_benchmark_col_a": 0.132,       # Column A: hot-rolling process benchmark (BM*)
        "precursor_benchmark_col_a": 1.288,     # Column A: crude steel slab/billet benchmark
        "precursor_ef": 1.85,                   # Default/supplier slab emission factor (tCO2e/t)
        "indirect_included_2026": False,
    },
    "steel_fasteners": {
        "name": "Steel Fasteners & Screws (CN 7318)",
        "sector": "Iron & Steel",
        "india_default_base": 2.95,
        "eu_benchmark_col_b_default": 1.48,     # Column B: whole-chain default benchmark
        "process_benchmark_col_a": 0.195,       # Column A: cold-heading / threading process BM*
        "precursor_benchmark_col_a": 1.240,     # Column A: steel wire rod precursor BM*
        "precursor_ef": 1.62,                   # Wire rod precursor SEE (tCO2e/t)
        "indirect_included_2026": False,
    },
    "aluminium_ext": {
        "name": "Aluminium Extrusions (CN 7604)",
        "sector": "Aluminium",
        "india_default_base": 3.44,
        "eu_benchmark_col_b_default": 1.48,     # Column B: default benchmark
        "process_benchmark_col_a": 0.210,       # Column A: extrusion process BM*
        "precursor_benchmark_col_a": 1.390,     # Column A: unwrought aluminium billet BM*
        "precursor_ef": 2.15,                   # Billet precursor SEE (tCO2e/t)
        "indirect_included_2026": False,
    },
    "cement_portland": {
        "name": "Portland Cement Clinker (CN 2523)",
        "sector": "Cement",
        "india_default_base": 0.85,
        "eu_benchmark_col_b_default": 0.69,
        "process_benchmark_col_a": 0.690,
        "precursor_benchmark_col_a": 0.0,
        "precursor_ef": 0.0,
        "indirect_included_2026": True,         # Electricity indirect emissions included for cement in 2026
    },
}

# Standard Emission Factors (IPCC / India CEA Baseline)
EF_COAL_T = 2.42              # tCO2e per tonne industrial coal
EF_GAS_1000M3 = 1.95          # tCO2e per 1,000 m3 natural gas
EF_DIESEL_KL = 2.68           # tCO2e per kL diesel
EF_INDIA_GRID_MWH = 0.716     # tCO2e per MWh (CEA grid factor)


class CalculationRequest(BaseModel):
    factory_name: str = "Chakan Precision Steels Pvt. Ltd., Pune"
    product_code: str = "steel_hrc"
    quarter: str = "Q3_2026"
    export_tonnes: float = Field(1200.0, ge=0)
    eu_buyer_annual_cbam_tonnes: float = Field(4500.0, ge=0)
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
    cfg = PRODUCT_CONFIG.get(req.product_code, PRODUCT_CONFIG["steel_hrc"])
    cert_price = QUARTERLY_PRICES_EUR.get(req.quarter, 82.32)

    # Decarbonization fuel & precursor adjustments
    coal_shifted = req.coal_tonnes * (req.coal_to_gas_pct / 100.0)
    effective_coal = req.coal_tonnes - coal_shifted
    # ~1.18 thousand m3 natural gas replaces thermal heat of 1 tonne coal
    effective_gas = req.natural_gas_1000m3 + (coal_shifted * 1.18)

    direct_fuel_co2 = (
        effective_coal * EF_COAL_T
        + effective_gas * EF_GAS_1000M3
        + req.diesel_kl * EF_DIESEL_KL
    )

    # Precursor emissions (recycled scrap reduces virgin precursor CO2 intensity)
    scrap_factor = 1.0 - (req.scrap_increase_pct / 100.0) * 0.78
    precursor_co2 = req.precursor_tonnes * cfg["precursor_ef"] * scrap_factor

    # Indirect electricity emissions (baseline vs. solar-adjusted)
    baseline_indirect_co2 = req.electricity_mwh * EF_INDIA_GRID_MWH
    effective_grid_mwh = req.electricity_mwh * (1.0 - req.solar_share_pct / 100.0)
    indirect_co2 = effective_grid_mwh * EF_INDIA_GRID_MWH
    plant_scope2_co2_saved = baseline_indirect_co2 - indirect_co2

    # Specific Embedded Emissions (SEE) per tonne of finished output
    direct_see = (direct_fuel_co2 + precursor_co2) / req.total_production_tonnes
    indirect_see = indirect_co2 / req.total_production_tonnes

    # In 2026, CBAM counts indirect electricity ONLY for covered non-metal sectors (e.g., cement)
    cbam_countable_see = direct_see + (indirect_see if cfg["indirect_included_2026"] else 0.0)
    total_plant_footprint_see = direct_see + indirect_see

    # SEFA (Specific Embedded Free Allocation) under Implementing Regulation (EU) 2025/2620:
    # 1) Actual declarations use Column A bottom-up process BM* + precursor BM* (or full-chain BM* if integrated with 0 bought precursors)
    if req.precursor_tonnes > 0:
        effective_precursor_ratio = min(1.05, req.precursor_tonnes / req.total_production_tonnes)
        sefa_actual_2026 = CBAM_FACTOR_2026 * (
            cfg["process_benchmark_col_a"]
            + effective_precursor_ratio * cfg["precursor_benchmark_col_a"]
        )
    else:
        sefa_actual_2026 = CBAM_FACTOR_2026 * cfg["eu_benchmark_col_b_default"]

    # 2) Default-value declarations use Column B whole-chain benchmark
    sefa_default_2026 = CBAM_FACTOR_2026 * cfg["eu_benchmark_col_b_default"]

    # Marked-up India default SEE (+10% penalty in 2026)
    eu_default_see = cfg["india_default_base"] * DEFAULT_MARKUP_2026

    # Cumulative EU importer 50-tonne annual de minimis check (Reg. 2025/2083 Art. 2a)
    effective_buyer_annual_tonnes = max(req.eu_buyer_annual_cbam_tonnes, req.export_tonnes)
    is_buyer_exempt = effective_buyer_annual_tonnes <= EXEMPTION_TONNES

    if is_buyer_exempt:
        actual_certs = 0.0
        default_certs = 0.0
    else:
        actual_certs = max(0.0, cbam_countable_see - sefa_actual_2026) * req.export_tonnes
        default_certs = max(0.0, eu_default_see - sefa_default_2026) * req.export_tonnes

    actual_cost_eur = actual_certs * cert_price
    default_cost_eur = default_certs * cert_price
    savings_eur = max(0.0, default_cost_eur - actual_cost_eur)
    savings_inr_lakhs = (savings_eur * EUR_TO_INR) / 100000.0

    # Calculate zero-solar baseline cost to show exact CBAM savings attributable to solar
    no_solar_indirect_see = baseline_indirect_co2 / req.total_production_tonnes
    no_solar_cbam_see = direct_see + (no_solar_indirect_see if cfg["indirect_included_2026"] else 0.0)
    no_solar_certs = (
        0.0
        if is_buyer_exempt
        else max(0.0, no_solar_cbam_see - sefa_actual_2026) * req.export_tonnes
    )
    solar_cbam_savings_eur = max(0.0, (no_solar_certs - actual_certs) * cert_price)

    return {
        "factory_name": req.factory_name,
        "product": cfg["name"],
        "sector": cfg["sector"],
        "quarter": req.quarter,
        "verification_status": "UNVERIFIED ESTIMATE (Pending Accredited EU/ISO 14065 Verifier)",
        "certificate_price_eur": cert_price,
        "is_exempt_under_50t": is_buyer_exempt,
        "eu_buyer_annual_cbam_tonnes": effective_buyer_annual_tonnes,
        "indirect_emissions_counted": cfg["indirect_included_2026"],
        "intensity_per_tonne": {
            "actual_see": round(cbam_countable_see, 3),
            "direct_see": round(direct_see, 3),
            "indirect_see": round(indirect_see, 3),
            "total_plant_footprint_see": round(total_plant_footprint_see, 3),
            "eu_default_with_10pct_markup": round(eu_default_see, 3),
            "sefa_actual_col_a_2026": round(sefa_actual_2026, 3),
            "sefa_default_col_b_2026": round(sefa_default_2026, 3),
        },
        "solar_impact": {
            "cbam_tax_saved_eur": round(solar_cbam_savings_eur, 2),
            "plant_scope2_co2_saved_tonnes": round(plant_scope2_co2_saved, 2),
        },
        "financial_impact": {
            "actual_certificates": round(actual_certs, 2),
            "default_certificates": round(default_certs, 2),
            "actual_liability_eur": round(actual_cost_eur, 2),
            "default_liability_eur": round(default_cost_eur, 2),
            "net_savings_eur": round(savings_eur, 2),
            "net_savings_inr_lakhs": round(savings_inr_lakhs, 2),
        },
    }


@app.get("/")
def health():
    return {"status": "ok", "service": "CarbonSetu EU CBAM 2026 Compliance Copilot"}


@app.post("/api/calculate")
def calculate(req: CalculationRequest):
    return run_cbam_calculation(req)


@app.post("/api/upload-csv")
async def upload_csv(file: UploadFile = File(...)):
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