# Inspire — Multi-Agent AI Travel Planner

A full-stack travel booking application powered by a **multi-agent AI pipeline**. Users search for flights, hotels, and car rentals across 20+ global destinations. Every request is handled by a chain of specialized LangChain agents that coordinate in real-time, with the agent pipeline visible live in the UI.

---

## Architecture Overview

```
User Request
     │
     ▼
┌─────────────────────────────────────────────────────┐
│                    Orchestrator                      │
│  Coordinates the full agent pipeline                 │
└──────┬──────────────────────────────────────────────┘
       │
       ▼
┌─────────────┐     ┌───────────────┐     ┌─────────────────┐
│ SearchAgent │────▶│  BookingAgent │────▶│  ServiceAgent   │
│             │     │ + PolicyAgent │     │  (notifications)│
│ Queries     │     │ (parallel)    │     │  (itinerary)    │
│ inventory   │     │               │     │                 │
└─────────────┘     └───────────────┘     └─────────────────┘
```

### Agent Roles

| Agent | Responsibility |
|---|---|
| **Orchestrator** | Entry point. Routes search and booking requests to the correct sub-agents |
| **SearchAgent** | Queries the local JSON inventory for flights, hotels, and car rentals |
| **PolicyAgent** | Validates bookings against corporate travel policy (budget caps, cabin class, pre-approval rules) |
| **BookingAgent** | Runs BookingAgent + PolicyAgent in parallel, produces a `BookingDecision` |
| **ServiceAgent** | On approval, writes itinerary entry and sends a simulated confirmation email |

---

## Tech Stack

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Python | ≥ 3.10 | Runtime |
| FastAPI | 0.115.6 | REST API framework |
| Uvicorn | 0.34.0 | ASGI server |
| LangChain | 0.3.14 | Agent orchestration & tool calling |
| Pydantic | 2.10.4 | Request/response validation |
| uv | latest | Fast Python package manager |

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | 18.3 | UI framework |
| Vite | latest | Dev server & bundler |
| React Router | 6.27 | Client-side routing |
| Tailwind CSS | 3.x | Utility CSS |
| Lucide React | 0.468 | Icon set |
| Axios | 1.7 | HTTP client |

---

## Project Structure

```
multi-agent-travel-planner/
├── backend/
│   ├── pyproject.toml          # Python dependencies (uv)
│   ├── requirements.txt
│   ├── data/
│   │   ├── flights.json        # 47 flights, 21 destinations
│   │   ├── hotels.json         # 35 hotels, 21 destinations
│   │   ├── cars.json           # 35 car rentals, 21 destinations
│   │   ├── policy.json         # Corporate travel policy rules
│   │   ├── traveler_profile.json
│   │   ├── itinerary.json      # Persisted bookings
│   │   └── notifications.json  # Simulated confirmation emails
│   └── src/
│       ├── main.py             # FastAPI app factory
│       ├── config.py
│       ├── agents/
│       │   ├── orchestrator.py  # Pipeline coordinator
│       │   ├── search_agent.py
│       │   ├── booking_agent.py
│       │   ├── policy_agent.py
│       │   └── service_agent.py
│       ├── api/
│       │   └── routes.py        # /api/search, /api/book, /api/itinerary
│       ├── models/
│       │   ├── inventory.py     # SearchRequest / SearchResult
│       │   ├── booking.py       # BookingRequest / BookingDecision
│       │   └── service.py       # AgentTrace
│       ├── services/
│       │   └── datasource.py    # JSON file loader/saver
│       └── tools/
│           ├── search_tools.py
│           ├── booking_tools.py
│           ├── policy_tools.py
│           └── service_tools.py
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx              # Shell: Sidebar + Topbar + Routes
│       ├── index.css            # Design tokens & component styles
│       ├── api/client.js
│       ├── components/
│       │   ├── Sidebar.jsx      # Nav + live Agent Pipeline panel
│       │   ├── AgentPipeline.jsx # Horizontal step-flow visualization
│       │   ├── AgentTracePanel.jsx # Collapsible execution log
│       │   ├── SearchForm.jsx   # Search inputs + popular destination chips
│       │   ├── FlightCard.jsx
│       │   ├── HotelCard.jsx
│       │   ├── CarCard.jsx
│       │   ├── ConfirmationPanel.jsx
│       │   └── PolicyModal.jsx
│       ├── hooks/
│       │   ├── useSearch.js
│       │   └── useBooking.js
│       └── pages/
│           ├── SearchPage.jsx   # Main search + results + pipeline
│           └── ItineraryPage.jsx # Booked trips + email notifications
├── run_backend.bat
└── run_frontend.bat
```

---

## Travel Destinations (21)

