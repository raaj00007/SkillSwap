import { useMemo, useState } from 'react';
import { Calendar, List, Star, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Booking, BookingStatus, Member, SkillSwapState } from '../types/skillswap';
import { previewCancellationRefund } from '../engine/skillSwapEngine';
import { useLiveClock } from '../hooks/useLiveClock';
import {
  formatDateTimeRange,
  formatDayKey,
  formatRelativeHint,
} from '../utils/formatters';
import { MemberAvatar } from './MemberAvatar';

interface MySessionsViewProps {
  state: SkillSwapState;
  activeMember: Member;
  onRequestCancel: (booking: Booking) => void;
  onDirectCancelAttempt: (bookingId: string) => void;
  onRequestRate: (booking: Booking) => void;
  onAlreadyRatedClick: (bookingId: string) => void;
  onGoToMarketplace: () => void;
}

type SessionTab = 'All' | 'Upcoming' | 'Completed' | 'Cancelled';

const TAB_TO_STATUS: Record<SessionTab, 'All' | BookingStatus> = {
  All: 'All',
  Upcoming: 'Booked',
  Completed: 'Completed',
  Cancelled: 'Cancelled',
};

export function MySessionsView({
  state,
  activeMember,
  onRequestCancel,
  onDirectCancelAttempt,
  onRequestRate,
  onAlreadyRatedClick,
  onGoToMarketplace,
}: MySessionsViewProps) {
  const [activeTab, setActiveTab] = useState<SessionTab>('All');
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

  const nowMs = useLiveClock();
  const statusFilter = TAB_TO_STATUS[activeTab];

  const allLearnerBookings = useMemo(
    () => state.bookings.filter((b) => b.learnerId === activeMember.id),
    [state.bookings, activeMember.id]
  );

  const filteredBookings = useMemo(() => {
    return allLearnerBookings
      .filter((b) => (statusFilter === 'All' ? true : b.status === statusFilter))
      .slice()
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }, [allLearnerBookings, statusFilter]);

  const groupedByDay = useMemo(() => {
    const map = new Map<string, Booking[]>();
    filteredBookings.forEach((b) => {
      const key = formatDayKey(b.startTime);
      const list = map.get(key) ?? [];
      list.push(b);
      map.set(key, list);
    });
    return Array.from(map.entries());
  }, [filteredBookings]);

  const activeCount = allLearnerBookings.filter((b) => b.status === 'Booked').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#171A2B] dark:text-white">
            My Sessions
          </h1>
          <p className="mt-1 text-sm text-[#777E90] dark:text-slate-400">
            Manage upcoming bookings for {activeMember.name} · Active cap: {activeCount} / 3
          </p>
        </div>

        {/* View Mode Switch */}
        <div
          role="group"
          aria-label="Session view mode"
          className="flex items-center gap-1 p-1 bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-xl self-start sm:self-auto shadow-xs"
        >
          <button
            type="button"
            onClick={() => setViewMode('list')}
            aria-pressed={viewMode === 'list'}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
              viewMode === 'list'
                ? 'bg-[#F0EEFF] text-[#635BFF] dark:bg-[#635BFF]/20 dark:text-[#A5A0FF]'
                : 'text-[#5E6576] hover:text-[#171A2B] dark:hover:text-white'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            Cards
          </button>
          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            aria-pressed={viewMode === 'calendar'}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
              viewMode === 'calendar'
                ? 'bg-[#F0EEFF] text-[#635BFF] dark:bg-[#635BFF]/20 dark:text-[#A5A0FF]'
                : 'text-[#5E6576] hover:text-[#171A2B] dark:hover:text-white'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            Schedule
          </button>
        </div>
      </div>

      {/* Modern Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl p-2 shadow-xs">
        <div role="tablist" aria-label="Filter sessions by status" className="flex flex-wrap items-center gap-1">
          {(['All', 'Upcoming', 'Completed', 'Cancelled'] as SessionTab[]).map((tab) => {
            const count =
              tab === 'All'
                ? allLearnerBookings.length
                : allLearnerBookings.filter((b) => b.status === TAB_TO_STATUS[tab]).length;
            const isSelected = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-xs font-semibold rounded-xl cursor-pointer transition-colors whitespace-nowrap inline-flex items-center gap-2 ${
                  isSelected
                    ? 'bg-[#635BFF] text-white shadow-xs'
                    : 'text-[#5E6576] hover:text-[#171A2B] hover:bg-[#F8F9FC] dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800'
                }`}
              >
                <span>{tab}</span>
                <span className="font-mono opacity-80 tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>

        <p className="px-3 text-xs text-[#777E90] dark:text-slate-400">
          2-hour cancellation rule: 100% refund ≥ 2h before start, 50% rounded down &lt; 2h
        </p>
      </div>

      {filteredBookings.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl p-12 text-center shadow-xs">
          <p className="text-base font-bold text-[#171A2B] dark:text-white">
            No {activeTab === 'All' ? '' : activeTab.toLowerCase()} sessions found
          </p>
          <p className="mt-1 text-sm text-[#777E90] dark:text-slate-400">
            Browse the Skill Marketplace to book an open slot with a peer mentor.
          </p>
          <button
            type="button"
            onClick={onGoToMarketplace}
            className="mt-4 px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#635BFF] text-white hover:bg-[#5249F5] cursor-pointer"
          >
            Explore Skills
          </button>
        </div>
      ) : viewMode === 'calendar' ? (
        <div className="space-y-5">
          {groupedByDay.map(([dayLabel, bookings]) => (
            <div key={dayLabel} className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-sm font-bold text-[#171A2B] dark:text-white">
                  {dayLabel}
                </h2>
                <span className="text-xs font-mono text-[#777E90] tabular-nums">
                  {bookings.length} {bookings.length === 1 ? 'session' : 'sessions'}
                </span>
              </div>
              <div className="space-y-3">
                {bookings.map((booking) => (
                  <SessionCard
                    key={booking.id}
                    booking={booking}
                    nowMs={nowMs}
                    onRequestCancel={onRequestCancel}
                    onDirectCancelAttempt={onDirectCancelAttempt}
                    onRequestRate={onRequestRate}
                    onAlreadyRatedClick={onAlreadyRatedClick}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <SessionCard
              key={booking.id}
              booking={booking}
              nowMs={nowMs}
              onRequestCancel={onRequestCancel}
              onDirectCancelAttempt={onDirectCancelAttempt}
              onRequestRate={onRequestRate}
              onAlreadyRatedClick={onAlreadyRatedClick}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function SessionCard({
  booking,
  nowMs,
  onRequestCancel,
  onDirectCancelAttempt,
  onRequestRate,
  onAlreadyRatedClick,
}: {
  booking: Booking;
  nowMs: number;
  onRequestCancel: (booking: Booking) => void;
  onDirectCancelAttempt: (bookingId: string) => void;
  onRequestRate: (booking: Booking) => void;
  onAlreadyRatedClick: (bookingId: string) => void;
}) {
  const refundInfo =
    booking.status === 'Booked' ? previewCancellationRefund(booking, nowMs) : null;

  return (
    <article className="bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
      <div className="flex items-start gap-4 min-w-0">
        <MemberAvatar memberId={booking.mentorId} name={booking.mentorName} size="lg" />

        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono font-bold text-[#635BFF] dark:text-[#A5A0FF]">
              {booking.id}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-lg font-semibold inline-flex items-center gap-1 ${
                booking.status === 'Booked'
                  ? 'bg-[#F0EEFF] text-[#635BFF] dark:bg-[#635BFF]/20 dark:text-[#A5A0FF]'
                  : booking.status === 'Completed'
                  ? 'bg-emerald-50 text-[#16A36A] dark:bg-emerald-950/50 dark:text-emerald-400'
                  : 'bg-slate-100 text-[#777E90] dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              {booking.status === 'Completed' && <CheckCircle2 className="w-3 h-3" />}
              {booking.status === 'Cancelled' && <AlertCircle className="w-3 h-3" />}
              {booking.status}
            </span>
            <span className="text-[#777E90] dark:text-slate-400">
              {booking.category} · {booking.duration} min
            </span>
          </div>

          <h3 className="text-base sm:text-lg font-bold text-[#171A2B] dark:text-white">
            {booking.skillTitle}
          </h3>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[#777E90] dark:text-slate-400">
            <span>
              Mentor:{' '}
              <strong className="font-semibold text-[#171A2B] dark:text-slate-200">
                {booking.mentorName}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums">
              <Clock className="w-3.5 h-3.5" />
              {formatDateTimeRange(booking.startTime, booking.endTime)} ({formatRelativeHint(booking.startTime, nowMs)})
            </span>
            <span className="font-mono text-xs font-bold text-[#171A2B] dark:text-white tabular-nums">
              {booking.credits} {booking.credits === 1 ? 'credit' : 'credits'}
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row lg:flex-col sm:items-center lg:items-end gap-2 shrink-0">
        {booking.status === 'Booked' && refundInfo && (
          <>
            <button
              type="button"
              onClick={() => onRequestCancel(booking)}
              className="px-4 py-2 text-xs font-semibold rounded-xl border border-rose-200 dark:border-rose-800/70 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer whitespace-nowrap"
            >
              Cancel Session
            </button>
            <span className="text-[11px] text-[#777E90] dark:text-slate-400 tabular-nums">
              {refundInfo.isFullRefund
                ? `≥ 2h left · full ${refundInfo.refundAmount} cr refund`
                : `< 2h left · ${refundInfo.refundAmount} cr refund (50%)`}
            </span>
          </>
        )}

        {booking.status === 'Completed' && (
          <div className="flex flex-wrap items-center gap-2.5">
            {booking.rating === null ? (
              <button
                type="button"
                onClick={() => onRequestRate(booking)}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#635BFF] text-white hover:bg-[#5249F5] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs shadow-[#635BFF]/20"
              >
                <Star className="w-3.5 h-3.5" />
                Rate Session
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onAlreadyRatedClick(booking.id)}
                title="Already rated (click to verify single-rating rule)"
                className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-700 dark:text-amber-300 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap tabular-nums"
              >
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                Rated {booking.rating}/5
              </button>
            )}

            <button
              type="button"
              onClick={() => onDirectCancelAttempt(booking.id)}
              className="px-3 py-2 text-xs font-medium rounded-xl border border-[#E8EAF0] dark:border-slate-700 text-[#777E90] hover:bg-[#F8F9FC] dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              Cancel
            </button>
          </div>
        )}

        {booking.status === 'Cancelled' && (
          <div className="text-xs text-[#777E90] dark:text-slate-400 lg:text-right tabular-nums">
            <p className="font-semibold text-[#171A2B] dark:text-slate-200">
              Refunded {booking.refundAmount ?? 0}{' '}
              {(booking.refundAmount ?? 0) === 1 ? 'credit' : 'credits'}
            </p>
            <p>Slot reopened in Marketplace</p>
          </div>
        )}
      </div>
    </article>
  );
}
