import { describe, expect, it } from "vitest";

import { spineSvg, coverSvg } from "./shelf-art";
import { toShelfBook } from "./shelf";
import type { Book } from "./types";

const book = (over: Partial<Book> = {}): Book => ({
  id: 7,
  title: "The Ruthless Elimination of Hurry: How to Stay Emotionally Healthy",
  authors: ["John Mark Comer"],
  status: "finished",
  rating: null,
  startDate: null,
  finishDate: null,
  coverUrl: "https://example.com/c.jpg",
  coverCachedPath: "/books/covers/hurry.jpg",
  spineColor: "#3a6ea5",
  source: null,
  sourceId: null,
  isbn: null,
  year: null,
  pages: 304,
  createdAt: "2026-10-01T00:00:00Z",
  updatedAt: "2026-10-01T00:00:00Z",
  ...over,
});

describe("toShelfBook", () => {
  it("uses the cached cover at its size and a spine drawn from the book", () => {
    const shelved = toShelfBook(book(), { width: 400, height: 610 });
    expect(shelved.id).toBe("7");
    expect(shelved.author).toBe("John Mark Comer");
    expect(shelved.cover).toMatchObject({ src: "/books/covers/hurry.jpg", width: 400, height: 610 });
    expect(shelved.spine.width).toBe(43);
    expect(shelved.spine.height).toBeGreaterThanOrEqual(230);
    expect(shelved.spine.height).toBeLessThanOrEqual(270);
    const url = new URL(shelved.spine.src, "https://x.test");
    expect(url.pathname).toBe("/api/book-art/spine");
    expect(url.searchParams.get("t")).toBe(book().title);
    expect(url.searchParams.get("a")).toBe("Comer");
    expect(url.searchParams.get("c")).toBe("#3a6ea5");
    expect(url.searchParams.get("w")).toBe("43");
  });

  it("falls back to the catalog's cover URL, then to a drawn cover", () => {
    expect(toShelfBook(book({ coverCachedPath: null })).cover.src).toBe("https://example.com/c.jpg");
    const drawn = toShelfBook(book({ coverCachedPath: null, coverUrl: null }));
    expect(drawn.cover).toMatchObject({ width: 400, height: 600 });
    expect(drawn.cover.src).toMatch(/^\/api\/book-art\/cover\?/);
  });
});

describe("the drawn art", () => {
  it("sets the title and author, escaped, at the spine's size", () => {
    const svg = spineSvg({ title: "Rock & Roll: A Story", author: "Comer", color: "#24395a" }, 36, 250);
    expect(svg).toContain('width="36" height="250"');
    expect(svg).toContain(">Rock &amp; Roll<");
    expect(svg).toContain(">COMER<");
  });

  it("shortens a title that is too long for the spine", () => {
    const svg = spineSvg({ title: "A Title Far Too Long To Ever Fit Down A Narrow Spine Of Any Height", author: "X", color: "#24395a" }, 30, 230);
    expect(svg).toContain("…");
  });

  it("draws a cover with the title and author", () => {
    const svg = coverSvg({ title: "You Gotta Ask", author: "Strain", color: "#6e2a26" });
    expect(svg).toContain("You Gotta");
    expect(svg).toContain("STRAIN");
  });

  it("leaves the author off a spine and cover when there is none", () => {
    const spine = spineSvg({ title: "A Nameless Book", author: "", color: "#24395a" }, 34, 250);
    expect(spine).toContain("A Nameless Book");
    expect(spine).not.toContain('opacity=".72"');
    const cover = coverSvg({ title: "A Nameless Book", author: "", color: "#6e2a26" });
    expect(cover).toContain("A Nameless");
    expect(cover).not.toContain('y="540"');
  });

  it("draws The Bible as a gold-foil leather cover and matching spine", () => {
    const cover = coverSvg({ title: "The Bible", author: "", color: "#1a1412" });
    expect(cover).toContain("HOLY");
    expect(cover).toContain("BIBLE");
    expect(cover).toContain("#c6a46a");
    expect(cover).toContain("#1a1412");
    expect(cover).not.toContain("ESV");
    expect(cover).not.toContain("King James");
    const spine = spineSvg({ title: "The Bible", author: "", color: "#1a1412" }, 34, 254);
    expect(spine).toContain("HOLY BIBLE");
    expect(spine).toContain("#c6a46a");
    expect(spine).not.toContain("COMER");
  });
});
