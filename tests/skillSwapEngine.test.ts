import test from 'node:test';
import assert from 'node:assert/strict';
import { createSeedState } from '../src/data/seedData';
import {
  assertLedgerIntegrity,
  bookSlot,
  cancelBooking,
  completeBooking,
  createOffer,
  getActiveBookingsCount,
  getMemberBalance,
  getMemberBalancesMap,
  getOfferAverageRating,
  getOpenSlotsCount,
  getWalletSummary,
  rateBooking,
  TWO_HOURS_MS,
} from '../src/engine/skillSwapEngine';
import { MAX_SLOTS_PER_OFFER } from '../src/constants/skillswap';
import type { SkillCategory, SkillLevel } from '../src/types/skillswap';

test('seed state satisfies marketplace, wallet, and ledger invariants', () => {
  const state = createSeedState();

  assert.ok(state.offers.length >= 12, 'expected at least 12 seed offers');
  assert.ok(state.members.length >= 4, 'expected at least 4 demo members');
  assert.equal(assertLedgerIntegrity(state), true);
  assert.equal(state.rollNumber, '2601040061');

  const categories = new Set(state.offers.map((o) => o.category));
  assert.equal(categories.size, 8, 'expected offers across all 8 categories');

  const balancesMap = getMemberBalancesMap(state);
  for (const member of state.members) {
    assert.equal(member.startingCredits, 10);
    assert.equal(balancesMap.get(member.id), getMemberBalance(state, member.id));
  }

  assert.equal(getMemberBalance(state, 'm1'), 10);
  assert.equal(getMemberBalance(state, 'm2'), 12);
  assert.equal(getMemberBalance(state, 'm3'), 4);
  assert.equal(getMemberBalance(state, 'm4'), 5);
  assert.equal(getMemberBalance(state, 'm5'), 10);

  const off5 = state.offers.find((o) => o.id === 'off-5')!;
  const off6 = state.offers.find((o) => o.id === 'off-6')!;
  assert.equal(getOpenSlotsCount(off5), 0);
  assert.equal(getOpenSlotsCount(off6), 0);
});

