# ADR 003: Multi-Tenancy and Row-Level Security (RLS)

## Status
Approved

## Context
MedIntel AI is designed to serve a variety of organizations in Ethiopia, including the Ministry of Health, local clinics, hospitals, NGOs, and universities. Due to the sensitive nature of clinical data and patient records (Protected Health Information - PHI), strict data tenant-level isolation is mandatory. A clinical officer at Clinic A must never be able to read patient histories, custom guidelines, or queries from Clinic B.

Relying solely on developers to include tenant filters (e.g., `WHERE tenant_id = x`) in every database query is error-prone and can lead to accidental data exposure.

## Decision
1. **Multi-Tenant Schema Design**: We define a hierarchical multi-tenant structure: `Organization -> Clinic -> Department -> User`.
2. **Database Isolation using PostgreSQL RLS**: We will enforce PostgreSQL Row-Level Security (RLS) on all data-critical tables (`medical_documents`, `chat_history`, `audit_logs`). 
3. **Gateway Context Injection**: The NestJS gateway, acting as the Backend for Frontend (BFF), parses the user's JWT, extracts the tenant identifier (`clinic_id`), and configures the database session tenant context (e.g., executing `SET LOCAL app.current_clinic_id = '...'` within the database transaction) before running queries.

```sql
-- Example RLS Policy
ALTER TABLE chat_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY clinic_isolation_policy ON chat_history
    USING (clinic_id = current_setting('app.current_clinic_id', true));
```

## Consequences
- **Secure by Default**: Even if a developer forgets to apply a filter in the code, the database itself blocks access to rows that do not match the session's tenant context.
- **Auditing Compliance**: Simplifies compliance with clinical data protection guidelines.
- **ORM Complexities**: Requires custom wrappers in Prisma (e.g., Prisma Middleware or Extension) to execute database session variable initialization (`SET LOCAL`) before query execution.
