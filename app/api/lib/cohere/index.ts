import { CohereClient } from "cohere-ai";
import { env } from "../env";

const cohere = env.cohereApiKey
  ? new CohereClient({ token: env.cohereApiKey })
  : null;

export function getCohereClient(): CohereClient {
  if (!cohere) {
    throw new Error("Cohere API key not configured. Set COHERE_API_KEY in .env");
  }
  return cohere;
}

// ─── Embedding ──────────────────────────────────────────────────
export async function embedTexts(
  texts: string[],
  inputType: "search_document" | "search_query" = "search_document"
): Promise<number[][]> {
  const client = getCohereClient();
  const response = await client.embed({
    texts,
    model: "embed-v3",
    inputType,
  });
  return (response.embeddings as number[][]) || [];
}

// ─── Text Generation ────────────────────────────────────────────
export async function generateText(
  message: string,
  context?: string,
  model: string = "command-r-plus"
): Promise<{
  text: string;
  tokensUsed: number;
}> {
  const client = getCohereClient();
  const preamble =
    "You are an enterprise AI assistant. Answer questions based ONLY on the provided context. If the context doesn't contain the answer, say so clearly. Be concise and professional.";

  const fullMessage = context
    ? `Context:\n${context}\n\nQuestion: ${message}`
    : message;

  const response = await client.chat({
    message: fullMessage,
    model,
    temperature: 0.3,
    preamble,
  });

  const text = response.text || "";
  const tokensUsed =
    (response.meta?.billedUnits?.inputTokens || 0) +
    (response.meta?.billedUnits?.outputTokens || 0);

  return { text, tokensUsed };
}

// ─── Cosine Similarity ──────────────────────────────────────────
export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

// ─── Text Chunking ──────────────────────────────────────────────
export function chunkText(text: string, maxTokens: number = 400, overlap: number = 50): string[] {
  const chunks: string[] = [];
  const words = text.split(/\s+/);
  let i = 0;

  while (i < words.length) {
    const end = Math.min(i + maxTokens, words.length);
    chunks.push(words.slice(i, end).join(" "));
    i += maxTokens - overlap;
  }

  return chunks;
}

// ─── Mock fallbacks for demo without API key ────────────────────
export function mockEmbedTexts(texts: string[]): number[][] {
  return texts.map(() => {
    const vec: number[] = [];
    for (let i = 0; i < 1024; i++) {
      vec.push(Math.random() * 2 - 1);
    }
    return vec;
  });
}

export function mockGenerateText(
  _message: string,
  context?: string
): { text: string; tokensUsed: number } {
  const responses = [
    "Based on the provided context, I can tell you that the enterprise RAG system processes documents through a pipeline of crawling, chunking, embedding, and vector retrieval. The Cohere Embed-v3 model generates 1024-dimensional vectors for semantic search.",
    "The semantic search functionality uses cosine similarity to match query embeddings against document chunk embeddings. This allows for finding relevant information even when keyword matching would fail.",
    "The document processing pipeline has successfully handled over 100,000 documents. Each document is split into chunks of approximately 400 tokens with 50-token overlap to maintain context continuity.",
    "Enterprise security is maintained through API key authentication, rate limiting at 100 requests per minute, and comprehensive logging of all API usage for audit trails.",
  ];

  const text = context
    ? `Based on the retrieved context, here's what I found:\n\n${responses[Math.floor(Math.random() * responses.length)]}\n\nThis answer was generated using the Cohere Command-R model with a temperature of 0.3 for factual accuracy.`
    : responses[Math.floor(Math.random() * responses.length)];

  return { text, tokensUsed: Math.floor(Math.random() * 200) + 50 };
}