test('bookSlot deducts credits, records ledger entry, marks slot taken, and enforces all 5 blocks', () => {
  const nowMs = Date.now();
  const baseState = createSeedState();

  // Happy path: Alex (m1, 10 cr) books Kabir's 5-credit Calculus offer (off-8, slot-801)
  const success = bookSlot(baseState, 'm1', 'off-8', 'slot-801', nowMs);
  assert.equal(success.ok, true);
  assert.ok(success.data);
  assert.match(success.data.id, /^BK-\d+$/);
  assert.equal(getMemberBalance(success.state, 'm1'), 5);
  assert.equal(getMemberBalance(success.state, 'm3'), 4);
  assert.equal(assertLedgerIntegrity(success.state), true);

  // Block 1: Self-booking
  const selfBook = bookSlot(success.state, 'm1', 'off-3', 'slot-303', nowMs);
  assert.equal(selfBook.ok, false);
  assert.match(selfBook.message, /own skill offer/i);

  // Block 2a: Slot already taken
  const takenSlot = bookSlot(success.state, 'm5', 'off-8', 'slot-801', nowMs);
  assert.equal(takenSlot.ok, false);
  assert.match(takenSlot.message, /already taken/i);

  // Block 2b: Slot in the past
  const pastSlot = bookSlot(success.state, 'm5', 'off-3', 'slot-302', nowMs);
  assert.equal(pastSlot.ok, false);
  assert.match(pastSlot.message, /past/i);

  // Block 3: Insufficient credits (Kabir m3 has 4 cr, tries 5-cr offer off-4)
  const lowCredits = bookSlot(success.state, 'm3', 'off-4', 'slot-402', nowMs);
  assert.equal(lowCredits.ok, false);
  assert.match(lowCredits.message, /not enough credits/i);

  // Block 5: Time overlap (m5 books off-1 slot-101 [day+1 14:00-15:00], then tries overlapping off-2 slot-201)
  const firstForM5 = bookSlot(success.state, 'm5', 'off-1', 'slot-101', nowMs);
  assert.equal(firstForM5.ok, true);
  const overlap = bookSlot(firstForM5.state, 'm5', 'off-2', 'slot-201', nowMs);
  assert.equal(overlap.ok, false);
  assert.match(overlap.message, /overlap/i);

  // Partial overlap: fresh m1 books off-1 slot-101 (4 cr, 14:00-15:00) then tries off-4 slot-401 (5 cr, 14:30-15:00)
  const partialBase = bookSlot(baseState, 'm1', 'off-1', 'slot-101', nowMs);
  assert.equal(partialBase.ok, true);
  const partialOverlap = bookSlot(partialBase.state, 'm1', 'off-4', 'slot-401', nowMs);
  assert.equal(partialOverlap.ok, false);
  assert.match(partialOverlap.message, /overlap/i);

  // Adjacent back-to-back slots (end == next start) are allowed: off-7 slot-701? No, off-1 ends 15:00 -> day+2 15:00 vs day+1 15:00
  const adjacentOffer = createOffer(
    partialBase.state,
    {
      mentorId: 'm4',
      title: 'Adjacent Slot Test',
      description: 'Back-to-back check',
      category: 'Academics',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      slotStartTimes: [partialBase.data!.endTime],
    },
    nowMs
  );
  assert.equal(adjacentOffer.ok, true);
  const adjacentBook = bookSlot(
    adjacentOffer.state,
    'm1',
    adjacentOffer.data!.id,
    adjacentOffer.data!.slots[0].id,
    nowMs
  );
  assert.equal(adjacentBook.ok, true);

  // Block 4: 3 active bookings cap (m5 books 2 more cheap sessions to reach 3, then 4th is blocked)
  const secondForM5 = bookSlot(firstForM5.state, 'm5', 'off-9', 'slot-901', nowMs);
  assert.equal(secondForM5.ok, true);
  const thirdForM5 = bookSlot(secondForM5.state, 'm5', 'off-9', 'slot-902', nowMs);
  assert.equal(thirdForM5.ok, true);
  assert.equal(getActiveBookingsCount(thirdForM5.state, 'm5'), 3);

  const fourthBlocked = bookSlot(thirdForM5.state, 'm5', 'off-9', 'slot-903', nowMs);
  assert.equal(fourthBlocked.ok, false);
  assert.match(fourthBlocked.message, /limit reached/i);

  // Cancelling one frees the active cap so m5 can book again
  const freed = cancelBooking(thirdForM5.state, 'm5', thirdForM5.data!.id, nowMs);
  assert.equal(freed.ok, true);
  assert.equal(getActiveBookingsCount(freed.state, 'm5'), 2);
  const afterFreedBook = bookSlot(freed.state, 'm5', 'off-9', 'slot-903', nowMs);
  assert.equal(afterFreedBook.ok, true);
  assert.equal(assertLedgerIntegrity(afterFreedBook.state), true);
});

test('cancellation follows the exact 2-hour rule boundary, rounds down, enforces ownership, and reopens slot', () => {
  const nowMs = Date.now();
  const baseState = createSeedState();

  const booked = bookSlot(baseState, 'm1', 'off-2', 'slot-202', nowMs);
  assert.equal(booked.ok, true);
  const booking = booked.data!;
  const startMs = new Date(booking.startTime).getTime();

  // Unauthorized member cannot cancel someone else's booking
  const unauthCancel = cancelBooking(booked.state, 'm5', booking.id, nowMs);
  assert.equal(unauthCancel.ok, false);

  // Exact 2h boundary -> full refund (3 cr)
  const fullCancel = cancelBooking(booked.state, 'm1', booking.id, startMs - TWO_HOURS_MS);
  assert.equal(fullCancel.ok, true);
  assert.equal(fullCancel.data?.refundAmount, 3);
  assert.equal(getMemberBalance(fullCancel.state, 'm1'), 10);
  assert.equal(assertLedgerIntegrity(fullCancel.state), true);

  // Slot is reopened and can be booked by Rohan (m5)
  const rebooked = bookSlot(fullCancel.state, 'm5', 'off-2', 'slot-202', nowMs);
  assert.equal(rebooked.ok, true);

  // 1ms inside 2 hours -> 50% rounded down (3 -> 1)
  const halfCancel = cancelBooking(
    rebooked.state,
    'm5',
    rebooked.data!.id,
    startMs - TWO_HOURS_MS + 1
  );
  assert.equal(halfCancel.ok, true);
  assert.equal(halfCancel.data?.refundAmount, 1);
  assert.equal(getMemberBalance(halfCancel.state, 'm5'), 8);
  assert.equal(assertLedgerIntegrity(halfCancel.state), true);

  // 1-credit session cancelled < 2h before start rounds down to 0
  const oneCrBook = bookSlot(halfCancel.state, 'm1', 'off-9', 'slot-901', nowMs);
  assert.equal(oneCrBook.ok, true);
  const oneStartMs = new Date(oneCrBook.data!.startTime).getTime();
  const zeroRefundCancel = cancelBooking(
    oneCrBook.state,
    'm1',
    oneCrBook.data!.id,
    oneStartMs - 30 * 60_000
  );
  assert.equal(zeroRefundCancel.ok, true);
  assert.equal(zeroRefundCancel.data?.refundAmount, 0);
  assert.equal(getMemberBalance(zeroRefundCancel.state, 'm1'), 9);
  assert.equal(assertLedgerIntegrity(zeroRefundCancel.state), true);

  // Cannot cancel Completed or Cancelled bookings
  const cancelCompleted = cancelBooking(baseState, 'm4', 'BK-1001', nowMs);
  assert.equal(cancelCompleted.ok, false);
  const cancelCancelled = cancelBooking(zeroRefundCancel.state, 'm1', oneCrBook.data!.id, nowMs);
  assert.equal(cancelCancelled.ok, false);
});

