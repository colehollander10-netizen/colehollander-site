import type { BookshelfBook } from "@/components/ui/bookshelf";
import { lastNames, spineColor, spineHeight, spineWidth } from "./spine";
import type { Book } from "./types";

export type CoverSize = { width: number; height: number };

// Cached covers are 400px wide; a size we can't read is assumed to be a 2:3 jacket.
export const DEFAULT_COVER: CoverSize = { width: 400, height: 600 };

const art = (kind: "spine" | "cover", book: Book, extra: Record<string, string | number> = {}) =>
  `/api/book-art/${kind}?${new URLSearchParams({
    t: book.title,
    a: lastNames(book.authors),
    c: spineColor(book),
    ...Object.fromEntries(Object.entries(extra).map(([k, v]) => [k, String(v)])),
  })}`;

// A book as the Bookshelf component takes it: its cover (the catalog's, or one
// drawn for it) and the spine drawn from its color, title, and author.
export function toShelfBook(book: Book, size: CoverSize = DEFAULT_COVER): BookshelfBook {
  const source = book.coverCachedPath ?? book.coverUrl;
  const width = spineWidth(book.pages);
  const height = spineHeight(book.title);
  const authors = book.authors.join(", ");
  return {
    id: String(book.id),
    title: book.title,
    author: authors,
    cover: {
      src: source ?? art("cover", book),
      ...(source ? size : DEFAULT_COVER),
      alt: `Cover of ${book.title}${authors ? ` by ${authors}` : ""}`,
    },
    spine: { src: art("spine", book, { w: width, h: height }), width, height },
  };
}
