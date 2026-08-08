# ADR 001: Vector Store Adapter Abstraction

## Status
Approved

## Context
MedIntel AI requires vector similarity search to execute dense retrieval in its clinical Retrieval-Augmented Generation (RAG) system. While PostgreSQL with the `pgvector` extension is selected as the database for the initial implementation due to its simplicity, ease of deployment in single-node environments (e.g., local clinic servers), and unified transaction management, enterprise scaling may eventually require migrating to dedicated vector databases such as Qdrant, Milvus, or Weaviate to handle hundreds of thousands of documents, complex partitioning, or advanced hybrid querying.

Direct dependency on pgvector-specific Python packages or raw SQL queries within the retrieval agent would couple the business logic to PostgreSQL, resulting in high refactoring costs in the future.

## Decision
We will define an abstract `VectorStoreAdapter` interface in `packages/domain/vector_store.py` (and the corresponding Python packages). All RAG ingestion and retrieval operations must interact solely with this interface. 

The implementation will default to a `PgVectorStoreAdapter`, which encapsulates the pgvector schema and querying logic.

## Consequences
- **Loose Coupling**: The retrieval and chunk-indexing systems will remain agnostic to the underlying vector database.
- **Portability**: Switching from PostgreSQL to a dedicated vector store (e.g., Qdrant) will only require writing a new adapter subclass and updating the configuration class, with zero changes to the LangGraph retrieval nodes.
- **Testing**: We can easily mock the `VectorStoreAdapter` in unit tests, avoiding the need for a running PostgreSQL instance with pgvector during local unit testing.
