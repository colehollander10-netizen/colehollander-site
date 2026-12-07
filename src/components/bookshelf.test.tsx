import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { Book } from "@/lib/books/types";
import { arrangeShelves } from "@/lib/books/records";
import { Library } from "./bookshelf";

const book = (id: number, status: Book["status"]): Book => ({
  id,
  title: `Book ${id}`,
  authors: ["A. Writer"],
  status,
  rating: null,
  startDate: null,
  finishDate: null,
  coverUrl: null,
  coverCachedPath: null,
  spineColor: null,
  source: null,
  sourceId: null,
  isbn: null,
  year: null,
  pages: null,
  createdAt: "2026-10-01T00:00:00Z",
  updatedAt: "2026-10-01T00:00:00Z",
});

describe("Library", () => {
  it("puts every finished book on the Finished shelf and leaves To read off the page", () => {
    const shelves = arrangeShelves([
      book(1, "in_progress"),
      ...[2, 3, 4].map((id) => book(id, "finished")),
      book(5, "want_to_read"),
    ]);
    const html = renderToStaticMarkup(<Library shelves={shelves} covers={{}} />);
    expect(html).toContain('aria-label="Reading now"');
    expect(html).toContain('aria-label="Finished"');
    expect(html).not.toContain("To read");
    expect(html).not.toContain("Arrange by");
    expect(html.match(/aria-label="Book \d+, by A\. Writer"/g)).toHaveLength(4);
    expect(html).not.toContain("Nothing here right now.");
    expect(html).toContain("Book 2, by A. Writer");
    expect(html).toContain("Book 3, by A. Writer");
    expect(html).toContain("Book 4, by A. Writer");
  });

  it("leans the Reading now spines against a Rubik's cube and leaves Finished upright", () => {
    const shelves = arrangeShelves([
      book(1, "in_progress"),
      book(2, "finished"),
    ]);
    const html = renderToStaticMarkup(<Library shelves={shelves} covers={{}} />);
    const reading = html.slice(
      html.indexOf('aria-label="Reading now"'),
      html.indexOf('aria-label="Finished"'),
    );
    const finished = html.slice(html.indexOf('aria-label="Finished"'));
    expect(reading).toContain('data-lean-on-cube="true"');
    expect(reading).toContain("data-rubiks-cube");
    expect(finished).not.toContain('data-lean-on-cube="true"');
    expect(finished).not.toContain("data-rubiks-cube");
  });
});
