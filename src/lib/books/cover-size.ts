import { readFile } from "node:fs/promises";
import path from "node:path";

import sharp from "sharp";

import { DEFAULT_COVER, type CoverSize } from "./shelf";
import type { Book } from "./types";

// The pixel size of each cached cover that is a file in public/, by book ID.
// The shelf needs it to lay out an opened book at its cover's proportions.
// Covers held elsewhere (Blob, or a catalog URL) are assumed to be 2:3.
export async function coverSizes(books: Book[]): Promise<Record<number, CoverSize>> {
  const sizes = await Promise.all(
    books.map(async (book): Promise<[number, CoverSize]> => {
      const file = book.coverCachedPath;
      if (!file?.startsWith("/")) return [book.id, DEFAULT_COVER];
      try {
        const { width, height } = await sharp(await readFile(path.join(process.cwd(), "public", file))).metadata();
        return [book.id, width && height ? { width, height } : DEFAULT_COVER];
      } catch {
        return [book.id, DEFAULT_COVER];
      }
    }),
  );
  return Object.fromEntries(sizes);
}
