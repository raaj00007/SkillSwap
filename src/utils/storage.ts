import {
  DEFAULT_ROLL_NUMBER,
  SKILL_CATEGORIES,
  SKILL_LEVELS,
} from '../constants/skillswap';
import { createSeedState } from '../data/seedData';
import { assertLedgerIntegrity } from '../engine/skillSwapEngine';
import {
  Booking,
  LedgerEntry,
  Member,
  SkillOffer,
  SkillSwapState,
  TimeSlot,
} from '../types/skillswap';
import { sanitizeRollNumber } from './sanitize';

const STATE_KEY = 'skillswap_state_v3';
const LEGACY_STATE_KEY = 'skillswap_state_v2';
const THEME_KEY = 'skillswap_theme_v2';

const CATEGORY_SET = new Set<string>(SKILL_CATEGORIES);
const LEVEL_SET = new Set<string>(SKILL_LEVELS);
const BOOKING_STATUS_SET = new Set<string>(['Booked', 'Completed', 'Cancelled']);
const LEDGER_TYPE_SET = new Set<string>(['booking', 'refund', 'earning']);

function isIsoDateString(val: unknown): val is string {
  return typeof val === 'string' && !Number.isNaN(new Date(val).getTime());
}

function isValidMember(item: unknown): item is Member {
  if (!item || typeof item !== 'object') return false;
  const m = item as Partial<Member>;
  return (
    typeof m.id === 'string' &&
    m.id.length > 0 &&
    typeof m.name === 'string' &&
    m.name.trim().length > 0 &&
    typeof m.major === 'string' &&
    typeof m.startingCredits === 'number' &&
    Number.isFinite(m.startingCredits) &&
    m.startingCredits >= 0
  );
}

function isValidSlot(item: unknown): item is TimeSlot {
  if (!item || typeof item !== 'object') return false;
  const s = item as Partial<TimeSlot>;
  return (
    typeof s.id === 'string' &&
    s.id.length > 0 &&
    typeof s.offerId === 'string' &&
    isIsoDateString(s.startTime) &&
    isIsoDateString(s.endTime) &&
    (s.bookedByBookingId === null || typeof s.bookedByBookingId === 'string')
  );
}

function isValidOffer(item: unknown): item is SkillOffer {
  if (!item || typeof item !== 'object') return false;
  const o = item as Partial<SkillOffer>;
  return (
    typeof o.id === 'string' &&
    o.id.length > 0 &&
    typeof o.mentorId === 'string' &&
    typeof o.mentorName === 'string' &&
    typeof o.title === 'string' &&
    o.title.trim().length > 0 &&
    typeof o.description === 'string' &&
    typeof o.category === 'string' &&
    CATEGORY_SET.has(o.category) &&
    typeof o.level === 'string' &&
    LEVEL_SET.has(o.level) &&
    (o.duration === 30 || o.duration === 60) &&
    typeof o.creditCost === 'number' &&
    Number.isInteger(o.creditCost) &&
    o.creditCost >= 1 &&
    o.creditCost <= 5 &&
    typeof o.baseRatingSum === 'number' &&
    Number.isFinite(o.baseRatingSum) &&
    o.baseRatingSum >= 0 &&
    typeof o.baseRatingCount === 'number' &&
    Number.isInteger(o.baseRatingCount) &&
    o.baseRatingCount >= 0 &&
    Array.isArray(o.slots) &&
    o.slots.every(isValidSlot)
  );
}

