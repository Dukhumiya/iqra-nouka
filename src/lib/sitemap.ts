import type { GameMeta } from "@/games/types";
import { SITE } from "@/lib/site";

export const POLICY_PATHS = ["/about", "/privacy", "/terms", "/contact", "/parents-note"];

/** Every page a search engine may list. The parent page is left out on purpose. */
export function sitemapPaths(games: GameMeta[]): string[] {
  return [
    "/",
    "/listen",
    "/collection",
    ...games.map((game) => `/games/${game.id}`),
    ...POLICY_PATHS,
  ];
}

export function sitemapXml(games: GameMeta[]): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapPaths(games)
  .map((path) => `  <url><loc>${SITE.url}${path}</loc></url>`)
  .join("\n")}
</urlset>
`;
}

/** Offline HTML includes the parent gate, but search engines must not list it. */
export function offlinePaths(games: GameMeta[]): string[] {
  return [...sitemapPaths(games), "/parent"];
}
