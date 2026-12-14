import {
  MAX_OFFER_DESCRIPTION_LENGTH,
  MAX_OFFER_TITLE_LENGTH,
  MAX_SLOTS_PER_OFFER,
  SKILL_CATEGORIES,
  SKILL_LEVELS,
} from '../constants/skillswap';
import {
  ActionResult,
  Booking,
  LedgerEntry,
  SessionDuration,
  SkillCategory,
  SkillLevel,
  SkillOffer,
  SkillSwapState,
  TimeSlot,
} from '../types/skillswap';
import { sanitizeText } from '../utils/sanitize';

export const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
export const MAX_ACTIVE_BOOKINGS = 3;

export interface WalletSummary {
  startingCredits: number;
  ledgerNet: number;
  balance: number;
  totalEarned: number;
  totalSpent: number;
  totalRefunded: number;
}

export function getMemberBalance(state: SkillSwapState, memberId: string): number {
  const member = state.members.find((m) => m.id === memberId);
  if (!member) return 0;
  let ledgerSum = 0;
  for (const entry of state.ledger) {
    if (entry.memberId === memberId) ledgerSum += entry.amount;
  }
  return member.startingCredits + ledgerSum;
}

export function getMemberBalancesMap(state: SkillSwapState): Map<string, number> {
  const balances = new Map<string, number>();
  for (const member of state.members) {
    balances.set(member.id, member.startingCredits);
  }
  for (const entry of state.ledger) {
    const current = balances.get(entry.memberId);
    if (current !== undefined) {
      balances.set(entry.memberId, current + entry.amount);
    }
  }
  return balances;
}

export function getWalletSummary(state: SkillSwapState, memberId: string): WalletSummary {
  const member = state.members.find((m) => m.id === memberId);
  const startingCredits = member?.startingCredits ?? 0;
  const entries = state.ledger.filter((entry) => entry.memberId === memberId);

  let ledgerNet = 0;
  let totalEarned = 0;
  let totalSpent = 0;
  let totalRefunded = 0;

  for (const entry of entries) {
    ledgerNet += entry.amount;
    if (entry.type === 'earning') totalEarned += entry.amount;
    else if (entry.type === 'booking') totalSpent += Math.abs(entry.amount);
    else if (entry.type === 'refund') totalRefunded += entry.amount;
  }

  return {
    startingCredits,
    ledgerNet,
    balance: startingCredits + ledgerNet,
    totalEarned,
    totalSpent,
    totalRefunded,
  };
}

export function getMemberLedger(state: SkillSwapState, memberId: string): LedgerEntry[] {
  return state.ledger
    .filter((entry) => entry.memberId === memberId)
    .slice()
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function assertLedgerIntegrity(state: SkillSwapState): boolean {
  return state.members.every((member) => {
    const summary = getWalletSummary(state, member.id);
    return (
      summary.balance === summary.startingCredits + summary.ledgerNet &&
      summary.balance >= 0
    );
  });
}

export function getActiveBookingsCount(state: SkillSwapState, learnerId: string): number {
  return state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === 'Booked'
  ).length;
}

export function getOfferAverageRating(offer: SkillOffer): { average: number; count: number } {
  if (offer.baseRatingCount === 0) {
    return { average: 0, count: 0 };
  }
  return {
    average: Number((offer.baseRatingSum / offer.baseRatingCount).toFixed(1)),
    count: offer.baseRatingCount,
  };
}

export function getOpenSlotsCount(offer: SkillOffer, nowMs: number = Date.now()): number {
  return offer.slots.filter(
    (slot) => !slot.bookedByBookingId && new Date(slot.startTime).getTime() > nowMs
  ).length;
}

export function isSlotBookable(slot: TimeSlot, nowMs: number = Date.now()): boolean {
  return !slot.bookedByBookingId && new Date(slot.startTime).getTime() > nowMs;
}