| Destination | Country | Flights | Hotels | Cars |
|---|---|---|---|---|
| Dubai | UAE | ✓ | ✓ | ✓ |
| Paris | France | ✓ | ✓ | ✓ |
| Tokyo | Japan | ✓ | ✓ | ✓ |
| London | UK | ✓ | ✓ | ✓ |
| Singapore | Singapore | ✓ | ✓ | ✓ |
| Bali | Indonesia | ✓ | ✓ | ✓ |
| Sydney | Australia | ✓ | ✓ | ✓ |
| Rome | Italy | ✓ | ✓ | ✓ |
| Barcelona | Spain | ✓ | ✓ | ✓ |
| Bangkok | Thailand | ✓ | ✓ | ✓ |
| Cape Town | South Africa | ✓ | ✓ | ✓ |
| Istanbul | Turkey | ✓ | ✓ | ✓ |
| Miami | USA | ✓ | ✓ | ✓ |
| Toronto | Canada | ✓ | ✓ | ✓ |
| Amsterdam | Netherlands | ✓ | ✓ | ✓ |
| Hong Kong | China SAR | ✓ | ✓ | ✓ |
| São Paulo | Brazil | ✓ | ✓ | ✓ |
| Mumbai | India | ✓ | ✓ | ✓ |
| Maldives | Maldives | ✓ | ✓ | — |
| Cancun | Mexico | ✓ | ✓ | ✓ |
| New York | USA | (origin) | — | — |

**Total inventory:** 47 flights · 35 hotels · 35 car rentals

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Health check |
| `POST` | `/api/search` | Search flights, hotels, cars |
| `POST` | `/api/book` | Book an item (triggers full agent pipeline) |
| `GET` | `/api/itinerary/{traveler_id}` | Get booked trips for a traveler |
| `GET` | `/api/notifications/{traveler_id}` | Get simulated email confirmations |
| `GET` | `/api/traveler` | Get traveler profile |

### POST `/api/search` — Request Body
```json
{
  "destination": "Paris",
  "origin": "New York",
  "check_in": "2026-07-15",
  "check_out": "2026-07-21",
  "passengers": 1,
  "search_type": "all"
}
```

### POST `/api/book` — Request Body
```json
{
  "item_type": "flight",
  "item_id": "FL004",
  "selected_price": 520.00,
  "traveler_id": "USR001",
  "trace_id": "TRX001"
}
```

---

## Getting Started

### Prerequisites

Verify you have the required tools installed:

```bash
# Check Python version (≥ 3.10)
python --version

# Check Node.js version (≥ 18)
node --version

# Install uv (Python package manager)
# Windows
irm https://astral.sh/uv/install.ps1 | iex

# macOS / Linux
curl -LsSf https://astral.sh/uv/install.sh | sh
```

### Quick Start (5 minutes)

#### Step 1 — Clone the repository

```bash
git clone https://github.com/yourusername/multi-agent-travel-booking.git
cd multi-agent-travel-booking
```

#### Step 2 — Start the backend

**Windows (via batch file):**
```bash
run_backend.bat
```

**macOS / Linux (manual):**
```bash
cd backend
uv sync
uv run uvicorn src.main:app --host 0.0.0.0 --port 8000 --reload
```

Wait for: `Uvicorn running on http://0.0.0.0:8000`

✓ Backend API: http://localhost:8000  
✓ API Docs: http://localhost:8000/docs

#### Step 3 — Start the frontend (in a new terminal)

**Windows (via batch file):**
```bash
run_frontend.bat
```

**macOS / Linux (manual):**
```bash
cd frontend
npm install
npm run dev
```

Wait for: `Local: http://localhost:5173`

✓ App ready at: http://localhost:5173

---

### Full Setup Instructions

#### 1. Clone the repository

```bash
# Clone via HTTPS
git clone https://github.com/yourusername/multi-agent-travel-booking.git

# Or clone via SSH (if configured)
git clone git@github.com:yourusername/multi-agent-travel-booking.git

# Navigate to project directory
cd multi-agent-travel-booking
```

#### 2. Backend Setup

Navigate to backend directory:
```bash
cd backend
```

Sync Python dependencies using `uv`:
```bash
uv sync
```

This will:
- Create a virtual environment
- Install all dependencies from `requirements.txt`
- Cache packages for faster future installs

#### 3. Run the Backend

**Using batch file (Windows):**
```bash
# From project root
run_backend.bat
```

**Manual command (all platforms):**
```bash
# From backend directory
uv run uvicorn src.main:app --host 0.0.0.0 --port 8000 --reload
```

