# IconScape

**Adaptive Windows live wallpapers that make your desktop icons part of the scenery.**

IconScape reshapes living landscapes around the real positions of your desktop icons in real time — floating mossy spheres, rainy kochuripana ponds, drifting clouds, snowfall with snowmen, cosmic black holes, raked zen sand gardens, and more. No accounts, no login, no telemetry, and no API keys.

**English** · [বাংলা (Bangla)](#বাংলা-বিবরণ) · [Features](#features) · [Build from source](#build-from-source)

## Included Free Themes (10 ready)

1. **Beach** (`flat.html`) — Adaptive coastline, turquoise waves, kayaks, seabirds, and coconut palms.
2. **Meadow** (`meadow.html`) — Painted green grass with drifting clouds, shadows, a kite-flying boy, and a little black cat.
3. **Floating Moss Range** (`dadah-range.html`) — Hand-painted anime sky & alpine lake where grouped icons merge onto giant floating mossy vine spheres, a wooden-glider duo hovers in the sky, and a fluffy Brushbug hops across the foreground grass.
4. **Anime Tree Swing** (`tree-swing.html`) — Seamless 1080p H.264 anime tree swing video with top-center sunlit clouds, a left-side icon cloud bank, and individual floating clouds for extra icons.
5. **Aurora Night** (`aurora.html`) — Starry polar sky with twinkling stars and flowing aurora ribbons curving gently around icons.
6. **Rain Ripples** (`rain-ripples.html`) — Calm monsoon pond with light rain streaks, open-water splash ripples, and dynamic merging/splitting floating water hyacinth (*kochuripana*) mats with violet blooms.
7. **Winter Snowfall** (`winter-snowfall.html`) — Starry winter night with snow-capped pines, unified fluffy snow drifts & snowmen around icons, and two kids having a snowball fight.
8. **Cosmic Black Hole** (`deep-space.html`) — Supermassive black hole pulling craggy volcanic asteroids inward, icon rocks trembling under gravity, and an escaping sci-fi starfighter.
9. **Zen Garden** (`zen-garden.html`) — Warm minimalist raked sand garden curving around desktop icons like stones, with moss, pebbles, and drifting leaves.
10. **Misty Peaks** (`misty-peaks.html`) — Layered mountain silhouettes with drifting valley mist, glowing cushions behind icons, and gliding birds.

Eleven additional locked preview cards remain visible in the gallery as offline metadata/thumbnails only (no implementation code is included).

## Features

- **Real-time icon adaptation:** Tracks the real positions of Windows desktop icons and smoothly reshapes scenery when icons move.
- **English & বাংলা (Bangla):** Switch interface language live in Settings (English / বাংলা) with system-default detection.
- **Desktop friendly:** System tray controls, optional startup with Windows, auto-pause when another window is maximized or full-screen, and 30fps target on integrated graphics.
- **Privacy-preserving sharing:** Image and video exports replace real icons and file names with sample icons and color blocks.
- **100% Offline & Private:** No login, no purchase checks, no update servers, and no external website links.

## Requirements

- Windows 10 or Windows 11 (64-bit).
- Microsoft Edge WebView2 Runtime.
- PowerShell and the .NET Framework C# compiler built into Windows (no .NET SDK required).

## Build from source

Open PowerShell in the repository root:

```powershell
powershell -ExecutionPolicy Bypass -File host\build.ps1
host\bin\IconScape.exe
```

To exit and restore your original Windows wallpaper:

```powershell
host\bin\IconScape.exe --exit
```

Settings and logs are stored locally in `%LOCALAPPDATA%\IconScape`.

## Build Windows Installer

```powershell
powershell -ExecutionPolicy Bypass -File tools\build-installer.ps1
```

Artifacts are written to `dist/` (`IconScape-<version>-win-x64-Setup.exe`, SHA-256 checksum, and file manifest). The installer runs per-user (`%LOCALAPPDATA%\Programs\IconScape`) and does not require administrator rights.

## Browser Preview

```powershell
node prototype\serve.mjs
```

Open **http://localhost:5178/settings.html**.

## License

Source code is licensed under [GPL-3.0](LICENSE). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and [TRADEMARKS.md](TRADEMARKS.md) for third-party notices and trademark guidance.

---

## বাংলা বিবরণ

**আপনার ডেস্কটপ আইকনগুলোকে জীবন্ত প্রকৃতির অংশ বানিয়ে ফেলুন।**

**IconScape** একটি হালকা ও সম্পূর্ণ অফলাইন Windows অ্যাডাপ্টিভ লাইভ ওয়ালপেপার অ্যাপ। আপনার ডেস্কটপের আইকন সরালে, যোগ করলে বা মুছে ফেললে চারপাশের মেঘ, সমুদ্রতট, কচুরিপানা পুকুর, তুষার, ব্ল্যাক হোল, বালির বাগান বা ভাসমান শ্যাওলা-বল স্বয়ংক্রিয়ভাবে আকার বদলে নেয়। কোনো লগইন, অ্যাকাউন্ট, পেমেন্ট চেক বা ইন্টারনেট ট্র্যাকিং নেই।

### অন্তর্ভুক্ত ফ্রি থিমসমূহ (১০টি কার্যকর থিম)

1. **Beach (সমুদ্র সৈকত)** — আইকনের চারপাশে বাঁকানো তীররেখা, ঢেউ, কায়াক, পাখি ও নারকেল গাছ।
2. **Meadow (সবুজ ঘাসজমি)** — ঘাসের মাঠে ভাসমান মেঘ, ঘুড়ি ওড়ানো ছেলে ও ছোট্ট কালো বিড়াল।
3. **Floating Moss Range (ভাসমান শ্যাওলা উপত্যকা)** — অ্যানিমে আকাশ ও হ্রদে ৪–৫টি আইকন মিলে বড় ভাসমান শ্যাওলা-বল, আকাশে উড়ন্ত দুইজন এবং ঘাসে দৌড়ে লাফিয়ে চলা সাদা পোষা প্রাণী।
4. **Anime Tree Swing (অ্যানিমে গাছ ও দোলনা)** — ১০৮০পি H.264 অ্যানিমে গাছের দোলনা ভিডিও, উপরের মাঝখানে মেঘ ও আইকনের নিচে নরম মেঘ।
5. **Aurora Night (মেরুজ্যোতির রাত)** — তারাভরা রাতের আকাশে প্রবাহিত মেরুজ্যোতি।
6. **Rain Ripples (বৃষ্টির পুকুর ও কচুরিপানা)** — হালকা বৃষ্টি, খোলা পানির ঢেউ ও জুড়ে যাওয়া/আলাদা হওয়া কচুরিপানা ঝোপে বেগুনি ফুল।
7. **Winter Snowfall (শীতের তুষারপাত)** — তারাভরা রাতে ফ্ল্যাফি তুষার, স্নোম্যান ও বাচ্চাদের স্নোবল খেলা।
8. **Cosmic Black Hole (কসমিক ব্ল্যাক হোল)** — মাঝখানে বিশাল ব্ল্যাক হোল, কাঁপতে থাকা আসল পাথর ও পালিয়ে যাওয়া স্টারফাইটার।
9. **Zen Garden (জেন বালি বাগান)** — আইকনকে পাথরের মতো ঘিরে ঢেউখেলানো বালির দাগ ও ঝরা পাতা।
10. **Misty Peaks (পাহাড় ও কুয়াশা)** — স্তরে স্তরে সাজানো পাহাড়, চলমান কুয়াশা ও উড়ন্ত পাখি।

এছাড়াও গ্যালারিতে ১১টি লকড প্রিভিউ কার্ড কেবল নাম, বিবরণ ও থাম্বনেইলসহ রাখা আছে।

### ভাষা ও ব্যবহার
- **ইংরেজি ও বাংলা (English / বাংলা):** সেটিংস থেকে সরাসরি ভাষা বদলাতে পারবেন।
- **সোর্স থেকে রান করতে:**
  ```powershell
  powershell -ExecutionPolicy Bypass -File host\build.ps1
  host\bin\IconScape.exe
  ```
- **ইনস্টলার তৈরি করতে:**
  ```powershell
  powershell -ExecutionPolicy Bypass -File tools\build-installer.ps1
  ```
- **ব্রাউজারে প্রিভিউ করতে:** `node prototype\serve.mjs` চালিয়ে `http://localhost:5178/settings.html` খুলুন।