export function validateBooking(
  state: SkillSwapState,
  learnerId: string,
  offerId: string,
  slotId: string,
  nowMs: number = Date.now()
): { valid: true; offer: SkillOffer; slot: TimeSlot } | { valid: false; error: string } {
  const learner = state.members.find((m) => m.id === learnerId);
  if (!learner) {
    return { valid: false, error: 'Selected member account was not found.' };
  }

  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { valid: false, error: 'Skill offer no longer exists.' };
  }

  // 1. Block self-booking
  if (offer.mentorId === learnerId) {
    return {
      valid: false,
      error: 'You cannot book your own skill offer.',
    };
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return { valid: false, error: 'Selected time slot was not found.' };
  }

  // 2. Block if slot is already taken or in the past
  if (slot.bookedByBookingId) {
    return {
      valid: false,
      error: 'Slot unavailable: this time slot is already taken by another learner.',
    };
  }

  const slotStartMs = new Date(slot.startTime).getTime();
  const slotEndMs = new Date(slot.endTime).getTime();

  if (slotStartMs <= nowMs) {
    return {
      valid: false,
      error: 'Slot unavailable: this time slot is in the past and cannot be booked.',
    };
  }

  // 3. Block if learner does not have enough credits
  const balance = getMemberBalance(state, learnerId);
  if (balance < offer.creditCost) {
    return {
      valid: false,
      error: `Not enough credits: this session costs ${offer.creditCost} ${offer.creditCost === 1 ? 'credit' : 'credits'}, and your wallet balance is ${balance}.`,
    };
  }

  // 4. Block if learner already has 3 active bookings
  const activeCount = getActiveBookingsCount(state, learnerId);
  if (activeCount >= MAX_ACTIVE_BOOKINGS) {
    return {
      valid: false,
      error: `Booking limit reached: you already hold ${MAX_ACTIVE_BOOKINGS} active bookings at this time.`,
    };
  }

  // 5. Block if learner already has another active session overlapping this time
  const overlapping = state.bookings.find((b) => {
    if (b.learnerId !== learnerId || b.status !== 'Booked') return false;
    const existingStart = new Date(b.startTime).getTime();
    const existingEnd = new Date(b.endTime).getTime();
    return slotStartMs < existingEnd && slotEndMs > existingStart;
  });

  if (overlapping) {
    return {
      valid: false,
      error: `Time overlap blocked: this slot overlaps with your active booking "${overlapping.skillTitle}" (${overlapping.id}).`,
    };
  }

  return { valid: true, offer, slot };
}

export function bookSlot(
  state: SkillSwapState,
  learnerId: string,
  offerId: string,
  slotId: string,
  nowMs: number = Date.now()
): ActionResult<Booking> {
  const check = validateBooking(state, learnerId, offerId, slotId, nowMs);
  if (!check.valid) {
    return { ok: false, state, message: check.error };
  }

  const { offer, slot } = check;
  const learner = state.members.find((m) => m.id === learnerId)!;
  const bookingId = `BK-${state.nextBookingSeq}`;
  const ledgerId = `LED-${state.nextLedgerSeq}`;
  const nowIso = new Date(nowMs).toISOString();

  const newBooking: Booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    learnerId: learner.id,
    learnerName: learner.name,
    mentorId: offer.mentorId,
    mentorName: offer.mentorName,
    skillTitle: offer.title,
    category: offer.category,
    duration: offer.duration,
    startTime: slot.startTime,
    endTime: slot.endTime,
    credits: offer.creditCost,
    status: 'Booked',
    createdAt: nowIso,
    rating: null,
  };

  const newLedgerEntry: LedgerEntry = {
    id: ledgerId,
    memberId: learner.id,
    type: 'booking',
    amount: -offer.creditCost,
    date: nowIso,
    sessionId: bookingId,
    skillTitle: offer.title,
    note: `Booked session with ${offer.mentorName}`,
  };

  const updatedOffers = state.offers.map((o) =>
    o.id !== offer.id
      ? o
      : {
          ...o,
          slots: o.slots.map((s) =>
            s.id === slot.id ? { ...s, bookedByBookingId: bookingId } : s
          ),
        }
  );

  const nextState: SkillSwapState = {
    ...state,
    offers: updatedOffers,
    bookings: [newBooking, ...state.bookings],
    ledger: [...state.ledger, newLedgerEntry],
    nextBookingSeq: state.nextBookingSeq + 1,
    nextLedgerSeq: state.nextLedgerSeq + 1,
  };

  return {
    ok: true,
    state: nextState,
    data: newBooking,
    message: `Booking confirmed (${bookingId}). ${offer.creditCost} ${offer.creditCost === 1 ? 'credit' : 'credits'} deducted from your wallet.`,
  };
}

export function previewCancellationRefund(
  booking: Booking,
  nowMs: number = Date.now()
): { refundAmount: number; isFullRefund: boolean } {
  const startMs = new Date(booking.startTime).getTime();
  const msBeforeStart = startMs - nowMs;
  if (msBeforeStart >= TWO_HOURS_MS) {
    return { refundAmount: booking.credits, isFullRefund: true };
  }
  return { refundAmount: Math.floor(booking.credits * 0.5), isFullRefund: false };
}

