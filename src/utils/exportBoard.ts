import { ExportFormat, MediaBoard, SavedMediaSnapshot, UserEntryMeta } from '../types/library';
import { formatRating, formatRuntime } from './formatters';

interface ExportBoardPayload {
  board: MediaBoard;
  items: SavedMediaSnapshot[];
  metaById: Record<string, UserEntryMeta>;
}

const escapeCsv = (value: string): string => `"${value.replace(/"/g, '""')}"`;

const buildMarkdown = ({ board, items, metaById }: ExportBoardPayload): string => {
  const lines = [
    `# ${board.name}`,
    board.description ? `\n> ${board.description}\n` : '',
    `Exported from **ExploreFlix** on ${new Date().toLocaleDateString()} (${items.length} titles)\n`,
    '| Title | Type | Year | Score | Runtime | Your Rating | Notes |',
    '| :--- | :--- | :---: | :---: | :---: | :---: | :--- |',
  ];

  items.forEach((item) => {
    const meta = metaById[item.id];
    const stars = meta?.userRating ? `${meta.userRating}/5` : '—';
    const note = meta?.note ? meta.note.replace(/\n/g, ' ') : '—';
    lines.push(
      `| ${item.title} | ${item.mediaType.toUpperCase()} | ${item.year || '—'} | ${formatRating(item.rating)} | ${formatRuntime(item.runtimeMinutes)} | ${stars} | ${note} |`,
    );
  });

  return lines.filter(Boolean).join('\n');
};

const buildCsv = ({ items, metaById }: ExportBoardPayload): string => {
  const header = [
    'Title',
    'Type',
    'Year',
    'Rating',
    'Runtime',
    'Genres',
    'UserRating',
    'Watched',
    'Notes',
  ];
  const rows = items.map((item) => {
    const meta = metaById[item.id];
    return [
      escapeCsv(item.title),
      escapeCsv(item.mediaType),
      escapeCsv(item.year || ''),
      escapeCsv(formatRating(item.rating)),
      escapeCsv(formatRuntime(item.runtimeMinutes)),
      escapeCsv(item.genres.join('; ')),
      escapeCsv(meta?.userRating ? String(meta.userRating) : ''),
      escapeCsv(meta?.watched ? 'Yes' : 'No'),
      escapeCsv(meta?.note ?? ''),
    ].join(',');
  });
  return [header.join(','), ...rows].join('\n');
};

const buildJson = ({ board, items, metaById }: ExportBoardPayload): string =>
  JSON.stringify(
    {
      board: {
        name: board.name,
        description: board.description,
        exportedAt: new Date().toISOString(),
      },
      items: items.map((item) => ({ ...item, userMeta: metaById[item.id] ?? null })),
    },
    null,
    2,
  );

export const downloadBoardExport = (payload: ExportBoardPayload, format: ExportFormat): void => {
  const safeSlug =
    payload.board.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'board';
  const content =
    format === 'markdown'
      ? buildMarkdown(payload)
      : format === 'csv'
        ? buildCsv(payload)
        : buildJson(payload);
  const mime =
    format === 'markdown'
      ? 'text/markdown;charset=utf-8'
      : format === 'csv'
        ? 'text/csv;charset=utf-8'
        : 'application/json;charset=utf-8';
  const ext = format === 'markdown' ? 'md' : format;

  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `exploreflix-${safeSlug}.${ext}`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
};
