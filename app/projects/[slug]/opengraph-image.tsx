import { getAllCategorySlugs } from "@/app/data/projects";
import { OG_CONTENT_TYPE, OG_SIZE, renderProjectOgImage } from "@/lib/og/render";

export const runtime = "nodejs";
export const alt = "Project Preview — Kerem Kuyucu";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export async function generateStaticParams() {
  return getAllCategorySlugs().map((slug) => ({ slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return renderProjectOgImage(slug, "en");
}
