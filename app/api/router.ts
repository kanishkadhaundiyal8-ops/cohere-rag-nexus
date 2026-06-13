import { authRouter } from "./auth-router";
import { createRouter, publicQuery } from "./middleware";
import { documentRouter } from "./routers/document";
import { searchRouter } from "./routers/search";
import { generationRouter } from "./routers/generation";
import { analyticsRouter } from "./routers/analytics";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  document: documentRouter,
  search: searchRouter,
  generation: generationRouter,
  analytics: analyticsRouter,
});

export type AppRouter = typeof appRouter;
