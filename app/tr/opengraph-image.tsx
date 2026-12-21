import { OG_CONTENT_TYPE, OG_SIZE, renderHomeOgImage } from "@/lib/og/render";

export const runtime = "nodejs";
export const alt = "Kerem Kuyucu — Yazılım Geliştirici ve Mühendislik Öğrencisi";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  return renderHomeOgImage("tr");
}
