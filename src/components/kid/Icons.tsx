import { LOGO_ALT } from "@/lib/site";
import type { SVGProps } from "react";

// One icon style for the whole app: filled, soft-cornered shapes. No faces, no animals.
type IconProps = SVGProps<SVGSVGElement>;
const base = { viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": true } as const;

export function CloseIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="10.4" y="2.5" width="3.2" height="19" rx="1.6" transform="rotate(45 12 12)" />
      <rect x="10.4" y="2.5" width="3.2" height="19" rx="1.6" transform="rotate(-45 12 12)" />
    </svg>
  );
}

const SPEAKER =
  "M4 9.2c0-.7.5-1.2 1.2-1.2H8l4.2-3.6c.7-.6 1.8-.1 1.8.8v13.6c0 .9-1.1 1.4-1.8.8L8 16H5.2C4.5 16 4 15.5 4 14.8Z";

export function SpeakerIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d={SPEAKER} />
      <path
        d="M16.8 9a4.2 4.2 0 0 1 0 6M19 6.3a8 8 0 0 1 0 11.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SpeakerOffIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d={SPEAKER} />
      <path
        d="M17 9.5l5 5m0-5-5 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function StopIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="5" y="5" width="14" height="14" rx="3.5" />
    </svg>
  );
}

/** Points right; turn it with a rotate class for other directions. */
export function ArrowIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M13.2 4.6a1.6 1.6 0 0 1 2.3 0l6 6.2a1.7 1.7 0 0 1 0 2.4l-6 6.2a1.6 1.6 0 0 1-2.3-2.3l3.3-3.4H4.1a1.7 1.7 0 0 1 0-3.4h12.4l-3.3-3.4a1.6 1.6 0 0 1 0-2.3Z" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path
        d="M5 12.8l4.6 4.6L19.2 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function StarIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path
        d="M12 3.2l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.6l-5.3 2.8 1.1-5.9-4.3-4.1 5.9-.8Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GripIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      {[6, 12, 18].flatMap((y) =>
        [9, 15].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.9" />),
      )}
    </svg>
  );
}

/** The browser's "⋮" menu. */
export function MenuDotsIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="5" r="2.2" />
      <circle cx="12" cy="12" r="2.2" />
      <circle cx="12" cy="19" r="2.2" />
    </svg>
  );
}

/** The share button of an iPhone or iPad: an arrow rising out of a box. */
export function ShareIcon(props: IconProps) {
  return (
    <svg {...base} {...props} fill="none" stroke="currentColor" strokeWidth="2.2">
      <path d="M12 15V3.5M7.5 7.5 12 3l4.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7 11H5.5v9.5h13V11H17" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Tab "নদী": a small boat on the water. */
export function BoatIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M2.5 12.5c2.8 3.7 6 5.5 9.5 5.5s6.7-1.8 9.5-5.5c-3 1.3-6.2 2-9.5 2s-6.5-.7-9.5-2Z" />
      <path
        d="M7.5 13.3c0-4 1.8-6.8 4.5-6.8s4.5 2.8 4.5 6.8c-1.5.3-3 .4-4.5.4s-3-.1-4.5-.4Z"
        opacity=".55"
      />
      <rect x="4" y="19.6" width="16" height="2" rx="1" opacity=".55" />
    </svg>
  );
}

/**
 * A lit lantern (ফানুস) with a crescent and a small star inside. One drawing, two uses: the
 * "আমার তারা" tab (one colour, lit only on the open tab) and the picture on the collection page.
 */
function LanternShapes({
  glass,
  light,
}: {
  glass: { className?: string; opacity?: string };
  light?: string;
}) {
  return (
    <>
      <circle cx="12" cy="2.9" r="1.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M7.5 8c.3-2.2 2.1-3.7 4.5-3.7s4.2 1.500 4.500 3.700Z" />
      <path
        d="M7.2 8.6h9.6c1.5 1.9 2.2 3.7 2.2 5.4s-.7 3.5-2.2 5.4H7.2C5.7 17.5 5 15.7 5 14s.7-3.5 2.2-5.4Z"
        {...glass}
      />
      <ellipse cx="12" cy="14" rx="5.4" ry="4.7" className="lantern-glow fill-dawn" />
      <g className={light}>
        <path
          d="M14.5 3.2a9 9 0 1 0 6.3 12.9A7.5 7.5 0 0 1 14.5 3.2Z"
          transform="translate(6.4 9.7) scale(.36)"
        />
        <path
          d="M18.5 4.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7Z"
          transform="translate(4.3 8) scale(.6)"
        />
      </g>
      <rect x="7.6" y="19.8" width="8.8" height="2.2" rx="1.1" />
    </>
  );
}

/** Tab "আমার তারা": the lantern; its light glows softly on the open tab. */
export function LanternIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <LanternShapes glass={{ opacity: ".3" }} />
    </svg>
  );
}

