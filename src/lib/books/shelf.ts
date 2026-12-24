import type { BookshelfBook } from "@/components/ui/bookshelf";
import { coverSvg, spineSvg } from "./shelf-art";
import { lastNames, spineColor, spineHeight, spineWidth } from "./spine";
import type { Book } from "./types";

export type CoverSize = { width: number; height: number };

// Cached covers are 400px wide; a size we can't read is assumed to be a 2:3 jacket.
export const DEFAULT_COVER: CoverSize = { width: 400, height: 600 };

// Drawn art goes into the page itself, so it needs no requests of its own.
const dataUri = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg.toWellFormed())}`;

// A book as the Bookshelf component takes it: its cover (the catalog's, or one
// drawn for it) and the spine drawn from its color, title, and author.
export function toShelfBook(book: Book, size: CoverSize = DEFAULT_COVER): BookshelfBook {
  const source = book.coverCachedPath ?? book.coverUrl;
  const width = spineWidth(book.pages);
  const height = spineHeight(book.title);
  const authors = book.authors.join(", ");
  const art = { title: book.title, author: lastNames(book.authors), color: spineColor(book) };
  return {
    id: String(book.id),
    title: book.title,
    author: authors,
    cover: {
      src: source ?? dataUri(coverSvg(art)),
      ...(source ? size : DEFAULT_COVER),
      alt: `Cover of ${book.title}${authors ? ` by ${authors}` : ""}`,
    },
    spine: { src: dataUri(spineSvg(art, width, height)), width, height },
  };
}
