import type { Metadata } from "next";

import Link from "next/link";

import { Library } from "@/components/bookshelf";
import { SiteFooter } from "@/components/site-footer";
import { Snowfall } from "@/components/snowfall";
import { arrangeShelves } from "@/lib/books/records";
import { coverSizes } from "@/lib/books/cover-size";
import { loadBooks } from "@/lib/books/store";
import { reveal, textLink } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Books · Cole Hollander",
  description: "What Cole Hollander is reading and has finished.",
};

// Books sent through /api/intake show up within a minute; the intake also
// revalidates this page as soon as it writes.
export const revalidate = 60;

export default async function BooksPage() {
  const books = await loadBooks();
  const shelves = arrangeShelves(books);

  return (
    <main className="mx-auto w-full max-w-[40rem] px-6 pt-20 pb-24 text-[15px] leading-relaxed sm:text-sm sm:pt-32">
      {/* No live weather here; only the footer's Snow button or ?snow=1. */}
      <Snowfall snowing={false} raining={false} snowIntensity={null} rainIntensity={null} />
      <header className={reveal}>
        <Link
          href="/"
          className={`${textLink} text-muted-foreground`}
        >
          ← Back
        </Link>
        <h1 className="mt-10 -ml-[0.04em] text-[clamp(2.5rem,11vw,3.75rem)] leading-[0.95] font-light tracking-[-0.045em]">
          Books
        </h1>
      </header>

      <Library shelves={shelves} covers={await coverSizes(books)} />
      <SiteFooter />
    </main>
  );
}
