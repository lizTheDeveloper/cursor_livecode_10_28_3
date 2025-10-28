# Punk Events Platform

A DIY punk rock event listing platform that centralizes local shows and events by metropolitan regions.

## Features

- **User Authentication**: Register and login with secure session management
- **Event Management**: Create, view, edit, and delete events
- **Metro Area Filtering**: Browse events by metropolitan area
- **Punk Aesthetic UI**: Black backgrounds with neon accents and DIY typography
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

### Backend
- **FastAPI** - Python web framework
- **PostgreSQL** - Database
- **SQLAlchemy** - ORM
- **JWT** - Authentication
- **bcrypt** - Password hashing

### Frontend
- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Axios** - HTTP client

## Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create virtual environment:
```bash
python -m venv env
source env/bin/activate  # On Windows: env\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Set up environment variables:
```bash
cp env.example .env
# Edit .env with your database URL and secret key
```

5. Set up PostgreSQL database:
```bash
createdb punk_events
```

6. Initialize database:
```bash
python init_db.py
```

7. Run backend:
```bash
python run.py
```

Backend will be available at http://localhost:6789

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
# Create .env.local file
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local
```

4. Run frontend:
```bash
npm run dev
```

Frontend will be available at http://localhost:6788

## API Documentation

Once the backend is running, visit http://localhost:6789/docs for interactive API documentation.

## Project Structure

```
punk-events/
├── backend/           # FastAPI backend
│   ├── models.py      # Database models
│   ├── schemas.py     # Pydantic schemas
│   ├── crud.py        # Database operations
│   ├── auth.py        # Authentication logic
│   ├── main.py        # FastAPI app
│   └── init_db.py     # Database initialization
├── frontend/          # Next.js frontend
│   ├── app/           # Next.js app directory
│   ├── lib/           # Utility functions
│   └── components/    # React components
└── plans/             # Project documentation
```

## Development

This project follows a phased development approach. See `plans/plan.md` for detailed implementation phases.

## License

MIT License
