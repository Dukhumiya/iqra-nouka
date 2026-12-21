import noor from "@/assets/noor.webp";

/** The app's boat with Noor's lantern: the one drawing used on the map and in the river mouth. */
export function BoatArt() {
  return (
    <span data-testid="boat-art" className="flex flex-col items-center">
      <img
        src={noor}
        alt=""
        width={512}
        height={512}
        loading="lazy"
        className="-mb-3 size-12"
        draggable={false}
      />
      <svg viewBox="0 0 64 24" className="w-16">
        <path d="M2 3c7 12 17 18 30 18S55 15 62 3C52 7 42 9 32 9S12 7 2 3Z" className="fill-dawn" />
        <path
          d="M2 3c10 4 20 6 30 6s20-2 30-6c-9 7-19 10-30 10S11 10 2 3Z"
          className="fill-dawn-deep"
          opacity=".5"
        />
      </svg>
    </span>
  );
}