**Expected output:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO:     Started server process [1234]
INFO:     Application startup complete
```

**Verify backend is running:**
```bash
# In another terminal
curl http://localhost:8000/health
# Should return: {"status":"ok","service":"Inspire Travel API"}
```

Backend is now serving at:
- **API Base**: http://localhost:8000
- **Interactive Docs**: http://localhost:8000/docs (Swagger UI)
- **Alternative Docs**: http://localhost:8000/redoc (ReDoc)

#### 4. Frontend Setup

Open a **new terminal** and navigate to frontend:
```bash
cd frontend
```

Install Node.js dependencies:
```bash
npm install
```

#### 5. Run the Frontend

**Using batch file (Windows):**
```bash
# From project root
run_frontend.bat
```

**Manual command (all platforms):**
```bash
# From frontend directory
npm run dev
```

**Expected output:**
```
Local:        http://localhost:5173/
Press q to quit
```

Open your browser and navigate to: **http://localhost:5173**

✓ You should see the Inspire Travel Booking interface!

---

### Verification Checklist

After starting both services, verify everything works:

- [ ] Backend running at http://localhost:8000
- [ ] `/health` endpoint responds with `{"status":"ok",...}`
- [ ] Frontend accessible at http://localhost:5173
- [ ] Can see the Inspire branding and dashboard
- [ ] Search page loads without errors
- [ ] Can search for flights/hotels/cars
- [ ] Agent Pipeline panel shows in the sidebar

---

### Environment Variables

Configure API endpoints and CORS settings using environment files:

**Backend configuration** (`backend/.env`):
```bash
APP_ENV=development
APP_PORT=8000
FRONTEND_URLS=http://localhost:5173,http://localhost:3000
API_BASE_URL=http://localhost:8000
```

**Frontend configuration** (`frontend/.env`):
```bash
VITE_API_URL=http://localhost:8000
```

See [ENV_SETUP.md](ENV_SETUP.md) for detailed environment variable documentation.

---

### Troubleshooting

#### "Port 8000 is already in use"
```bash
# macOS/Linux - kill process on port 8000
lsof -ti:8000 | xargs kill -9

# Windows - kill process on port 8000
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

#### "Port 5173 is already in use"
Change the frontend port:
```bash
npm run dev -- --port 5174
```

#### "Module not found" errors in backend
Ensure Python environment is activated:
```bash
cd backend
uv sync          # Reinstall dependencies
uv run python -m pip check  # Verify installation
```

#### "Cannot find module" errors in frontend
Clear node_modules and reinstall:
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run dev
```

#### CORS errors when frontend calls backend
Check `FRONTEND_URLS` in `backend/.env` includes your frontend URL:
```bash
# If frontend is on http://localhost:5173
FRONTEND_URLS=http://localhost:5173
```

---

## UI Features

### Search Page
- **Type tabs** — filter by All / Flights / Hotels / Cars
- **Popular destination chips** — one-click search for Paris, Tokyo, London, Singapore, Bali, Sydney, Rome, Bangkok, Maldives, Cancun
- **Agent Pipeline panel** — horizontal flow diagram (Orchestrator → Search → Policy → Booking → Service) with animated live state per step
- **Execution Log** — collapsible event-by-event trace with color-coded agent badges and timestamps

### Sidebar — Live Agent Pipeline
Every agent in the pipeline shows a real-time status dot:
- ⚪ **Ready** — not yet invoked
- 🔵 **Running…** — actively processing (animated pulse)
- 🟢 **Complete** — finished successfully

### Results
- **Flight cards** — airline, flight number, route, duration, stops, cabin class badge, amenities, refundable indicator, price
- **Hotel cards** — name, chain, city, star rating, review count, room type, amenities, breakfast/refundable badges, price per night
- **Car rental cards** — provider, model, pickup location, car type, seats, transmission, features, insurance badge, daily rate

### My Trips Page
- Full list of all confirmed bookings with booking IDs and prices
- Simulated confirmation email log with subject, recipient, and send timestamp

### Policy Enforcement
When a booking violates corporate travel policy, a modal displays:
- Denial reason and specific policy violations
- Price change notice (if applicable)
- Manager override request option

---

## Design System

The UI uses a flat, professional design inspired by enterprise tools:

| Token | Value | Usage |
|---|---|---|
| `--primary` | `#0078d4` | Buttons, links, active states |
| `--surface` | `#ffffff` | Card backgrounds |
| `--bg` | `#f4f5f7` | Page background |
| `--border` | `#e1e4e8` | Card/input borders |
| `--text` | `#1b2a4a` | Primary text |
| `--success` | `#0e7a0d` | Confirmation, refundable badges |
| `--warning` | `#c47e00` | Policy warnings, hotel badges |
| `--danger` | `#d13438` | Policy denials, errors |

---

## Corporate Travel Policy

The `PolicyAgent` enforces rules defined in `backend/data/policy.json`:
- Maximum nightly hotel rate
- Maximum flight price per person
- Approved cabin classes by trip type
- Pre-approval thresholds
- Manager override workflow

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'Add my feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request
