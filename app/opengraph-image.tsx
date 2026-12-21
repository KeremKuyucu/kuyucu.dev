import { OG_CONTENT_TYPE, OG_SIZE, renderHomeOgImage } from "@/lib/og/render";

export const runtime = "nodejs";
export const alt = "Kerem Kuyucu — Software Developer & Engineering Student";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  return renderHomeOgImage("en");
}
