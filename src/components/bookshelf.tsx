"use client";

import { useId, useState } from "react";

import { Bookshelf } from "@/components/ui/bookshelf";
import { arrange, ARRANGEMENTS, type Arrangement, type Shelf } from "@/lib/books/records";
import { DEFAULT_COVER, toShelfBook, type CoverSize } from "@/lib/books/shelf";
import { reveal } from "@/lib/styles";

// The /books shelves, one row per status. Arrange by reorders every row at
// once; each row is the Bookshelf component, which lifts a spine on hover and
// opens its cover when clicked.
export function Library({ shelves, covers }: { shelves: Shelf[]; covers: Record<number, CoverSize> }) {
  const [by, setBy] = useState<Arrangement>("recent");
  const name = useId();

  return (
    <div>
      <div
        role="radiogroup"
        aria-label="Arrange by"
        className={`${reveal} mt-12 inline-flex flex-wrap items-center gap-0.5 rounded-full bg-muted p-1 text-[13px]`}
        style={{ animationDelay: "100ms" }}
      >
        <span aria-hidden className="px-2.5 text-muted-foreground">
          Arrange by
        </span>
        {ARRANGEMENTS.map(([value, label]) => (
          <label
            key={value}
            className="cursor-pointer rounded-full px-3 py-1 text-muted-foreground transition-colors hover:text-foreground has-checked:bg-background has-checked:text-foreground has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-foreground"
          >
            <input
              type="radio"
              name={name}
              value={value}
              checked={by === value}
              onChange={() => setBy(value)}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </div>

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
            books={arrange(shelf.books, by).map((book) => toShelfBook(book, covers[book.id] ?? DEFAULT_COVER))}
            label={shelf.title}
            emptyMessage="Nothing here right now."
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
