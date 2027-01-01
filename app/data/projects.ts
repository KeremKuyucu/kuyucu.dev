import { Project, CategoryInfo } from "../types";
import { Language } from "./translations";

export const categoryInfoEN: { [key: string]: CategoryInfo } = {
  GeoGame: {
    name: "GeoGame",
    slug: "geogame",
    description: "Cross-platform geography quiz game built with Flutter and Supabase.",
  },
  CopilotButton: {
    name: "Copilot Button",
    slug: "copilot-button",
    description: "C++20 Win32 tray utility that remaps the Windows Copilot key to mic, media, and custom actions.",
  },
  AkilliTermostat: {
    name: "Smart Thermostat",
    slug: "akilli-termostat",
    description: "ESP32 thermostat that controls a boiler with reverse-engineered 433 MHz signals.",
  },
  OkeyDefteri: {
    name: "Okey Defteri",
    slug: "okey-defteri",
    description: "Mobile score tracker and tile calculator for Okey 101.",
  },
  Kese: {
    name: "Kese",
    slug: "kese",
    description: "Personal finance app for expenses, subscriptions and budgets, in closed beta.",
  },
  DiscordStorage: {
    name: "DiscordStorage",
    slug: "discordstorage",
    description: "Windows and Android app that stores files on your own Discord server, plus a web module for share links.",
  },
  EglYillik: {
    name: "EGL Yıllık",
    slug: "eglyillik",
    description: "Digital graduation yearbook web application with role-based access control.",
  },
};

export const categoryInfoTR: { [key: string]: CategoryInfo } = {
  GeoGame: {
    name: "GeoGame",
    slug: "geogame",
    description: "Flutter ve Supabase ile geliştirilmiş çok platformlu coğrafya bilgi oyunu.",
  },
  CopilotButton: {
    name: "Copilot Button",
    slug: "copilot-button",
    description: "Windows Copilot tuşunu mikrofon, medya ve özel eylemlere dönüştüren C++20 Win32 aracı.",
  },
  AkilliTermostat: {
    name: "Akıllı Termostat",
    slug: "akilli-termostat",
    description: "Tersine mühendislikle çözülen 433 MHz sinyalleriyle kombiyi kontrol eden ESP32 termostat.",
  },
  OkeyDefteri: {
    name: "Okey Defteri",
    slug: "okey-defteri",
    description: "Okey 101 için mobil skor takip ve el sonu taş hesaplama uygulaması.",
  },
  Kese: {
    name: "Kese",
    slug: "kese",
    description: "Harcama, abonelik ve bütçe takibi için kapalı betadaki kişisel finans uygulaması.",
  },
  DiscordStorage: {
    name: "DiscordStorage",
    slug: "discordstorage",
    description: "Dosyaları kendi Discord sunucunda saklayan Windows ve Android uygulaması, yanında web paylaşım modülü.",
  },
  EglYillik: {
    name: "EGL Yıllık",
    slug: "eglyillik",
    description: "Rol tabanlı yetkilendirme ve zaman kilitli anı kasası içeren dijital mezuniyet yıllığı.",
  },
};

