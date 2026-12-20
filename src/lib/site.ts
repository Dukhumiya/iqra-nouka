/** The app's name and descriptions: every place that shows or emits them reads them from here. */
export const SITE = {
  nameBn: "ইকরা নৌকা",
  nameEn: "Iqra Nouka",
  fullName: "ইকরা নৌকা (Iqra Nouka)",
  taglineBn: "শিশুদের জন্য ইসলামি শেখার খেলা",
  taglineEn: "Islamic Learning Games for Kids",
  descriptionBn:
    "৩ থেকে ১০ বছরের শিশুদের জন্য বাংলায় ইসলামি শেখার খেলা: অজু, সালাত, দোয়া, আরবি হরফ ও আদব। শুধু কণ্ঠ, কোনো বাদ্যযন্ত্র নেই। কোনো বিজ্ঞাপন নেই।",
  descriptionEn:
    "Bangla Islamic learning games for children aged 3 to 10: wudu, salah, duas, Arabic letters and good manners. Voice only, no musical instruments, no ads.",
  url: "https://iqranouka.lovable.app", // the published address; change it when the site moves
  contactEmail: "CONTACT_EMAIL",
  whatsapp: "WHATSAPP_NUMBER",
} as const;

/** The home page's browser title. */
export const HOME_TITLE = `${SITE.nameBn} | ${SITE.nameEn}: ${SITE.taglineBn}`;

/** Every other page's browser title: "<page> | <app name>". */
export function pageTitle(page: string): string {
  return `${page} | ${SITE.nameBn}`;
}

/** Alt text of the app's icon and logo pictures. */
export const LOGO_ALT = `${SITE.nameBn} লোগো: নদীতে সোনালি নৌকা ও চাঁদ`;

/** The home page's title where it is shared (English first, for link previews). */
export const HOME_OG_TITLE = `${SITE.nameEn}: ${SITE.taglineEn} (${SITE.nameBn})`;

/** True while a contact value is still the owner's placeholder, e.g. "CONTACT_EMAIL". */
export function isPlaceholder(value: string): boolean {
  return /^[A-Z_]*$/.test(value);
}
