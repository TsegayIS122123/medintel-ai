# Domain Models & Bounded Contexts

This document details the Domain-Driven Design (DDD) model for MedIntel AI, delineating our bounded contexts, aggregates, entities, and value objects.

---

## 1. Bounded Context Map

MedIntel AI is segmented into five primary Bounded Contexts. These boundaries align with service layers and PostgreSQL database models.

```
┌────────────────────────────────────────────────────────────────────────┐
│                                                                        │
│                      MEDINTEL AI BOUNDED CONTEXTS                      │
│                                                                        │
│  ┌─────────────────────────┐               ┌────────────────────────┐  │
│  │     Identity & Access   │               │   Tenant Directory     │  │
│  │         (Auth)          │◄─────────────►│      (Directory)       │  │
│  └────────────┬────────────┘               └───────────┬────────────┘  │
│               │                                        │               │
│               │                                        │               │
│               ▼                                        ▼               │
│  ┌─────────────────────────┐               ┌────────────────────────┐  │
│  │   Guideline Knowledge   │               │     Clinical Chat      │  │
│  │      (Knowledge)        │◄─────────────►│        (Chat)          │  │
│  └────────────┬────────────┘               └───────────┬────────────┘  │
│               │                                        │               │
│               └───────────────────┬────────────────────┘               │
│                                   ▼                                    │
│                    ┌──────────────────────────────┐                    │
│                    │   Audit, Safety & Telemetry  │                    │
│                    │         (Telemetry)          │                    │
│                    └──────────────────────────────┘                    │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Bounded Context Details

### A. Tenant Directory Context
- **Description**: Manages organizational hierarchies, clinics, and departments. Acts as the isolation anchor for all other domains.
- **Aggregate Root**: `Organization`
- **Entities**:
  - `Clinic` (representing a physical hospital/outpost facility)
  - `Department` (representing clinical specialties: e.g., Pediatrics, Emergency)
- **Value Objects**:
  - `TenantContext` (composed of `organizationId` and `clinicId`)

### B. Identity & Access Context
- **Description**: Manages authentication, token issuance, user registry, and RBAC permissions.
- **Aggregate Root**: `User`
- **Entities**:
  - `Session` (temporary active clinician logins)
- **Value Objects**:
  - `PasswordHash`
  - `ClinicianRole` (SYSTEM_ADMIN, ORG_ADMIN, CLINIC_ADMIN, DOCTOR, NURSE, RESEARCHER, HEALTH_WORKER)
  - `EmailAddress`

### C. Guideline Knowledge Context
- **Description**: Handles ingestion, document extraction, text chunking, vector embedding, metadata tagging, and lifecycle versioning of clinical protocols.
- **Aggregate Root**: `MedicalDocument`
- **Entities**:
  - `DocumentChunk` (a segment of guidelines tagged with vector embeddings)
- **Value Objects**:
  - `GuidelineVersion` (composed of `version`, `effectiveDate`, `expiryDate`, `supersededBy`)
  - `StoragePath` (reference to MinIO object key)
  - `Vector` (384-dimensional dense float array)

### D. Clinical Chat Context
- **Description**: Governs the conversational decision-support queries, LangGraph agent execution sequences, sources extraction, and feedback.
- **Aggregate Root**: `ChatSession` (represented as a series of interactions)
- **Entities**:
  - `ChatInteraction` (representing an individual question, synthesized answer, and confidence level)
  - `Feedback` (clinician rating, helpfulness review, and corrections)
- **Value Objects**:
  - `Citation` (mapping an answer slice to specific `DocumentChunk` origins)
  - `ConfidenceScore` (float from 0.0 to 1.0)
  - `LanguageScope` (English, Amharic, Oromo, Tigrinya)

### E. Audit, Safety & Telemetry Context
- **Description**: Registers immutable operations logs, security guardrail failures, token metrics, and OpenTelemetry trace contexts.
- **Aggregate Root**: `AuditEntry`
- **Entities**:
  - `AuditTrail` (cryptographically chained log lines)
  - `GuardrailsViolation` (alerts for prompt injections, hallucination rates, or PHI breaches)
- **Value Objects**:
  - `LogSeverity` (NONE, LOW, MEDIUM, HIGH)
  - `TelemetrySpan` (Trace ID / Span ID mapping context)
