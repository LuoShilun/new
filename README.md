# Ticket Management System

Enterprise-grade ticket management system with CRUD operations, filtering, pagination, and data statistics dashboard.

## Tech Stack

### Backend
| Technology | Purpose |
|-----------|---------|
| Python 3.11+ | Runtime |
| FastAPI | Web framework (auto-generated Swagger docs) |
| SQLAlchemy 2.0 | ORM |
| SQLite | Database (file-based, zero config) |

### Frontend
| Technology | Purpose |
|-----------|---------|
| React 18 + TypeScript | UI framework |
| Vite | Build tool |
| Ant Design 5 | UI component library |
| Zustand | State management |
| Axios | HTTP client |
| ECharts | Charts (bar chart, line chart) |
| react-router-dom | Routing |

## Project Structure

```
newProject/
├── backend/
│   ├── app/
│   │   ├── main.py                 # FastAPI entry, CORS, global error handler
│   │   ├── config.py               # pydantic-settings configuration
│   │   ├── database.py             # SQLAlchemy engine & session
│   │   ├── models/                 # User & Ticket ORM models
│   │   ├── schemas/                # Pydantic request/response schemas
│   │   ├── controllers/            # Route handlers
│   │   ├── services/               # Business logic layer
│   │   ├── repositories/           # Data access layer
│   │   └── utils/                  # Unified response format
│   ├── seed_data.py                # Seed 8 users + 36 tickets
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.tsx                 # Router & layout
│   │   ├── api/client.ts           # Axios instance
│   │   ├── types/index.ts          # TypeScript type definitions
│   │   ├── store/                  # Zustand stores (ticket, dashboard)
│   │   ├── pages/                  # TicketList, TicketDetail, Dashboard
│   │   └── components/             # StatusTag, PriorityTag, TicketForm
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

## Local Setup

### Prerequisites
- Python 3.11+
- Node.js 18+
- npm

### Backend

```bash
# Navigate to backend directory
cd backend

# Create virtual environment (optional but recommended)
python -m venv venv
source venv/bin/activate  # Linux/Mac
# or: venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt

# Seed database (creates tickets.db with 8 users + 36 tickets)
python seed_data.py

# Start server
uvicorn app.main:app --host 0.0.0.0 --port 8000

# API will be available at: http://localhost:8000
# Swagger docs at: http://localhost:8000/docs
```

### Frontend

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev

# Open http://localhost:5173 in browser
```

## Environment Variables

Copy `.env.example` to `.env` in the `backend/` directory:

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | `sqlite:///./tickets.db` | Database connection string |
| `HOST` | `0.0.0.0` | Server bind address |
| `PORT` | `8000` | Server port |

To use PostgreSQL instead of SQLite:
```
DATABASE_URL=postgresql://user:password@localhost:5432/tickets
```

## API Endpoints

| Method | Path | Description | Query Parameters |
|--------|------|-------------|-----------------|
| GET | `/api/tickets` | List tickets (paginated) | `page`, `page_size`, `status`, `priority`, `assignee_id`, `start_date`, `end_date`, `sort_order` |
| POST | `/api/tickets` | Create ticket | — |
| GET | `/api/tickets/{id}` | Get ticket detail | — |
| PUT | `/api/tickets/{id}` | Update ticket | — |
| DELETE | `/api/tickets/{id}` | Delete ticket | — |
| GET | `/api/users` | List all users | — |
| GET | `/api/dashboard/stats` | Statistics (total, pending, overdue, completion rate) | — |
| GET | `/api/dashboard/charts` | Charts data (assignee distribution + 7-day trend) | — |

All responses follow the format:
```json
{
  "code": 200,
  "message": "success",
  "data": { ... }
}
```

Interactive Swagger documentation is available at `/docs` when the backend is running.

## Seed Data

- **8 users**: 2 admins + 6 members
- **36 tickets**: various statuses (open/in_progress/resolved/closed), priorities (low/medium/high/critical), and due dates (including overdue)