export function cancelBooking(
  state: SkillSwapState,
  learnerId: string,
  bookingId: string,
  nowMs: number = Date.now()
): ActionResult<Booking> {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, state, message: 'Booking not found.' };
  }

  if (booking.learnerId !== learnerId) {
    return { ok: false, state, message: 'Only the learner who made this booking can cancel it.' };
  }

  if (booking.status !== 'Booked') {
    return {
      ok: false,
      state,
      message: `Cannot cancel: this session is already ${booking.status}.`,
    };
  }

  const { refundAmount, isFullRefund } = previewCancellationRefund(booking, nowMs);
  const nowIso = new Date(nowMs).toISOString();
  const ledgerId = `LED-${state.nextLedgerSeq}`;

  const updatedBooking: Booking = {
    ...booking,
    status: 'Cancelled',
    cancelledAt: nowIso,
    refundAmount,
  };

  const refundEntry: LedgerEntry = {
    id: ledgerId,
    memberId: booking.learnerId,
    type: 'refund',
    amount: refundAmount,
    date: nowIso,
    sessionId: booking.id,
    skillTitle: booking.skillTitle,
    note: isFullRefund
      ? `Full refund (cancelled >= 2h before start)`
      : `50% refund rounded down (cancelled < 2h before start)`,
  };

  const updatedOffers = state.offers.map((o) =>
    o.id !== booking.offerId
      ? o
      : {
          ...o,
          slots: o.slots.map((s) =>
            s.id === booking.slotId && s.bookedByBookingId === booking.id
              ? { ...s, bookedByBookingId: null }
              : s
          ),
        }
  );

  const nextState: SkillSwapState = {
    ...state,
    offers: updatedOffers,
    bookings: state.bookings.map((b) => (b.id === booking.id ? updatedBooking : b)),
    ledger: [...state.ledger, refundEntry],
    nextLedgerSeq: state.nextLedgerSeq + 1,
  };

  return {
    ok: true,
    state: nextState,
    data: updatedBooking,
    message: isFullRefund
      ? `Session ${booking.id} cancelled. Full refund of ${refundAmount} ${refundAmount === 1 ? 'credit' : 'credits'} issued and slot reopened.`
      : `Session ${booking.id} cancelled within 2 hours of start. ${refundAmount} ${refundAmount === 1 ? 'credit' : 'credits'} refunded (50% rounded down) and slot reopened.`,
  };
}

export function completeBooking(
  state: SkillSwapState,
  mentorId: string,
  bookingId: string,
  nowMs: number = Date.now()
): ActionResult<Booking> {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, state, message: 'Booking not found.' };
  }

  if (booking.mentorId !== mentorId) {
    return { ok: false, state, message: 'Only the mentor of this offer can mark it completed.' };
  }

  if (booking.status === 'Cancelled') {
    return {
      ok: false,
      state,
      message: 'Not allowed: a Cancelled session cannot be marked as Completed.',
    };
  }

  if (booking.status === 'Completed') {
    return {
      ok: false,
      state,
      message: 'This session has already been marked as Completed.',
    };
  }

  const startMs = new Date(booking.startTime).getTime();
  if (nowMs < startMs) {
    return {
      ok: false,
      state,
      message: 'Not allowed: a session can only be marked Completed after its start time.',
    };
  }

  const nowIso = new Date(nowMs).toISOString();
  const ledgerId = `LED-${state.nextLedgerSeq}`;

  const updatedBooking: Booking = {
    ...booking,
    status: 'Completed',
    completedAt: nowIso,
  };

  const earningEntry: LedgerEntry = {
    id: ledgerId,
    memberId: mentorId,
    type: 'earning',
    amount: booking.credits,
    date: nowIso,
    sessionId: booking.id,
    skillTitle: booking.skillTitle,
    note: `Completed session taught to ${booking.learnerName}`,
  };

  const nextState: SkillSwapState = {
    ...state,
    bookings: state.bookings.map((b) => (b.id === booking.id ? updatedBooking : b)),
    ledger: [...state.ledger, earningEntry],
    nextLedgerSeq: state.nextLedgerSeq + 1,
  };

  return {
    ok: true,
    state: nextState,
    data: updatedBooking,
    message: `Session ${booking.id} marked Completed. ${booking.credits} ${booking.credits === 1 ? 'credit' : 'credits'} added to your wallet.`,
  };
}

export function rateBooking(
  state: SkillSwapState,
  learnerId: string,
  bookingId: string,
  rating: number
): ActionResult<Booking> {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { ok: false, state, message: 'Rating must be a whole number from 1 to 5.' };
  }

  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, state, message: 'Booking not found.' };
  }

  if (booking.learnerId !== learnerId) {
    return { ok: false, state, message: 'Only the learner can rate this session.' };
  }

  if (booking.status !== 'Completed') {
    return {
      ok: false,
      state,
      message: 'You can only rate a session after it is marked Completed.',
    };
  }

  if (booking.rating !== null) {
    return {
      ok: false,
      state,
      message: 'Rating blocked: you have already rated this completed session.',
    };
  }

  const updatedBooking: Booking = { ...booking, rating };

  const updatedOffers = state.offers.map((o) =>
    o.id !== booking.offerId
      ? o
      : {
          ...o,
          baseRatingSum: o.baseRatingSum + rating,
          baseRatingCount: o.baseRatingCount + 1,
        }
  );

  const nextState: SkillSwapState = {
    ...state,
    offers: updatedOffers,
    bookings: state.bookings.map((b) => (b.id === booking.id ? updatedBooking : b)),
  };

  return {
    ok: true,
    state: nextState,
    data: updatedBooking,
    message: `Thank you! Rated "${booking.skillTitle}" ${rating}/5 stars.`,
  };
}

