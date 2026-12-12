\# CarbonSetu — EU CBAM 2026 Compliance \& Carbon-Cost Copilot



\*\*Live Web App:\*\* https://cbam-copilot.vercel.app  

\*\*Live Backend API:\*\* https://cbam-copilot.onrender.com  

\*\*Repository:\*\* https://github.com/SnehaBhosale20/cbam-copilot  



\---



\## Overview

Starting January 2026, the European Union's \*\*Carbon Border Adjustment Mechanism (CBAM)\*\* entered its definitive financial regime. EU importers must purchase and surrender CBAM certificates priced against weekly EU ETS allowances for high-emission imports (Iron \& Steel, Aluminium, Cement, Fertilizers, Hydrogen, Electricity).



When Indian exporters fail to provide verified plant-level \*\*Specific Embedded Emissions (SEE)\*\*, EU authorities apply country default emission values with a \*\*+10% penalty mark-up in 2026\*\* (escalating to +20% in 2027 and +30% in 2028)—eroding Indian export competitiveness.



\*\*CarbonSetu\*\* bridges Indian factory utility logs and EU buyer compliance requirements in under 60 seconds.



\---



\## Key Features

\- \*\*2026 Definitive Regime Engine:\*\* Calculates verified direct + precursor embedded emissions using official 2026 quarterly CBAM certificate prices (`Q1: €75.36`, `Q2: €75.28`, `Q3: €82.32`, `Q4 Est.: €85.84`), EU ETS free-allocation benchmark adjustments (`97.5%`), and sector-specific indirect emission rules.

\- \*\*Actual vs. EU Default (+10% Penalty) Comparison:\*\* Quantifies exact certificate savings in both \*\*EUR (€)\*\* and \*\*INR Lakhs (₹)\*\* when submitting verified factory logs instead of default values.

\- \*\*50-Tonne Annual \*De Minimis\* Exemption Check:\*\* Automatically flags MSME shipments under the 50-tonne/year threshold as \*\*EXEMPT\*\* with zero certificate liability.

\- \*\*Interactive Decarbonization Simulator:\*\* Real-time sliders to model carbon-tax savings from increasing scrap/recycled input, switching kiln fuel from coal to natural gas, and scaling captive solar power.

\- \*\*Batch Monthly ERP CSV Parser:\*\* Upload multi-month production and fuel CSV logs (`POST /api/upload-csv`) for instant quarterly aggregation.

\- \*\*One-Click EU Buyer Handover:\*\* Generates a downloadable \*\*EU CBAM Installation Communication Report\*\* and a ready-to-send declaration email for European procurement teams.



\---



\## Tech Stack

\- \*\*Frontend:\*\* React, Vite, Custom CSS, Lucide Icons (Deployed on \*\*Vercel\*\*)

\- \*\*Backend:\*\* Python, FastAPI, Pydantic, Pandas, Uvicorn (Deployed on \*\*Render\*\*)



\---



\## Local Setup



\### 1. Backend (FastAPI)

```bash

cd backend

python -m venv venv

venv\\Scripts\\activate

pip install -r requirements.txt

python -m uvicorn main:app --reload --port 8000

