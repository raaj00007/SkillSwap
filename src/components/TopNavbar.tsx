import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Bell,
  Wallet,
  Menu,
  ChevronDown,
  Check,
  ArrowDownLeft,
  ArrowUpRight,
  RotateCcw,
} from 'lucide-react';
import { LedgerEntry, Member, NavTab } from '../types/skillswap';
import { formatShortDateTime } from '../utils/formatters';
import { MemberAvatar } from './MemberAvatar';

interface TopNavbarProps {
  activeTab: NavTab;
  onChangeTab: (tab: NavTab) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  members: Member[];
  activeMember: Member;
  rollNumber: string;
  onSelectMember: (memberId: string) => void;
  getBalance: (memberId: string) => number;
  recentEntries: LedgerEntry[];
  onOpenMobileMenu: () => void;
}

const TAB_TITLES: Record<NavTab, string> = {
  overview: 'Overview',
  marketplace: 'Home',
  sessions: 'My Sessions',
  wallet: 'Credit Wallet',
  mentor: 'Mentor Desk',
  settings: 'Settings',
};

export function TopNavbar({
  activeTab,
  onChangeTab,
  searchQuery,
  onSearchChange,
  members,
  activeMember,
  rollNumber,
  onSelectMember,
  getBalance,
  recentEntries,
  onOpenMobileMenu,
}: TopNavbarProps) {
  const [showNotifs, setShowNotifs] = useState(false);
  const [showMemberMenu, setShowMemberMenu] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const memberRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifs(false);
      }
      if (memberRef.current && !memberRef.current.contains(e.target as Node)) {
        setShowMemberMenu(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowNotifs(false);
        setShowMemberMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const balance = getBalance(activeMember.id);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab !== 'marketplace') {
      onChangeTab('marketplace');
    }
  };

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-[#E8EAF0] dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      {/* Left: Mobile Menu + Breadcrumb & Page Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="md:hidden p-2 -ml-2 rounded-xl text-[#777E90] hover:text-[#171A2B] hover:bg-[#F8F9FC] dark:hover:bg-slate-800 cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#5E6576] dark:text-slate-400">
            <span>SkillSwap</span>
            <span aria-hidden="true">/</span>
            <span className="truncate" aria-current="location">{TAB_TITLES[activeTab]}</span>
          </nav>
          <h2 className="text-base sm:text-lg font-bold text-[#171A2B] dark:text-white leading-tight truncate">
            {TAB_TITLES[activeTab]}
          </h2>
        </div>
      </div>

      {/* Right: Search, Notification Bell, Credit Indicator, Avatar Dropdown */}
      <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="hidden lg:block relative w-64">
          <Search className="w-4 h-4 text-[#777E90] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <label htmlFor="top-global-search" className="sr-only">
            Search skills or mentors
          </label>
          <input
            id="top-global-search"
            type="text"
            value={searchQuery}
            onChange={(e) => {
              onSearchChange(e.target.value);
              if (activeTab !== 'marketplace' && e.target.value.trim().length > 0) {
                onChangeTab('marketplace');
              }
            }}
            placeholder="Search skills or mentors..."
            className="w-full h-9.5 pl-9 pr-3 text-sm rounded-xl border border-[#E8EAF0] dark:border-slate-700 bg-[#F8F9FC] dark:bg-slate-800/80 text-[#171A2B] dark:text-slate-100 placeholder:text-[#777E90] focus:outline-none focus:border-[#635BFF] focus:bg-white dark:focus:bg-slate-900 transition-colors"
          />
        </form>

        {/* Notifications Popover */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setShowMemberMenu(false);
              setShowNotifs((v) => !v);
            }}
            aria-expanded={showNotifs}
            aria-haspopup="dialog"
            aria-label="Recent wallet and session activity"
            className="w-9.5 h-9.5 rounded-xl border border-[#E8EAF0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#5E6576] hover:text-[#171A2B] dark:text-slate-400 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-600 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Bell className="w-4.5 h-4.5" />
          </button>

          {showNotifs && (
            <div
              role="region"
              aria-label="Recent wallet activity"
              className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden z-40"
            >
              <div className="px-4 py-3 border-b border-[#E8EAF0] dark:border-slate-800 flex items-center justify-between">
                <span className="text-sm font-semibold text-[#171A2B] dark:text-white">
                  Recent Activity
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setShowNotifs(false);
                    onChangeTab('wallet');
                  }}
                  className="text-xs font-medium text-[#635BFF] hover:underline cursor-pointer"
                >
                  Open Wallet
                </button>
              </div>
              {recentEntries.length === 0 ? (
                <p className="p-5 text-xs text-center text-[#777E90] dark:text-slate-400">
                  No recent transactions for {activeMember.name} yet.
                </p>
              ) : (
                <div className="divide-y divide-[#E8EAF0] dark:divide-slate-800 max-h-72 overflow-y-auto">
                  {recentEntries.slice(0, 5).map((entry) => (
                    <div key={entry.id} className="p-3.5 flex items-start gap-3">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                          entry.type === 'earning'
                            ? 'bg-emerald-50 text-[#16A36A] dark:bg-emerald-950/50'
                            : entry.type === 'refund'
                            ? 'bg-[#F0EEFF] text-[#635BFF] dark:bg-[#635BFF]/20'
                            : 'bg-rose-50 text-rose-600 dark:bg-rose-950/50'
                        }`}
                      >
                        {entry.type === 'booking' ? (
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        ) : entry.type === 'refund' ? (
                          <RotateCcw className="w-3.5 h-3.5" />
                        ) : (
                          <ArrowDownLeft className="w-3.5 h-3.5" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-[#171A2B] dark:text-slate-100 truncate">
                          {entry.skillTitle}
                        </p>
                        <p className="text-[11px] text-[#777E90] dark:text-slate-400 truncate">
                          {entry.note}
                        </p>
                        <p className="text-[10px] font-mono text-[#777E90] mt-0.5">
                          {formatShortDateTime(entry.date)}
                        </p>
                      </div>
                      <span
                        className={`text-xs font-mono font-semibold tabular-nums shrink-0 ${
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
            </div>
          )}
        </div>

        {/* Roll Number Indicator near Wallet */}
        <div
          aria-label={`Student Roll Number ${rollNumber}`}
          title="Student Roll Number"
          className="h-9.5 px-2.5 sm:px-3 rounded-xl border border-[#E8EAF0] dark:border-slate-700 bg-[#F7F8FC] dark:bg-slate-800/80 flex items-center gap-1.5 text-xs whitespace-nowrap shrink-0"
        >
          <span className="hidden sm:inline font-medium text-[#5E6576] dark:text-slate-400">
            Roll No:
          </span>
          <span className="font-mono font-bold text-[#171A2B] dark:text-white">
            {rollNumber}
          </span>
        </div>

        {/* Credit Balance Indicator */}
        <button
          type="button"
          onClick={() => onChangeTab('wallet')}
          title="View Credit Wallet"
          className="h-9.5 px-3 rounded-xl bg-[#F0EEFF] dark:bg-[#635BFF]/20 border border-[#635BFF]/20 text-[#635BFF] dark:text-[#A5A0FF] flex items-center gap-2 text-xs sm:text-sm font-semibold cursor-pointer hover:bg-[#E7E3FF] dark:hover:bg-[#635BFF]/30 transition-colors whitespace-nowrap shrink-0 tabular-nums"
        >
          <Wallet className="w-4 h-4 shrink-0" />
          <span className="font-mono">{balance}</span>
          <span className="hidden sm:inline font-medium">Credits</span>
        </button>

        {/* User Avatar & Demo Member Switcher Dropdown */}
        <div className="relative" ref={memberRef}>
          <button
            type="button"
            onClick={() => {
              setShowNotifs(false);
              setShowMemberMenu((v) => !v);
            }}
            aria-expanded={showMemberMenu}
            aria-haspopup="menu"
            aria-label={`Switch demo member (currently ${activeMember.name})`}
            className="h-9.5 pl-1.5 pr-2.5 rounded-xl border border-[#E8EAF0] dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-600 flex items-center gap-2.5 cursor-pointer transition-colors"
          >
            <MemberAvatar memberId={activeMember.id} name={activeMember.name} size="sm" />
            <span className="hidden sm:inline text-sm font-medium text-[#171A2B] dark:text-slate-100 whitespace-nowrap">
              {activeMember.name.split(' ')[0]}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-[#5E6576]" />
          </button>

          {showMemberMenu && (
            <div
              role="menu"
              aria-label="Demo member accounts"
              className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden z-40"
            >
              <div className="px-4 py-3 border-b border-[#E8EAF0] dark:border-slate-800">
                <p className="text-xs font-medium text-[#5E6576] dark:text-slate-400">
                  Switch Demo Member
                </p>
                <p className="text-[11px] text-[#5E6576] dark:text-slate-400 mt-0.5">
                  Test learner and mentor flows instantly
                </p>
              </div>
              <div className="p-1.5 space-y-0.5">
                {members.map((member) => {
                  const isSelected = member.id === activeMember.id;
                  const memberBal = getBalance(member.id);
                  return (
                    <button
                      key={member.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={isSelected}
                      onClick={() => {
                        onSelectMember(member.id);
                        setShowMemberMenu(false);
                      }}
                      className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#F0EEFF] dark:bg-[#635BFF]/20'
                          : 'hover:bg-[#F8F9FC] dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <MemberAvatar memberId={member.id} name={member.name} size="sm" className="w-8 h-8" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#171A2B] dark:text-white truncate">
                            {member.name}
                          </p>
                          <p className="text-[11px] text-[#777E90] dark:text-slate-400 truncate">
                            {member.major}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-mono font-semibold text-[#171A2B] dark:text-slate-200 tabular-nums">
                          {memberBal} cr
                        </span>
                        {isSelected && (
                          <Check className="w-4 h-4 text-[#635BFF] dark:text-[#A5A0FF]" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
