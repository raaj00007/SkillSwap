import { useMemo, useState } from 'react';
import {
  Search,
  Star,
  Clock,
  Calendar,
  Award,
  ArrowUpDown,
  Code2,
  Globe,
  Palette,
  Languages,
  Briefcase,
  Camera,
  Music,
  BookOpen,
  LayoutGrid,
} from 'lucide-react';
import {
  Member,
  SkillCategory,
  SkillLevel,
  SkillOffer,
  SkillSwapState,
  SortOption,
} from '../types/skillswap';
import {
  getOfferAverageRating,
  getOpenSlotsCount,
} from '../engine/skillSwapEngine';
import { getAvatarTone, getMemberInitials } from '../utils/categoryMedia';
import { SkillThumbnail } from './SkillThumbnail';

interface MarketplaceViewProps {
  state: SkillSwapState;
  activeMember: Member;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectOffer: (offer: SkillOffer) => void;
  onAttemptOwnOffer: (offer: SkillOffer) => void;
}

const CATEGORY_CHIPS: {
  id: 'All' | SkillCategory;
  label: string;
  icon: typeof LayoutGrid;
}[] = [
  { id: 'All', label: 'All Skills', icon: LayoutGrid },
  { id: 'Programming', label: 'Programming', icon: Code2 },
  { id: 'Web Development', label: 'Web Development', icon: Globe },
  { id: 'Design', label: 'Design', icon: Palette },
  { id: 'Languages', label: 'Languages', icon: Languages },
  { id: 'Business', label: 'Business', icon: Briefcase },
  { id: 'Photography', label: 'Photography', icon: Camera },
  { id: 'Music', label: 'Music', icon: Music },
  { id: 'Academics', label: 'Academics', icon: BookOpen },
];

const LEVELS: ('All' | SkillLevel)[] = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced',
];

