import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { chunks, searchQueries } from "@db/schema";
import { desc } from "drizzle-orm";
import { embedTexts, cosineSimilarity, mockEmbedTexts } from "../lib/cohere";
import { env } from "../lib/env";

export const searchRouter = createRouter({
  // ─── Semantic search ──────────────────────────────────────────
  semantic: publicQuery
    .input(
      z.object({
        query: z.string().min(1),
        topK: z.number().default(5),
      })
    )
    .query(async ({ input }) => {
      const startTime = Date.now();
      const db = getDb();

      // Embed the query
      const hasApiKey = !!env.cohereApiKey;
      const queryEmbedding = hasApiKey
        ? (await embedTexts([input.query], "search_query"))[0]
        : (await mockEmbedTexts([input.query]))[0];

      // Get all chunks with embeddings
      const allChunks = await db
        .select({
          id: chunks.id,
          documentId: chunks.documentId,
          content: chunks.content,
          embedding: chunks.embedding,
          chunkIndex: chunks.chunkIndex,
          createdAt: chunks.createdAt,
        })
        .from(chunks)
        .orderBy(desc(chunks.createdAt));

      // Compute cosine similarity for each chunk
      const scored = allChunks
        .map((chunk) => {
          const embedding = chunk.embedding as number[] | null;
          if (!embedding || !Array.isArray(embedding)) return null;
          const score = cosineSimilarity(queryEmbedding, embedding);
          return { ...chunk, score };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null)
        .sort((a, b) => b.score - a.score)
        .slice(0, input.topK);

      const latencyMs = Date.now() - startTime;

      // Log the search
      await db.insert(searchQueries).values({
        query: input.query,
        resultsCount: scored.length,
        latencyMs,
      });

      return {
        results: scored.map((s) => ({
          id: s.id,
          documentId: s.documentId,
          content: s.content,
          score: Math.round(s.score * 10000) / 10000,
          chunkIndex: s.chunkIndex,
        })),
        latencyMs,
      };
    }),

  // ─── Hybrid search (keyword + semantic) ───────────────────────
  hybrid: publicQuery
    .input(
      z.object({
        query: z.string().min(1),
        topK: z.number().default(5),
      })
    )
    .query(async ({ input }) => {
      const startTime = Date.now();
      const db = getDb();

      // Get all chunks
      const allChunks = await db
        .select({
          id: chunks.id,
          documentId: chunks.documentId,
          content: chunks.content,
          embedding: chunks.embedding,
          chunkIndex: chunks.chunkIndex,
        })
        .from(chunks)
        .orderBy(desc(chunks.createdAt));

      const queryWords = input.query.toLowerCase().split(/\s+/);

      // Embed the query
      const hasApiKey = !!env.cohereApiKey;
      const queryEmbedding = hasApiKey
        ? (await embedTexts([input.query], "search_query"))[0]
        : (await mockEmbedTexts([input.query]))[0];

      // Score by both keyword and semantic similarity
      const scored = allChunks
        .map((chunk) => {
          const embedding = chunk.embedding as number[] | null;
          const contentLower = chunk.content.toLowerCase();

          // Keyword score
          const keywordMatches = queryWords.filter((w) =>
            contentLower.includes(w)
          ).length;
          const keywordScore =
            queryWords.length > 0 ? keywordMatches / queryWords.length : 0;

          // Semantic score
          const semanticScore =
            embedding && Array.isArray(embedding)
              ? cosineSimilarity(queryEmbedding, embedding)
              : 0;

          // Combined score (weighted)
          const score = semanticScore * 0.7 + keywordScore * 0.3;

          return { ...chunk, score, semanticScore, keywordScore };
        })
        .filter((item) => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, input.topK);

      const latencyMs = Date.now() - startTime;

      // Log the search
      await db.insert(searchQueries).values({
        query: input.query,
        resultsCount: scored.length,
        latencyMs,
      });

      return {
        results: scored.map((s) => ({
          id: s.id,
          documentId: s.documentId,
          content: s.content,
          score: Math.round(s.score * 10000) / 10000,
          semanticScore: Math.round(s.semanticScore * 10000) / 10000,
          keywordScore: Math.round(s.keywordScore * 10000) / 10000,
          chunkIndex: s.chunkIndex,
        })),
        latencyMs,
      };
    }),

  // ─── Search history ───────────────────────────────────────────
  history: publicQuery
    .input(z.object({ limit: z.number().default(20) }).optional())
    .query(async ({ input }) => {
      const db = getDb();
      const limit = input?.limit ?? 20;
      return db
        .select()
        .from(searchQueries)
        .orderBy(desc(searchQueries.createdAt))
        .limit(limit);
    }),
});
