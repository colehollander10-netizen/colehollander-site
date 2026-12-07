import { mainTitle } from "./match";
import { spineInk } from "./spine";

// The artwork the Bookshelf component needs for every book. Spines are always
// drawn here, from the color sampled from the cover, the title, and the
// author, so a book added through the intake has one with no extra step. A
// cover is drawn here only for a book whose catalog has none. Both are SVG,
// served by /api/book-art/[kind] and cached for good, since the same inputs
// always draw the same image.

const FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const SERIF = "Georgia, 'Palatino Linotype', Palatino, 'Times New Roman', Times, serif";
const GOLD = "#c6a46a";

export type ArtInput = { title: string; author: string; color: string };

const escapeXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Cuts text to what fits in `room` px at a rough average glyph width.
function fit(text: string, size: number, room: number, glyph: number) {
  const max = Math.floor(room / (size * glyph));
  return text.length <= max ? text : `${text.slice(0, Math.max(1, max - 1)).trimEnd()}…`;
}

export const isBibleArt = (title: string) =>
  mainTitle(title).trim().toLowerCase() === "the bible";

// A leather-bound Holy Bible: gold foil on a dark board, no translation
// or publisher. Used for both the drawn cover and the matching spine.
function bibleCoverSvg(color: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600">
<defs>
  <linearGradient id="light" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#000" stop-opacity=".38"/>
    <stop offset=".18" stop-color="#fff" stop-opacity=".07"/>
    <stop offset=".5" stop-color="#fff" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity=".32"/>
  </linearGradient>
  <radialGradient id="vignette" cx="50%" cy="42%" r="72%">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity=".42"/>
  </radialGradient>
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="4" stitchTiles="stitch"/>
    <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.28  0 0 0 0.55 0"/>
  </filter>
</defs>
<rect width="400" height="600" fill="${color}"/>
<rect width="400" height="600" fill="url(#light)"/>
<rect width="400" height="600" fill="url(#vignette)"/>
<rect width="400" height="600" filter="url(#grain)" opacity=".35"/>
<rect x="22" y="22" width="356" height="556" fill="none" stroke="${GOLD}" stroke-width="1.4"/>
<rect x="28" y="28" width="344" height="544" fill="none" stroke="${GOLD}" stroke-width=".6" stroke-opacity=".7"/>
<path d="M200 214v36M189 229h22" fill="none" stroke="${GOLD}" stroke-width="1.4" stroke-linecap="square"/>
<text x="200" y="292" text-anchor="middle" font-family="${SERIF}" font-size="23" letter-spacing="11" fill="${GOLD}">HOLY</text>
<text x="200" y="348" text-anchor="middle" font-family="${SERIF}" font-size="40" letter-spacing="8" fill="${GOLD}">BIBLE</text>
<path d="M168 372h64" fill="none" stroke="${GOLD}" stroke-width=".8" stroke-opacity=".85"/>
</svg>`;
}

function bibleSpineSvg(color: string, width: number, height: number): string {
  const size = Math.min(13, width - 16);
  const x = width / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<defs>
  <linearGradient id="s" x1="0" x2="1">
    <stop offset="0" stop-color="#000" stop-opacity=".3"/>
    <stop offset=".22" stop-color="#fff" stop-opacity=".1"/>
    <stop offset=".5" stop-color="#fff" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity=".2"/>
  </linearGradient>
</defs>
<rect width="${width}" height="${height}" fill="${color}"/>
<rect width="${width}" height="${height}" fill="url(#s)"/>
<path d="M3 9h${width - 6}M3 12h${width - 6}" stroke="${GOLD}" stroke-opacity=".85" stroke-width=".75"/>
<path d="M3 ${height - 12}h${width - 6}M3 ${height - 9}h${width - 6}" stroke="${GOLD}" stroke-opacity=".85" stroke-width=".75"/>
<text transform="translate(${x} 28) rotate(90)" dominant-baseline="central" text-anchor="start" font-family="${SERIF}" font-size="${size}" letter-spacing="2.2" fill="${GOLD}">HOLY BIBLE</text>
</svg>`;
}

// A spine, `width` by `height`. The title runs top to bottom, the author's
// last name beside it, between two gilt rules at head and tail.
export function spineSvg({ title, author, color }: ArtInput, width: number, height: number): string {
  if (isBibleArt(title)) return bibleSpineSvg(color, width, height);

  const ink = spineInk(color);
  const room = height - 44;
  const name = mainTitle(title).trim();
  const hasAuthor = Boolean(author.trim());
  const authorSize = 7.5;
  const authorText = hasAuthor ? fit(author.toUpperCase(), authorSize, room, 0.74) : "";
  // The title is as large as the width allows, then smaller until it fits.
  let titleSize = Math.min(15, width - (hasAuthor ? 19 : 10));
  while (titleSize > 9 && name.length * titleSize * 0.58 > room) titleSize -= 0.5;
  const titleText = fit(name, titleSize, room, 0.58);
  const titleX = hasAuthor ? 5 + titleSize / 2 : width / 2;
  const authorX = width - 5 - authorSize / 2;
  const rule = (y: number) =>
    `<path d="M3 ${y}h${width - 6}M3 ${y + 3}h${width - 6}" stroke="${ink}" stroke-opacity=".4" stroke-width=".75"/>`;
  const line = (x: number, size: number, text: string, extra: string) =>
    `<text transform="translate(${x} 22) rotate(90)" dominant-baseline="central" font-family="${FONT}" font-size="${size}" fill="${ink}" ${extra}>${escapeXml(text)}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<defs><linearGradient id="s" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".24"/><stop offset=".2" stop-color="#fff" stop-opacity=".1"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient></defs>
<rect width="${width}" height="${height}" fill="${color}"/>
<rect width="${width}" height="${height}" fill="url(#s)"/>
${rule(9)}${rule(height - 12)}
${line(titleX, titleSize, titleText, 'font-weight="600" letter-spacing="-.1"')}
${hasAuthor ? line(authorX, authorSize, authorText, 'letter-spacing=".5" opacity=".72"') : ""}
</svg>`;
}

// A front cover for a book whose catalog has none: cloth with a framed title
// and the author at the foot, 400 by 600.
export function coverSvg({ title, author, color }: ArtInput): string {
  if (isBibleArt(title)) return bibleCoverSvg(color);

  const ink = spineInk(color);
  const words = mainTitle(title).trim().split(/\s+/);
  const lines: string[] = [];
  for (const word of words) {
    const last = lines.at(-1);
    if (last !== undefined && last.length + word.length < 14) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  const size = lines.some((l) => l.length > 11) ? 40 : 48;
  const text = lines
    .slice(0, 6)
    .map((l, i) => `<tspan x="52" dy="${i ? size * 1.15 : 0}">${escapeXml(l)}</tspan>`)
    .join("");
  const authorLine = author.trim()
    ? `<text x="52" y="540" font-family="${FONT}" font-size="17" letter-spacing="2.5" fill="${ink}" opacity=".75">${escapeXml(fit(author.toUpperCase(), 17, 300, 0.78))}</text>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600">
<rect width="400" height="600" fill="${color}"/>
<rect x="16" y="16" width="368" height="568" rx="3" fill="none" stroke="${ink}" stroke-opacity=".3"/>
<text x="52" y="150" font-family="${FONT}" font-size="${size}" font-weight="300" letter-spacing="-1" fill="${ink}">${text}</text>
<path d="M52 ${150 + lines.length * size * 1.15 + 8}h40" stroke="${ink}" stroke-opacity=".5"/>
${authorLine}
</svg>`;
}
