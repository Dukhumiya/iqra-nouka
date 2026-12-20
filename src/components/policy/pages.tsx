import { SITE, isPlaceholder } from "@/lib/site";
import { PolicyPage, ReviewNote, TextLink } from "./PolicyPage";

export const POLICY_TITLES = {
  about: "আমাদের সম্পর্কে",
  privacy: "গোপনীয়তা নীতি",
  terms: "ব্যবহারের শর্ত",
  contact: "যোগাযোগ ও সহায়তা",
  parentsNote: "অভিভাবকের জন্য সংক্ষিপ্ত নোট",
} as const;

export const POLICY_DESCRIPTIONS = {
  about: "কে এই অ্যাপ বানাচ্ছেন এবং কেন: শিশুদের জন্য নিরাপদ, বিজ্ঞাপনমুক্ত ইসলামি শেখার জায়গা।",
  privacy:
    "কোনো বিজ্ঞাপন নেই, কোনো tracker বা analytics নেই। খেলার তারা ও পছন্দ শুধু আপনার ফোন বা ব্রাউজারেই থাকে।",
  terms: "অ্যাপটি বিনামূল্যে, শিক্ষা ও আনন্দের জন্য। ব্যবহারের সহজ কয়েকটি শর্ত এখানে লেখা আছে।",
  contact: "ইমেইল বা WhatsApp-এ আমাদের লিখুন। কোনো আয়াত, দোয়া বা তথ্যে ভুল চোখে পড়লে জানান।",
  parentsNote:
    "অ্যাপটি কার জন্য, শিশুর পাশে থেকে কীভাবে ব্যবহার করবেন এবং বিরতির কথা মনে করানো কোথায় বদলাবেন।",
} as const;

export function AboutPage() {
  return (
    <PolicyPage title={POLICY_TITLES.about}>
      <p>
        একজন মুসলিম অভিভাবক ও নির্মাতা এই অ্যাপ বানাচ্ছেন, যেন বাংলাদেশি শিশুরা আনন্দের সাথে অজু,
        সালাত, দোয়া ও আদব শিখতে পারে।
      </p>
      <p>নিয়্যত: আল্লাহর সন্তুষ্টি এবং শিশুদের জন্য নিরাপদ, বিজ্ঞাপনমুক্ত একটি জায়গা।</p>
      <p className="rounded-card border-2 border-dashed border-sand-deep p-4 text-soft-ink">
        [নির্মাতার নাম ও ছোট পরিচয় এখানে]
      </p>
      <ReviewNote />
    </PolicyPage>
  );
}

export function PrivacyPage() {
  return (
    <PolicyPage title={POLICY_TITLES.privacy}>
      <p>আমরা কোনো বিজ্ঞাপন দেখাই না। কোনো tracker বা analytics নেই।</p>
      <p>শিশুর নাম, ছবি, অবস্থান বা যোগাযোগের তথ্য নেওয়া হয় না।</p>
      <p>
        খেলার তারা ও পছন্দ (শব্দ, নড়াচড়া, বিরতির সময়) শুধু এই ফোন বা ব্রাউজারে (localStorage)
        থাকে, আমাদের server-এ যায় না। ব্রাউজারের data মুছলে এগুলোও মুছে যায়।
      </p>
      <p>কোনো chat বা অপরিচিত মানুষের সাথে যোগাযোগের সুবিধা নেই।</p>
      <p>
        সাইটটি যে প্রতিষ্ঠানের server-এ রাখা, তারা একটি অত্যাবশ্যক cookie বসায়। এটি নিশ্চিত করে যে
        আপনার খোলা প্রতিটি পাতা সাইটের একই সংস্করণ থেকে আসে। এতে আপনার সম্পর্কে কোনো তথ্য থাকে না
        এবং এটি ৭ দিনের মধ্যে মেয়াদ হারায়।
      </p>
      <p>
        ভবিষ্যতে account বা অনলাইন সংরক্ষণ যোগ হলে এই পাতা আগে হালনাগাদ হবে এবং অভিভাবকের সম্মতি
        নেওয়া হবে।
      </p>
      <p>
        <TextLink to="/parent">অভিভাবক পাতায়</TextLink> "আমার ডিভাইসের সব তথ্য মুছুন" বোতাম আছে।
      </p>
    </PolicyPage>
  );
}

