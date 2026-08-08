# ADR 004: Modular Monorepo Architecture

## Status
Approved

## Context
MedIntel AI consists of a React/Next.js frontend, a NestJS API gateway, a FastAPI AI orchestrator, and several specialized background micro-workers (Python and Node). Keeping these services in separate repositories complicates deployment orchestration, dependency alignment, local setup, and model synchronization. 

Conversely, a flat monolothic structure leads to code duplication, boundary erosion, and long build times in CI/CD.

## Decision
We adopt a **Modular Monorepo Structure** using **Yarn Workspaces** or **PNPM Workspaces**. The code is split into three main top-level folders:
1. `apps/`: User-facing web application and the main API gateway BFF.
2. `services/`: Dedicated, single-purpose background workers (e.g., embedding-worker, ingestion-worker) which can be scaled independently.
3. `packages/`: Reusable, domain-driven modules, ensuring clean code reuse without duplicating logic:
   - `domain`: Vector adapters, data schemas, clinical rules, and interfaces.
   - `config`: Features flags, secret loaders, env validators.
   - `shared`: Standard sanitization, exceptions, math utils.
   - `events`: Centralized AMQP message types.
   - `logging`: Unified OpenTelemetry logger wrapper.

## Consequences
- **Code Sharing**: Share TypeScript definitions, config validation, and events definitions between gateway and frontend directly.
- **Microservices Path**: Because workers and services are isolated in `services/` and `apps/`, they can easily be built as independent Docker images and deployed to Kubernetes.
- **Build Caching**: Monorepo tools (e.g., Turborepo or Nx) can be integrated later to cache builds and run tests only for modified packages.
- **Dependency Management**: Requires clean dependency configurations in package files to avoid workspace bleed (packages importing sibling packages incorrectly).
