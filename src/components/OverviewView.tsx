import { useMemo } from 'react';
import {
  Wallet,
  CalendarClock,
  GraduationCap,
  BookOpenCheck,
  ArrowRight,
  Star,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  RotateCcw,
} from 'lucide-react';
import { LedgerEntry, Member, NavTab, SkillCategory, SkillOffer, SkillSwapState } from '../types/skillswap';
import {
  getOfferAverageRating,
  getOpenSlotsCount,
  MAX_ACTIVE_BOOKINGS,
} from '../engine/skillSwapEngine';
import { useLiveClock } from '../hooks/useLiveClock';
import { formatDateTimeRange, formatShortDateTime } from '../utils/formatters';
import { MemberAvatar } from './MemberAvatar';
import { RollNumberEditor } from './RollNumberEditor';
import { SkillThumbnail } from './SkillThumbnail';

interface OverviewViewProps {
  state: SkillSwapState;
  activeMember: Member;
  balance: number;
  recentLedger: LedgerEntry[];
  onChangeTab: (tab: NavTab) => void;
  onSelectOffer: (offer: SkillOffer) => void;
  onUpdateRollNumber: (rollNumber: string) => void;
}

export function OverviewView({
  state,
  activeMember,
  balance,
  recentLedger,
  onChangeTab,
  onSelectOffer,
  onUpdateRollNumber,
}: OverviewViewProps) {
  const nowMs = useLiveClock();
  const firstName = activeMember.name.split(' ')[0];

  const teachingOffersCount = useMemo(
    () => state.offers.filter((o) => o.mentorId === activeMember.id).length,
    [state.offers, activeMember.id]
  );

  const {
    completedTaughtCount,
    skillsLearnedCount,
    upcomingSessions,
    bookedCategories,
  } = useMemo(() => {
    let taught = 0;
    let learned = 0;
    const upcoming: typeof state.bookings = [];
    const cats = new Set<SkillCategory>();

    for (const b of state.bookings) {
      if (b.mentorId === activeMember.id && b.status === 'Completed') {
        taught += 1;
      }
      if (b.learnerId === activeMember.id) {
        cats.add(b.category);
        if (b.status === 'Completed') learned += 1;
        else if (b.status === 'Booked') upcoming.push(b);
      }
    }

    upcoming.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
    return {
      completedTaughtCount: taught,
      skillsLearnedCount: learned,
      upcomingSessions: upcoming,
      bookedCategories: cats,
    };
  }, [state.bookings, activeMember.id]);

  const activeBookingsCount = upcomingSessions.length;
  const recentFourLedger = useMemo(() => recentLedger.slice(0, 4), [recentLedger]);

  const { recommendedSkills, popularSkills } = useMemo(() => {
    const openOffers = state.offers.filter(
      (o) => o.mentorId !== activeMember.id && getOpenSlotsCount(o, nowMs) > 0
    );
    const byRating = openOffers
      .slice()
      .sort((a, b) => getOfferAverageRating(b).average - getOfferAverageRating(a).average);

    const catMatches =
      bookedCategories.size > 0
        ? byRating.filter((o) => bookedCategories.has(o.category))
        : [];

    const recommended =
      catMatches.length >= 2 ? catMatches.slice(0, 3) : byRating.slice(0, 3);

    const popular = openOffers
      .slice()
      .sort(
        (a, b) =>
          getOfferAverageRating(b).count - getOfferAverageRating(a).count ||
          getOfferAverageRating(b).average - getOfferAverageRating(a).average
      )
      .slice(0, 4);

    return { recommendedSkills: recommended, popularSkills: popular };
  }, [state.offers, activeMember.id, nowMs, bookedCategories]);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <section className="bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171A2B] dark:text-white">
            Welcome back, {firstName}!
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-[#5E6576] dark:text-slate-400">
            Ready to share your knowledge or discover something new?
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#5E6576] dark:text-slate-400">
            <span>{activeMember.major}</span>
            <span aria-hidden="true">·</span>
            <RollNumberEditor
              rollNumber={state.rollNumber}
              onSave={onUpdateRollNumber}
              inputId="overview-roll-input"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onChangeTab('marketplace')}
            className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#635BFF] text-white hover:bg-[#5249F5] transition-colors shadow-sm shadow-[#635BFF]/20 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            Explore SkillSwap
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('mentor')}
            className="px-4 py-2.5 text-sm font-medium rounded-xl border border-[#E8EAF0] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#171A2B] dark:text-slate-100 hover:bg-[#F7F8FC] dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            Mentor Desk
          </button>
        </div>
      </section>

      {/* 4 Statistics Cards */}
      <section aria-label="Member summary metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5E6576] dark:text-slate-400">
              Available Credits
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#F0EEFF] dark:bg-[#635BFF]/20 text-[#635BFF] dark:text-[#A5A0FF] flex items-center justify-center">
              <Wallet className="w-4.5 h-4.5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold font-mono text-[#171A2B] dark:text-white tabular-nums">
            {balance}
          </p>
          <p className="mt-1 text-xs text-[#5E6576] dark:text-slate-400">
            Reconciled from {activeMember.startingCredits} starting credits
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5E6576] dark:text-slate-400">
              Upcoming Sessions
            </span>
            <div className="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <CalendarClock className="w-4.5 h-4.5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold font-mono text-[#171A2B] dark:text-white tabular-nums">
            {activeBookingsCount}
            <span className="text-base font-normal text-[#5E6576]"> / {MAX_ACTIVE_BOOKINGS}</span>
          </p>
          <p className="mt-1 text-xs text-[#5E6576] dark:text-slate-400">
            Maximum 3 active learner bookings
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5E6576] dark:text-slate-400">
              Active Skill Offers
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <GraduationCap className="w-4.5 h-4.5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold font-mono text-[#171A2B] dark:text-white tabular-nums">
            {teachingOffersCount}
          </p>
          <p className="mt-1 text-xs text-[#5E6576] dark:text-slate-400 tabular-nums">
            {completedTaughtCount} taught sessions completed
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5E6576] dark:text-slate-400">
              Completed Sessions
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-[#16A36A] flex items-center justify-center">
              <BookOpenCheck className="w-4.5 h-4.5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold font-mono text-[#171A2B] dark:text-white tabular-nums">
            {skillsLearnedCount + completedTaughtCount}
          </p>
          <p className="mt-1 text-xs text-[#5E6576] dark:text-slate-400">
            {skillsLearnedCount} learned · {completedTaughtCount} taught
          </p>
        </div>
      </section>

      {/* Recommended For You */}
      <section aria-label="Recommended for you" className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#171A2B] dark:text-white">
              Recommended For You
            </h2>
            <p className="text-xs text-[#5E6576] dark:text-slate-400">
              Curated open offers matched to your learning history and ratings
            </p>
          </div>
          <button
            type="button"
            onClick={() => onChangeTab('marketplace')}
            className="text-xs font-semibold text-[#635BFF] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            View Marketplace
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {recommendedSkills.map((offer) => {
            const { average, count } = getOfferAverageRating(offer);
            const openCount = getOpenSlotsCount(offer, nowMs);
            return (
              <div
                key={`dash-rec-${offer.id}`}
                className="bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-4/3 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <SkillThumbnail category={offer.category} title={offer.title} />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between text-xs text-[#777E90] dark:text-slate-400">
                      <span>
                        {offer.category} · {offer.level}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[#171A2B] dark:text-slate-200">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        {count > 0 ? `${average.toFixed(1)} (${count})` : 'New'}
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-bold text-[#171A2B] dark:text-white leading-snug">
                      {offer.title}
                    </h3>
                    <div className="mt-3 flex items-center gap-2">
                      <MemberAvatar memberId={offer.mentorId} name={offer.mentorName} size="xs" />
                      <span className="text-xs font-medium text-[#777E90] dark:text-slate-400">
                        {offer.mentorName}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="px-5 py-3.5 border-t border-[#E8EAF0] dark:border-slate-800 flex items-center justify-between">
                  <div className="text-xs tabular-nums">
                    <span className="font-mono font-bold text-[#171A2B] dark:text-white">
                      {offer.creditCost} cr
                    </span>
                    <span className="text-[#777E90] ml-1.5">· {openCount} open</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectOffer(offer)}
                    className="px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-[#F0EEFF] text-[#635BFF] hover:bg-[#635BFF] hover:text-white dark:bg-[#635BFF]/20 dark:text-[#A5A0FF] dark:hover:bg-[#635BFF] dark:hover:text-white transition-colors cursor-pointer"
                  >
                    Book Session
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Upcoming Sessions & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Sessions */}
        <section className="bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-[#E8EAF0] dark:border-slate-800 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#171A2B] dark:text-white">
              Upcoming Sessions
            </h2>
            <button
              type="button"
              onClick={() => onChangeTab('sessions')}
              className="text-xs font-semibold text-[#635BFF] hover:underline cursor-pointer"
            >
              Manage All
            </button>
          </div>
          {upcomingSessions.length === 0 ? (
            <div className="p-8 text-center my-auto">
              <p className="text-sm font-semibold text-[#171A2B] dark:text-white">
                No upcoming bookings yet
              </p>
              <p className="mt-1 text-xs text-[#777E90] dark:text-slate-400">
                Book a peer session from the Marketplace to see your schedule here.
              </p>
              <button
                type="button"
                onClick={() => onChangeTab('marketplace')}
                className="mt-4 px-4 py-2 text-xs font-semibold rounded-xl bg-[#635BFF] text-white hover:bg-[#5249F5] cursor-pointer"
              >
                Browse Skills
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E8EAF0] dark:divide-slate-800">
              {upcomingSessions.map((b) => (
                <div
                  key={b.id}
                  className="p-4 sm:px-6 flex items-center justify-between gap-4 hover:bg-[#F8F9FC]/60 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <MemberAvatar memberId={b.mentorId} name={b.mentorName} size="md" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#171A2B] dark:text-white truncate">
                        {b.skillTitle}
                      </p>
                      <p className="text-xs text-[#777E90] dark:text-slate-400 flex items-center gap-1.5 mt-0.5 tabular-nums">
                        <Clock className="w-3 h-3" />
                        {formatDateTimeRange(b.startTime, b.endTime)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="block text-xs font-mono font-semibold text-[#635BFF] dark:text-[#A5A0FF]">
                      {b.id}
                    </span>
                    <span className="text-xs font-mono text-[#777E90] tabular-nums">
                      {b.credits} cr
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Transactions */}
        <section className="bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-[#E8EAF0] dark:border-slate-800 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#171A2B] dark:text-white">
              Recent Transactions
            </h2>
            <button
              type="button"
              onClick={() => onChangeTab('wallet')}
              className="text-xs font-semibold text-[#635BFF] hover:underline cursor-pointer"
            >
              Open Wallet
            </button>
          </div>
          {recentFourLedger.length === 0 ? (
            <div className="p-8 text-center my-auto">
              <p className="text-sm font-semibold text-[#171A2B] dark:text-white">
                No credit activity yet
              </p>
              <p className="mt-1 text-xs text-[#5E6576] dark:text-slate-400">
                Your starting balance is {activeMember.startingCredits} credits. Bookings and mentor earnings appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E8EAF0] dark:divide-slate-800">
              {recentFourLedger.map((entry) => (
                <div
                  key={entry.id}
                  className="p-4 sm:px-6 flex items-center justify-between gap-4 hover:bg-[#F8F9FC]/60 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        entry.type === 'earning'
                          ? 'bg-emerald-50 text-[#16A36A] dark:bg-emerald-950/50'
                          : entry.type === 'refund'
                          ? 'bg-[#F0EEFF] text-[#635BFF] dark:bg-[#635BFF]/20'
                          : 'bg-rose-50 text-rose-600 dark:bg-rose-950/50'
                      }`}
                    >
                      {entry.type === 'booking' ? (
                        <ArrowUpRight className="w-4 h-4" />
                      ) : entry.type === 'refund' ? (
                        <RotateCcw className="w-4 h-4" />
                      ) : (
                        <ArrowDownLeft className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#171A2B] dark:text-white truncate">
                        {entry.skillTitle}
                      </p>
                      <p className="text-xs text-[#777E90] dark:text-slate-400 truncate">
                        {entry.note} · {formatShortDateTime(entry.date)}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-sm font-mono font-bold tabular-nums shrink-0 ${
                      entry.amount > 0
                        ? 'text-[#16A36A]'
                        : entry.amount < 0
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-[#777E90]'
                    }`}
                  >
                    {entry.amount > 0 ? `+${entry.amount}` : entry.amount} cr
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Popular Skills */}
      <section className="bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-[#171A2B] dark:text-white">
              Popular Skills on Campus
            </h2>
            <p className="text-xs text-[#777E90] dark:text-slate-400">
              Highest-rated peer sessions with open slots this week
            </p>
          </div>
          <button
            type="button"
            onClick={() => onChangeTab('marketplace')}
            className="text-xs font-semibold text-[#635BFF] hover:underline cursor-pointer"
          >
            See All {state.offers.length} Offers
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {popularSkills.map((offer) => {
            const { average, count } = getOfferAverageRating(offer);
            return (
              <button
                key={`pop-${offer.id}`}
                type="button"
                onClick={() => onSelectOffer(offer)}
                className="text-left p-4 rounded-xl border border-[#E8EAF0] dark:border-slate-800 hover:border-[#635BFF]/50 hover:bg-[#F8F9FC] dark:hover:bg-slate-800/60 transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs text-[#777E90] dark:text-slate-400">
                  <span>{offer.category}</span>
                  <span className="inline-flex items-center gap-1 font-mono text-[#171A2B] dark:text-slate-200">
                    <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                    {average.toFixed(1)} ({count})
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#171A2B] dark:text-white line-clamp-1">
                  {offer.title}
                </p>
                <p className="mt-1 text-xs text-[#777E90] dark:text-slate-400">
                  {offer.mentorName} · <span className="font-mono font-semibold text-[#635BFF] dark:text-[#A5A0FF]">{offer.creditCost} cr</span>
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
