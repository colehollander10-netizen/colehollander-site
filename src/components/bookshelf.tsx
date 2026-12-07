import { Bookshelf } from "@/components/ui/bookshelf";
import type { Shelf } from "@/lib/books/records";
import { DEFAULT_COVER, toShelfBook, type CoverSize } from "@/lib/books/shelf";
import { reveal } from "@/lib/styles";

// The /books shelves: Reading now, then Finished, each one row of the
// Bookshelf component. Books stay in the shelf's own order (newest first).
// A spine lifts on hover and opens its cover when clicked.
export function Library({ shelves, covers }: { shelves: Shelf[]; covers: Record<number, CoverSize> }) {
  return (
    <div>
      {shelves.map((shelf, i) => (
        <section
          key={shelf.status}
          aria-labelledby={`shelf-${shelf.status}`}
          className={`${reveal} ${i ? "mt-16" : "mt-12"}`}
          style={{ animationDelay: `${150 * (i + 1)}ms` }}
        >
          <h2 id={`shelf-${shelf.status}`} className="text-muted-foreground">
            {shelf.title} <span className="ml-0.5 tabular-nums text-foreground/30">{shelf.books.length}</span>
          </h2>
          <Bookshelf
            books={shelf.books.map((book) => toShelfBook(book, covers[book.id] ?? DEFAULT_COVER))}
            label={shelf.title}
            emptyMessage="Nothing here right now."
            leanOnCube={shelf.status === "in_progress"}
            className="-mx-6"
          />
        </section>
      ))}

      <p className={`${reveal} mt-10 text-[13px] text-muted-foreground`} style={{ animationDelay: "600ms" }}>
        Pick a spine to see its cover. Scroll a shelf sideways for more.
      </p>
    </div>
  );
}
