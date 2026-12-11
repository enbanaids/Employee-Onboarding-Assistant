# Employee Onboarding Assistant

A MERN-stack employee onboarding assistant with:
- React + Vite frontend
- Node.js + Express backend
- MongoDB for employees, onboarding tasks, and knowledge documents
- Redis for caching and session-like temporary data
- RAG-style knowledge assistant over employee handbooks/onboarding guides
- Optional OpenAI embeddings + chat generation
- Local fallback retrieval when no OpenAI key is configured

## Features

1. Employee onboarding dashboard
2. Create employees
3. Track onboarding checklist progress
4. Mark tasks complete/incomplete
5. Search onboarding resources
6. Upload/paste handbook content into the knowledge base
7. Ask the AI assistant questions about company onboarding
8. Redis caching for frequently requested employee data and RAG retrieval
9. MongoDB persistence

## Requirements

- Node.js 18+
- MongoDB 6+
- Redis 6+

## Run

### 1. Backend

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

### 2. Frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Frontend: http://localhost:5173
Backend: http://localhost:5000

## Environment

`server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/employee_onboarding
REDIS_URL=redis://127.0.0.1:6379
OPENAI_API_KEY=
OPENAI_CHAT_MODEL=gpt-4o-mini
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
CLIENT_URL=http://localhost:5173
```

OpenAI is optional. Without an API key, the assistant uses a local keyword/TF-IDF-like retrieval fallback and returns grounded snippets from the knowledge base.

## Seed demo data

```bash
cd server
npm run seed
```

This creates demo employees, onboarding tasks, and handbook resources.

## API

- `GET /api/health`
- `GET /api/employees`
- `POST /api/employees`
- `GET /api/employees/:id`
- `PATCH /api/employees/:id/tasks/:taskId`
- `GET /api/resources`
- `POST /api/resources`
- `POST /api/ai/ask`
- `GET /api/ai/suggestions`

## Project structure

```text
employee-onboarding-assistant/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── server.js
│   ├── seed.js
│   ├── package.json
│   └── .env.example
└── README.md
```
