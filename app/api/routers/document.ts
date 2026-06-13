import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { documents, chunks } from "@db/schema";
import { eq, desc, count } from "drizzle-orm";
import { embedTexts, chunkText, mockEmbedTexts } from "../lib/cohere";
import { env } from "../lib/env";

export const documentRouter = createRouter({
  // ─── List documents with pagination ───────────────────────────
  list: publicQuery
    .input(
      z.object({
        page: z.number().default(1),
        limit: z.number().default(20),
        status: z.string().optional(),
      })
    )
    .query(async ({ input }) => {
      const db = getDb();
      const offset = (input.page - 1) * input.limit;

      const where = input.status
        ? eq(documents.status, input.status as "pending" | "processing" | "completed" | "error")
        : undefined;

      const [docs, totalResult] = await Promise.all([
        db
          .select()
          .from(documents)
          .where(where)
          .orderBy(desc(documents.createdAt))
          .limit(input.limit)
          .offset(offset),
        db
          .select({ value: count() })
          .from(documents)
          .where(where),
      ]);

      return { documents: docs, total: totalResult[0]?.value ?? 0 };
    }),

  // ─── Get single document ──────────────────────────────────────
  getById: publicQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const result = await db
        .select()
        .from(documents)
        .where(eq(documents.id, input.id))
        .limit(1);
      return result[0] ?? null;
    }),

  // ─── Create document ──────────────────────────────────────────
  create: publicQuery
    .input(
      z.object({
        title: z.string().min(1),
        content: z.string().min(1),
        source: z.string().default("manual"),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(documents).values({
        title: input.title,
        content: input.content,
        source: input.source,
        status: "pending",
      });
      const docId = Number(result[0].insertId);
      return { id: docId, ...input, status: "pending" as const };
    }),

  // ─── Delete document ──────────────────────────────────────────
  delete: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(chunks).where(eq(chunks.documentId, input.id));
      await db.delete(documents).where(eq(documents.id, input.id));
      return { success: true };
    }),

  // ─── Process document (chunk + embed) ─────────────────────────
  process: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const startTime = Date.now();

      // Get document
      const docResult = await db
        .select()
        .from(documents)
        .where(eq(documents.id, input.id))
        .limit(1);

      const doc = docResult[0];
      if (!doc) throw new Error("Document not found");

      // Update status to processing
      await db
        .update(documents)
        .set({ status: "processing" })
        .where(eq(documents.id, input.id));

      try {
        // Chunk the document
        const chunkTexts = chunkText(doc.content, 400, 50);

        // Generate embeddings
        const hasApiKey = !!env.cohereApiKey;
        const embeddings = hasApiKey
          ? await embedTexts(chunkTexts, "search_document")
          : mockEmbedTexts(chunkTexts);

        // Insert chunks
        const chunkValues = chunkTexts.map((content, index) => ({
          documentId: input.id,
          content,
          embedding: embeddings[index] as unknown as string,
          chunkIndex: index,
        }));

        for (const chunkValue of chunkValues) {
          await db.insert(chunks).values(chunkValue);
        }

        // Update document status
        await db
          .update(documents)
          .set({
            status: "completed",
            chunkCount: chunkTexts.length,
            tokenCount: doc.content.split(/\s+/).length,
          })
          .where(eq(documents.id, input.id));

        return { chunkCount: chunkTexts.length, latencyMs: Date.now() - startTime };
      } catch (error) {
        await db
          .update(documents)
          .set({ status: "error" })
          .where(eq(documents.id, input.id));
        throw error;
      }
    }),

  // ─── Document stats ───────────────────────────────────────────
  stats: publicQuery.query(async () => {
    const db = getDb();
    const [total, processed, pending, errorCount] = await Promise.all([
      db.select({ count: count() }).from(documents),
      db
        .select({ count: count() })
        .from(documents)
        .where(eq(documents.status, "completed")),
      db
        .select({ count: count() })
        .from(documents)
        .where(eq(documents.status, "pending")),
      db
        .select({ count: count() })
        .from(documents)
        .where(eq(documents.status, "error")),
    ]);

    return {
      total: total[0]?.count ?? 0,
      processed: processed[0]?.count ?? 0,
      pending: pending[0]?.count ?? 0,
      error: errorCount[0]?.count ?? 0,
    };
  }),
});
