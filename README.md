# 🏔 Expedition Planner

A collaborative group travel planning app for organizing multi-day expeditions — manage itineraries, split gear responsibilities, and track shared expenses with your team.

## Features

- **Auth** — JWT-based register & login
- **Expeditions** — Create trips and invite teammates via a unique token
- **Itinerary** — Plan day-by-day with location and altitude tracking
- **Gear checklist** — Add items and claim who is bringing what
- **Expenses** — Log costs and split among team members
- **Theme** — Dark and light mode

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + TypeScript + Vite |
| API | GraphQL (Apollo Client) |
| Backend | Django 6 + Graphene-Django |
| Database | PostgreSQL (Docker) |
| Auth | JWT via django-graphql-jwt |

## Project Structure

expedition-planner/

├── docker-compose.yml

├── backend/               # Django + GraphQL API

│   ├── config/            # Settings, URLs, root schema

│   ├── core/              # Models, schema, migrations

│   └── .env.example

└── frontend/              # React + TypeScript

├── src/

│   ├── apollo/        # Client + queries

│   ├── components/    # Shared UI components

│   ├── hooks/         # useTheme

│   ├── pages/         # Auth + expedition pages

│   └── types.ts

└── .env.example

## Getting Started

### Prerequisites

- Docker + Docker Compose
- Python 3.12+
- Node.js 18+

### Backend Setup

```bash
# Start PostgreSQL
docker compose up -d

# Create virtual environment
cd backend
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your values

# Run migrations
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Visit `http://localhost:5173`

## Environment Variables

### Backend `.env`

```env
SECRET_KEY=your-secret-key
DEBUG=True
DB_NAME=expedition_db
DB_USER=expedition_user
DB_PASSWORD=expedition_pass
DB_HOST=localhost
DB_PORT=5432
```

### Frontend `.env.local`

```env
VITE_API_URL=http://localhost:8000/graphql/
```

## Contributing

Pull requests are welcome! Please open an issue first to discuss what you'd like to change.

## License

MIT