function isValidBooking(item: unknown): item is Booking {
  if (!item || typeof item !== 'object') return false;
  const b = item as Partial<Booking>;
  return (
    typeof b.id === 'string' &&
    b.id.length > 0 &&
    typeof b.offerId === 'string' &&
    typeof b.slotId === 'string' &&
    typeof b.learnerId === 'string' &&
    typeof b.learnerName === 'string' &&
    typeof b.mentorId === 'string' &&
    typeof b.mentorName === 'string' &&
    typeof b.skillTitle === 'string' &&
    typeof b.category === 'string' &&
    CATEGORY_SET.has(b.category) &&
    (b.duration === 30 || b.duration === 60) &&
    isIsoDateString(b.startTime) &&
    isIsoDateString(b.endTime) &&
    typeof b.credits === 'number' &&
    Number.isInteger(b.credits) &&
    b.credits >= 1 &&
    b.credits <= 5 &&
    typeof b.status === 'string' &&
    BOOKING_STATUS_SET.has(b.status) &&
    isIsoDateString(b.createdAt) &&
    (b.rating === null ||
      (typeof b.rating === 'number' && Number.isInteger(b.rating) && b.rating >= 1 && b.rating <= 5))
  );
}

function isValidLedgerEntry(item: unknown): item is LedgerEntry {
  if (!item || typeof item !== 'object') return false;
  const e = item as Partial<LedgerEntry>;
  return (
    typeof e.id === 'string' &&
    e.id.length > 0 &&
    typeof e.memberId === 'string' &&
    typeof e.type === 'string' &&
    LEDGER_TYPE_SET.has(e.type) &&
    typeof e.amount === 'number' &&
    Number.isFinite(e.amount) &&
    isIsoDateString(e.date) &&
    typeof e.sessionId === 'string' &&
    typeof e.skillTitle === 'string' &&
    typeof e.note === 'string'
  );
}

export function isValidPersistedState(candidate: unknown): candidate is SkillSwapState {
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) return false;
  const s = candidate as Partial<SkillSwapState>;
  if (
    !Array.isArray(s.members) ||
    s.members.length === 0 ||
    !s.members.every(isValidMember) ||
    !Array.isArray(s.offers) ||
    !s.offers.every(isValidOffer) ||
    !Array.isArray(s.bookings) ||
    !s.bookings.every(isValidBooking) ||
    !Array.isArray(s.ledger) ||
    !s.ledger.every(isValidLedgerEntry) ||
    typeof s.activeMemberId !== 'string' ||
    !s.members.some((m) => m.id === s.activeMemberId) ||
    typeof s.nextBookingSeq !== 'number' ||
    !Number.isInteger(s.nextBookingSeq) ||
    s.nextBookingSeq < 1 ||
    typeof s.nextOfferSeq !== 'number' ||
    !Number.isInteger(s.nextOfferSeq) ||
    s.nextOfferSeq < 1 ||
    typeof s.nextLedgerSeq !== 'number' ||
    !Number.isInteger(s.nextLedgerSeq) ||
    s.nextLedgerSeq < 1
  ) {
    return false;
  }

  return assertLedgerIntegrity({
    ...s,
    enteredApp: Boolean(s.enteredApp),
    rollNumber: typeof s.rollNumber === 'string' ? s.rollNumber : DEFAULT_ROLL_NUMBER,
  } as SkillSwapState);
}

export function loadState(): SkillSwapState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    const legacyRaw = !raw ? localStorage.getItem(LEGACY_STATE_KEY) : null;
    const sourceRaw = raw ?? legacyRaw;
    if (!sourceRaw) {
      const initial = createSeedState();
      saveState(initial);
      return initial;
    }
    const parsed: unknown = JSON.parse(sourceRaw);
    if (!isValidPersistedState(parsed)) {
      const initial = createSeedState();
      saveState(initial);
      return initial;
    }
    const rawRoll = typeof parsed.rollNumber === 'string' ? parsed.rollNumber.trim() : '';
    const rollNumber =
      rawRoll === 'SOT26-PWIOI'
        ? DEFAULT_ROLL_NUMBER
        : sanitizeRollNumber(rawRoll, DEFAULT_ROLL_NUMBER);
    const loaded: SkillSwapState = {
      ...parsed,
      enteredApp: legacyRaw ? true : Boolean(parsed.enteredApp),
      rollNumber,
    };
    if (legacyRaw) {
      saveState(loaded);
    }
    return loaded;
  } catch {
    const initial = createSeedState();
    saveState(initial);
    return initial;
  }
}

export function saveState(state: SkillSwapState): void {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function loadTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore
  }
  return 'dark';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore
  }
}
