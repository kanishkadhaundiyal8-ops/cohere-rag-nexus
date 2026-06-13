# Cohere RAG Nexus

Enterprise-grade Retrieval-Augmented Generation (RAG) platform powered by Cohere AI. Built with React 19, TypeScript, FastAPI, tRPC, Drizzle ORM, and MySQL.

![Platform Overview](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript)
![Cohere](https://img.shields.io/badge/Cohere-AI-3941FF?logo=cohere)
![License](https://img.shields.io/badge/License-MIT-green.svg)

## Features

- **Document Ingestion Pipeline** - Upload, chunk, and embed documents using Cohere Embed-v3
- **Semantic Search** - Vector similarity search with cosine similarity scoring
- **Hybrid Search** - Combines semantic + keyword matching for better results
- **RAG Chat Interface** - Conversational AI with context retrieval and source attribution
- **Real-time Analytics** - KPI dashboards, request trends, document processing stats
- **CI/CD Pipeline** - Docker + GitHub Actions for automated testing and deployment

## Tech Stack

### Frontend
- React 19 + TypeScript + Vite
- Tailwind CSS + shadcn/ui components
- tRPC client (end-to-end type safety)
- Recharts (data visualization)
- Geist font family

### Backend
- Hono HTTP framework
- tRPC 11 (type-safe APIs)
- Drizzle ORM + MySQL
- Cohere AI SDK (Embed, Command-R, Chat)
- OAuth 2.0 authentication

### DevOps
- Docker multi-stage build
- GitHub Actions CI/CD
- Docker Compose orchestration

## Quick Start

### Prerequisites
- Node.js 20+
- MySQL 8.0
- Cohere API key (optional - uses mock fallbacks)

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd cohere-rag-nexus
npm install
```

### 2. Environment Setup

```bash
cp .env.example .env
# Edit .env with your credentials
```

### 3. Database Setup

```bash
npm run db:push
```

### 4. Run Development Server

```bash
npm run dev
```

Open http://localhost:3000

### 5. Seed Demo Data (Optional)

```bash
npx tsx db/seed.ts
```

## Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up -d

# Or build the image directly
docker build -t cohere-rag-nexus .
docker run -p 3000:3000 --env-file .env cohere-rag-nexus
```

## Project Structure

```
cohere-rag-nexus/
├── api/                 # Backend (Hono + tRPC)
│   ├── routers/         # tRPC routers
│   ├── lib/cohere/      # Cohere AI integration
│   ├── boot.ts          # Server entry point
│   └── router.ts        # Main router
├── db/                  # Database schema & migrations
│   ├── schema.ts        # Drizzle ORM tables
│   └── seed.ts          # Demo data seeder
├── contracts/           # Shared types (frontend + backend)
├── src/                 # Frontend (React)
│   ├── pages/           # Route pages
│   ├── components/      # UI components
│   ├── providers/       # tRPC provider
│   └── index.css        # Global styles + glassmorphism
├── Dockerfile           # Multi-stage Docker build
├── docker-compose.yml   # Container orchestration
└── .github/workflows/   # CI/CD pipeline
```

## API Documentation

### tRPC Routers

| Router | Endpoints | Description |
|--------|-----------|-------------|
| `document` | list, getById, create, delete, process, stats | Document management |
| `search` | semantic, hybrid, history | Vector similarity search |
| `generation` | generate, rag, history | AI text generation |
| `analytics` | kpiSummary, requestTrend, documentStats, searchAnalytics | Platform metrics |

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | MySQL connection string | Yes |
| `COHERE_API_KEY` | Cohere AI API key | No (uses mock fallbacks) |
| `APP_ID` | OAuth app ID | Yes |
| `APP_SECRET` | OAuth app secret | Yes |

## License

MIT License - see LICENSE file for details.

## Acknowledgments

- [Cohere](https://cohere.com) for their excellent AI models
- [shadcn/ui](https://ui.shadcn.com) for the component primitives
- [Drizzle ORM](https://orm.drizzle.team) for type-safe database queries
- [tRPC](https://trpc.io) for end-to-end type safety