test('mentor completion requires ownership and start time, blocks cancelled sessions, and transfers credits', () => {
  const nowMs = Date.now();
  const baseState = createSeedState();

  // Wrong mentor cannot complete
  const wrongMentor = completeBooking(baseState, 'm5', 'BK-1002', nowMs);
  assert.equal(wrongMentor.ok, false);

  // BK-1003 is future (+50m) for mentor Priya (m2)
  const earlyComplete = completeBooking(baseState, 'm2', 'BK-1003', nowMs);
  assert.equal(earlyComplete.ok, false);
  assert.match(earlyComplete.message, /after its start time/i);

  // BK-1002 started 30m ago for mentor Alex (m1, 3 cr)
  const validComplete = completeBooking(baseState, 'm1', 'BK-1002', nowMs);
  assert.equal(validComplete.ok, true);
  assert.equal(getMemberBalance(validComplete.state, 'm1'), 13);
  assert.equal(getWalletSummary(validComplete.state, 'm1').totalEarned, 3);
  assert.equal(assertLedgerIntegrity(validComplete.state), true);

  // Double completion is blocked
  const doubleComplete = completeBooking(validComplete.state, 'm1', 'BK-1002', nowMs);
  assert.equal(doubleComplete.ok, false);

  // Completing a Cancelled booking is blocked
  const cancelled = cancelBooking(baseState, 'm3', 'BK-1003', nowMs);
  assert.equal(cancelled.ok, true);
  const completeCancelled = completeBooking(cancelled.state, 'm2', 'BK-1003', nowMs + 120 * 60_000);
  assert.equal(completeCancelled.ok, false);
  assert.match(completeCancelled.message, /Cancelled/i);
});

test('learner can rate a completed session once and offer average updates', () => {
  const baseState = createSeedState();
  const targetOfferBefore = baseState.offers.find((o) => o.id === 'off-7')!;
  assert.deepEqual(getOfferAverageRating(targetOfferBefore), { average: 4.5, count: 2 });

  // Non-learner cannot rate
  const wrongLearner = rateBooking(baseState, 'm1', 'BK-1001', 5);
  assert.equal(wrongLearner.ok, false);

  // Cannot rate an uncompleted Booked session
  const rateBooked = rateBooking(baseState, 'm3', 'BK-1002', 5);
  assert.equal(rateBooked.ok, false);

  // Invalid ratings blocked
  for (const invalid of [0, 6, 3.5, -1, NaN]) {
    const badRating = rateBooking(baseState, 'm4', 'BK-1001', invalid);
    assert.equal(badRating.ok, false);
  }

  // Valid first rating on BK-1001
  const rated = rateBooking(baseState, 'm4', 'BK-1001', 5);
  assert.equal(rated.ok, true);
  const targetOfferAfter = rated.state.offers.find((o) => o.id === 'off-7')!;
  assert.deepEqual(getOfferAverageRating(targetOfferAfter), { average: 4.7, count: 3 });

  // Second rating on same booking blocked
  const secondRate = rateBooking(rated.state, 'm4', 'BK-1001', 1);
  assert.equal(secondRate.ok, false);
  assert.match(secondRate.message, /already rated/i);
});

