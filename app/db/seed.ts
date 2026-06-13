import { getDb } from "../api/queries/connection";
import { documents, chunks } from "./schema";

const demoDocs = [
  {
    title: "RAG Architecture Overview",
    content: `Retrieval-Augmented Generation (RAG) is an AI framework that retrieves facts from an external knowledge base to ground large language models (LLMs) on the most accurate, up-to-date information. RAG combines the generative capabilities of LLMs with information retrieval systems.

The RAG pipeline consists of several key stages:
1. Document Ingestion: Documents are collected from various sources including web crawlers, file uploads, and API integrations.
2. Text Chunking: Documents are split into smaller segments, typically 400-512 tokens each, with overlapping windows to preserve context.
3. Embedding Generation: Each chunk is converted into a high-dimensional vector using embedding models like Cohere Embed-v3.
4. Vector Storage: Embeddings are stored in a vector database optimized for similarity search.
5. Query Processing: User queries are embedded and matched against stored vectors using cosine similarity.
6. Context Assembly: Top-k matching chunks are retrieved and assembled as context for the LLM.
7. Response Generation: The LLM generates a response grounded in the retrieved context.

Benefits of RAG include reduced hallucination, access to proprietary data, and improved factual accuracy.`,
    source: "manual",
    status: "completed" as const,
    chunkCount: 4,
    tokenCount: 215,
  },
  {
    title: "Cohere Embed Model Documentation",
    content: `Cohere Embed is a powerful embedding model that converts text into numerical vectors. The embed-v3 model generates 1024-dimensional vectors that capture semantic meaning.

Key features of Cohere Embed:
- High-quality embeddings optimized for semantic search
- Support for both search_document and search_query input types
- Batch processing capability (up to 96 texts per request)
- Industry-leading performance on BEIR and MTEB benchmarks

The embedding process works by feeding text through a transformer neural network that has been trained on massive amounts of data. The output is a dense vector representation where similar texts are positioned close together in vector space.

For enterprise applications, Cohere Embed supports:
- Multi-tenant embedding spaces
- Custom fine-tuning on domain-specific data
- High-throughput batch processing
- On-premise deployment options

Integration is straightforward using the Cohere Python SDK or REST API.`,
    source: "manual",
    status: "completed" as const,
    chunkCount: 3,
    tokenCount: 178,
  },
  {
    title: "Enterprise Security Guidelines",
    content: `Enterprise AI platforms must implement comprehensive security measures to protect sensitive data and ensure compliance.

Key security principles:
1. Authentication: OAuth 2.0 with JWT tokens for secure API access
2. Authorization: Role-based access control (RBAC) with user and admin roles
3. Data Encryption: TLS 1.3 for data in transit, AES-256 for data at rest
4. Rate Limiting: Configurable request throttling to prevent abuse
5. Audit Logging: Comprehensive logging of all API requests and responses
6. Input Validation: Strict schema validation using Zod to prevent injection attacks
7. PII Detection: Automatic detection and redaction of personally identifiable information

Compliance standards:
- SOC 2 Type II certified infrastructure
- GDPR-compliant data handling
- HIPAA-ready for healthcare applications
- FedRAMP authorization for government use

The platform uses a defense-in-depth strategy with multiple layers of security controls.`,
    source: "manual",
    status: "completed" as const,
    chunkCount: 3,
    tokenCount: 165,
  },
  {
    title: "Vector Database Comparison",
    content: `Vector databases are specialized storage systems designed for high-dimensional vector data. They enable efficient similarity search using algorithms like HNSW, IVF, and exact k-NN.

Popular vector database options:
- Pinecone: Fully managed, auto-scaling, metadata filtering
- Weaviate: Open-source, GraphQL interface, modular AI integrations
- Milvus: Distributed architecture, GPU acceleration, billion-scale vectors
- Qdrant: Rust-based, filterable payload, on-premise deployment
- pgvector: PostgreSQL extension, familiar SQL interface, ACID compliance

For our RAG platform, we use an in-memory vector store with cosine similarity for smaller datasets, with the option to migrate to Pinecone or Weaviate for production-scale deployments.

Performance considerations:
- Indexing time scales with vector dimensionality
- Query latency depends on index type and vector count
- Memory usage grows linearly with stored vectors
- Batch operations are significantly more efficient than individual inserts`,
    source: "manual",
    status: "completed" as const,
    chunkCount: 3,
    tokenCount: 182,
  },
  {
    title: "Chunking Strategies for Large Documents",
    content: `Text chunking is a critical preprocessing step in RAG systems. The choice of chunking strategy significantly impacts retrieval quality.

Common chunking strategies:
1. Fixed-size chunking: Split text into uniform chunks of N tokens. Simple but may break semantic units.
2. Recursive chunking: Split hierarchically by paragraphs, then sentences, then tokens. Preserves structure.
3. Semantic chunking: Group sentences by semantic similarity before chunking. More computationally expensive.
4. Agentic chunking: Use an LLM to identify natural boundaries. Most sophisticated but slowest.

Best practices:
- Use overlapping windows (typically 10-20% overlap) to preserve context across chunk boundaries
- Keep chunks between 200-500 tokens for optimal embedding quality
- Preserve document structure headers in chunk metadata
- Consider the specific use case when choosing chunk size
- Evaluate retrieval quality with different chunk sizes

Our platform uses a recursive chunking strategy with 400-token chunks and 50-token overlap, which provides excellent retrieval quality across diverse document types.`,
    source: "manual",
    status: "completed" as const,
    chunkCount: 4,
    tokenCount: 198,
  },
];

async function seed() {
  const db = getDb();
  console.log("Seeding database...");

  for (const doc of demoDocs) {
    const result = await db.insert(documents).values(doc);
    const docId = Number(result[0].insertId);

    // Create simple chunks for each document
    const paragraphs = doc.content.split("\n\n").filter((p) => p.trim());
    for (let i = 0; i < Math.min(paragraphs.length, doc.chunkCount); i++) {
      await db.insert(chunks).values({
        documentId: docId,
        content: paragraphs[i] || doc.content.slice(i * 400, (i + 1) * 400),
        chunkIndex: i,
        // Store a mock embedding as a JSON array of 1024 floats
        embedding: JSON.stringify(
          Array.from({ length: 1024 }, () => Math.random() * 2 - 1)
        ) as unknown as string,
      });
    }
  }

  console.log(`Seeded ${demoDocs.length} documents with chunks`);
}

seed().catch(console.error);
