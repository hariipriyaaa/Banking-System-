# AI Banking Platform

Modern full-stack banking platform with AI-powered semantic search, smart categorization, and financial insights.

## Quick Start

### Step 1 - Start PostgreSQL
```bash
docker-compose up -d
```

### Step 2 - Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python init_db.py               # Creates tables + seeds demo data
uvicorn main:app --reload --port 8000
```
API: http://localhost:8000
Docs: http://localhost:8000/docs

### Step 3 - Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm start
```
App: http://localhost:3000

## Demo Login Accounts
| Role  | Email             | Password  |
|-------|-------------------|-----------|
| Admin | admin@bank.com    | admin123  |
| User  | user@bank.com     | user123   |
| User  | priya@bank.com    | priya123  |

## Features
- JWT Authentication + Role-based access
- Dashboard with AI spending insights
- Money transfers with auto-categorization
- Transaction history with filters
- AI semantic search (sentence-transformers + ChromaDB)
- AI financial assistant chatbot
- Admin dashboard
