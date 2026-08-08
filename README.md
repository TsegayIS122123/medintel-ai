# 🏥 MedIntel AI - Clinical Intelligence Platform

[![Python 3.11](https://img.shields.io/badge/Python-3.11-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-green.svg)](https://fastapi.tiangolo.com)
[![Next.js](https://img.shields.io/badge/Next.js-15-black.svg)](https://nextjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10-red.svg)](https://nestjs.com/)
[![Docker](https://img.shields.io/badge/Docker-27.3-blue.svg)](https://www.docker.com/)
[![LangGraph](https://img.shields.io/badge/LangGraph-0.0-purple.svg)](https://python.langchain.com/docs/langgraph)
[![Llama 3](https://img.shields.io/badge/Llama-3-orange.svg)](https://llama.meta.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

---

## 📖 Table of Contents
1. [Overview](#-overview)
2. [The Problem We Solve](#-the-problem-we-solve)
3. [Our Solution](#-our-solution)
4. [System Architecture](#-system-architecture)
5. [Multi-Agent System](#-multi-agent-system)
6. [Technology Stack](#-technology-stack)
7. [Database Design](#-database-design)
8. [Project Structure](#-project-structure)
9. [Getting Started](#-getting-started)
10. [Deployment](#-deployment)
11. [Success Metrics](#-success-metrics)
12. [Contributing](#-contributing)
13. [License](#-license)

---

## 🎯 Overview

**MedIntel AI** is a production-grade, privacy-first clinical intelligence platform that brings AI-powered medical decision support to healthcare workers in low-resource settings. Unlike generic AI assistants that hallucinate dangerous advice, MedIntel AI combines **multi-agent orchestration** with **Retrieval-Augmented Generation (RAG)** to deliver accurate, cited, and trustworthy medical answers—even without internet connectivity.

### 🏥 Who It's For
- **Doctors & Nurses** in Ethiopian clinics
- **NGOs** (Last Mile Health, MSF, WHO)
- **Ministry of Health** (policy and guideline dissemination)
- **Healthcare Researchers** (clinical data analysis)
- **Medical Students** (learning and reference)

### 🌟 What Makes It Different
- **Privacy-First:** Patient data never leaves the clinic (local Llama 3 deployment)
- **Offline Capable:** Works without internet using Ollama
- **Multi-Lingual:** Amharic, Oromo, Tigrinya, and English
- **Hallucination-Free:** Multi-agent evaluation with <10% hallucination rate
- **Source-Cited:** Every answer includes exact source citations

---

## 🔥 The Problem We Solve

### The Healthcare Intelligence Gap in Ethiopia

| Challenge | Current Reality | Human Impact |
|-----------|-----------------|--------------|
| **Information Overload** | Doctors spend 70% of clinical time searching for guidelines | Less time with patients, burnout |
| **AI Hallucination** | Generic AI models give dangerous, unverified advice | Patient safety at risk, misdiagnosis |
| **Connectivity Crisis** | 60%+ of Ethiopian clinics have unreliable internet | No access to digital health resources |
| **Language Barrier** | Medical knowledge is locked in English | Limited access for local healthcare workers |
| **Data Privacy** | Patient data sent to cloud services | Privacy violations, legal non-compliance |

### The Cost of Inaction
- **100,000+ preventable deaths** annually due to delayed or incorrect diagnosis
- **$500M+** in healthcare inefficiency
- **70%** of healthcare workers report frustration with information access
- **60%** of rural clinics lack access to up-to-date medical guidelines

---

## 💡 Our Solution

MedIntel AI is a complete, production-ready system that solves these challenges through:

### 🧠 Multi-Agent RAG Architecture

Instead of a single AI model trying to do everything, MedIntel AI uses **specialized agents** that work together to provide accurate, verified medical answers:

```mermaid
graph TD
    User[User Query] --> Orchestrator[Orchestrator Agent]
    Orchestrator --> |Intent Analysis| Routing{Route Decision}
    Routing --> |Medical| Retrieval[Medical Retrieval Agent]
    Routing --> |Drug| Drug[Drug Agent]
    Routing --> |Protocol| Protocol[Protocol Agent]
    Retrieval --> |Documents| Synthesis[Synthesis Agent]
    Drug --> |Drug Info| Synthesis
    Protocol --> |Guidelines| Synthesis
    Synthesis --> |Draft Answer| Evaluation[Evaluation Agent]
    Evaluation --> |Check| LLM[Llama 3 LLM]
    LLM --> |Verification| Evaluation
    Evaluation --> |Score| SelfCorrect{Confidence < 0.7?}
    SelfCorrect --> |Yes| Expanded[Expand Query & Retry]
    SelfCorrect --> |No| Response[Final Response]
    Expanded --> Retrieval
    Response --> User
```

### 🌍 Multi-Language Support

| Language | Script | Status |
|----------|--------|--------|
| **Amharic** | አማርኛ | ✅ Full Support |
| **Oromo** | Afaan Oromoo | ✅ Full Support |
| **Tigrinya** | ትግርኛ | ✅ Full Support |
| **English** | Latin | ✅ Full Support |

### 🔒 Privacy-First Design

- **Local LLM:** Llama 3 runs on-clinic hardware via Ollama
- **No Cloud Dependency:** Everything works offline
- **Data Ownership:** Clinics own all patient data
- **GDPR Compliant:** Full audit trails and data controls

---

## 🏗️ System Architecture

### High-Level Architecture Diagram

```mermaid
graph TB
    subgraph UI["User Interface Layer"]
        Web["Web App (Next.js)"]
        Mobile["Mobile PWA (Next.js)"]
        WhatsApp["WhatsApp Bot"]
    end

    subgraph Gateway["API Gateway Layer"]
        Nest["NestJS Gateway (Port 4000)"]
        Auth["Authentication (JWT + OAuth2)"]
        Rate["Rate Limiting (Redis)"]
        Docs["API Docs (Swagger)"]
    end

    subgraph AI["AI Service Layer"]
        Fast["FastAPI AI Service (Port 8000)"]
        Orchestrator["Orchestrator Agent (LangGraph)"]
        Retrieval["Retrieval Agent (Hybrid Search)"]
        Drug["Drug Agent (LLM)"]
        Protocol["Protocol Agent (LLM)"]
        Synthesis["Synthesis Agent (LLM)"]
        Evaluation["Evaluation Agent (RAGAS)"]
    end

    subgraph Data["Data Layer"]
        PG[("PostgreSQL (Metadata)")]
        Vector[("pgvector (Embeddings)")]
        Redis[("Redis (Cache)")]
        MinIO["MinIO (Documents)"]
    end

    subgraph Models["AI Models"]
        Llama["Llama 3 8B (Local/Cloud)"]
        BERT["Sentence-BERT (Embeddings)"]
        Cross["Cross-Encoder (Reranking)"]
    end

    Web --> Nest
    Mobile --> Nest
    WhatsApp --> Nest
    Nest --> Fast
    Fast --> Orchestrator
    Orchestrator --> Retrieval
    Orchestrator --> Drug
    Orchestrator --> Protocol
    Retrieval --> Synthesis
    Drug --> Synthesis
    Protocol --> Synthesis
    Synthesis --> Evaluation
    Fast --> PG
    Fast --> Vector
    Fast --> Redis
    Retrieval --> Vector
    Fast --> Llama
    Fast --> BERT
    Fast --> Cross
```

### Why This Architecture?

| Principle | Implementation |
|-----------|----------------|
| **Separation of Concerns** | AI logic isolated from business logic |
| **Scalability** | Each service scales independently |
| **Maintainability** | Clean, modular codebase |
| **Performance** | Caching at multiple layers |
| **Security** | API gateway handles all security |

---

## 🧠 Multi-Agent System

### Agent Roles & Responsibilities

| Agent | Responsibility | Key Capabilities |
|-------|---------------|------------------|
| **Orchestrator** | Query routing & state management | Intent classification, agent coordination, conversation memory |
| **Medical Retrieval** | Document retrieval | Hybrid search (BM25 + Dense), relevance scoring |
| **Drug Agent** | Medication information | Interactions, dosages, contraindications |
| **Protocol Agent** | Clinical guidelines | Step-by-step protocols, best practices |
| **Synthesis Agent** | Response generation | Combine inputs, generate final answer, add citations |
| **Evaluation Agent** | Quality assurance | Fact-checking, hallucination detection, confidence scoring |

### Agent Workflow Sequence

```mermaid
sequenceDiagram
    participant User
    participant Orchestrator
    participant Retrieval
    participant Drug
    participant Protocol
    participant Synthesis
    participant Evaluation
    participant LLM

    User->>Orchestrator: "What's the protocol for severe malaria?"
    Orchestrator->>Orchestrator: Analyze intent
    Orchestrator->>Retrieval: Get medical guidelines
    Orchestrator->>Drug: Get drug information
    Orchestrator->>Protocol: Get protocol steps
    Retrieval-->>Synthesis: Retrieved documents
    Drug-->>Synthesis: Drug info
    Protocol-->>Synthesis: Protocol guidelines
    Synthesis->>LLM: Generate answer
    LLM-->>Synthesis: Draft response
    Synthesis->>Evaluation: Check answer
    Evaluation->>LLM: Verify facts
    LLM-->>Evaluation: Verification result
    Evaluation-->>Orchestrator: Confidence score
    alt Confidence < 0.7
        Orchestrator->>Orchestrator: Self-correction
        Orchestrator->>Retrieval: Expanded query
    end
    Orchestrator-->>User: Answer + Citations + Score
```

### Self-Correction Loop

If confidence score is below 0.7:

1. **Expand Query:** Generate 3 alternative queries
2. **Re-Retrieve:** Search with expanded queries
3. **Re-Rank:** Apply cross-encoder reranking
4. **Re-Generate:** Generate new answer with expanded context
5. **Re-Evaluate:** Check new confidence score
6. **Max 2 Attempts:** Return best available answer

---

## 💻 Technology Stack

### Frontend Layer

| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 15.x | React framework with SSR |
| TypeScript | 5.x | Type safety |
| Tailwind CSS | 3.x | Styling |
| shadcn/ui | Latest | Component library |
| React Hook Form | 7.x | Form handling |
| Zod | 3.x | Validation |
| Axios | Latest | HTTP client |
| React Query | 5.x | Data fetching & caching |
| i18next | Latest | Internationalization |

### Backend Gateway (NestJS)

| Technology | Version | Purpose |
|------------|---------|---------|
| NestJS | 10.x | Enterprise API framework |
| TypeScript | 5.x | Language |
| Prisma | 5.x | ORM |
| Passport | 0.7 | Authentication |
| JWT | 9.x | Tokens |
| Swagger | 7.x | API docs |
| class-validator | 0.14 | Validation |
| BullMQ | 4.x | Background jobs |
| Winston | 3.x | Logging |
| Helmet | 7.x | Security headers |

### AI Service (FastAPI)

| Technology | Version | Purpose |
|------------|---------|---------|
| FastAPI | 0.115 | High-performance API |
| Python | 3.11 | Language |
| LangGraph | 0.0 | Agent orchestration |
| LangChain | 0.3 | RAG framework |
| Llama 3 8B | Latest | Foundation model |
| Ollama | Latest | Local model serving |
| Sentence-BERT | Latest | Embeddings |
| RAGAS | Latest | RAG evaluation |
| LangFuse | Latest | LLM monitoring |
| NeMo Guardrails | Latest | Content safety |
| Pydantic | 2.x | Data validation |
| SQLAlchemy | 2.x | Database ORM |

### Data Layer

| Technology | Version | Purpose |
|------------|---------|---------|
| PostgreSQL | 16+ | Primary database |
| pgvector | Latest | Vector embeddings |
| TimescaleDB | Latest | Time-series data |
| Redis | 7+ | Caching & sessions |
| MinIO | Latest | Document storage |

### Infrastructure

| Technology | Version | Purpose |
|------------|---------|---------|
| Docker | Latest | Containerization |
| Docker Compose | Latest | Multi-container |
| Kubernetes | 1.28+ | Production orchestration |
| GitHub Actions | Latest | CI/CD |
| Prometheus | Latest | Metrics |
| Grafana | Latest | Dashboards |
| Loki | Latest | Log aggregation |
| Nginx | Latest | Reverse proxy |
| Certbot | Latest | SSL certificates |

---

## 🗄️ Database Design

### Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ CHAT_HISTORY : has
    USERS ||--o{ FEEDBACK : gives
    MEDICAL_DOCUMENTS ||--o{ DOCUMENT_CHUNKS : contains
    CHAT_HISTORY ||--o{ FEEDBACK : receives
    CHAT_HISTORY ||--|| AGENT_LOGS : generates

    USERS {
        uuid id PK
        string email UK
        string password_hash
        string full_name
        string role
        string language
        string organization
        boolean verified
        timestamp created_at
        timestamp updated_at
    }

    MEDICAL_DOCUMENTS {
        uuid id PK
        string title
        text content
        string source
        string category
        string subcategory
        string language
        vector embedding
        jsonb metadata
        string[] tags
        integer version
        timestamp created_at
        timestamp updated_at
    }

    CHAT_HISTORY {
        uuid id PK
        uuid user_id FK
        uuid session_id
        text query
        vector query_embedding
        text response
        jsonb sources
        decimal confidence
        decimal faithfulness_score
        string language
        integer processing_time_ms
        timestamp created_at
    }

    DOCUMENT_CHUNKS {
        uuid id PK
        uuid document_id FK
        integer chunk_index
        text content
        vector embedding
        jsonb metadata
        timestamp created_at
    }

    FEEDBACK {
        uuid id PK
        uuid chat_id FK
        uuid user_id FK
        integer rating
        boolean helpful
        boolean accurate
        text comment
        timestamp created_at
    }

    AGENT_LOGS {
        uuid id PK
        uuid session_id
        string agent_name
        jsonb input
        jsonb output
        string status
        integer processing_time_ms
        text error_message
        timestamp created_at
    }

    GUARDRAILS_LOGS {
        uuid id PK
        uuid chat_id FK
        string check_type
        boolean passed
        string flag_severity
        text flagged_content
        timestamp created_at
    }
```

### Core Tables Description

| Table | Purpose | Key Fields |
|-------|---------|------------|
| **users** | User authentication & profiles | email, password_hash, role, language |
| **medical_documents** | Medical knowledge base | title, content, embedding, category |
| **document_chunks** | RAG retrieval chunks | document_id, content, embedding |
| **chat_history** | All Q&A interactions | query, response, sources, confidence |
| **feedback** | User ratings & comments | chat_id, rating, helpful, accurate |
| **agent_logs** | Agent execution traces | session_id, agent_name, input, output |
| **guardrails_logs** | Safety & compliance | chat_id, check_type, passed, severity |

### Database Indexes

```sql
-- Vector indexes for fast similarity search
CREATE INDEX idx_medical_documents_embedding ON medical_documents 
    USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

CREATE INDEX idx_chunks_embedding ON document_chunks 
    USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- Performance indexes
CREATE INDEX idx_chat_history_user_id ON chat_history(user_id);
CREATE INDEX idx_chat_history_created_at ON chat_history(created_at);
CREATE INDEX idx_medical_documents_category ON medical_documents(category);
CREATE INDEX idx_medical_documents_language ON medical_documents(language);
```

---

## 📁 Project Structure

```
medintel-ai/
├── apps/
│   ├── web/                          # Next.js Frontend
│   │   ├── app/
│   │   │   ├── layout.tsx            # Root layout
│   │   │   ├── page.tsx              # Homepage
│   │   │   ├── auth/
│   │   │   │   ├── login/page.tsx
│   │   │   │   └── register/page.tsx
│   │   │   ├── dashboard/page.tsx    # Main dashboard
│   │   │   ├── chat/
│   │   │   │   ├── page.tsx          # Chat interface
│   │   │   │   └── [sessionId]/page.tsx
│   │   │   └── admin/
│   │   │       ├── documents/
│   │   │       ├── users/
│   │   │       └── analytics/
│   │   ├── components/
│   │   │   ├── Chat/
│   │   │   │   ├── ChatInterface.tsx
│   │   │   │   ├── MessageBubble.tsx
│   │   │   │   ├── SourceCitation.tsx
│   │   │   │   └── ConfidenceIndicator.tsx
│   │   │   ├── Dashboard/
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   ├── Header.tsx
│   │   │   │   └── Stats.tsx
│   │   │   └── UI/
│   │   │       ├── Button.tsx
│   │   │       ├── Input.tsx
│   │   │       └── Spinner.tsx
│   │   ├── lib/
│   │   │   ├── api/
│   │   │   │   ├── client.ts
│   │   │   │   └── endpoints.ts
│   │   │   ├── hooks/
│   │   │   │   ├── useChat.ts
│   │   │   │   └── useAuth.ts
│   │   │   └── utils/
│   │   ├── types/
│   │   ├── package.json
│   │   └── Dockerfile
│   │
│   ├── api-gateway/                   # NestJS Gateway
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── app.module.ts
│   │   │   ├── modules/
│   │   │   │   ├── auth/
│   │   │   │   ├── chat/
│   │   │   │   ├── documents/
│   │   │   │   ├── feedback/
│   │   │   │   └── health/
│   │   │   ├── common/
│   │   │   │   ├── guards/
│   │   │   │   ├── interceptors/
│   │   │   │   └── filters/
│   │   │   └── config/
│   │   ├── prisma/
│   │   │   └── schema.prisma
│   │   ├── package.json
│   │   └── Dockerfile
│   │
│   └── ai-service/                    # FastAPI AI Service
│       ├── app/
│       │   ├── main.py
│       │   ├── api/
│       │   │   ├── routes/
│       │   │   │   ├── chat.py
│       │   │   │   ├── documents.py
│       │   │   │   └── health.py
│       │   │   └── schemas/
│       │   ├── agents/
│       │   │   ├── orchestrator.py
│       │   │   ├── retrieval.py
│       │   │   ├── drug.py
│       │   │   ├── protocol.py
│       │   │   ├── synthesis.py
│       │   │   └── evaluation.py
│       │   ├── core/
│       │   │   ├── rag/
│       │   │   │   ├── retriever.py
│       │   │   │   ├── reranker.py
│       │   │   │   └── pipeline.py
│       │   │   ├── llm/
│       │   │   │   ├── client.py
│       │   │   │   └── prompt.py
│       │   │   └── embeddings/
│       │   │       └── embedder.py
│       │   ├── services/
│       │   │   ├── chat_service.py
│       │   │   ├── document_service.py
│       │   │   └── evaluation_service.py
│       │   ├── models/
│       │   │   ├── database.py
│       │   │   └── schemas.py
│       │   ├── utils/
│       │   │   ├── cache.py
│       │   │   ├── logger.py
│       │   │   └── metrics.py
│       │   └── config/
│       │       └── settings.py
│       ├── tests/
│       │   ├── unit/
│       │   ├── integration/
│       │   └── e2e/
│       ├── requirements.txt
│       └── Dockerfile
│
├── infrastructure/
│   ├── docker/
│   │   ├── Dockerfile.web
│   │   ├── Dockerfile.gateway
│   │   └── Dockerfile.ai
│   ├── monitoring/
│   │   ├── prometheus/
│   │   │   └── prometheus.yml
│   │   └── grafana/
│   │       └── dashboards/
│   └── nginx/
│       └── nginx.conf
│
├── scripts/
│   ├── data-ingestion/
│   │   ├── ingest_documents.py
│   │   └── update_embeddings.py
│   ├── model-training/
│   │   ├── fine_tune.py
│   │   └── evaluate.py
│   └── deployment/
│       ├── deploy.sh
│       └── backup.sh
│
├── data/
│   ├── medical_documents/
│   ├── chunks/
│   └── embeddings/
│
├── docs/
│   ├── api/
│   │   ├── gateway-api.yaml
│   │   └── ai-api.yaml
│   ├── architecture/
│   │   ├── architecture.md
│   │   └── diagrams/
│   └── deployment/
│       └── deployment-guide.md
│
├── .github/
│   └── workflows/
│       ├── ci.yml
│       ├── deploy-gateway.yml
│       └── deploy-ai.yml
│
├── docker-compose.yml
├── docker-compose.dev.yml
├── docker-compose.prod.yml
├── .env.example
├── .gitignore
├── README.md
└── Makefile
```

---

## 🚀 Getting Started

### Prerequisites
- Python 3.11+
- Node.js 18+
- Docker & Docker Compose
- Git

### Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/TsegayIS122123/medintel-ai.git
cd medintel-ai

# 2. Set up environment variables
cp .env.example .env

# 3. Start all services with Docker
docker-compose up -d

# 4. Run database migrations
docker exec -it medintel-gateway npx prisma migrate deploy

# 5. Ingest medical documents
docker exec -it medintel-ai python scripts/ingest_documents.py

# 6. Access the application
# Frontend: http://localhost:3000
# API Gateway: http://localhost:4000
# API Docs: http://localhost:4000/docs
```

### Development Commands

```bash
# Frontend (Next.js)
cd apps/web
npm install
npm run dev

# Gateway (NestJS)
cd apps/api-gateway
npm install
npm run start:dev

# AI Service (FastAPI)
cd apps/ai-service
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

---

## 🚀 Deployment

### Production Deployment

```bash
# 1. Set production environment variables
cp .env.production .env

# 2. Build and deploy
docker-compose -f docker-compose.prod.yml up -d

# 3. Run migrations
docker exec -it medintel-gateway npx prisma migrate deploy

# 4. Seed documents
docker exec -it medintel-ai python scripts/seed_documents.py

# 5. Configure SSL (if using domain)
docker exec -it medintel-nginx certbot --nginx -d medintel.ai
```

### Deployment Targets

| Environment | Platform | URL |
|-------------|----------|-----|
| **Development** | Local | http://localhost:3000 |
| **Staging** | Railway | https://staging.medintel.ai |
| **Production** | AWS/GCP | https://medintel.ai |

---

## ✅ Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| **Response Time** | < 2 seconds | API monitoring (Prometheus) |
| **Diagnosis Accuracy** | 90%+ | Clinical validation |
| **Hallucination Rate** | < 10% | RAGAS evaluation |
| **User Satisfaction** | 4.5/5+ | User feedback surveys |
| **Offline Availability** | 100% | Uptime monitoring |
| **Language Coverage** | 4 languages | Supported languages |
| **Concurrent Users** | 1,000+ | Load testing (k6) |
| **Retention Rate** | 80%+ | Monthly active users |

---

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md).

### Development Workflow

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run tests (`npm test`, `pytest`)
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

### Code Standards

| Language | Tools |
|----------|-------|
| **Python** | PEP 8, Black, Flake8, mypy |
| **TypeScript** | ESLint, Prettier |
| **SQL** | PostgreSQL style guide |

---

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

---

## 👤 Author

**Tsegay Assefa Kidane**
- GitHub: [@TsegayIS122123](https://github.com/TsegayIS122123)
- LinkedIn: [tsegay-assefa-95a397336](https://linkedin.com/in/tsegay-assefa-95a397336)
- Email: tsegayassefa27@gmail.com
- Portfolio: [tsegayassefa.github.io](https://tsegayassefa.github.io)

---

## 🙏 Acknowledgments

- **10 Academy (Kifiya KAIM Program)** - AI/ML Training
- **Addis Ababa University** - Academic Foundation
- **Open Source Community** - Tools and Libraries
- **Ministry of Health Ethiopia** - Domain expertise
- **Healthcare Workers** - User feedback and validation

---

## 🔗 Links

| Platform | Link |
|----------|------|
| **GitHub** | [github.com/TsegayIS122123/medintel-ai](https://github.com/TsegayIS122123/medintel-ai) |
| **Documentation** | [docs.medintel.ai](https://docs.medintel.ai) |
| **Live Demo** | [medintel.ai](https://medintel.ai) |
| **API Docs** | [api.medintel.ai/docs](https://api.medintel.ai/docs) |
| **Issue Tracker** | [github.com/TsegayIS122123/medintel-ai/issues](https://github.com/TsegayIS122123/medintel-ai/issues) |

---

**Built with ❤️ in Addis Ababa, Ethiopia**

*MedIntel AI: Clinical Intelligence, Privacy First.*