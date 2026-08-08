# Security Threat Model & Definition of Done (DoD)

This document details the security threat modeling for the MedIntel AI clinical platform and outlines the engineering standards required for milestone completion.

---

## 1. Security Threat Model (STRIDE)

MedIntel AI manages Protected Health Information (PHI) and clinical guidelines, making security a primary design constraint. Below is the STRIDE threat matrix mapping.

### Spoofing Identity
- **Threat**: Attackers masquerade as clinical users or system administrators to view patient details or override guidelines.
- **Mitigation**: Multi-tenant authentication using JWT tokens with short expiry (15 mins) and secure refresh tokens stored in HTTP-only cookies. Strict RBAC (Role-Based Access Control) verification at the API Gateway.

### Tampering with Data
- **Threat**: Malicious upload of corrupted medical guidelines (RAG poisoning) or modification of audit trails to cover malpractice.
- **Mitigation**: Guideline PDFs are scanned (ClamAV) and stored in MinIO with read-only access roles. Audit logs are written to an append-only PostgreSQL table secured by cryptographic hashes (each log entry contains a hash of the previous log entry).

### Repudiation
- **Threat**: A user performs a diagnostic override or accesses patient details but denies doing so.
- **Mitigation**: Every read and write of patient records or AI clinical decisions is recorded in the immutable audit database with the user's ID, clinic context, IP address, and timestamp.

### Information Disclosure
- **Threat**: Patient data leaks through RAG responses, or clinicians from Clinic A view search suggestions based on Clinic B's records.
- **Mitigation**: Strict PostgreSQL Row-Level Security (RLS) restricts database queries based on the tenant context (`clinic_id`). Personal Health Information (PHI) columns are encrypted at rest using AES-GCM-256.

### Denial of Service (DoS)
- **Threat**: Flooding the multi-agent system with queries, causing Llama 3/Ollama to freeze and block other clinicians.
- **Mitigation**: API Rate Limiting enforced via Redis at the NestJS gateway. Heavy execution paths are handled asynchronously via RabbitMQ to level traffic spikes.

### Elevation of Privilege
- **Threat**: A doctor or nurse edits MOH guidelines or modifies system settings reserved for admins.
- **Mitigation**: RBAC middleware in NestJS enforces permission barriers on all mutating endpoints.

---

## 2. Medical Safety Guardrails

- **Prompt Injection Protection**: Input sanitization blocks common prompt-override payloads. NeMo Guardrails check input tokens against safety classification patterns before sending queries to LangGraph.
- **Hallucination Detection**: The Synthesis Agent's drafts are reviewed by the Evaluation Agent. The evaluation agent checks that all output assertions are explicitly mapped to retrieved document chunks. If the confidence score drops below 0.7, a self-correction loop rewrites the query and executes re-retrieval.

---

## 3. Definition of Done (DoD)

To ensure production-grade engineering, a milestone is not complete unless it satisfies the following rules:

### Code Quality & Standards
- All code must pass static analysis (`npm run lint`, `flake8`, `mypy` type checking).
- No console logs, debug statements, or dead code allowed in production files.
- Variable and function names must be descriptive and follow standard style guides (PEP 8 for Python, ESLint/Prettier for TS).

### Database & Migration
- All database modifications must be managed via versioned Prisma migrations.
- Row-Level Security (RLS) must be explicitly enabled and tested for any new data-carrying tables.
- Seeders must be updated to cover mock tenant data for testing.

### Testing Requirements
- Unit test coverage of at least 80% for all new logic.
- Integration tests must verify API contract adherence and error response structures.
- Tests must execute successfully in the CI environment (GitHub Actions setup mock database/services).

### Observability
- Every new route or background worker must emit OpenTelemetry trace contexts.
- Critical operations (e.g., token usage, model inference time, queue delays) must expose Prometheus metrics.
- Logs must categorize entries into defined channels (`AUDIT`, `SECURITY`, `INFERENCE`, `MEDICAL`, `SYSTEM`).

### Documentation
- Code architecture files, API specs, and ADRs must be updated.
- Environment variables must be documented in `.env.example`.
