# Showroom Flight Board System

A modern web application that displays showroom vehicles like an airport departure board. Built for large screens and TVs, giving management a real-time overview of vehicles in the showroom, departures, and incoming replacements.

![Stack](https://img.shields.io/badge/React-18-blue) ![Stack](https://img.shields.io/badge/FastAPI-0.115-green) ![Stack](https://img.shields.io/badge/MySQL-8-orange)

## Features

- **Airport-style departure board** with color-coded rows (green/yellow/orange/red)
- **Automatic business logic** — invoice dated today triggers 24-hour departure countdown
- **Replacement vehicle linking** — replacements auto-activate when outgoing vehicle is delivered
- **Role-based access control** — Data Uploader, Showroom Controller, Dashboard User
- **Excel upload** with validation and import
- **KPI dashboard** — totals, leaving today, arrivals, delays, available
- **Search & filters** by vehicle number, model, status, dates
- **TV mode** — full-screen display with live clock and auto-refresh
- **Live countdown timers** with smooth row animations

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite, Tailwind CSS |
| Backend | FastAPI, SQLAlchemy |
| Database | MySQL 8 |
| Auth | JWT + RBAC |

## Quick Start

### 1. Start MySQL

```bash
docker compose up -d
```

### 2. Backend

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate

# macOS/Linux
source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Demo Accounts

| Role | Username | Password |
|------|----------|----------|
| Dashboard (TV) | `dashboard` | `dashboard123` |
| Showroom Controller | `controller` | `controller123` |
| Data Uploader | `uploader` | `uploader123` |

## User Roles

| Role | Permissions |
|------|-------------|
| **Data Uploader** | Login, upload Excel, add vehicles, update invoice/arrival dates |
| **Showroom Controller** | Full edit access, status changes, replacement assignment |
| **Dashboard User** | Read-only, TV mode for management displays |

## Excel Upload Format

| Column | Required |
|--------|----------|
| Vehicle Number | Yes |
| Model | Yes |
| VIN | No |
| Invoice Date | No |
| Replacement Vehicle | No |
| Expected Arrival | No |
| Status | No |
| Arrival Status | No |

## API Documentation

With the backend running, visit [http://localhost:8000/docs](http://localhost:8000/docs) for interactive Swagger docs.

## Project Structure

```
car-platform/
├── backend/
│   ├── app/
│   │   ├── routers/      # API endpoints
│   │   ├── services/     # Business logic & Excel import
│   │   ├── models.py     # SQLAlchemy models
│   │   └── main.py       # FastAPI app
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/   # Flight board, KPIs, clock
│   │   ├── pages/        # Dashboard, TV, Manage, Upload
│   │   └── api/          # API client
│   └── package.json
└── docker-compose.yml
```

## Environment Variables

```env
DATABASE_URL=mysql+pymysql://showroom:showroom@localhost:3306/showroom_board
SECRET_KEY=your-secret-key-here
CORS_ORIGINS=http://localhost:5173
```

## Future Enhancements

- Power BI integration
- QR codes per vehicle
- Email/SMS notifications
- Multi-showroom support
- Dealership API integration
- Audit logs and movement history

## License

MIT