export function MarketplaceView({
  state,
  activeMember,
  searchQuery,
  onSearchChange,
  onSelectOffer,
  onAttemptOwnOffer,
}: MarketplaceViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<'All' | SkillCategory>('All');
  const [levelFilter, setLevelFilter] = useState<'All' | SkillLevel>('All');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  const nowMs = Date.now();

  const mentorLeaderboard = useMemo(() => {
    const counts = new Map<string, { member: Member; completed: number; earned: number }>();
    state.members.forEach((m) => counts.set(m.id, { member: m, completed: 0, earned: 0 }));
    state.bookings.forEach((b) => {
      if (b.status === 'Completed') {
        const entry = counts.get(b.mentorId);
        if (entry) {
          entry.completed += 1;
          entry.earned += b.credits;
        }
      }
    });
    return Array.from(counts.values()).sort(
      (a, b) => b.completed - a.completed || b.earned - a.earned
    );
  }, [state.members, state.bookings]);

  const filteredOffers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matched = state.offers.filter((offer) => {
      if (categoryFilter !== 'All' && offer.category !== categoryFilter) return false;
      if (levelFilter !== 'All' && offer.level !== levelFilter) return false;
      if (query) {
        const titleMatch = offer.title.toLowerCase().includes(query);
        const mentorMatch = offer.mentorName.toLowerCase().includes(query);
        if (!titleMatch && !mentorMatch) return false;
      }
      return true;
    });

    return matched.slice().sort((a, b) => {
      if (sortBy === 'cost-asc') return a.creditCost - b.creditCost;
      if (sortBy === 'cost-desc') return b.creditCost - a.creditCost;
      if (sortBy === 'rating-desc') {
        return getOfferAverageRating(b).average - getOfferAverageRating(a).average;
      }
      const aOpen = getOpenSlotsCount(a, nowMs) > 0 ? 1 : 0;
      const bOpen = getOpenSlotsCount(b, nowMs) > 0 ? 1 : 0;
      return bOpen - aOpen;
    });
  }, [state.offers, searchQuery, categoryFilter, levelFilter, sortBy, nowMs]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    categoryFilter !== 'All' ||
    levelFilter !== 'All' ||
    sortBy !== 'default';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171A2B] dark:text-white">
            Discover Your Next Skill
          </h1>
          <p className="mt-1 text-sm text-[#747B8C] dark:text-slate-400">
            Learn from your peers. Grow together.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowLeaderboard((v) => !v)}
          className={`h-10 px-4 text-sm font-semibold rounded-xl border transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto ${
            showLeaderboard
              ? 'border-[#635BFF] bg-[#F0EEFF] text-[#635BFF] dark:bg-[#635BFF]/20 dark:text-[#A5A0FF]'
              : 'border-[#E8EAF0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#171A2B] dark:text-slate-200 hover:bg-[#F7F8FC] dark:hover:bg-slate-800'
          }`}
        >
          <Award className="w-4 h-4" />
          Top Mentors
        </button>
      </div>

      {/* Top Mentors Drawer */}
      {showLeaderboard && (
        <div className="bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-sm font-bold text-[#171A2B] dark:text-white">
              Top Mentors by Completed Sessions
            </h2>
            <span className="text-xs text-[#747B8C] dark:text-slate-400">
              Credits earned only upon session completion
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {mentorLeaderboard.map((item, idx) => (
              <div
                key={item.member.id}
                className="p-3.5 rounded-xl border border-[#E8EAF0] dark:border-slate-800 bg-[#F7F8FC] dark:bg-slate-800/50"
              >
                <div className="flex items-center justify-between text-xs text-[#747B8C] dark:text-slate-400">
                  <span className="font-mono font-bold text-[#635BFF] dark:text-[#A5A0FF]">
                    #{idx + 1}
                  </span>
                  <span className="font-mono tabular-nums">{item.earned} cr earned</span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#171A2B] dark:text-white truncate">
                  {item.member.name}
                </p>
                <p className="mt-0.5 text-xs text-[#747B8C] dark:text-slate-400 tabular-nums">
                  {item.completed} completed {item.completed === 1 ? 'session' : 'sessions'}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Visual Category Navigation Chips */}
      <div
        aria-label="Category filter chips"
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        {CATEGORY_CHIPS.map((chip) => {
          const Icon = chip.icon;
          const isSelected = categoryFilter === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => setCategoryFilter(chip.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                isSelected
                  ? 'bg-[#635BFF] border-[#635BFF] text-white shadow-xs shadow-[#635BFF]/20'
                  : 'bg-white dark:bg-slate-900 border-[#E8EAF0] dark:border-slate-800 text-[#747B8C] dark:text-slate-300 hover:border-[#635BFF]/40 hover:text-[#171A2B] dark:hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{chip.label}</span>
            </button>
          );
        })}
      </div>

      {/* Search & Filter Bar */}
      <section
        aria-label="Marketplace filters"
        className="bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-3"
      >
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
          <div className="relative flex-1">
            <Search className="w-4.5 h-4.5 text-[#747B8C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <label htmlFor="marketplace-search-input" className="sr-only">
              Search by skill title or mentor name
            </label>
            <input
              id="marketplace-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by skill title or mentor name..."
              className="w-full h-11 pl-10 pr-4 text-sm rounded-xl border border-[#E8EAF0] dark:border-slate-700 bg-[#F7F8FC] dark:bg-slate-800/70 text-[#171A2B] dark:text-white placeholder:text-[#747B8C] focus:outline-none focus:border-[#635BFF] focus:bg-white dark:focus:bg-slate-900 transition-colors"
            />
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
            <div>
              <label htmlFor="mp-category" className="sr-only">
                Category filter
              </label>
              <select
                id="mp-category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'All' | SkillCategory)}
                className="h-11 px-3.5 text-sm rounded-xl border border-[#E8EAF0] dark:border-slate-700 bg-[#F7F8FC] dark:bg-slate-800/70 text-[#171A2B] dark:text-slate-100 cursor-pointer"
              >
                {CATEGORY_CHIPS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.id === 'All' ? 'All Categories' : c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="mp-level" className="sr-only">
                Level filter
              </label>
              <select
                id="mp-level"
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value as 'All' | SkillLevel)}
                className="h-11 px-3.5 text-sm rounded-xl border border-[#E8EAF0] dark:border-slate-700 bg-[#F7F8FC] dark:bg-slate-800/70 text-[#171A2B] dark:text-slate-100 cursor-pointer"
              >
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l === 'All' ? 'All Levels' : l}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <ArrowUpDown className="w-4 h-4 text-[#747B8C] hidden sm:block" />
              <label htmlFor="mp-sort" className="sr-only">
                Sort offers
              </label>
              <select
                id="mp-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-11 px-3.5 text-sm rounded-xl border border-[#E8EAF0] dark:border-slate-700 bg-[#F7F8FC] dark:bg-slate-800/70 text-[#171A2B] dark:text-slate-100 cursor-pointer"
              >
                <option value="default">Sort: Availability</option>
                <option value="cost-asc">Credit Cost: Low to High</option>
                <option value="cost-desc">Credit Cost: High to Low</option>
                <option value="rating-desc">Rating: Highest First</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-[#747B8C] dark:text-slate-400 pt-1">
          <span>
            Showing{' '}
            <strong className="font-mono text-[#171A2B] dark:text-white">
              {filteredOffers.length}
            </strong>{' '}
            of <span className="font-mono">{state.offers.length}</span> skill offers
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                setCategoryFilter('All');
                setLevelFilter('All');
                setSortBy('default');
              }}
              className="font-semibold text-[#635BFF] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      </section>

      {/* 3-Column Skill Cards Grid */}
      {filteredOffers.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl p-12 text-center shadow-xs">
          <p className="text-base font-bold text-[#171A2B] dark:text-white">
            No matching skill offers found
          </p>
          <p className="mt-1 text-sm text-[#747B8C] dark:text-slate-400">
            Try searching a different skill or clearing your category and level filters.
          </p>
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              setCategoryFilter('All');
              setLevelFilter('All');
              setSortBy('default');
            }}
            className="mt-4 px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#635BFF] text-white hover:bg-[#5249F5] cursor-pointer"
          >
            Show All Offers
          </button>
        </div>
      ) : (
        <section
          aria-label="Skill offers grid"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
        >
          {filteredOffers.map((offer) => {
            const openSlots = getOpenSlotsCount(offer, nowMs);
            const isFullyBooked = openSlots === 0;
            const isOwnOffer = offer.mentorId === activeMember.id;
            const { average, count } = getOfferAverageRating(offer);

            return (
              <article
                key={offer.id}
                className="group bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  {/* 4:3 Skill Thumbnail */}
                  <div className="relative aspect-4/3 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <SkillThumbnail
                      category={offer.category}
                      title={offer.title}
                      className="group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>

                  {/* Card Body */}
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-medium flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#F0EEFF] dark:bg-[#635BFF]/20 text-[#635BFF] dark:text-[#A5A0FF]">
                          {offer.category}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#F7F8FC] dark:bg-slate-800 text-[#747B8C] dark:text-slate-300 border border-[#E8EAF0] dark:border-slate-700">
                          {offer.level}
                        </span>
                      </div>

                      <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#171A2B] dark:text-slate-200 tabular-nums shrink-0">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        {count > 0 ? `${average.toFixed(1)} (${count})` : 'New'}
                      </span>
                    </div>

                    <h3 className="mt-3 text-lg font-bold text-[#171A2B] dark:text-white leading-snug">
                      {offer.title}
                    </h3>

                    <p className="mt-1.5 text-sm text-[#747B8C] dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {offer.description}
                    </p>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-lg border text-[11px] font-bold flex items-center justify-center shrink-0 ${getAvatarTone(
                            offer.mentorId
                          )}`}
                        >
                          {getMemberInitials(offer.mentorName)}
                        </span>
                        <span className="text-xs font-medium text-[#171A2B] dark:text-slate-200 truncate">
                          {offer.mentorName}
                          {isOwnOffer && (
                            <span className="ml-1 text-[#635BFF] dark:text-[#A5A0FF]">
                              (You)
                            </span>
                          )}
                        </span>
                      </div>

                      <span className="inline-flex items-center gap-1 text-xs font-mono text-[#747B8C] dark:text-slate-400 tabular-nums shrink-0">
                        <Clock className="w-3.5 h-3.5" />
                        {offer.duration} min
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="px-5 py-4 border-t border-[#E8EAF0] dark:border-slate-800 bg-[#F7F8FC]/60 dark:bg-slate-900/60 flex items-center justify-between gap-3">
                  <div>
                    <span className="block text-base font-bold font-mono text-[#171A2B] dark:text-white tabular-nums">
                      {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
                    </span>
                    {isFullyBooked ? (
                      <span className="mt-0.5 inline-flex items-center px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/50 text-[#E5484D] dark:text-rose-400 text-[11px] font-semibold">
                        Fully Booked
                      </span>
                    ) : (
                      <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-[#16A36A] tabular-nums">
                        <Calendar className="w-3.5 h-3.5" />
                        {openSlots} open {openSlots === 1 ? 'slot' : 'slots'}
                      </span>
                    )}
                  </div>

                  {isFullyBooked ? (
                    <button
                      type="button"
                      disabled
                      aria-disabled="true"
                      className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 text-[#747B8C] cursor-not-allowed whitespace-nowrap shrink-0"
                    >
                      Fully Booked
                    </button>
                  ) : isOwnOffer ? (
                    <button
                      type="button"
                      onClick={() => onAttemptOwnOffer(offer)}
                      className="px-4 py-2 text-xs font-semibold rounded-xl border border-[#E8EAF0] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#171A2B] dark:text-slate-200 hover:bg-[#F7F8FC] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Your Offer
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectOffer(offer)}
                      className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#635BFF] text-white hover:bg-[#5249F5] shadow-xs shadow-[#635BFF]/20 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Book Session
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