export const projectsByCategoryEN: { [key: string]: Project[] } = {
  GeoGame: [
    {
      imageUrl: "/imgs/projects/geogame.jpg",
      altText: "GeoGame screen",
      platform: "mobile",
      title: "GeoGame",
      description:
        "Geography game with 9 modes, from guessing flags and capitals to finding the shortest border path between two countries.",
      longDescription:
        "Cross-platform geography game targeting Android and Web with 7-language localization (EN, TR, DE, FR, ES, PT, RU). Features 9 game modes—Coat of Arms, Flags, Capitals, Distance, Borderline, Border Path, Find on Map, Higher or Lower, and Not a Neighbor—backed by offline play and Supabase profiles and leaderboards.",
      features: [
        "Daily challenge: same 10 questions for everyone",
        "Offline play, scores sync later",
        "Online leaderboards & player stats",
        "Available in 7 languages",
      ],
      techStack: ["Flutter", "Dart", "Supabase"],
      githubLink: "https://github.com/KeremKuyucu/GeoGame",
      viewLink: "https://geogame.kuyucu.dev",
      playStoreLink:
        "https://play.google.com/store/apps/details?id=com.keremkuyucu.geogame",
    },
  ],
  CopilotButton: [
    {
      imageUrl: "/imgs/projects/copilotbutton.jpg",
      altText: "Copilot Button Windows utility",
      platform: "desktop",
      title: "Copilot Button",
      description:
        "C++20 Win32 system tray utility that remaps the Windows Copilot key to multi-tap mic, media, and custom actions.",
      longDescription:
        "Native Windows utility written in C++20 using Win32 APIs. Intercepts the Copilot key (LWin + LShift + F23 / VK_LAUNCH_APP1) via a low-level keyboard hook (WH_KEYBOARD_LL) without leaking Win or Shift to the Start Menu or breaking standard shortcuts. Maps 1–4 taps and press-and-hold gestures to MicMute, PushToTalk, media controls, LockScreen, or CustomApp, shows a persistent mic-mute overlay, and compiles all settings directly via Config.hpp.",
      features: [
        "C++20 Win32 system tray app",
        "Low-level hook without Win/Shift leak",
        "1–4 taps & hold gesture actions",
        "Persistent mic-mute overlay",
      ],
      techStack: ["C++", "Win32 API", "Windows"],
      githubLink: "https://github.com/KeremKuyucu/copilot-button",
    },
  ],
  AkilliTermostat: [
    {
      imageUrl: "/imgs/projects/smart-thermostat.jpg",
      altText: "Smart Thermostat circuit diagram: an ESP32 with a DHT11 sensor, a 433 MHz transmitter, a button and three LEDs",
      platform: "hardware",
      title: "Smart Thermostat",
      description:
        "ESP32 thermostat that controls my home boiler by replaying the 433 MHz signals I reverse-engineered from the original thermostat.",
      longDescription:
        "I captured the on and off signals of the wireless thermostat at home and had an ESP32 send the same ones, so the boiler itself needed no wiring or modification. A DHT11 sensor drives the heating with hysteresis, and SinricPro adds Alexa and Google Home control. If the sensor fails, the automation shuts the boiler off. It is a prototype: it worked at home, but it is out of service since its RF transmitter broke.",
      features: [
        "433 MHz signal capture & replay",
        "Alexa & Google Home control",
        "Safe shutdown on sensor failure",
        "Short-cycle protection for the boiler",
      ],
      techStack: ["ESP32", "C++", "Arduino", "SinricPro"],
      githubLink: "https://github.com/KeremKuyucu/akilli-termostat",
    },
  ],
  OkeyDefteri: [
    {
      imageUrl: "/imgs/projects/okeydefteri.jpg",
      altText: "Okey Defteri mobile interface",
      platform: "mobile",
      title: "Okey Defteri",
      description:
        "Okey 101 score tracker with single-tap penalty entry, end-round tile calculator, and paired table support.",
      longDescription:
        "Built for live Okey 101, Classic Okey, and Americano tables on Android. Handles 4-player and paired games, end-round remaining tile calculation, situational player nicknames, local persistence via SharedPreferences, career stats, and optional Supabase cloud backup.",
      features: [
        "4-player & paired score tracking",
        "End-round tile calculator",
        "Career stats & match history",
        "Offline-first & Supabase cloud backup",
      ],
      techStack: ["Flutter", "Dart"],
      githubLink: "https://github.com/KeremKuyucu/OkeyDefteri",
      viewLink: "https://okey.kuyucu.dev",
      playStoreLink:
        "https://play.google.com/store/apps/details?id=com.keremkuyucu.okey_defteri",
    },
  ],
  Kese: [
    {
      imageUrl: "/imgs/projects/kese.jpg",
      altText: "Kese home, analysis and budget screens",
      platform: "mobile",
      isClosedBeta: true,
      isNew: true,
      isDeveloping: true,
      title: "Kese",
      description:
        "Android app that tracks expenses, subscriptions and budgets, and reads bank statements on the phone.",
      longDescription:
        "A personal finance app in closed beta; its interface is in Turkish. It reads PDF or Excel statements from İş Bankası, Enpara and Papara on the device, so the file never leaves the phone. It also adjusts past spending for inflation (CPI) to show whether prices rose or you spent more. Records are kept locally and work offline, with optional Supabase sync.",
      features: [
        "On-device bank statement import",
        "Inflation-adjusted (CPI) comparison",
        "Subscription renewals & budgets",
        "Offline-first with Supabase sync",
      ],
      techStack: ["Flutter", "Dart", "Supabase"],
      githubLink: "https://github.com/KeremKuyucu/kese",
      playStoreLink:
        "https://play.google.com/store/apps/details?id=dev.kuyucu.kese",
    },
  ],
  DiscordStorage: [
    {
      imageUrl: "/imgs/projects/discordstorage.jpg",
      altText: "DiscordStorage Flutter client",
      platform: "desktop",
      title: "DiscordStorage",
      description:
        "Experimental Windows and Android app that turns your own Discord server into a cloud drive with files and folders.",
      longDescription:
        "Started as a technical experiment around rate limits, retry queues and chunked transfer. It splits large files into ~20 MB parts, checks every download with SHA-256 and resumes interrupted transfers. Setup takes only a bot token, which is encrypted with DPAPI on Windows and the Keystore on Android. Using the same bot on several devices keeps their folders in sync.",
      features: [
        "Resumable ~20 MB file chunking",
        "Streaming SHA-256 verification",
        "Folder sync across devices",
        "Windows & Android apps",
      ],
      techStack: ["Flutter", "Dart"],
      githubLink: "https://github.com/KeremKuyucu/DiscordStorage",
    },
    {
      imageUrl: "/imgs/projects/discordstorageshare.jpg",
      altText: "DiscordStorage-Share web interface",
      platform: "web",
      title: "DiscordStorage-Share",
      description:
        "Next.js site that opens DiscordStorage share links and hands the download to the app.",
      longDescription:
        "Companion web module for DiscordStorage. From a Discord message ID alone, it shows the file's name, part count, SHA-256 hash and expiry time, then opens the app to download it. It needs no database and never hosts the files themselves. Links last about 24 hours.",
      features: [
        "Direct message-ID sharing",
        "No external database required",
        "One-click open in the app",
      ],
      techStack: ["Next.js", "TypeScript", "Tailwind CSS"],
      githubLink: "https://github.com/KeremKuyucu/discordStorage-share",
      viewLink: "https://discordstorage-share.vercel.app",
    },
  ],
  EglYillik: [
    {
      imageUrl: "/imgs/projects/egl-yillik.jpg",
      altText: "EGL Yıllık web application",
      platform: "web",
      title: "EGL Yıllık",
      description:
        "Graduation yearbook web app with time-locked memory vaults, class voting, and 4-tier Supabase RLS permissions.",
      longDescription:
        "Built for Ertuğrulgazi High School 2026 graduates. Includes student profiles, memory walls, class superlative voting, graduation-day time-locked vaults, 4-level RBAC enforced via Supabase Row Level Security, and email notifications with Resend.",
      features: [
        "Time-locked graduation vault",
        "4-tier RBAC & Supabase RLS",
        "Peer voting & memory wall",
        "Resend email notifications",
      ],
      techStack: ["Next.js", "Supabase", "TypeScript", "Resend"],
      githubLink: "https://github.com/KeremKuyucu/egl-yillik",
    },
  ],
};

