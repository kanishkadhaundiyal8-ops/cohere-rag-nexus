import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  text,
  timestamp,
  int,
  bigint,
  json,
} from "drizzle-orm/mysql-core";

// ─── Users (Auth) ───────────────────────────────────────────────
export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  unionId: varchar("unionId", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 320 }),
  avatar: text("avatar"),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Documents ──────────────────────────────────────────────────
export const documents = mysqlTable("documents", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  source: varchar("source", { length: 255 }).default("upload"),
  status: mysqlEnum("status", ["pending", "processing", "completed", "error"])
    .default("pending")
    .notNull(),
  chunkCount: int("chunkCount").default(0),
  tokenCount: int("tokenCount").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

export type Document = typeof documents.$inferSelect;
export type InsertDocument = typeof documents.$inferInsert;

// ─── Chunks ─────────────────────────────────────────────────────
export const chunks = mysqlTable("chunks", {
  id: serial("id").primaryKey(),
  documentId: bigint("documentId", { mode: "number", unsigned: true })
    .notNull(),
  content: text("content").notNull(),
  embedding: json("embedding"),
  chunkIndex: int("chunkIndex").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Chunk = typeof chunks.$inferSelect;
export type InsertChunk = typeof chunks.$inferInsert;

// ─── Search Queries ─────────────────────────────────────────────
export const searchQueries = mysqlTable("searchQueries", {
  id: serial("id").primaryKey(),
  query: text("query").notNull(),
  resultsCount: int("resultsCount").default(0),
  latencyMs: int("latencyMs").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SearchQuery = typeof searchQueries.$inferSelect;
export type InsertSearchQuery = typeof searchQueries.$inferInsert;

// ─── Generation Logs ────────────────────────────────────────────
export const generationLogs = mysqlTable("generationLogs", {
  id: serial("id").primaryKey(),
  query: text("query").notNull(),
  context: json("context"),
  response: text("response"),
  model: varchar("model", { length: 50 }).default("command-r-plus"),
  tokensUsed: int("tokensUsed").default(0),
  latencyMs: int("latencyMs").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type GenerationLog = typeof generationLogs.$inferSelect;
export type InsertGenerationLog = typeof generationLogs.$inferInsert;

// ─── API Usage ──────────────────────────────────────────────────
export const apiUsage = mysqlTable("apiUsage", {
  id: serial("id").primaryKey(),
  endpoint: varchar("endpoint", { length: 255 }).notNull(),
  method: varchar("method", { length: 10 }).notNull(),
  statusCode: int("statusCode").notNull(),
  latencyMs: int("latencyMs").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ApiUsage = typeof apiUsage.$inferSelect;
export type InsertApiUsage = typeof apiUsage.$inferInsert;
