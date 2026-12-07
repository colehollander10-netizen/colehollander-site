import { coverSvg, spineSvg } from "@/lib/books/shelf-art";

// The SVG for a book's spine or, with no catalog cover, its cover. Everything
// it draws comes from the query (t title, a author, c color, w and h the
// spine's size), so the URL is the cache key.
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(n) ? n : lo));

export async function GET(request: Request, { params }: RouteContext<"/api/book-art/[kind]">) {
  const { kind } = await params;
  const q = new URL(request.url).searchParams;
  const color = q.get("c") ?? "";
  if ((kind !== "spine" && kind !== "cover") || !/^#[0-9a-f]{6}$/i.test(color)) {
    return new Response("Not found", { status: 404 });
  }
  const art = { title: (q.get("t") ?? "").slice(0, 200), author: (q.get("a") ?? "").slice(0, 100), color };
  const svg =
    kind === "spine"
      ? spineSvg(art, clamp(Number(q.get("w")), 24, 60), clamp(Number(q.get("h")), 150, 320))
      : coverSvg(art);

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
    },
  });
}
