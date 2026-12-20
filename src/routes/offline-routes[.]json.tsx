import { createFileRoute } from "@tanstack/react-router";
import { GAMES } from "@/games/registry";
import { offlinePaths } from "@/lib/sitemap";

export const Route = createFileRoute("/offline-routes.json")({
  server: {
    handlers: {
      GET: async () => Response.json({ pages: offlinePaths(GAMES) }, {
        headers: { "Cache-Control": "no-store" },
      }),
    },
  },
});