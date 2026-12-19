import { createFileRoute, Link } from "@tanstack/react-router";
import { GameFlow } from "@/components/game/GameFlow";
import { bigButtonClass } from "@/components/kid/BigButton";
import { Noor } from "@/components/kid/Noor";
import { findGame } from "@/games/registry";

export const Route = createFileRoute("/games/$gameId")({
  head: ({ params }) => {
    const game = findGame(params.gameId);
    const title = game ? `${game.title} — নূরের পাঠশালা` : "নূরের পাঠশালা";
    const description = game
      ? `${game.title}: ${game.tagline}। ছোটদের জন্য বাংলায় শেখা, খেলা আর কুইজ।`
      : "ছোটদের জন্য বাংলায় ইসলামিক শেখার খেলা।";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: GamePage,
});

function GamePage() {
  const { gameId } = Route.useParams();
  const game = findGame(gameId);

  if (game && game.lessons.length > 0) {
    return <GameFlow key={game.id} game={game} />;
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-5 px-4 py-10 text-center">
      <Noor className="w-40" priority />
      <h1 className="text-3xl font-extrabold">{game ? game.title : "এই খেলাটি খুঁজে পাইনি"}</h1>
      <p className="text-xl">{game ? "শীঘ্রই আসছে, ইনশাআল্লাহ!" : "চলো হোমে ফিরে অন্য খেলা দেখি।"}</p>
      <Link to="/" className={bigButtonClass("primary")}>
        হোমে ফিরি
      </Link>
    </main>
  );
}
