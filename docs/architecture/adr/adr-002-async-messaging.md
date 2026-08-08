# ADR 002: Asynchronous Messaging with RabbitMQ

## Status
Approved

## Context
The MedIntel AI platform performs complex, resource-heavy tasks including document ingestion (PDF extraction, semantic chunking, high-dimensional vector embeddings creation), multi-agent clinical evaluation, multilingual translation, and continuous RAGAS testing. Performing these operations synchronously in the main thread of NestJS gateway or FastAPI service blocks the event loop, increases client request latency, and leads to timeout errors when processing large medical textbooks (e.g., 50MB+ MOH guidelines).

We need an asynchronous execution model that provides:
- Request queueing
- Load leveling (preventing CPU spikes from crash-looping HTTP containers)
- Retry logic and dead-letter queues (DLQ)
- Distributed processing via scaling worker containers independently

## Decision
We will deploy **RabbitMQ** as our primary message broker. NestJS API Gateway acts as a publisher. FastAPI services and Python micro-workers (e.g., `embedding-worker`, `ingestion-worker`) act as subscribers.

For background jobs that require queue orchestration, the system utilizes the AMQP protocol. Standardized event schemas are maintained in `packages/events` to ensure type-safe messaging between the Node.js API Gateway and Python AI workers.

## Consequences
- **Improved Responsiveness**: Users receive immediate confirmation (e.g., "Document is processing") when uploading guidelines.
- **Fault Tolerance**: If a worker node crashes during a heavy embedding task, the message remains in RabbitMQ and is automatically re-delivered to another worker.
- **Scalability**: During high load, we can spin up multiple `embedding-worker` or `inference-worker` containers without changing the NestJS gateway logic.
- **Operational Complexity**: Adds RabbitMQ as an infrastructure dependency, requiring active queue monitoring (using Prometheus/Grafana or RabbitMQ Management UI).
