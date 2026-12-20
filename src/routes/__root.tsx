import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useLocation,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AppHeader } from "../components/kid/AppHeader";
import { TabBar } from "../components/kid/TabBar";
import { buttonClass } from "../components/kid/Button";
import { startBreakClock } from "../lib/break";
import { useSettings } from "../lib/settings";
import { SITE } from "../lib/site";
import { startOffline } from "../lib/offline";
import { UpdateNotice } from "../components/kid/UpdateNotice";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="type-display text-ink">এই পাতাটি খুঁজে পাইনি</h1>
        <p className="mt-2 type-body text-soft-ink">চলো নদীতে ফিরে যাই।</p>
        <div className="mt-6">
          <Link to="/" className={buttonClass("primary")}>
            নদীতে ফিরি
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="type-title text-ink">পাতাটি খুলতে পারিনি</h1>
        <p className="mt-2 type-body text-soft-ink">
          একটু সমস্যা হয়েছে। আবার চেষ্টা করো, অথবা নদীতে ফিরে যাও।
        </p>
        <div className="mt-6 flex flex-col gap-4">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className={buttonClass("primary")}
          >
            আবার চেষ্টা করি
          </button>
          <a href="/" className={buttonClass("ghost")}>
            নদীতে ফিরি
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#0F766E" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: SITE.nameBn },
      { name: "application-name", content: SITE.nameBn },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { title: SITE.nameBn },
      { name: "description", content: SITE.descriptionBn },
      { property: "og:title", content: SITE.nameBn },
      { property: "og:description", content: SITE.descriptionBn },
      { property: "og:site_name", content: SITE.nameEn },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico", sizes: "32x32" },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/icons/apple-touch-icon.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="bn">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  // A game fills the whole screen: the top bar and the tabs stay out of the child's way.
  const inGame = useLocation({ select: (location) => location.pathname.startsWith("/games/") });
  // Reads the family's sound and motion choices once, so "নড়াচড়া কমাও" holds on every page.
  useSettings();
  // Minutes of play are counted for the gentle break reminder, only while the app is on screen.
  useEffect(() => startBreakClock(), []);
  useEffect(() => startOffline(), []);

  return (
    <QueryClientProvider client={queryClient}>
      {!inGame && <><AppHeader /><UpdateNotice /></>}
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
      {!inGame && <TabBar />}
    </QueryClientProvider>
  );
}
