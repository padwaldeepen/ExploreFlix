import { useEffect, useState } from 'react';
import { extractImagePalette } from '../utils/colorExtractor';
import { hexToRgbTriplet } from '../utils/formatters';

export const useAmbientColor = (
  imageUrl?: string,
  fallbackHex?: string,
  seed = 'exploreflix',
): { palette: string[]; accentHex: string } => {
  const [palette, setPalette] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    if (!imageUrl) return undefined;

    extractImagePalette(imageUrl, seed).then((colors) => {
      if (!active) return;
      setPalette(colors);
      const chosen = fallbackHex || colors[2] || colors[1];
      document.documentElement.style.setProperty('--ambient-rgb', hexToRgbTriplet(chosen));
    });

    return () => {
      active = false;
    };
  }, [imageUrl, fallbackHex, seed]);

  return {
    palette,
    accentHex: fallbackHex || palette[2] || '#F5C451',
  };
};
