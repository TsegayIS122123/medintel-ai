# C4 Architecture Diagrams

This document contains C4 Context (Level 1) and Container (Level 2) diagrams for the MedIntel AI clinical intelligence platform.

---

## 1. System Context Diagram (Level 1)

The System Context diagram shows the MedIntel AI platform in the context of the Ethiopian healthcare ecosystem, detailing actors and external dependencies.

```mermaid
flowchart TD
    actor Clinician["Clinician (Doctor / Nurse / Health Worker)"]
    actor Admin["System Administrator"]
    
    subgraph MedIntelSystem["MedIntel AI System Boundary"]
        System["MedIntel AI Platform\n(Clinical Decision Support, Guidelines, Audits)"]
    end
    
    subgraph ExternalServices["External Systems & Dependencies"]
        OllamaLocal["Ollama Local LLM Service\n(Llama 3 8B - Offline)"]
        OllamaCloud["Ollama/Cloud LLM API\n(Online Fallback)"]
        MOH["Ministry of Health API\n(Guideline Sync - Online)"]
    end

    Clinician -->|Queries medical guidelines, uploads cases| System
    Admin -->|Configures tenants, updates system settings| System
    
    System -->|Local inference requests| OllamaLocal
    System -->|Cloud inference requests| OllamaCloud
    System -->|Syncs clinical guideline updates| MOH
```

---

## 2. Container Diagram (Level 2)

The Container diagram decomposes the MedIntel AI System into its deployable runtime modules, showing data stores, brokers, API boundaries, and caching layers.

```mermaid
flowchart TB
    subgraph ClientLayer["Client Layer (PWA / Browser)"]
        WebPWA["Next.js Web / PWA\n(TypeScript, Tailwind CSS)\n- Offline Caching via IndexedDB\n- Render chat, citations, analytics"]
    end

    subgraph APIBoundary["API Gateway & Reverse Proxy"]
        Nginx["Nginx Reverse Proxy\n(SSL Termination, Path Routing)\n- Routes /api/v1/ to Gateway\n- Routes / to Frontend"]
        Gateway["NestJS API Gateway / BFF\n(TypeScript, Prisma)\n- Multi-tenant routing & context setup\n- Auth boundary (JWT/RBAC)\n- Row-Level Security (RLS) validation\n- Audit logger & feature flags"]
    end

    subgraph Messaging["Message Broker"]
        RabbitMQ{{"RabbitMQ Broker\n(AMQP Event Bus)\n- chat.requests\n- document.uploads\n- task.events"}}
    end

    subgraph DatabaseLayer["Data & Storage Layer"]
        PG[("PostgreSQL\n- Multi-Tenant Tables\n- Immutable Audit Logs\n- pgvector Vector Embeddings")]
        Redis[("Redis Cache\n- JWT Blacklists\n- Semantic Query Cache\n- BullMQ Job Queue State")]
        MinIO[("MinIO Object Store\n- Guideline PDFs\n- PHI attachments")]
    end

    subgraph AIService["AI Service & Orchestration Layer"]
        FastAPI["FastAPI Orchestrator\n(Python, LangGraph)\n- Multi-agent workflow execution\n- Local translation layer\n- Model registry manager\n- Prompt template registry"]
        
        subgraph Workers["Asynchronous Workers"]
            IngestWorker["Ingestion Worker\n(Chunking, Embedding, Reranking)"]
            AgentWorker["Agent Worker\n(Graph execution & evaluation)"]
            EvalWorker["Evaluation Worker\n(Continuous RAGAS eval)"]
            TransWorker["Translation Worker\n(Amharic, Oromo, Tigrinya)"]
        end
    end

    subgraph Models["AI Models (served locally via Ollama / HF)"]
        Llama3["Llama 3 8B\n(Inference Model)"]
        SentenceBERT["Sentence-BERT\n(Embeddings - 384d)"]
        CrossEncoder["Cross-Encoder\n(Reranking - MS-MARCO)"]
    end

    %% Web App Flow
    WebPWA -->|HTTPS / WSS| Nginx
    Nginx -->|Reverse Proxy| Gateway
    
    %% Gateway Flow
    Gateway -->|Read/Write| PG
    Gateway -->|Session & API Cache| Redis
    Gateway -->|Uploads| MinIO
    Gateway -->|Enqueue Jobs| RabbitMQ
    
    %% Async Broker routing
    RabbitMQ -->|Ingestion Jobs| IngestWorker
    RabbitMQ -->|Chat Requests| AgentWorker
    RabbitMQ -->|Translation Jobs| TransWorker
    RabbitMQ -->|Evaluation Tasks| EvalWorker
    
    %% Workers & FastAPI Orchestrator Flow
    FastAPI -->|Direct API Call| Gateway
    IngestWorker -->|Fetch Document| MinIO
    IngestWorker -->|Write Vector Chunks| PG
    AgentWorker -->|Vector Query / RLS| PG
    AgentWorker -->|Get Cached Prompts| Redis
    
    %% Worker Model usage
    IngestWorker -->|Generate Vectors| SentenceBERT
    AgentWorker -->|Rerank Results| CrossEncoder
    AgentWorker -->|Model Inference| Llama3
    TransWorker -->|Local translation| Llama3
    
    %% Monitoring & Observability
    subgraph Observability["Observability Infrastructure"]
        OTel["OpenTelemetry Collector"]
        Prometheus["Prometheus\n(Metrics)"]
        Loki["Grafana Loki\n(Log Aggregation)"]
        Langfuse["Langfuse\n(Agent Trace & Eval)"]
    end
    
    Gateway -.->|OTel Traces & Logs| OTel
    FastAPI -.->|OTel Traces & Logs| OTel
    AgentWorker -.->|Graph Traces| Langfuse
    OTel -.-> Prometheus
    OTel -.-> Loki
```
