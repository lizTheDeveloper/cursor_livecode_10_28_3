# Punk Events Backend

FastAPI backend for the Punk Events platform.

## Setup

1. Create a virtual environment:
```bash
python -m venv env
source env/bin/activate  # On Windows: env\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Set up environment variables:
```bash
cp env.example .env
# Edit .env with your database URL and secret key
```

4. Set up PostgreSQL database:
```bash
# Create database
createdb punk_events

# Update .env with your database URL
# DATABASE_URL=postgresql://username:password@localhost:5432/punk_events
```

5. Initialize the database:
```bash
python init_db.py
```

6. Run the server:
```bash
python run.py
```

The API will be available at http://localhost:6789

## API Documentation

Once running, visit http://localhost:6789/docs for interactive API documentation.

## Environment Variables

- `DATABASE_URL`: PostgreSQL connection string
- `SECRET_KEY`: Secret key for JWT tokens
- `ALGORITHM`: JWT algorithm (default: HS256)
- `ACCESS_TOKEN_EXPIRE_MINUTES`: Token expiration time (default: 30)
