from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import io

app = FastAPI(title="CarbonSetu — EU CBAM Compliance Engine")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 2026 EU CBAM Quarterly Certificate Prices (EUR / tCO2e)
CBAM_PRICES_2026 = {
    "Q1_2026": 75.36,
    "Q2_2026": 75.28,
    "Q3_2026": 82.32,
    "Q4_2026_EST": 85.84,
}
EUR_TO_INR = 107.89

SECTOR_DB = {
    "steel_hrc": {
        "name": "Hot-Rolled Steel Coils (CN 7208)",
        "sector": "Iron & Steel",
        "india_default_base": 4.280,
        "eu_benchmark": 1.370,
        "include_indirect": False,
    },
    "steel_eaf": {
        "name": "Alloy Steel Bars / EAF Route (CN 7228)",
        "sector": "Iron & Steel",
        "india_default_base": 2.600,
        "eu_benchmark": 1.530,
        "include_indirect": False,
    },
    "aluminium_ext": {
        "name": "Aluminium Extrusions & Profiles (CN 7604)",
        "sector": "Aluminium",
        "india_default_base": 8.450,
        "eu_benchmark": 1.514,
        "include_indirect": False,
    },
    "cement_portland": {
        "name": "Portland Cement Clinker (CN 2523)",
        "sector": "Cement",
        "india_default_base": 0.920,
        "eu_benchmark": 0.766,
        "include_indirect": True,
    },
}

# Standard Indian Grid & Fuel Emission Factors
EF_INDIA_GRID = 0.727
EF_COAL = 2.420
EF_NAT_GAS = 2.020
EF_DIESEL = 2.680
EF_PRECURSOR_STEEL = 1.85


class FactoryInput(BaseModel):
    factory_name: str = "Chakan Precision Steels Pvt. Ltd., Pune"
    product_code: str = "steel_hrc"
    quarter: str = "Q3_2026"
    export_tonnes: float = 1200.0
    total_production_tonnes: float = 5000.0
    coal_tonnes: float = 1800.0
    natural_gas_1000m3: float = 450.0
    diesel_kl: float = 60.0
    electricity_mwh: float = 3200.0
    precursor_tonnes: float = 1100.0
    solar_share_pct: float = 15.0
    scrap_increase_pct: float = 0.0
    coal_to_gas_pct: float = 0.0


def run_cbam_math(data: FactoryInput):
    spec = SECTOR_DB.get(data.product_code, SECTOR_DB["steel_hrc"])
    cert_price = CBAM_PRICES_2026.get(data.quarter, 82.32)
    is_exempt = data.export_tonnes <= 50.0

    effective_coal = data.coal_tonnes * (1 - data.coal_to_gas_pct / 100.0)
    added_gas = (data.coal_tonnes * (data.coal_to_gas_pct / 100.0)) * 0.75
    effective_gas = data.natural_gas_1000m3 + added_gas
    effective_precursor = data.precursor_tonnes * (1 - data.scrap_increase_pct / 100.0)

    direct_fuel_co2 = (
        effective_coal * EF_COAL
        + effective_gas * EF_NAT_GAS
        + data.diesel_kl * EF_DIESEL
    )
    precursor_co2 = effective_precursor * EF_PRECURSOR_STEEL
    total_direct_co2 = direct_fuel_co2 + precursor_co2

    grid_mwh = data.electricity_mwh * (1 - data.solar_share_pct / 100.0)
    total_indirect_co2 = grid_mwh * EF_INDIA_GRID

    see_direct = total_direct_co2 / max(data.total_production_tonnes, 1)
    see_indirect = total_indirect_co2 / max(data.total_production_tonnes, 1)
    see_actual = see_direct + (see_indirect if spec["include_indirect"] else 0.0)
    see_default_marked_up = spec["india_default_base"] * 1.10
    sefa = spec["eu_benchmark"] * 0.975

    if is_exempt:
        certs_actual = 0.0
        certs_default = 0.0
    else:
        certs_actual = max(0.0, (see_actual - sefa) * data.export_tonnes)
        certs_default = max(0.0, (see_default_marked_up - sefa) * data.export_tonnes)

    cost_actual_eur = certs_actual * cert_price
    cost_default_eur = certs_default * cert_price
    savings_eur = max(0.0, cost_default_eur - cost_actual_eur)

    return {
        "factory_name": data.factory_name,
        "product": spec["name"],
        "sector": spec["sector"],
        "quarter": data.quarter,
        "certificate_price_eur": cert_price,
        "is_exempt_under_50t": is_exempt,
        "indirect_emissions_counted": spec["include_indirect"],
        "emissions_breakdown": {
            "direct_fuel_tco2": round(direct_fuel_co2, 2),
            "precursor_tco2": round(precursor_co2, 2),
            "indirect_electricity_tco2": round(total_indirect_co2, 2),
        },
        "intensity_per_tonne": {
            "actual_see": round(see_actual, 3),
            "direct_see": round(see_direct, 3),
            "indirect_see": round(see_indirect, 3),
            "eu_default_with_10pct_markup": round(see_default_marked_up, 3),
            "eu_benchmark_2026": spec["eu_benchmark"],
        },
        "financial_impact": {
            "actual_certificates": round(certs_actual, 2),
            "default_certificates": round(certs_default, 2),
            "actual_liability_eur": round(cost_actual_eur, 2),
            "default_liability_eur": round(cost_default_eur, 2),
            "net_savings_eur": round(savings_eur, 2),
            "net_savings_inr_lakhs": round((savings_eur * EUR_TO_INR) / 100000, 2),
        },
    }


@app.get("/")
def health():
    return {"status": "CarbonSetu CBAM 2026 Engine Running"}


@app.post("/api/calculate")
def calculate_cbam(payload: FactoryInput):
    return run_cbam_math(payload)


@app.post("/api/upload-csv")
async def upload_factory_csv(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        df = pd.read_csv(io.BytesIO(contents))
        required = {
            "production_tonnes",
            "coal_tonnes",
            "natural_gas_1000m3",
            "diesel_kl",
            "electricity_mwh",
            "precursor_tonnes",
        }
        if not required.issubset(set(df.columns)):
            raise HTTPException(
                status_code=400,
                detail=f"CSV must contain columns: {sorted(list(required))}",
            )

        totals = FactoryInput(
            factory_name=str(df["factory_name"].iloc[0])
            if "factory_name" in df.columns
            else "Uploaded Indian Plant",
            product_code=str(df["product_code"].iloc[0])
            if "product_code" in df.columns
            else "steel_hrc",
            export_tonnes=float(df["export_tonnes"].sum())
            if "export_tonnes" in df.columns
            else 1200.0,
            total_production_tonnes=float(df["production_tonnes"].sum()),
            coal_tonnes=float(df["coal_tonnes"].sum()),
            natural_gas_1000m3=float(df["natural_gas_1000m3"].sum()),
            diesel_kl=float(df["diesel_kl"].sum()),
            electricity_mwh=float(df["electricity_mwh"].sum()),
            precursor_tonnes=float(df["precursor_tonnes"].sum()),
        )
        return {
            "months_parsed": len(df),
            "monthly_trend": df.to_dict(orient="records"),
            "cbam_result": run_cbam_math(totals),
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))