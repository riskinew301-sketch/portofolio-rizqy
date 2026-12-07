import { pixelGlyphs } from "@/data/pixel-font";
import type { PixelHeadlinePixel, PixelHeadlineWord } from "@/types";

export function createPixelWords(text: string, accentAfter?: string, mutedWord = accentAfter): PixelHeadlineWord[] {
  const separatorIndex = accentAfter ? text.indexOf(accentAfter) : -1;
  const accentStart = separatorIndex < 0 ? Infinity : separatorIndex + (accentAfter?.length ?? 0);

  return Array.from(text.matchAll(/\S+/g), (match): PixelHeadlineWord => {
    const word = match[0];
    const pixels: PixelHeadlinePixel[] = [];
    let offset = 0;

    for (const character of word) {
      const glyph = pixelGlyphs[character] ?? pixelGlyphs["?"];
      glyph.forEach((row, y) => {
        Array.from(row).forEach((cell, x) => {
          if (cell === "1") pixels.push({ x: offset + x + 0.06, y: y + 0.06 });
        });
      });
      offset += glyph[0].length + 1;
    }

    return {
      text: word,
      width: Math.max(offset - 1, 1),
      pixels,
      accent: (match.index ?? 0) >= accentStart,
      muted: word === mutedWord,
    };
  });
}
