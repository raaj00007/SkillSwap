import { useMemo } from 'react';
import {
  Plus,
  Clock,
  Calendar,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Wallet,
  Star,
} from 'lucide-react';
import { Member, SkillSwapState } from '../types/skillswap';
import { getOfferAverageRating, getOpenSlotsCount } from '../engine/skillSwapEngine';
import { formatDateTimeRange, formatRelativeHint } from '../utils/formatters';
import { getAvatarTone, getMemberInitials } from '../utils/categoryMedia';

interface MentorDeskViewProps {
  state: SkillSwapState;
  activeMember: Member;
  onOpenCreateOffer: () => void;
  onCompleteBooking: (bookingId: string) => void;
}

export function MentorDeskView({
  state,
  activeMember,
  onOpenCreateOffer,
  onCompleteBooking,
}: MentorDeskViewProps) {
  const nowMs = Date.now();

  const mentorBookings = useMemo(() => {
    return state.bookings
      .filter((b) => b.mentorId === activeMember.id)
      .slice()
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }, [state.bookings, activeMember.id]);

  const mentorOffers = useMemo(() => {
    return state.offers.filter((o) => o.mentorId === activeMember.id);
  }, [state.offers, activeMember.id]);

  const activeIncomingCount = mentorBookings.filter((b) => b.status === 'Booked').length;
  const completedCount = mentorBookings.filter((b) => b.status === 'Completed').length;
  const creditsEarned = mentorBookings
    .filter((b) => b.status === 'Completed')
    .reduce((sum, b) => sum + b.credits, 0);

  return (
    <div className="space-y-8">
      {/* Header & Create New Offer CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#171A2B] dark:text-white">
            Mentor Desk
          </h1>
          <p className="mt-1 text-sm text-[#777E90] dark:text-slate-400">
            Manage your skill offers and complete taught sessions as {activeMember.name}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCreateOffer}
          className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#635BFF] text-white hover:bg-[#5249F5] shadow-sm shadow-[#635BFF]/20 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Create New Offer
        </button>
      </div>

      {/* Mentor Overview Statistics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#777E90] dark:text-slate-400">
              My Skill Offers
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#F0EEFF] text-[#635BFF] dark:bg-[#635BFF]/20 dark:text-[#A5A0FF] flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2.5 text-2xl font-bold font-mono text-[#171A2B] dark:text-white tabular-nums">
            {mentorOffers.length}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#777E90] dark:text-slate-400">
              Incoming Booked
            </span>
            <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-950/40 dark:text-sky-400 flex items-center justify-center">
              <CalendarCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2.5 text-2xl font-bold font-mono text-[#171A2B] dark:text-white tabular-nums">
            {activeIncomingCount}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#777E90] dark:text-slate-400">
              Completed Taught
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#16A36A] dark:bg-emerald-950/40 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2.5 text-2xl font-bold font-mono text-[#171A2B] dark:text-white tabular-nums">
            {completedCount}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#777E90] dark:text-slate-400">
              Credits Earned
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2.5 text-2xl font-bold font-mono text-[#171A2B] dark:text-white tabular-nums">
            +{creditsEarned} cr
          </p>
        </div>
      </section>

      {/* Incoming Bookings & My Skill Offers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Incoming Bookings Management Cards */}
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E8EAF0] dark:border-slate-800 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#171A2B] dark:text-white">
                Incoming Bookings
              </h2>
              <p className="text-xs text-[#777E90] dark:text-slate-400">
                Sorted by start time · Mark Completed after start time to earn credits
              </p>
            </div>
            <span className="text-xs font-mono text-[#777E90] tabular-nums">
              {mentorBookings.length} total
            </span>
          </div>

          {mentorBookings.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-bold text-[#171A2B] dark:text-white">
                No incoming bookings yet
              </p>
              <p className="mt-1 text-xs text-[#777E90] dark:text-slate-400">
                Switch to another demo member in the top navbar and book one of {activeMember.name}&rsquo;s offers.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E8EAF0] dark:divide-slate-800">
              {mentorBookings.map((booking) => {
                const hasStarted = nowMs >= new Date(booking.startTime).getTime();

                return (
                  <div
                    key={booking.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8F9FC]/60 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <span
                        className={`w-10 h-10 rounded-xl border text-xs font-bold flex items-center justify-center shrink-0 ${getAvatarTone(
                          booking.learnerId
                        )}`}
                      >
                        {getMemberInitials(booking.learnerName)}
                      </span>
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono font-bold text-[#635BFF] dark:text-[#A5A0FF]">
                            {booking.id}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-lg font-semibold ${
                              booking.status === 'Booked'
                                ? 'bg-[#F0EEFF] text-[#635BFF] dark:bg-[#635BFF]/20 dark:text-[#A5A0FF]'
                                : booking.status === 'Completed'
                                ? 'bg-emerald-50 text-[#16A36A] dark:bg-emerald-950/50 dark:text-emerald-400'
                                : 'bg-slate-100 text-[#777E90] dark:bg-slate-800'
                            }`}
                          >
                            {booking.status}
                          </span>
                          <span className="font-mono font-semibold text-[#171A2B] dark:text-slate-200 tabular-nums">
                            {booking.credits} cr
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-[#171A2B] dark:text-white">
                          {booking.skillTitle}
                        </h3>
                        <p className="text-xs text-[#777E90] dark:text-slate-400">
                          Learner:{' '}
                          <strong className="text-[#171A2B] dark:text-slate-200">
                            {booking.learnerName}
                          </strong>
                        </p>
                        <p className="text-xs font-mono text-[#777E90] dark:text-slate-400 flex items-center gap-1.5 tabular-nums">
                          <Clock className="w-3.5 h-3.5" />
                          {formatDateTimeRange(booking.startTime, booking.endTime)} ({formatRelativeHint(booking.startTime, nowMs)})
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 flex flex-col sm:items-end gap-1.5">
                      {booking.status === 'Booked' && (
                        <>
                          <button
                            type="button"
                            onClick={() => onCompleteBooking(booking.id)}
                            className={`px-4 py-2 text-xs font-semibold rounded-xl cursor-pointer whitespace-nowrap transition-colors ${
                              hasStarted
                                ? 'bg-[#16A36A] text-white hover:bg-emerald-700 shadow-xs'
                                : 'border border-[#E8EAF0] dark:border-slate-700 text-[#171A2B] dark:text-slate-300 hover:bg-[#F8F9FC] dark:hover:bg-slate-800'
                            }`}
                          >
                            Mark Completed
                          </button>
                          <span className="text-[11px] text-[#777E90] dark:text-slate-400">
                            {hasStarted
                              ? 'Started · ready to complete'
                              : 'Starts later (blocked before start)'}
                          </span>
                        </>
                      )}

                      {booking.status === 'Completed' && (
                        <div className="text-xs sm:text-right">
                          <p className="font-mono font-bold text-[#16A36A] tabular-nums">
                            +{booking.credits} cr earned
                          </p>
                          {booking.rating !== null && (
                            <p className="text-[#777E90] dark:text-slate-400 mt-0.5 inline-flex items-center gap-1">
                              <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                              Rated {booking.rating}/5
                            </p>
                          )}
                        </div>
                      )}

                      {booking.status === 'Cancelled' && (
                        <button
                          type="button"
                          onClick={() => onCompleteBooking(booking.id)}
                          className="px-3 py-1.5 text-xs font-medium rounded-xl border border-[#E8EAF0] dark:border-slate-700 text-[#777E90] hover:bg-[#F8F9FC] dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                        >
                          Cancelled (Blocked)
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* My Skill Offers */}
        <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E8EAF0] dark:border-slate-800 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#171A2B] dark:text-white">
              My Skill Offers
            </h2>
            <span className="text-xs font-mono text-[#777E90] tabular-nums">
              {mentorOffers.length} listed
            </span>
          </div>

          {mentorOffers.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-semibold text-[#171A2B] dark:text-white">
                No offers published yet
              </p>
              <p className="mt-1 text-xs text-[#777E90] dark:text-slate-400">
                Create an offer to share your knowledge and earn time credits.
              </p>
              <button
                type="button"
                onClick={onOpenCreateOffer}
                className="mt-4 px-4 py-2 text-xs font-semibold rounded-xl bg-[#635BFF] text-white hover:bg-[#5249F5] cursor-pointer"
              >
                Create New Offer
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E8EAF0] dark:divide-slate-800">
              {mentorOffers.map((offer) => {
                const openCount = getOpenSlotsCount(offer, nowMs);
                const { average, count } = getOfferAverageRating(offer);
                return (
                  <div key={offer.id} className="p-5 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs text-[#777E90] dark:text-slate-400">
                        {offer.category} · {offer.level} · {offer.duration} min
                      </p>
                      <h3 className="mt-1 text-sm font-bold text-[#171A2B] dark:text-white">
                        {offer.title}
                      </h3>
                      <div className="mt-2 flex items-center gap-3 text-xs">
                        <span
                          className={`inline-flex items-center gap-1 font-medium tabular-nums ${
                            openCount === 0 ? 'text-rose-600' : 'text-[#16A36A]'
                          }`}
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          {openCount === 0 ? 'Fully Booked' : `${openCount} open slots`}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[#777E90]">
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          {count > 0 ? `${average.toFixed(1)} (${count})` : 'New'}
                        </span>
                      </div>
                    </div>
                    <span className="font-mono text-sm font-bold text-[#635BFF] dark:text-[#A5A0FF] shrink-0 tabular-nums">
                      {offer.creditCost} cr
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
