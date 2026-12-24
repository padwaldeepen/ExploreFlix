import { MediaItem } from '../types/media';
import { formatMediaTypeLabel, formatRating, formatRuntime } from './formatters';

interface TicketOptions {
  item: MediaItem;
  palette: string[];
  userRating: number;
  note?: string;
}

const drawBarcode = (ctx: CanvasRenderingContext2D, x: number, y: number, seed: string): void => {
  ctx.fillStyle = '#F4F4F5';
  let cursor = x;
  for (let i = 0; i < 36; i += 1) {
    const code = seed.charCodeAt(i % seed.length);
    const barW = (code + i) % 3 === 0 ? 4 : 2;
    ctx.fillRect(cursor, y, barW, 56);
    cursor += barW + ((code + i) % 2 === 0 ? 3 : 2);
  }
};

const drawWrappedTitle = (
  ctx: CanvasRenderingContext2D,
  title: string,
  x: number,
  y: number,
  maxWidth: number,
): number => {
  const words = title.split(' ');
  let line = '';
  let currentY = y;
  let linesDrawn = 0;

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = word;
      currentY += 56;
      linesDrawn += 1;
      if (linesDrawn >= 2) break;
    } else {
      line = candidate;
    }
  }
  if (line && linesDrawn < 3) {
    ctx.fillText(line, x, currentY);
    currentY += 56;
  }
  return currentY;
};

export const downloadCinemaTicketPng = ({
  item,
  palette,
  userRating,
  note,
}: TicketOptions): void => {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 460;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const accent = palette[2] ?? '#F5C451';
  ctx.fillStyle = '#0B0B0F';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const glow = ctx.createRadialGradient(220, 120, 20, 220, 120, 480);
  glow.addColorStop(0, `${accent}44`);
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(760, 24);
  ctx.lineTo(760, canvas.height - 24);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = accent;
  ctx.font = '600 16px monospace';
  ctx.fillText(
    `EXPLOREFLIX ARCHIVAL PASS  //  ${formatMediaTypeLabel(item.mediaType).toUpperCase()}`,
    56,
    78,
  );

  ctx.fillStyle = '#F4F4F5';
  ctx.font = 'italic 50px Georgia, serif';
  const afterTitleY = drawWrappedTitle(ctx, item.title, 56, 148, 660);

  ctx.fillStyle = '#A1A1AA';
  ctx.font = '500 18px monospace';
  const metaLine = `${item.year || 'TBA'}   •   SCORE ${formatRating(item.rating)}   •   ${formatRuntime(item.runtimeMinutes)}`;
  ctx.fillText(metaLine, 56, Math.min(afterTitleY + 12, 278));

  const swatchY = 314;
  palette.slice(0, 5).forEach((hex, idx) => {
    ctx.fillStyle = hex;
    ctx.fillRect(56 + idx * 82, swatchY, 68, 34);
    ctx.fillStyle = '#A1A1AA';
    ctx.font = '12px monospace';
    ctx.fillText(hex, 56 + idx * 82, swatchY + 52);
  });

  if (note) {
    ctx.fillStyle = '#D4D4D8';
    ctx.font = '400 15px sans-serif';
    ctx.fillText(`"${note.slice(0, 68)}${note.length > 68 ? '…' : ''}"`, 56, 404);
  }

  ctx.fillStyle = '#A1A1AA';
  ctx.font = '600 14px monospace';
  ctx.fillText('PERSONAL STAMP', 804, 88);

  ctx.fillStyle = accent;
  ctx.font = '700 32px sans-serif';
  const stars = userRating > 0 ? '★'.repeat(userRating) + '☆'.repeat(5 - userRating) : 'UNRATED';
  ctx.fillText(stars, 804, 134);

  ctx.fillStyle = '#A1A1AA';
  ctx.font = '500 14px monospace';
  ctx.fillText(`LOGGED  ${new Date().toISOString().slice(0, 10)}`, 804, 184);
  ctx.fillText(`REF ID  ${item.id.slice(0, 14).toUpperCase()}`, 804, 212);

  drawBarcode(ctx, 804, 300, item.id + item.title);

  ctx.fillStyle = '#71717A';
  ctx.font = '500 12px monospace';
  ctx.fillText('ADMIT ONE • FREE CINEMA WORKSPACE', 804, 386);

  const link = document.createElement('a');
  const slug = item.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 32);
  link.download = `exploreflix-ticket-${slug}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
};
