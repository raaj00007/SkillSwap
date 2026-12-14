import React, { useMemo, useState } from 'react';
import { X, AlertCircle, CheckCircle2, Clock, Calendar, Star } from 'lucide-react';
import { Booking, SkillOffer, SkillSwapState } from '../types/skillswap';
import {
  getActiveBookingsCount,
  getMemberBalance,
  getOfferAverageRating,
  isSlotBookable,
  MAX_ACTIVE_BOOKINGS,
} from '../engine/skillSwapEngine';
import { formatDateTimeRange, formatRelativeHint } from '../utils/formatters';
import { getAvatarTone, getMemberInitials } from '../utils/categoryMedia';
import { SkillThumbnail } from './SkillThumbnail';

interface BookingModalProps {
  offer: SkillOffer;
  state: SkillSwapState;
  activeMemberId: string;
  onClose: () => void;
  onAttemptBook: (offerId: string, slotId: string) => {
    ok: boolean;
    message: string;
    booking?: Booking;
  };
  onGoToSessions: () => void;
}

function getDateKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export function BookingModal({
  offer,
  state,
  activeMemberId,
  onClose,
  onAttemptBook,
  onGoToSessions,
}: BookingModalProps) {
  const nowMs = Date.now();
  const sortedSlots = useMemo(
    () =>
      offer.slots
        .slice()
        .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()),
    [offer.slots]
  );

  // Build 7-day date selector strip
  const sevenDays = useMemo(() => {
    const base = new Date();
    base.setHours(0, 0, 0, 0);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      const key = getDateKey(d.toISOString());
      const openForDay = sortedSlots.filter(
        (s) => getDateKey(s.startTime) === key && isSlotBookable(s, nowMs)
      ).length;
      const totalForDay = sortedSlots.filter((s) => getDateKey(s.startTime) === key).length;
      return {
        key,
        weekday: i === 0 ? 'Today' : d.toLocaleDateString(undefined, { weekday: 'short' }),
        dayNum: d.getDate(),
        month: d.toLocaleDateString(undefined, { month: 'short' }),
        openForDay,
        totalForDay,
      };
    });
  }, [sortedSlots, nowMs]);

  const [selectedDateKey, setSelectedDateKey] = useState<'all' | string>('all');
  const firstBookable = sortedSlots.find((s) => isSlotBookable(s, nowMs));
  const [selectedSlotId, setSelectedSlotId] = useState<string>(
    firstBookable?.id ?? sortedSlots[0]?.id ?? ''
  );
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const visibleSlots = useMemo(() => {
    if (selectedDateKey === 'all') return sortedSlots;
    return sortedSlots.filter((s) => getDateKey(s.startTime) === selectedDateKey);
  }, [sortedSlots, selectedDateKey]);

  const balance = getMemberBalance(state, activeMemberId);
  const activeCount = getActiveBookingsCount(state, activeMemberId);
  const isOwnOffer = offer.mentorId === activeMemberId;
  const { average, count } = getOfferAverageRating(offer);

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!selectedSlotId) {
      setErrorMsg('Please select a time slot first.');
      return;
    }
    const result = onAttemptBook(offer.id, selectedSlotId);
    if (result.ok && result.booking) {
      setConfirmedBooking(result.booking);
    } else {
      setErrorMsg(result.message);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Top Thumbnail & Skill Overview Header */}
        <div className="relative h-36 sm:h-40 w-full bg-slate-100 dark:bg-slate-800 shrink-0 overflow-hidden">
          <SkillThumbnail category={offer.category} title={offer.title} />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking modal"
            className="absolute top-3.5 right-3.5 p-2 rounded-xl bg-white/90 dark:bg-slate-900/90 text-[#171A2B] dark:text-white hover:bg-white cursor-pointer shadow-sm"
          >
            <X className="w-4.5 h-4.5" />
          </button>

          <div className="absolute bottom-4 left-6 right-6 text-white">
            <p className="text-xs font-medium text-white/85">
              {offer.category} · {offer.level} · {offer.duration} min ·{' '}
              {count > 0 ? `${average.toFixed(1)} ★ (${count} reviews)` : 'New offer'}
            </p>
            <h2
              id="booking-modal-title"
              className="mt-0.5 text-xl sm:text-2xl font-bold leading-tight"
            >
              {confirmedBooking ? 'Booking Confirmed' : offer.title}
            </h2>
          </div>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-6 space-y-5">
          {confirmedBooking ? (
            <div className="space-y-5">
              <div className="rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 p-5 flex items-start gap-3.5">
                <CheckCircle2 className="w-6 h-6 text-[#16A36A] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-[#171A2B] dark:text-white">
                    Session reserved with {confirmedBooking.mentorName}
                  </p>
                  <p className="mt-1 text-xs text-[#747B8C] dark:text-slate-300">
                    {confirmedBooking.credits}{' '}
                    {confirmedBooking.credits === 1 ? 'credit has' : 'credits have'} been deducted from your wallet and recorded in your ledger.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E8EAF0] dark:border-slate-800 bg-[#F7F8FC] dark:bg-slate-800/50 p-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#747B8C] dark:text-slate-400">Booking ID</span>
                  <span className="font-mono font-bold text-[#635BFF] dark:text-[#A5A0FF]">
                    {confirmedBooking.id}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#747B8C] dark:text-slate-400">Skill</span>
                  <span className="font-medium text-[#171A2B] dark:text-white">
                    {confirmedBooking.skillTitle}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#747B8C] dark:text-slate-400">Schedule</span>
                  <span className="font-mono text-xs text-[#171A2B] dark:text-slate-200 tabular-nums">
                    {formatDateTimeRange(confirmedBooking.startTime, confirmedBooking.endTime)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#747B8C] dark:text-slate-400">Updated Balance</span>
                  <span className="font-mono font-semibold text-[#171A2B] dark:text-white tabular-nums">
                    {balance} credits
                  </span>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-sm font-medium rounded-xl border border-[#E8EAF0] dark:border-slate-700 text-[#171A2B] dark:text-slate-200 hover:bg-[#F7F8FC] dark:hover:bg-slate-800 cursor-pointer"
                >
                  Done
                </button>
                <button
                  type="button"
                  onClick={onGoToSessions}
                  className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#635BFF] text-white hover:bg-[#5249F5] cursor-pointer shadow-sm shadow-[#635BFF]/20"
                >
                  View in My Sessions
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleConfirm} className="space-y-5">
              {/* Mentor Profile & Description */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E8EAF0] dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <span
                    className={`w-10 h-10 rounded-xl border text-xs font-bold flex items-center justify-center shrink-0 ${getAvatarTone(
                      offer.mentorId
                    )}`}
                  >
                    {getMemberInitials(offer.mentorName)}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#171A2B] dark:text-white">
                      {offer.mentorName}
                    </p>
                    <p className="text-xs text-[#747B8C] dark:text-slate-400 inline-flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      {count > 0 ? `${average.toFixed(1)} rating (${count} reviews)` : 'New mentor offer'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs">
                  <div>
                    <span className="block text-[#747B8C] dark:text-slate-400">Required</span>
                    <span className="font-mono font-bold text-[#635BFF] dark:text-[#A5A0FF] tabular-nums">
                      {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[#747B8C] dark:text-slate-400">Your Wallet</span>
                    <span
                      className={`font-mono font-bold tabular-nums ${
                        balance < offer.creditCost
                          ? 'text-[#E5484D]'
                          : 'text-[#171A2B] dark:text-white'
                      }`}
                    >
                      {balance} cr
                    </span>
                  </div>
                  <div>
                    <span className="block text-[#747B8C] dark:text-slate-400">Active Cap</span>
                    <span
                      className={`font-mono font-bold tabular-nums ${
                        activeCount >= MAX_ACTIVE_BOOKINGS
                          ? 'text-amber-600'
                          : 'text-[#171A2B] dark:text-white'
                      }`}
                    >
                      {activeCount} / {MAX_ACTIVE_BOOKINGS}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-sm text-[#747B8C] dark:text-slate-300 leading-relaxed">
                {offer.description}
              </p>

              {isOwnOffer && (
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-800 dark:text-rose-300">
                  <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
                  <span>
                    This is your own skill offer. Members cannot book their own offers.
                  </span>
                </div>
              )}

              {/* 7-Day Date Selector */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-[#171A2B] dark:text-white flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#635BFF]" />
                    Available Time Slots (Next 7 Days)
                  </label>
                  <button
                    type="button"
                    onClick={() => setSelectedDateKey('all')}
                    className={`text-xs font-semibold px-2.5 py-1 rounded-lg cursor-pointer ${
                      selectedDateKey === 'all'
                        ? 'bg-[#F0EEFF] text-[#635BFF] dark:bg-[#635BFF]/20 dark:text-[#A5A0FF]'
                        : 'text-[#747B8C] hover:text-[#171A2B] dark:hover:text-white'
                    }`}
                  >
                    Show All ({sortedSlots.length})
                  </button>
                </div>

                {/* 7-Day Calendar Strip */}
                <div className="grid grid-cols-7 gap-1.5">
                  {sevenDays.map((day) => {
                    const isSelected = selectedDateKey === day.key;
                    return (
                      <button
                        key={day.key}
                        type="button"
                        onClick={() => {
                          setSelectedDateKey(day.key);
                          const firstForDay = sortedSlots.find(
                            (s) => getDateKey(s.startTime) === day.key
                          );
                          if (firstForDay) setSelectedSlotId(firstForDay.id);
                          setErrorMsg(null);
                        }}
                        className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#635BFF] bg-[#635BFF] text-white shadow-xs'
                            : day.openForDay > 0
                            ? 'border-[#E8EAF0] dark:border-slate-700 bg-white dark:bg-slate-800/70 hover:border-[#635BFF]/60 text-[#171A2B] dark:text-white'
                            : 'border-[#E8EAF0] dark:border-slate-800 bg-[#F7F8FC] dark:bg-slate-900 text-[#747B8C] opacity-75'
                        }`}
                      >
                        <span className="block text-[10px] font-medium opacity-80">
                          {day.weekday}
                        </span>
                        <span className="block text-sm font-bold font-mono tabular-nums mt-0.5">
                          {day.dayNum}
                        </span>
                        <span
                          className={`block text-[10px] mt-0.5 tabular-nums ${
                            isSelected
                              ? 'text-indigo-100'
                              : day.openForDay > 0
                              ? 'text-[#16A36A] font-semibold'
                              : 'text-[#747B8C]'
                          }`}
                        >
                          {day.openForDay > 0 ? `${day.openForDay} open` : '—'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Slot List */}
                {visibleSlots.length === 0 ? (
                  <div className="p-5 rounded-xl border border-dashed border-[#E8EAF0] dark:border-slate-700 text-center text-xs text-[#747B8C] dark:text-slate-400">
                    No time slots scheduled on this day. Select another day or click &ldquo;Show All&rdquo;.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {visibleSlots.map((slot) => {
                      const isTaken = Boolean(slot.bookedByBookingId);
                      const isPast = new Date(slot.startTime).getTime() <= nowMs;
                      const selected = selectedSlotId === slot.id;
                      const statusLabel = isTaken ? 'Taken' : isPast ? 'Past' : 'Available';

                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => {
                            setSelectedSlotId(slot.id);
                            setErrorMsg(null);
                          }}
                          className={`w-full text-left px-4 py-3 rounded-xl border transition-all flex items-center justify-between gap-4 cursor-pointer ${
                            selected
                              ? 'border-[#635BFF] bg-[#F0EEFF]/70 dark:bg-[#635BFF]/20 dark:border-[#635BFF]'
                              : 'border-[#E8EAF0] dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#171A2B] dark:text-white tabular-nums">
                              {formatDateTimeRange(slot.startTime, slot.endTime)}
                            </p>
                            <p className="text-xs text-[#747B8C] dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5" />
                              {formatRelativeHint(slot.startTime, nowMs)}
                            </p>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0 ${
                              statusLabel === 'Available'
                                ? 'bg-emerald-50 text-[#16A36A] dark:bg-emerald-950/50 dark:text-emerald-400'
                                : statusLabel === 'Taken'
                                ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400'
                                : 'bg-slate-100 text-[#747B8C] dark:bg-slate-800 dark:text-slate-400'
                            }`}
                          >
                            {statusLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-800 dark:text-rose-200"
                >
                  <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5 text-[#E5484D]" />
                  <div>
                    <p className="font-semibold">Booking Blocked</p>
                    <p className="mt-0.5">{errorMsg}</p>
                  </div>
                </div>
              )}

              <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 border-t border-[#E8EAF0] dark:border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto px-4 py-2.5 text-sm font-medium rounded-xl border border-[#E8EAF0] dark:border-slate-700 text-[#171A2B] dark:text-slate-200 hover:bg-[#F7F8FC] dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#635BFF] text-white hover:bg-[#5249F5] cursor-pointer shadow-sm shadow-[#635BFF]/20"
                >
                  Confirm Booking ({offer.creditCost} cr)
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