export const projectsByCategoryTR: { [key: string]: Project[] } = {
  GeoGame: [
    {
      imageUrl: "/imgs/projects/geogame.jpg",
      altText: "GeoGame ekran görüntüsü",
      platform: "mobile",
      title: "GeoGame",
      description:
        "Bayrak ve başkent tahmininden iki ülke arasındaki en kısa sınır yolunu bulmaya kadar 9 modlu coğrafya oyunu.",
      longDescription:
        "Android ve Web için 7 dilde (TR, EN, DE, FR, ES, PT, RU) geliştirilmiş coğrafya oyunu. Arma Avı, Bayrak, Başkent, Mesafe, Sınır Hattı, Sınır Yolu, Haritada Bul, Büyük mü Küçük mü ve Hangisi Komşu Değildir olmak üzere 9 oyun modu, çevrimdışı oynanış ve Supabase tabanlı profil ile liderlik tablosu içerir.",
      features: [
        "Günlük Yarış: herkese aynı 10 soru",
        "Çevrimdışı oynanış, skorlar sonradan eşitlenir",
        "Çevrimiçi liderlik tablosu ve istatistikler",
        "7 dil desteği",
      ],
      techStack: ["Flutter", "Dart", "Supabase"],
      githubLink: "https://github.com/KeremKuyucu/GeoGame",
      viewLink: "https://geogame.kuyucu.dev",
      playStoreLink:
        "https://play.google.com/store/apps/details?id=com.keremkuyucu.geogame",
    },
  ],
  CopilotButton: [
    {
      imageUrl: "/imgs/projects/copilotbutton.jpg",
      altText: "Copilot Button Windows aracı",
      platform: "desktop",
      title: "Copilot Button",
      description:
        "Windows Copilot tuşunu çoklu tıklama ile mikrofon, medya ve özel eylemlere dönüştüren C++20 Win32 sistem tepsisi aracı.",
      longDescription:
        "Win32 API ile C++20'de yazılmış native Windows aracı. Copilot tuşunu (LWin + LShift + F23 / VK_LAUNCH_APP1) düşük seviyeli klavye kancası (WH_KEYBOARD_LL) ile yakalayarak Başlat Menüsüne Win/Shift sızıntısını önler ve standart kısayolları bozmaz. 1–4 tıklama ve basılı tutma hareketlerine MicMute, PushToTalk, medya kontrolleri, LockScreen veya CustomApp atar; mikrofon susturma göstergesi ve Config.hpp üzerinden derleme zamanı yapılandırma sunar.",
      features: [
        "C++20 Win32 sistem tepsisi uygulaması",
        "Win/Shift sızıntısı önleyen düşük seviyeli hook",
        "1–4 tıklama ve basılı tutma eylemleri",
        "Kalıcı mikrofon göstergesi",
      ],
      techStack: ["C++", "Win32 API", "Windows"],
      githubLink: "https://github.com/KeremKuyucu/copilot-button",
    },
  ],
  AkilliTermostat: [
    {
      imageUrl: "/imgs/projects/akilli-termostat.jpg",
      altText: "Akıllı Termostat devre şeması: ESP32, DHT11 sensörü, 433 MHz verici, buton ve üç LED",
      platform: "hardware",
      title: "Akıllı Termostat",
      description:
        "Evdeki termostatın 433 MHz sinyallerini tersine mühendislikle çözüp kombiyi aynı sinyallerle kontrol eden ESP32 termostat.",
      longDescription:
        "Evdeki kablosuz termostatın açma ve kapatma sinyallerini yakaladım, aynılarını ESP32 ile gönderdim. Böylece kombiye kablo çekmek ya da içini açmak gerekmedi. Isıtmayı DHT11 sensörü histerezisle yönetiyor, SinricPro ile Alexa ve Google Home desteği var. Sensör arızalanırsa otomasyon kombiyi kapatıyor. Bir prototip: evde çalıştı, RF vericisi bozulduğu için şu an devrede değil.",
      features: [
        "433 MHz sinyal yakalama ve yeniden gönderme",
        "Alexa ve Google Home ile kontrol",
        "Sensör arızasında güvenli kapanma",
        "Kombiyi sık aç/kapadan koruma",
      ],
      techStack: ["ESP32", "C++", "Arduino", "SinricPro"],
      githubLink: "https://github.com/KeremKuyucu/akilli-termostat",
    },
  ],
  OkeyDefteri: [
    {
      imageUrl: "/imgs/projects/okeydefteri.jpg",
      altText: "Okey Defteri mobil arayüzü",
      platform: "mobile",
      title: "Okey Defteri",
      description:
        "Okey 101 masaları için tek dokunuşla ceza girişi, el sonu taş hesaplayıcı ve eşli oyun destekli Android uygulaması.",
      longDescription:
        "101 Okey, Klasik Okey ve Americano masaları için geliştirildi. 4 oyunculu ve eşli oyun takibi, el sonu kalan taş hesap makinesi, duruma göre lakap atama, SharedPreferences ile yerel otomatik kayıt, kariyer istatistikleri ve isteğe bağlı Supabase bulut yedekleme içerir.",
      features: [
        "4 oyunculu ve eşli skor takibi",
        "El sonu taş hesap makinesi",
        "Kariyer istatistikleri ve maç geçmişi",
        "Çevrimdışı çalışma ve Supabase bulut yedekleme",
      ],
      techStack: ["Flutter", "Dart"],
      githubLink: "https://github.com/KeremKuyucu/OkeyDefteri",
      viewLink: "https://okey.kuyucu.dev",
      playStoreLink:
        "https://play.google.com/store/apps/details?id=com.keremkuyucu.okey_defteri",
    },
  ],
  Kese: [
    {
      imageUrl: "/imgs/projects/kese.jpg",
      altText: "Kese ana sayfa, analiz ve bütçe ekranları",
      platform: "mobile",
      isClosedBeta: true,
      isNew: true,
      isDeveloping: true,
      title: "Kese",
      description:
        "Harcama, abonelik ve bütçe takibi yapan, banka ekstresini telefonda okuyan Android uygulaması.",
      longDescription:
        "Kapalı beta aşamasında bir kişisel finans uygulaması. İş Bankası, Enpara ve Papara'nın PDF veya Excel ekstrelerini cihazda okuyor, dosya telefondan çıkmıyor. Geçmiş harcamaları TÜFE'ye göre düzelterek zam mı geldiğini, yoksa daha çok mu harcadığını gösteriyor. Kayıtlar telefonda tutuluyor ve internetsiz çalışıyor, istenirse Supabase ile eşitleniyor.",
      features: [
        "Cihazda banka ekstresi okuma",
        "Enflasyona (TÜFE) göre karşılaştırma",
        "Abonelik yenilemeleri ve bütçeler",
        "Çevrimdışı çalışma ve Supabase eşitleme",
      ],
      techStack: ["Flutter", "Dart", "Supabase"],
      githubLink: "https://github.com/KeremKuyucu/kese",
      playStoreLink:
        "https://play.google.com/store/apps/details?id=dev.kuyucu.kese",
    },
  ],
  DiscordStorage: [
    {
      imageUrl: "/imgs/projects/discordstorage.jpg",
      altText: "DiscordStorage Flutter istemcisi",
      platform: "desktop",
      title: "DiscordStorage",
      description:
        "Kendi Discord sunucunu dosya ve klasörlü bir bulut diske dönüştüren deneysel Windows ve Android uygulaması.",
      longDescription:
        "Rate limit yönetimi, yeniden deneme kuyrukları ve parçalı aktarım üzerine teknik bir deney olarak başladı. Büyük dosyaları ~20 MB'lık parçalara bölüyor, her indirmeyi SHA-256 ile doğruluyor ve yarım kalan aktarımlara kaldığı yerden devam ediyor. Kurulum için yalnızca bot tokenı yetiyor; token Windows'ta DPAPI, Android'de Keystore ile şifreleniyor. Aynı botu kullanan cihazların klasörleri eşitleniyor.",
      features: [
        "Devam ettirilebilir ~20 MB parçalama",
        "Streaming SHA-256 bütünlük doğrulaması",
        "Cihazlar arası klasör eşitleme",
        "Windows ve Android uygulaması",
      ],
      techStack: ["Flutter", "Dart"],
      githubLink: "https://github.com/KeremKuyucu/DiscordStorage",
    },
    {
      imageUrl: "/imgs/projects/discordstorageshare.jpg",
      altText: "DiscordStorage-Share web arayüzü",
      platform: "web",
      title: "DiscordStorage-Share",
      description:
        "DiscordStorage paylaşım bağlantılarını açan ve indirmeyi uygulamaya devreden Next.js sitesi.",
      longDescription:
        "DiscordStorage'ın web paylaşım modülü. Yalnızca Discord mesaj ID'siyle dosyanın adını, parça sayısını, SHA-256 özetini ve geçerlilik süresini gösteriyor, indirme için uygulamayı açıyor. Veritabanı kullanmıyor, dosyaların kendisini barındırmıyor. Bağlantılar yaklaşık 24 saat geçerli.",
      features: [
        "Mesaj ID ile doğrudan paylaşım",
        "Harici veritabanı gerektirmez",
        "Tek tıkla uygulamada açma",
      ],
      techStack: ["Next.js", "TypeScript", "Tailwind CSS"],
      githubLink: "https://github.com/KeremKuyucu/discordStorage-share",
      viewLink: "https://discordstorage-share.vercel.app",
    },
  ],
  EglYillik: [
    {
      imageUrl: "/imgs/projects/egl-yillik.jpg",
      altText: "EGL Yıllık web uygulaması",
      platform: "web",
      title: "EGL Yıllık",
      description:
        "Zaman kilitli anı kasası, sınıf oylamaları ve 4 seviyeli Supabase RLS yetkilendirmesi içeren dijital mezuniyet yıllığı.",
      longDescription:
        "Ertuğrulgazi Lisesi 2026 mezunları için geliştirildi. Öğrenci profilleri, anı duvarı, sınıf içi oylamalar, mezuniyet gününde açılan kilitli anı kasası, Supabase Row Level Security ile 4 seviyeli rol kontrolü ve Resend e-posta bildirimleri içerir.",
      features: [
        "Zaman kilitli mezuniyet anı kasası",
        "4 seviyeli RBAC ve Supabase RLS",
        "Sınıf oylamaları ve anı duvarı",
        "Resend e-posta bildirimleri",
      ],
      techStack: ["Next.js", "Supabase", "TypeScript", "Resend"],
      githubLink: "https://github.com/KeremKuyucu/egl-yillik",
    },
  ],
};

