import { LedgerEntry } from '../types/skillswap';
import { escapeCsvCell } from './sanitize';

export function formatDateTimeRange(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const datePart = start.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const startPart = start.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
  const endPart = end.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${datePart} · ${startPart} – ${endPart}`;
}

export function formatShortDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatDayKey(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

export function formatRelativeHint(startIso: string, nowMs: number = Date.now()): string {
  const diffMs = new Date(startIso).getTime() - nowMs;
  const absMins = Math.round(Math.abs(diffMs) / 60_000);
  if (absMins < 60) {
    return diffMs >= 0 ? `Starts in ${absMins}m` : `Started ${absMins}m ago`;
  }
  const absHours = Math.round((absMins / 60) * 10) / 10;
  if (absHours < 24) {
    return diffMs >= 0 ? `Starts in ${absHours}h` : `Started ${absHours}h ago`;
  }
  const absDays = Math.round(absHours / 24);
  return diffMs >= 0 ? `In ${absDays}d` : `${absDays}d ago`;
}

export function buildLedgerCsvContent(
  memberName: string,
  startingCredits: number,
  currentBalance: number,
  entries: LedgerEntry[]
): string {
  const rows: (string | number)[][] = [
    ['Ledger ID', 'Date', 'Type', 'Session ID', 'Skill', 'Note', 'Amount (Credits)'],
    ...entries.map((e) => [
      e.id,
      new Date(e.date).toISOString(),
      e.type,
      e.sessionId,
      e.skillTitle,
      e.note,
      e.amount,
    ]),
    [],
    ['Member', memberName, 'Starting Credits', startingCredits, 'Current Balance', currentBalance],
  ];

  return rows.map((r) => r.map(escapeCsvCell).join(',')).join('\n');
}

export function exportLedgerToCsv(
  memberName: string,
  startingCredits: number,
  currentBalance: number,
  entries: LedgerEntry[]
): void {
  const csvContent = buildLedgerCsvContent(
    memberName,
    startingCredits,
    currentBalance,
    entries
  );
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName =
    memberName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'member';
  link.href = url;
  link.setAttribute('download', `skillswap-ledger-${safeName}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