test('createOffer enforces validation, bounds, sanitization, and rejects invalid entries', () => {
  const nowMs = Date.now();
  const baseState = createSeedState();
  const future1 = new Date(nowMs + 24 * 60 * 60_000).toISOString();
  const futureOverlap = new Date(nowMs + 24 * 60 * 60_000 + 30 * 60_000).toISOString();
  const past = new Date(nowMs - 60 * 60_000).toISOString();

  // Short/empty title rejected
  const shortTitle = createOffer(
    baseState,
    {
      mentorId: 'm1',
      title: '  \u0000ab ',
      description: '',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      slotStartTimes: [future1],
    },
    nowMs
  );
  assert.equal(shortTitle.ok, false);

  // Invalid category or level rejected
  const badCategory = createOffer(
    baseState,
    {
      mentorId: 'm1',
      title: 'Docker Basics',
      description: '',
      category: 'InvalidCat' as SkillCategory,
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      slotStartTimes: [future1],
    },
    nowMs
  );
  assert.equal(badCategory.ok, false);

  const badLevel = createOffer(
    baseState,
    {
      mentorId: 'm1',
      title: 'Docker Basics',
      description: '',
      category: 'Programming',
      level: 'Master' as SkillLevel,
      duration: 60,
      creditCost: 3,
      slotStartTimes: [future1],
    },
    nowMs
  );
  assert.equal(badLevel.ok, false);

  // Invalid creditCost rejected
  for (const cost of [0, 6, 2.5]) {
    const badCost = createOffer(
      baseState,
      {
        mentorId: 'm1',
        title: 'Docker Basics',
        description: '',
        category: 'Programming',
        level: 'Beginner',
        duration: 60,
        creditCost: cost,
        slotStartTimes: [future1],
      },
      nowMs
    );
    assert.equal(badCost.ok, false);
  }

  // Reject empty slots
  const noSlots = createOffer(
    baseState,
    {
      mentorId: 'm1',
      title: 'Docker Basics',
      description: '',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      slotStartTimes: [],
    },
    nowMs
  );
  assert.equal(noSlots.ok, false);

  // Reject too many slots
  const tooManySlots = Array.from({ length: MAX_SLOTS_PER_OFFER + 1 }, (_, i) =>
    new Date(nowMs + (i + 1) * 2 * 60 * 60_000).toISOString()
  );
  const capSlots = createOffer(
    baseState,
    {
      mentorId: 'm1',
      title: 'Docker Basics',
      description: '',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      slotStartTimes: tooManySlots,
    },
    nowMs
  );
  assert.equal(capSlots.ok, false);

  // Reject past slots
  const pastSlots = createOffer(
    baseState,
    {
      mentorId: 'm1',
      title: 'Docker Basics',
      description: '',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      slotStartTimes: [past],
    },
    nowMs
  );
  assert.equal(pastSlots.ok, false);

  // Reject overlapping slots in same offer
  const overlapSlots = createOffer(
    baseState,
    {
      mentorId: 'm1',
      title: 'Docker Basics',
      description: '',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      slotStartTimes: [future1, futureOverlap],
    },
    nowMs
  );
  assert.equal(overlapSlots.ok, false);

  // Valid offer creation sorts chronologically and strips control chars
  const future2 = new Date(nowMs + 48 * 60 * 60_000).toISOString();
  const created = createOffer(
    baseState,
    {
      mentorId: 'm1',
      title: '  Docker\u0007 Basics  ',
      description: 'Learn containers and compose.',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      slotStartTimes: [future2, future1],
    },
    nowMs
  );
  assert.equal(created.ok, true);
  assert.equal(created.data?.title, 'Docker Basics');
  assert.equal(created.state.offers.length, baseState.offers.length + 1);
  assert.equal(created.data?.slots.length, 2);
  assert.equal(created.data?.slots[0].startTime, future1);
  assert.equal(created.data?.slots[1].startTime, future2);
});
