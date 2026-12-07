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
  it("puts every book on the shelf for its status, and says so when a shelf is empty", () => {
    const shelves = arrangeShelves([book(1, "in_progress"), ...[2, 3, 4].map((id) => book(id, "finished"))]);
    const html = renderToStaticMarkup(<Library shelves={shelves} covers={{}} />);
    expect(html).toContain('aria-label="Reading now"');
    expect(html).toContain('aria-label="Finished"');
    expect(html.match(/aria-label="Book \d+, by A\. Writer"/g)).toHaveLength(4);
    expect(html).toContain("Nothing here right now.");
  });
});