export interface CreateOfferInput {
  mentorId: string;
  title: string;
  description: string;
  category: SkillCategory;
  level: SkillLevel;
  duration: SessionDuration;
  creditCost: number;
  slotStartTimes: string[]; // ISO strings
}

export function createOffer(
  state: SkillSwapState,
  input: CreateOfferInput,
  nowMs: number = Date.now()
): ActionResult<SkillOffer> {
  const mentor = state.members.find((m) => m.id === input.mentorId);
  if (!mentor) {
    return { ok: false, state, message: 'Mentor account not found.' };
  }

  const trimmedTitle = sanitizeText(input.title, MAX_OFFER_TITLE_LENGTH);
  if (trimmedTitle.length < 3) {
    return {
      ok: false,
      state,
      message: 'Please enter a descriptive skill title (at least 3 characters).',
    };
  }

  if (!SKILL_CATEGORIES.includes(input.category)) {
    return {
      ok: false,
      state,
      message: 'Please select a valid skill category.',
    };
  }

  if (!SKILL_LEVELS.includes(input.level)) {
    return {
      ok: false,
      state,
      message: 'Please select a valid skill level.',
    };
  }

  if (!Number.isInteger(input.creditCost) || input.creditCost < 1 || input.creditCost > 5) {
    return {
      ok: false,
      state,
      message: 'Credit cost must be between 1 and 5 credits.',
    };
  }

  if (input.duration !== 30 && input.duration !== 60) {
    return {
      ok: false,
      state,
      message: 'Session duration must be 30 or 60 minutes.',
    };
  }

  if (!input.slotStartTimes || input.slotStartTimes.length === 0) {
    return {
      ok: false,
      state,
      message: 'At least one valid future time slot is required.',
    };
  }

  if (input.slotStartTimes.length > MAX_SLOTS_PER_OFFER) {
    return {
      ok: false,
      state,
      message: `An offer can include at most ${MAX_SLOTS_PER_OFFER} time slots at once.`,
    };
  }

  const offerId = `off-${state.nextOfferSeq}`;
  const builtSlots: TimeSlot[] = [];

  for (let i = 0; i < input.slotStartTimes.length; i++) {
    const startMs = new Date(input.slotStartTimes[i]).getTime();
    if (Number.isNaN(startMs)) {
      return { ok: false, state, message: 'One of the time slots has an invalid date/time.' };
    }
    if (startMs <= nowMs) {
      return {
        ok: false,
        state,
        message: 'All time slots for a new offer must be in the future.',
      };
    }
    const endMs = startMs + input.duration * 60_000;

    // Prevent overlapping slots inside the same offer
    const overlapsExisting = builtSlots.some((existing) => {
      const exStart = new Date(existing.startTime).getTime();
      const exEnd = new Date(existing.endTime).getTime();
      return startMs < exEnd && endMs > exStart;
    });

    if (overlapsExisting) {
      return {
        ok: false,
        state,
        message: 'Time slots within the same offer cannot overlap each other.',
      };
    }

    builtSlots.push({
      id: `slot-${state.nextOfferSeq}-${i + 1}`,
      offerId,
      startTime: new Date(startMs).toISOString(),
      endTime: new Date(endMs).toISOString(),
      bookedByBookingId: null,
    });
  }

  builtSlots.sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );

  const sanitizedDescription = sanitizeText(
    input.description,
    MAX_OFFER_DESCRIPTION_LENGTH,
    true
  );

  const newOffer: SkillOffer = {
    id: offerId,
    mentorId: mentor.id,
    mentorName: mentor.name,
    title: trimmedTitle,
    description:
      sanitizedDescription ||
      `1-on-1 peer session covering ${trimmedTitle} (${input.level} level).`,
    category: input.category,
    level: input.level,
    duration: input.duration,
    creditCost: input.creditCost,
    baseRatingSum: 0,
    baseRatingCount: 0,
    slots: builtSlots,
  };

  const nextState: SkillSwapState = {
    ...state,
    offers: [newOffer, ...state.offers],
    nextOfferSeq: state.nextOfferSeq + 1,
  };

  return {
    ok: true,
    state: nextState,
    data: newOffer,
    message: `Published "${newOffer.title}" with ${builtSlots.length} open ${builtSlots.length === 1 ? 'slot' : 'slots'}.`,
  };
}