/** The same lantern in the app's colours, always lit: the picture of the star collection. */
export function LanternPicture({ className, ...props }: IconProps) {
  return (
    <svg
      {...base}
      {...props}
      className={["lantern-lit text-river", className].filter(Boolean).join(" ")}
    >
      <LanternShapes glass={{ className: "fill-card" }} light="fill-river-deep" />
    </svg>
  );
}

/** Tab "গল্প শুনি": the evening moon. */
export function MoonIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M14.5 3.2a9 9 0 1 0 6.3 12.9A7.5 7.5 0 0 1 14.5 3.2Z" />
      <path d="M18.5 4.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7Z" opacity=".55" />
    </svg>
  );
}

/** Tab "অভিভাবক": a shield that keeps the child safe. */
export function GuardianIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 2.5l7.2 2.6c.5.2.8.6.8 1.1v5.3c0 4.6-3 8-8 10-5-2-8-5.4-8-10V6.2c0-.5.3-.9.8-1.1Z" />
      <path
        d="M8.6 12l2.5 2.5 4.5-4.8"
        fill="none"
        stroke="var(--card)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Points down; a section that opens turns it over. */
export function ChevronIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path
        d="M5.5 9l6.5 6.5L18.5 9"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Settings: two sliders. */
export function SlidersIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="3" y="6.4" width="18" height="2.6" rx="1.3" />
      <rect x="3" y="15" width="18" height="2.6" rx="1.3" />
      <circle cx="15.5" cy="7.7" r="3.4" />
      <circle cx="8.5" cy="16.3" r="3.4" />
    </svg>
  );
}

/** Kept on the phone: an arrow coming down into a tray. */
export function SaveIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M10.4 4.1a1.6 1.6 0 0 1 3.2 0v6.6l1.9-1.9a1.6 1.6 0 0 1 2.3 2.3l-4.7 4.6a1.6 1.6 0 0 1-2.2 0l-4.7-4.6a1.6 1.6 0 0 1 2.3-2.3l1.9 1.9Z" />
      <rect x="3.5" y="18" width="17" height="3.2" rx="1.6" />
    </svg>
  );
}

export function PhoneIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path
        fillRule="evenodd"
        d="M8.5 2h7A2.5 2.5 0 0 1 18 4.5v15a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 6 19.500v-15A2.500 2.500 0 0 1 8.500 2Zm0 2.600v12.400h7V4.600Zm3.500 13.700a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400Z"
      />
    </svg>
  );
}

export function InfoIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path
        fillRule="evenodd"
        d="M12 2.500a9.500 9.500 0 1 0 0 19 9.500 9.500 0 0 0 0-19Zm0 4a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3Zm-1.400 5.200a1.400 1.400 0 0 1 2.800 0v5a1.400 1.400 0 0 1-2.800 0Z"
      />
    </svg>
  );
}

/** A page of writing. */
export function PageIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path
        fillRule="evenodd"
        d="M7 2.500h10A2.500 2.500 0 0 1 19.500 5v14a2.500 2.500 0 0 1-2.500 2.500H7A2.500 2.500 0 0 1 4.500 19V5A2.500 2.500 0 0 1 7 2.500Zm1.700 4.800a1.100 1.100 0 0 0 0 2.200h6.600a1.100 1.100 0 0 0 0-2.200Zm0 3.900a1.100 1.100 0 0 0 0 2.200h6.600a1.100 1.100 0 0 0 0-2.200Zm0 3.900a1.100 1.100 0 0 0 0 2.200h3.600a1.100 1.100 0 0 0 0-2.200Z"
      />
    </svg>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M9.500 2.500h5a1.500 1.500 0 0 1 1.500 1.500v1h3.200a1.300 1.300 0 0 1 0 2.600H4.800a1.300 1.300 0 0 1 0-2.600H8V4a1.500 1.500 0 0 1 1.500-1.500Z" />
      <path d="M6 9.300h12l-.8 10.100a2.300 2.300 0 0 1-2.300 2.100H9.100a2.300 2.300 0 0 1-2.300-2.100Z" />
    </svg>
  );
}

/** The app's mark: a golden boat and a sliver of moon on river green. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" role="img" aria-label={LOGO_ALT} className={className}>
      <title>{LOGO_ALT}</title>
      <rect width="64" height="64" rx="16" className="fill-river" />
      <circle cx="43" cy="19" r="9" className="fill-dawn" />
      <circle cx="47.5" cy="16" r="8.5" className="fill-river" />
      <path
        d="M21 39c0-9 4.5-15 11-15s11 6 11 15c-3.6.7-7.3 1-11 1s-7.4-.3-11-1Z"
        className="fill-dawn-light"
      />
      <path
        d="M8 36c6 10.5 14.5 16 24 16s18-5.5 24-16c-7.5 3.5-15.5 5.3-24 5.3S15.5 39.5 8 36Z"
        className="fill-dawn"
      />
    </svg>
  );
}
