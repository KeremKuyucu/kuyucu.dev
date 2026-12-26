/** Matches the `app_name` the app sends to /api/logs and /api/error-logs. */
export type AuthAppId = "geogame" | "okey_defteri";

export interface AuthApp {
  id: AuthAppId;
  name: string;
  description: string;
  /** Square logo, at least 96px, under /public. */
  icon: string;
  packageId: string;
  webUrl: string;
  windowsProtocol?: string;
}

// When adding an app here, also list its tables in lib/account/app-data.ts
// so users can delete their data from /auth/delete-account.
export const apps: AuthApp[] = [
  {
    id: "geogame",
    name: "GeoGame",
    description:
      "An educational geography app where you test your knowledge of capitals, flags, distances, and continents.",
    icon: "/imgs/apps/geogame.webp",
    packageId: "com.keremkuyucu.geogame",
    webUrl: "https://geogame.kuyucu.dev/",
    windowsProtocol: "com.keremkuyucu.geogame://",
  },
  {
    id: "okey_defteri",
    name: "Okey Defteri",
    description:
      "A score tracking app for the classic Turkish tile game Okey — keep tallies, track rounds, and settle scores.",
    icon: "/imgs/apps/okey-defteri.webp",
    packageId: "com.keremkuyucu.okey_defteri",
    webUrl: "https://okey.kuyucu.dev/",
  },
];
