const DEFAULT_PALETTE = ['#18181F', '#3A3248', '#8C5E3C', '#D99B4E', '#F4E8D1'];

const toHex = (value: number): string =>
  Math.max(0, Math.min(255, Math.round(value)))
    .toString(16)
    .padStart(2, '0')
    .toUpperCase();

const rgbToHex = (r: number, g: number, b: number): string => `#${toHex(r)}${toHex(g)}${toHex(b)}`;

const deterministicPaletteFromSeed = (seed: string): string[] => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const baseHue = hash % 360;
  const hslToHex = (h: number, s: number, l: number): string => {
    const sat = s / 100;
    const lig = l / 100;
    const a = sat * Math.min(lig, 1 - lig);
    const channel = (n: number): number => {
      const k = (n + h / 30) % 12;
      const color = lig - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color);
    };
    return rgbToHex(channel(0), channel(8), channel(4));
  };

  return [
    hslToHex(baseHue, 26, 13),
    hslToHex((baseHue + 18) % 360, 42, 28),
    hslToHex((baseHue + 35) % 360, 58, 48),
    hslToHex((baseHue + 175) % 360, 46, 56),
    hslToHex((baseHue + 45) % 360, 38, 84),
  ];
};

const sampleImageColors = (img: HTMLImageElement): string[] => {
  const canvas = document.createElement('canvas');
  const size = 24;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return DEFAULT_PALETTE;

  ctx.drawImage(img, 0, 0, size, size);
  const { data } = ctx.getImageData(0, 0, size, size);
  const buckets = new Map<string, { r: number; g: number; b: number; count: number }>();

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const key = `${Math.floor(r / 48)}-${Math.floor(g / 48)}-${Math.floor(b / 48)}`;
    const prev = buckets.get(key) ?? { r: 0, g: 0, b: 0, count: 0 };
    prev.r += r;
    prev.g += g;
    prev.b += b;
    prev.count += 1;
    buckets.set(key, prev);
  }

  const sorted = Array.from(buckets.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
    .map((bucket) =>
      rgbToHex(bucket.r / bucket.count, bucket.g / bucket.count, bucket.b / bucket.count),
    );

  return sorted.length >= 4 ? sorted : DEFAULT_PALETTE;
};

export const extractImagePalette = (imageUrl: string, fallbackSeed: string): Promise<string[]> =>
  new Promise((resolve) => {
    try {
      const parsed = new URL(imageUrl, window.location.origin);
      if (parsed.origin !== window.location.origin) {
        resolve(deterministicPaletteFromSeed(fallbackSeed));
        return;
      }
    } catch {
      resolve(deterministicPaletteFromSeed(fallbackSeed));
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        resolve(sampleImageColors(img));
      } catch {
        resolve(deterministicPaletteFromSeed(fallbackSeed));
      }
    };
    img.onerror = () => resolve(deterministicPaletteFromSeed(fallbackSeed));
    img.src = imageUrl;
  });