export function TermsPage() {
  return (
    <PolicyPage title={POLICY_TITLES.terms}>
      <p>অ্যাপটি বিনামূল্যে, শিক্ষা ও আনন্দের জন্য।</p>
      <p>অভিভাবকের তত্ত্বাবধানে ব্যবহারের পরামর্শ দেওয়া হচ্ছে।</p>
      <p>
        ইসলামি বিষয়বস্তু কুরআন ও সহিহ হাদিস থেকে নেওয়ার চেষ্টা করা হয়েছে এবং যোগ্য আলেমের
        যাচাইয়ের প্রক্রিয়ায় আছে। কোনো ভুল চোখে পড়লে{" "}
        <TextLink to="/contact">আমাদের জানাতে</TextLink> অনুরোধ করছি।
      </p>
      <p>অ্যাপের লেখা, ছবি ও কণ্ঠ আমাদের নিজস্ব; অনুমতি ছাড়া বাণিজ্যিক ব্যবহার করা যাবে না।</p>
      <p>শর্ত বদলালে এই পাতায় তারিখসহ জানানো হবে।</p>
      <ReviewNote />
    </PolicyPage>
  );
}

const SOON = "শিগগিরই যোগ হবে";

export function ContactPage() {
  const email = isPlaceholder(SITE.contactEmail) ? null : SITE.contactEmail;
  const whatsapp = isPlaceholder(SITE.whatsapp) ? null : SITE.whatsapp;
  const link = "font-bold text-river-deep underline underline-offset-4 break-all";
  return (
    <PolicyPage title={POLICY_TITLES.contact}>
      <p>আসসালামু আলাইকুম ওয়া রাহমাতুল্লাহ।</p>
      <p>আপনার প্রশ্ন, পরামর্শ বা অসুবিধার কথা আমাদের লিখুন।</p>
      <dl className="flex flex-col gap-3 rounded-card bg-card p-5 shadow-soft">
        <div>
          <dt className="font-bold">ইমেইল</dt>
          <dd data-testid="contact-email">
            {email ? (
              <a href={`mailto:${email}`} className={link}>
                {email}
              </a>
            ) : (
              SOON
            )}
          </dd>
        </div>
        <div>
          <dt className="font-bold">WhatsApp</dt>
          <dd data-testid="contact-whatsapp">
            {whatsapp ? (
              <a href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`} className={link}>
                {whatsapp}
              </a>
            ) : (
              SOON
            )}
          </dd>
        </div>
      </dl>
      <h2>ভুল ধরিয়ে দিন</h2>
      <p>কোনো আয়াত, দোয়া বা তথ্যে ভুল মনে হলে খেলার নাম ও বিষয় লিখে পাঠান।</p>
      <p>জাযাকাল্লাহু খাইরান।</p>
    </PolicyPage>
  );
}

export function ParentsNotePage() {
  return (
    <PolicyPage title={POLICY_TITLES.parentsNote}>
      <p>অ্যাপটি ৩ থেকে ১২ বছরের শিশুর জন্য।</p>
      <p>শিশুর পাশে থেকে খেলতে দিন, শেখা বিষয়গুলো বাস্তবে করিয়ে দেখান।</p>
      <p>কোনো বাদ্যযন্ত্র নেই, শুধু কণ্ঠ।</p>
      <p>
        বিরতির reminder <TextLink to="/parent">অভিভাবক পাতা</TextLink> থেকে বদলানো যায়।
      </p>
      <p>
        অ্যাপটি ব্যবহার করে আপনি <TextLink to="/privacy">গোপনীয়তা নীতি</TextLink> ও{" "}
        <TextLink to="/terms">ব্যবহারের শর্ত</TextLink> পড়েছেন বলে ধরা হবে।
      </p>
    </PolicyPage>
  );
}
