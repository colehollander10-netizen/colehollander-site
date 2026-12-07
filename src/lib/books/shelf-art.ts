import { mainTitle } from "./match";
import { spineInk } from "./spine";

// The artwork the Bookshelf component needs for every book. Spines are always
// drawn here, from the color sampled from the cover, the title, and the
// author, so a book added through the intake has one with no extra step. A
// cover is drawn here only for a book whose catalog has none. Both are SVG,
// served by /api/book-art/[kind] and cached for good, since the same inputs
// always draw the same image.

const FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif";

export type ArtInput = { title: string; author: string; color: string };

const escapeXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Cuts text to what fits in `room` px at a rough average glyph width.
function fit(text: string, size: number, room: number, glyph: number) {
  const max = Math.floor(room / (size * glyph));
  return text.length <= max ? text : `${text.slice(0, Math.max(1, max - 1)).trimEnd()}…`;
}

// A spine, `width` by `height`. The title runs top to bottom, the author's
// last name beside it, between two gilt rules at head and tail.
export function spineSvg({ title, author, color }: ArtInput, width: number, height: number): string {
  const ink = spineInk(color);
  const room = height - 44;
  const name = mainTitle(title).trim();
  const authorSize = 7.5;
  const authorText = fit(author.toUpperCase(), authorSize, room, 0.74);
  // The title is as large as the width allows, then smaller until it fits.
  let titleSize = Math.min(15, width - 19);
  while (titleSize > 9 && name.length * titleSize * 0.58 > room) titleSize -= 0.5;
  const titleText = fit(name, titleSize, room, 0.58);
  const titleX = 5 + titleSize / 2;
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
${line(authorX, authorSize, authorText, 'letter-spacing=".5" opacity=".72"')}
</svg>`;
}

// A front cover for a book whose catalog has none: cloth with a framed title
// and the author at the foot, 400 by 600.
export function coverSvg({ title, author, color }: ArtInput): string {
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

  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600">
<rect width="400" height="600" fill="${color}"/>
<rect x="16" y="16" width="368" height="568" rx="3" fill="none" stroke="${ink}" stroke-opacity=".3"/>
<text x="52" y="150" font-family="${FONT}" font-size="${size}" font-weight="300" letter-spacing="-1" fill="${ink}">${text}</text>
<path d="M52 ${150 + lines.length * size * 1.15 + 8}h40" stroke="${ink}" stroke-opacity=".5"/>
<text x="52" y="540" font-family="${FONT}" font-size="17" letter-spacing="2.5" fill="${ink}" opacity=".75">${escapeXml(fit(author.toUpperCase(), 17, 300, 0.78))}</text>
</svg>`;
}
