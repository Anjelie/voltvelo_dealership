# VoltVelo — Electric Vehicle Dealership

A prototype web application for a German vehicle dealership selling **electric cars** and **cargo bikes**.

Built for the Tensho Labs Associate Software Engineer take-home assessment.

---

## Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | React 18 + Vite | Fast dev server, component-driven, industry standard |
| Styling | Tailwind CSS | Rapid UI with consistent design tokens |
| Backend | FastAPI (Python) | Auto-generates OpenAPI docs, async-ready, Pydantic validation |
| Database | SQLite + SQLAlchemy | Zero-config for local dev; swap to Postgres with one connection string change |
| AI Search | Anthropic Claude API | Natural language → structured filter parsing |
| Fonts | DM Serif Display + DM Sans | Distinctive, non-generic pairing |

---

## Architecture Decisions

### Extensible vehicle schema

The core design decision: vehicles use a **discriminated union** pattern.

```
VehicleBase (common fields: id, name, brand, price, stock_count, ...)
├── ElectricCar (+ range_km, battery_kwh, charge_time_hours, motor_power_kw, ...)
└── CargoBike   (+ payload_kg, gear_count, electric_assist, assist_range_km, ...)
```

Adding a third vehicle type (e.g. moped, e-scooter) requires:
1. Adding new optional columns to the `Vehicle` SQLAlchemy model
2. Writing a new Pydantic schema class
3. Adding seed data

**Zero frontend changes required.** The inventory list, vehicle cards, and detail page all render fields dynamically from the `vehicle_type` discriminator.

### AI search endpoint

`POST /api/search/ai` sends the user's natural language query to Claude with a structured system prompt. Claude returns a JSON filter object; the endpoint then runs a normal SQLAlchemy query against those filters. This means:
- The AI handles ambiguity ("show me bikes for families") → structured params
- The DB query is deterministic and auditable
- The AI can be swapped or A/B tested without touching the DB layer

---

## Quick Start

### Prerequisites

- Python 3.11+
- Node.js 18+
- An Anthropic API key (for AI search only — the rest of the app works without it)

### 1. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python seed.py                  # Populate DB with 10 sample vehicles
uvicorn main:app --reload
```

Backend runs at: http://localhost:8000
API docs: http://localhost:8000/docs

### 2. Set your Anthropic API key

```bash
# Mac/Linux
export ANTHROPIC_API_KEY=sk-ant-...

# Windows PowerShell
$env:ANTHROPIC_API_KEY="sk-ant-..."
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: http://localhost:5173

---

## API Reference

| Method | Route | Description |
|---|---|---|
| GET | /api/vehicles/ | List vehicles (filter by type, price, stock, search) |
| GET | /api/vehicles/{id} | Get single vehicle with all type-specific fields |
| POST | /api/vehicles/ | Create vehicle (admin) |
| PATCH | /api/vehicles/{id} | Update vehicle (admin) |
| DELETE | /api/vehicles/{id} | Delete vehicle (admin) |
| POST | /api/enquiries/ | Submit customer enquiry |
| POST | /api/search/ai | Natural language AI search |

Full interactive docs: http://localhost:8000/docs

---

## AI Usage Log

### What AI was used for

**1. Project scaffolding (Claude)**
Used Claude to generate the initial FastAPI project structure and Pydantic model skeleton. This saved approximately 1–2 hours of boilerplate. I reviewed and modified the output: Claude initially suggested raw SQLite with direct SQL queries; I switched to SQLAlchemy ORM because the brief specifically mentioned an expandable inventory, and ORM-backed models make adding new vehicle subtypes significantly cleaner.

**2. Seed data generation (Claude)**
Used Claude to generate realistic German-market vehicle data — brand names, pricing in EUR, German spec terminology (Nutzlast, Reichweite, etc.). Reviewed all entries for plausibility against real German EV and cargo bike markets.

**3. AI search system prompt (Claude)**
Used Claude to draft and iterate the system prompt for the `/search/ai` endpoint. Several rounds of refinement were needed to get reliable JSON output without markdown fences, and to handle edge cases like unit conversion (miles → km) and ambiguous intent ("family bike" → cargo_bike type hint).

**4. React component boilerplate (Copilot)**
Used GitHub Copilot for repetitive JSX patterns — form field components, table rows, filter controls. All output reviewed; the enquiry form type toggler was rewritten from scratch as Copilot's version used HTML `<form>` submit in a way that conflicted with React's controlled component model.

### What I built myself
- Discriminated union architecture decision
- SQLAlchemy relationship design
- The filter-to-query translation logic in the AI search endpoint
- All routing and state management logic
- The extensibility argument (why this schema survives a third vehicle type)

### Net assessment
AI tools reduced total build time by an estimated 35–40%. The highest-value use was seed data and the AI search system prompt. The lowest-value use was component boilerplate — Copilot suggestions required almost as much review time as writing from scratch.

---

## Project Structure

```
dealership/
├── backend/
│   ├── main.py           # FastAPI app, CORS, router registration
│   ├── database.py       # SQLAlchemy engine + session
│   ├── models.py         # ORM models (Vehicle, Enquiry)
│   ├── schemas.py        # Pydantic request/response schemas
│   ├── seed.py           # Database seeder (10 vehicles)
│   ├── requirements.txt
│   └── routers/
│       ├── vehicles.py   # CRUD endpoints
│       ├── enquiries.py  # Enquiry submission
│       └── search.py     # AI natural language search
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── utils/api.js      # All fetch calls + formatters
        ├── components/
        │   ├── Navbar.jsx
        │   └── VehicleCard.jsx
        └── pages/
            ├── Home.jsx        # Landing page
            ├── Inventory.jsx   # Listing + filters + AI search
            ├── VehicleDetail.jsx  # Detail + enquiry form
            └── Admin.jsx       # CRUD admin panel
```