export const getCategoryInfo = (
  lang: Language = "en"
): { [key: string]: CategoryInfo } => {
  return lang === "tr" ? categoryInfoTR : categoryInfoEN;
};

export const getProjectsByCategory = (
  lang: Language = "en"
): { [key: string]: Project[] } => {
  return lang === "tr" ? projectsByCategoryTR : projectsByCategoryEN;
};

export const categoryInfo = categoryInfoEN;
export const projectsByCategory = projectsByCategoryEN;

export const getTotalProjectCount = (): number => {
  return Object.values(projectsByCategoryEN).flat().length;
};

export const getCategoryCount = (): number => {
  return Object.keys(projectsByCategoryEN).length;
};

export const EXPERIENCE_START_DATE = new Date("2024-02-14");

export const getYearsOfExperience = (): number => {
  const now = new Date();
  const years = now.getFullYear() - EXPERIENCE_START_DATE.getFullYear();
  return Math.max(years, 2);
};

export const getCategoryBySlug = (
  slug: string,
  lang: Language = "en"
): { key: string; info: CategoryInfo; projects: Project[] } | null => {
  const categories = getCategoryInfo(lang);
  const projectsMap = getProjectsByCategory(lang);
  const entry = Object.entries(categories).find(([, info]) => info.slug === slug);
  if (!entry) return null;
  const [key, info] = entry;
  return { key, info, projects: projectsMap[key] || [] };
};

