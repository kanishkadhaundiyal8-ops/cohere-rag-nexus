import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { generationLogs, chunks, searchQueries } from "@db/schema";
import { desc } from "drizzle-orm";
import {
  generateText,
  embedTexts,
  cosineSimilarity,
  mockEmbedTexts,
  mockGenerateText,
} from "../lib/cohere";
import { env } from "../lib/env";

export const generationRouter = createRouter({
  // ─── Direct text generation ───────────────────────────────────
  generate: publicQuery
    .input(
      z.object({
        query: z.string().min(1),
        context: z.string().optional(),
        model: z.string().default("command-r-plus"),
      })
    )
    .mutation(async ({ input }) => {
      const startTime = Date.now();
      const hasApiKey = !!env.cohereApiKey;

      const result = hasApiKey
        ? await generateText(input.query, input.context, input.model)
        : mockGenerateText(input.query, input.context);

      const latencyMs = Date.now() - startTime;

      // Log generation
      await getDb().insert(generationLogs).values({
        query: input.query,
        context: input.context ? { context: input.context } : null,
        response: result.text,
        model: input.model,
        tokensUsed: result.tokensUsed,
        latencyMs,
      });

      return {
        response: result.text,
        tokensUsed: result.tokensUsed,
        latencyMs,
      };
    }),

  // ─── Full RAG pipeline ────────────────────────────────────────
  rag: publicQuery
    .input(
      z.object({
        query: z.string().min(1),
        topK: z.number().default(5),
      })
    )
    .mutation(async ({ input }) => {
      const startTime = Date.now();
      const db = getDb();
      const hasApiKey = !!env.cohereApiKey;

      // 1. Embed the query
      const queryEmbedding = hasApiKey
        ? (await embedTexts([input.query], "search_query"))[0]
        : (await mockEmbedTexts([input.query]))[0];

      // 2. Retrieve relevant chunks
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

      // 3. Build context from retrieved chunks
      const context = scored
        .map((s, i) => `[${i + 1}] ${s.content}`)
        .join("\n\n");

      // 4. Generate response
      const genResult = hasApiKey
        ? await generateText(input.query, context)
        : mockGenerateText(input.query, context);

      const latencyMs = Date.now() - startTime;

      // 5. Log everything
      await db.insert(searchQueries).values({
        query: input.query,
        resultsCount: scored.length,
        latencyMs: Math.floor(latencyMs / 2),
      });

      await db.insert(generationLogs).values({
        query: input.query,
        context: { sources: scored.map((s) => s.id) },
        response: genResult.text,
        model: "command-r-plus",
        tokensUsed: genResult.tokensUsed,
        latencyMs,
      });

      return {
        response: genResult.text,
        sources: scored.map((s) => ({
          id: s.id,
          documentId: s.documentId,
          content: s.content,
          score: Math.round(s.score * 10000) / 10000,
          chunkIndex: s.chunkIndex,
        })),
        tokensUsed: genResult.tokensUsed,
        latencyMs,
      };
    }),

  // ─── Generation history ───────────────────────────────────────
  history: publicQuery
    .input(z.object({ limit: z.number().default(20) }).optional())
    .query(async ({ input }) => {
      const db = getDb();
      const limit = input?.limit ?? 20;
      return db
        .select()
        .from(generationLogs)
        .orderBy(desc(generationLogs.createdAt))
        .limit(limit);
    }),
});
