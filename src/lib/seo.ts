import { LOGO_ALT, SITE } from "@/lib/site";

/** The 1200×630 picture shown when a page is shared. */
export const OG_IMAGE = `${SITE.url}/og-image.png`;

/**
 * A page's head: its own title and description, the matching share tags and a canonical link
 * that points at the page itself. `path` starts with "/".
 */
export function seo({
  title,
  description,
  path,
  image,
  ogTitle = title,
  ogDescription = description,
  noindex = false,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  ogTitle?: string;
  ogDescription?: string;
  noindex?: boolean;
}) {
  const url = `${SITE.url}${path}`;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: ogTitle },
      { property: "og:description", content: ogDescription },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      { property: "og:site_name", content: SITE.nameEn },
      { property: "og:locale", content: "bn_BD" },
      { property: "og:locale:alternate", content: "en_US" },
      { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
      { name: "twitter:title", content: ogTitle },
      { name: "twitter:description", content: ogDescription },
      ...(image
        ? [
            { property: "og:image", content: image },
            { property: "og:image:width", content: "1200" },
            { property: "og:image:height", content: "630" },
            { property: "og:image:alt", content: LOGO_ALT },
            { name: "twitter:image", content: image },
            { name: "twitter:image:alt", content: LOGO_ALT },
          ]
        : []),
      ...(noindex ? [{ name: "robots", content: "noindex" }] : []),
    ],
    links: [{ rel: "canonical", href: url }],
  };
}