export const getAllCategorySlugs = (): string[] => {
  return Object.values(categoryInfoEN)
    .map((info) => info.slug)
    .filter(Boolean);
};

export const getAllProjectGithubRepos = (): string[] => {
  const repos = new Set<string>();
  Object.values(projectsByCategoryEN)
    .flat()
    .forEach((p) => {
      if (p.githubLink) {
        const match = p.githubLink.match(/github\.com\/([^/]+\/[^/]+)/i);
        if (match) {
          repos.add(match[1]);
        }
      }
    });
  return Array.from(repos);
};

/** Intrinsic pixel sizes, so next/image can reserve the right space. */
const PROJECT_IMAGE_SIZES: Record<string, { width: number; height: number }> = {
  "/imgs/projects/geogame.jpg": { width: 1920, height: 1080 },
  "/imgs/projects/copilotbutton.jpg": { width: 1920, height: 1080 },
  "/imgs/projects/akilli-termostat.jpg": { width: 1920, height: 1080 },
  "/imgs/projects/smart-thermostat.jpg": { width: 1920, height: 1080 },
  "/imgs/projects/okeydefteri.jpg": { width: 1920, height: 1080 },
  "/imgs/projects/kese.jpg": { width: 1920, height: 1080 },
  "/imgs/projects/discordstorage.jpg": { width: 1920, height: 1080 },
  "/imgs/projects/discordstorageshare.jpg": { width: 1920, height: 1080 },
  "/imgs/projects/egl-yillik.jpg": { width: 1920, height: 1080 },
};

export const getProjectImageSize = (src: string) =>
  PROJECT_IMAGE_SIZES[src] ?? { width: 1024, height: 768 };
