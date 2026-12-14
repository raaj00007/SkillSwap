import { LedgerEntry } from '../types/skillswap';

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

export function exportLedgerToCsv(
  memberName: string,
  startingCredits: number,
  currentBalance: number,
  entries: LedgerEntry[]
): void {
  const escapeCsv = (val: string | number) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows: string[][] = [
    ['Ledger ID', 'Date', 'Type', 'Session ID', 'Skill', 'Note', 'Amount (Credits)'],
    ...entries.map((e) => [
      e.id,
      new Date(e.date).toISOString(),
      e.type,
      e.sessionId,
      e.skillTitle,
      e.note,
      e.amount > 0 ? `+${e.amount}` : String(e.amount),
    ]),
    [],
    ['Member', memberName, 'Starting Credits', String(startingCredits), 'Current Balance', String(currentBalance)],
  ];

  const csvContent = rows.map((r) => r.map(escapeCsv).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = memberName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.href = url;
  link.setAttribute('download', `skillswap-ledger-${safeName}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
