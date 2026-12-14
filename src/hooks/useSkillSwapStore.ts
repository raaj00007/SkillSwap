import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createSeedState } from '../data/seedData';
import {
  bookSlot,
  cancelBooking,
  completeBooking,
  createOffer,
  CreateOfferInput,
  getMemberBalancesMap,
  getMemberLedger,
  rateBooking,
} from '../engine/skillSwapEngine';
import { Booking, Member, SkillOffer, SkillSwapState } from '../types/skillswap';
import { sanitizeRollNumber } from '../utils/sanitize';
import { loadState, loadTheme, saveState, saveTheme } from '../utils/storage';

export function useSkillSwapStore(
  notify: (type: 'success' | 'error', message: string) => void
) {
  const [state, setState] = useState<SkillSwapState>(() => loadState());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());

  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  const activeMember: Member = useMemo(
    () => state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0],
    [state.members, state.activeMemberId]
  );

  const memberBalances = useMemo(() => getMemberBalancesMap(state), [state]);

  const activeMemberLedger = useMemo(
    () => getMemberLedger(state, activeMember.id),
    [state, activeMember.id]
  );

  const getBalance = useCallback(
    (memberId: string) => memberBalances.get(memberId) ?? 0,
    [memberBalances]
  );

  const enterWithMember = useCallback(
    (memberId: string) => {
      const current = stateRef.current;
      const target = current.members.find((m) => m.id === memberId);
      if (!target) return;
      const bal = getMemberBalancesMap(current).get(target.id) ?? target.startingCredits;
      setState((prev) => ({
        ...prev,
        activeMemberId: memberId,
        enteredApp: true,
      }));
      notify('success', `Signed in as ${target.name} (${bal} credits available).`);
    },
    [notify]
  );

  const selectMember = useCallback(
    (memberId: string) => {
      const current = stateRef.current;
      const target = current.members.find((m) => m.id === memberId);
      if (!target) return;
      const bal = getMemberBalancesMap(current).get(target.id) ?? target.startingCredits;
      setState((prev) => ({ ...prev, activeMemberId: memberId }));
      notify('success', `Switched to ${target.name} (Balance: ${bal} credits).`);
    },
    [notify]
  );

  const returnToMemberSelect = useCallback(() => {
    setState((prev) => ({ ...prev, enteredApp: false }));
  }, []);

  const attemptOwnOffer = useCallback(
    (offer: SkillOffer) => {
      notify('error', `You cannot book your own skill offer ("${offer.title}").`);
    },
    [notify]
  );

  const attemptBook = useCallback(
    (
      offerId: string,
      slotId: string
    ): { ok: boolean; message: string; booking?: Booking } => {
      const current = stateRef.current;
      const result = bookSlot(current, current.activeMemberId, offerId, slotId);
      if (result.ok) {
        setState(result.state);
        notify('success', result.message);
      } else {
        notify('error', result.message);
      }
      return {
        ok: result.ok,
        message: result.message,
        booking: result.data,
      };
    },
    [notify]
  );

  const cancelSession = useCallback(
    (bookingId: string) => {
      const current = stateRef.current;
      const result = cancelBooking(current, current.activeMemberId, bookingId);
      if (result.ok) {
        setState(result.state);
        notify('success', result.message);
      } else {
        notify('error', result.message);
      }
    },
    [notify]
  );

  const completeSession = useCallback(
    (bookingId: string) => {
      const current = stateRef.current;
      const result = completeBooking(current, current.activeMemberId, bookingId);
      if (result.ok) {
        setState(result.state);
        notify('success', result.message);
      } else {
        notify('error', result.message);
      }
    },
    [notify]
  );

  const rateSession = useCallback(
    (bookingId: string, rating: number) => {
      const current = stateRef.current;
      const result = rateBooking(current, current.activeMemberId, bookingId, rating);
      if (result.ok) {
        setState(result.state);
        notify('success', result.message);
      } else {
        notify('error', result.message);
      }
    },
    [notify]
  );

  const attemptRepeatedRating = useCallback(
    (bookingId: string) => {
      const current = stateRef.current;
      const result = rateBooking(current, current.activeMemberId, bookingId, 5);
      if (!result.ok) {
        notify('error', result.message);
      }
    },
    [notify]
  );

  const publishOffer = useCallback(
    (input: CreateOfferInput) => {
      const current = stateRef.current;
      const result = createOffer(current, input);
      if (result.ok) {
        setState(result.state);
        notify('success', result.message);
      }
      return { ok: result.ok, message: result.message };
    },
    [notify]
  );

  const resetDemo = useCallback(() => {
    setState((prev) => {
      const fresh = createSeedState(prev.rollNumber);
      fresh.enteredApp = prev.enteredApp;
      return fresh;
    });
    notify('success', 'Demo data restored to initial balances, offers, and bookings.');
  }, [notify]);

  const updateRollNumber = useCallback(
    (rollNumber: string) => {
      const cleaned = sanitizeRollNumber(rollNumber, stateRef.current.rollNumber);
      setState((prev) => ({ ...prev, rollNumber: cleaned }));
      notify('success', `Roll number updated to ${cleaned}.`);
    },
    [notify]
  );

  return {
    state,
    theme,
    setTheme,
    activeMember,
    activeMemberLedger,
    getBalance,
    enterWithMember,
    selectMember,
    returnToMemberSelect,
    attemptOwnOffer,
    attemptBook,
    cancelSession,
    completeSession,
    rateSession,
    attemptRepeatedRating,
    publishOffer,
    resetDemo,
    updateRollNumber,
  };
}
