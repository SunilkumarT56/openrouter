import { serve } from "bun";
import index from "./index.html";

const server = serve({
  port: process.env.PORT || 8009,
  development: true,
  routes: {
    "/": index,
  },
  async fetch(req) {
    const url = new URL(req.url);
    const path = url.pathname;

    // 1. Try to serve from src directory (for assets like logo.svg)
    const file = Bun.file("./src" + path);
    if (await file.exists()) {
      return new Response(file);
    }

    // 2. Fallback to index.html for SPA routing
    // This ensures that routes like /dashboard return the app
    return new Response(index as any);
  },
});

console.log(`🚀 Dashboard Frontend running at ${server.url}`);
