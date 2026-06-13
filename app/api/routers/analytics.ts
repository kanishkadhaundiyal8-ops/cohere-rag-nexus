import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import {
  documents,
  chunks,
  searchQueries,
  generationLogs,
  apiUsage,
} from "@db/schema";
import { desc, count, sql, gte } from "drizzle-orm";

export const analyticsRouter = createRouter({
  // ─── KPI Summary ──────────────────────────────────────────────
  kpiSummary: publicQuery.query(async () => {
    const db = getDb();

    const [
      totalDocs,
      totalChunks,
      totalSearches,
      totalGenerations,
      avgSearchLatency,
      avgGenLatency,
    ] = await Promise.all([
      db.select({ count: count() }).from(documents),
      db.select({ count: count() }).from(chunks),
      db.select({ count: count() }).from(searchQueries),
      db.select({ count: count() }).from(generationLogs),
      db
        .select({
          avg: sql<number>`COALESCE(AVG(${searchQueries.latencyMs}), 0)`,
        })
        .from(searchQueries),
      db
        .select({
          avg: sql<number>`COALESCE(AVG(${generationLogs.latencyMs}), 0)`,
        })
        .from(generationLogs),
    ]);

    return {
      totalDocuments: totalDocs[0]?.count ?? 0,
      totalChunks: totalChunks[0]?.count ?? 0,
      totalSearches: totalSearches[0]?.count ?? 0,
      totalGenerations: totalGenerations[0]?.count ?? 0,
      avgSearchLatency: Math.round(avgSearchLatency[0]?.avg ?? 0),
      avgGenerationLatency: Math.round(avgGenLatency[0]?.avg ?? 0),
    };
  }),

  // ─── Request trend (hourly) ───────────────────────────────────
  requestTrend: publicQuery
    .input(
      z.object({
        period: z.enum(["hour", "day", "week"]).default("hour"),
      })
    )
    .query(async ({ input }) => {
      const db = getDb();

      const now = new Date();
      let hours: number;
      let labels: string[];

      if (input.period === "hour") {
        hours = 24;
        labels = Array.from({ length: 24 }, (_, i) => {
          const d = new Date(now.getTime() - (23 - i) * 60 * 60 * 1000);
          return `${d.getHours().toString().padStart(2, "0")}:00`;
        });
      } else if (input.period === "day") {
        hours = 24 * 7;
        labels = Array.from({ length: 7 }, (_, i) => {
          return new Date(
            now.getTime() - (6 - i) * 24 * 60 * 60 * 1000
          ).toLocaleDateString("en-US", { weekday: "short" });
        });
      } else {
        hours = 24 * 30;
        labels = Array.from({ length: 4 }, (_, i) => {
          return `Week ${i + 1}`;
        });
      }

      const cutoff = new Date(now.getTime() - hours * 60 * 60 * 1000);

      // Get search queries in period
      const searches = await db
        .select({
          createdAt: searchQueries.createdAt,
        })
        .from(searchQueries)
        .where(gte(searchQueries.createdAt, cutoff));

      // Get generation logs in period
      const generations = await db
        .select({
          createdAt: generationLogs.createdAt,
        })
        .from(generationLogs)
        .where(gte(generationLogs.createdAt, cutoff));

      // Aggregate by bucket
      const bucketSize = input.period === "hour" ? 1 : input.period === "day" ? 24 : 168;
      const data = labels.map((_, i) => {
        const bucketStart = new Date(
          now.getTime() - (labels.length - i) * bucketSize * 60 * 60 * 1000
        );
        const bucketEnd = new Date(
          now.getTime() - (labels.length - i - 1) * bucketSize * 60 * 60 * 1000
        );

        const searchCount = searches.filter(
          (s) =>
            s.createdAt &&
            s.createdAt >= bucketStart &&
            s.createdAt < bucketEnd
        ).length;

        const genCount = generations.filter(
          (g) =>
            g.createdAt &&
            g.createdAt >= bucketStart &&
            g.createdAt < bucketEnd
        ).length;

        return searchCount + genCount;
      });

      return { labels, data };
    }),

  // ─── Document stats ───────────────────────────────────────────
  documentStats: publicQuery.query(async () => {
    const db = getDb();

    const byStatus = await db
      .select({
        status: documents.status,
        count: count(),
      })
      .from(documents)
      .groupBy(documents.status);

    const processingQueue =
      byStatus.find((s) => s.status === "pending")?.count ?? 0;

    return { byStatus, processingQueue };
  }),

  // ─── Recent API logs ──────────────────────────────────────────
  recentLogs: publicQuery
    .input(
      z
        .object({
          limit: z.number().default(20),
          page: z.number().default(1),
        })
        .optional()
    )
    .query(async ({ input }) => {
      const db = getDb();
      const limit = input?.limit ?? 20;
      const page = input?.page ?? 1;
      const offset = (page - 1) * limit;

      const [logs, totalResult] = await Promise.all([
        db
          .select()
          .from(apiUsage)
          .orderBy(desc(apiUsage.createdAt))
          .limit(limit)
          .offset(offset),
        db.select({ count: count() }).from(apiUsage),
      ]);

      return { logs, total: totalResult[0]?.count ?? 0 };
    }),

  // ─── Search analytics ─────────────────────────────────────────
  searchAnalytics: publicQuery.query(async () => {
    const db = getDb();

    const recent = await db
      .select()
      .from(searchQueries)
      .orderBy(desc(searchQueries.createdAt))
      .limit(50);

    const avgResults =
      recent.length > 0
        ? Math.round(
            recent.reduce((sum, r) => sum + (r.resultsCount ?? 0), 0) /
              recent.length
          )
        : 0;

    const avgLatency =
      recent.length > 0
        ? Math.round(
            recent.reduce((sum, r) => sum + (r.latencyMs ?? 0), 0) /
              recent.length
          )
        : 0;

    return {
      totalSearches: recent.length,
      avgResultsPerSearch: avgResults,
      avgSearchLatency: avgLatency,
      recentQueries: recent.slice(0, 10).map((r) => ({
        query: r.query,
        resultsCount: r.resultsCount,
        latencyMs: r.latencyMs,
        createdAt: r.createdAt,
      })),
    };
  }),
});
