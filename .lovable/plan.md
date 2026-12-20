# GitHub ও পুরোনো নাম পরীক্ষা এবং পরিষ্কার

কোনো নতুন feature যোগ হবে না। GitHub সংযোগ disconnect/reconnect করা হবে না; rename বা sync-এ সমস্যা দেখা দিলে আগে আপনাকে জানানো হবে।

## এখন যা নিশ্চিত

- স্থানীয় working tree পরিষ্কার; সর্বশেষ কমিট `9a3d2aed1bca65e3ebeaf2d5ba19b52620ca4edc` (`9a3d2ae`)।
- স্থানীয় `HEAD`, `main`, `origin/main` এবং `secondary/main`—চারটিই এই একই কমিটে আছে।
- এখানকার `origin` ও `secondary` remote দুটোই Lovable-এর অভ্যন্তরীণ ঠিকানা; কোনো GitHub remote নেই। `.lovable/project.json`-এও GitHub সংযোগ বা sync-এর তথ্য নেই। তাই GitHub সংযোগ চালু আছে কি না এবং GitHub-এ সর্বশেষ কমিট পৌঁছেছে কি না এখান থেকে নিশ্চিত করা যায়নি। এটি Project Settings → Git-এ দেখতে হবে।
- `package.json`-এর নাম ইতিমধ্যে `iqra-nouka`; README-এর শিরোনাম `ইকরা নৌকা (Iqra Nouka)`।
- পুরোনো নামের সরাসরি মিল আছে মাত্র দুই জায়গায়:
  - `.lovable/plan/`-এর পুরোনো নাম-বদলের সংরক্ষিত নোটে `নূরের পাঠশালা`।
  - `src/test/iqra-nouka.test.tsx`-এ পুরোনো নাম খোঁজার regex-এ `little-wudu-stars`, `Little Wudu Stars`-এর lowercase রূপ এবং `নূরের পাঠশালা`।
- `wudu` খেলার ডেটা/অডিও/ছবির নাম, চরিত্র `নূর`/`Noor`, এবং `noor-progress-v1` থেকে `iqra-progress-v1`-এ সংরক্ষিত তথ্য নিয়ে যাওয়ার পুরোনো key ইচ্ছাকৃত। এগুলো repository বা অ্যাপের পুরোনো নাম নয়; বদলালে খেলা বা সংরক্ষিত তারা ভাঙতে পারে।

## পরিষ্কারের কাজ

1. সংরক্ষিত পুরোনো পরিকল্পনার বাক্যটি এমনভাবে সংক্ষেপে বদলানো হবে, যাতে `নূরের পাঠশালা` আর না থাকে কিন্তু সেই নোটের বাকি ঐতিহাসিক নির্দেশ অক্ষত থাকে।
2. `src/test/iqra-nouka.test.tsx`-এর one-time পুরোনো-নামের literal regex সরিয়ে পরীক্ষাটিকে বর্তমান নামের positive পরীক্ষায় বদলানো হবে: package নাম `iqra-nouka` এবং README শিরোনামে `ইকরা নৌকা (Iqra Nouka)` আছে কি না। পুরোনো নামগুলো encoded বা ভেঙে লিখে লুকিয়ে রাখা হবে না।
3. ইতিমধ্যে ঠিক থাকা `package.json`, README-এর বাকি অংশ, game id, asset path, audio path, progress key, score, তারা, storage migration এবং অন্য config অপরিবর্তিত থাকবে।
4. Git commit history rewrite করা হবে না; পুরোনো commit message ইতিহাসের অংশ হিসেবে থাকবে।

## পরীক্ষা

- একই অনুসন্ধান আবার চালিয়ে code, README, package, config ও notes-এ `little-wudu-stars`, `Little Wudu Stars`, `নূরের পাঠশালা` এবং সংশ্লিষ্ট বানানগুলো আর নেই নিশ্চিত করা।
- `bunx vitest run --maxWorkers=2` চালিয়ে সব test পাস করা এবং পরিবর্তিত test-এ lint চালানো।
- পরিবর্তনের পরের build log দেখে `build OK` নিশ্চিত করা।
- এই পরিষ্কারের একটি ছোট commit ব্যবহার করে GitHub sync যাচাই করা যাবে; commit message হবে `Clean up remaining old app names`।

## আপনার repository rename করার পর যাচাইয়ের ধাপ

1. GitHub-এ repository খুলে **Settings → General → Repository name**-এ `iqra-nouka` লিখে **Rename** চাপুন। এটি একই repository-র নাম বদলায়; নতুন repository তৈরি করে না।
2. Lovable-এ ফিরে **Project name → Settings → Git** খুলুন (অথবা chat-এর **+ → Project → GitHub**)। **Disconnect** বা **Reconnect** চাপবেন না।
3. **Re-check** চাপুন। সংযুক্ত repository-র নাম `iqra-nouka`, branch `main`, এবং status স্বাভাবিক/in sync দেখানো উচিত। পুরোনো নাম, divergence, ahead/behind বা error দেখালে সেখানেই থামুন এবং আমাকে জানান।
4. আমার পরিষ্কারের commit push হওয়ার পর GitHub-এ **iqra-nouka → Commits → main** খুলুন। সর্বশেষ commit-এর message `Clean up remaining old app names` এবং commit hash আমার জানানো স্থানীয় hash-এর সঙ্গে মিললে সর্বশেষ পরিবর্তন GitHub-এ এসেছে নিশ্চিত হবেন।
5. Lovable-এর Git পাতায় আবার **Re-check** চাপুন; নতুন commit-এর পরও কোনো ahead/diverged/error থাকা উচিত নয়। কিছু ভাঙলে নিজে disconnect/reconnect না করে আমাকে জানাব।
