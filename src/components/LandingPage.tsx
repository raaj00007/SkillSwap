import React, { useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  Coins,
  Sparkles,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Pencil,
  Check,
  Users,
} from 'lucide-react';
import { Member, SkillSwapState } from '../types/skillswap';
import { getMemberBalance } from '../engine/skillSwapEngine';
import { getAvatarTone, getMemberInitials } from '../utils/categoryMedia';

interface LandingPageProps {
  state: SkillSwapState;
  onEnterWithMember: (memberId: string) => void;
  onUpdateRollNumber: (rollNumber: string) => void;
}

export function LandingPage({
  state,
  onEnterWithMember,
  onUpdateRollNumber,
}: LandingPageProps) {
  const [editingRoll, setEditingRoll] = useState(false);
  const [rollDraft, setRollDraft] = useState(state.rollNumber);

  const handleSaveRoll = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = rollDraft.trim() || 'SOT26-PWIOI';
    onUpdateRollNumber(cleaned);
    setRollDraft(cleaned);
    setEditingRoll(false);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FC] dark:bg-[#0B0E17] text-[#171A2B] dark:text-slate-100">
      {/* Top Bar (3-zone contract) */}
      <header className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm border-b border-[#E8EAF0] dark:border-slate-800 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8.5 h-8.5 rounded-xl bg-[#635BFF] text-white flex items-center justify-center shadow-sm shadow-[#635BFF]/25">
              <ArrowLeftRight className="w-4 h-4" />
            </div>
            <span className="text-lg font-bold tracking-tight text-[#171A2B] dark:text-white whitespace-nowrap">
              SkillSwap
            </span>
          </div>

          {/* Zone 2: Single-line nav links */}
          <nav
            aria-label="Landing navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#747B8C] dark:text-slate-400"
          >
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="hover:text-[#171A2B] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('time-credits')}
              className="hover:text-[#171A2B] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Time Credits
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('demo-members')}
              className="hover:text-[#171A2B] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Demo Members
            </button>
          </nav>

          {/* Zone 3: Single primary CTA */}
          <button
            type="button"
            onClick={() => scrollToSection('demo-members')}
            className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-[#635BFF] text-white hover:bg-[#5249F5] transition-colors shadow-sm shadow-[#635BFF]/20 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Explore SkillSwap
          </button>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 sm:pt-16 sm:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              {/* Tagline & Roll Number */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs sm:text-sm font-medium text-[#747B8C] dark:text-slate-400">
                <span>Teach What You Know. Learn What You Love.</span>
                <span aria-hidden="true">·</span>
                {editingRoll ? (
                  <form onSubmit={handleSaveRoll} className="inline-flex items-center gap-2">
                    <label htmlFor="landing-roll-input" className="sr-only">
                      Roll Number
                    </label>
                    <input
                      id="landing-roll-input"
                      type="text"
                      value={rollDraft}
                      onChange={(e) => setRollDraft(e.target.value)}
                      className="h-7 px-2.5 text-xs font-mono rounded-lg border border-[#635BFF] bg-white dark:bg-slate-800 text-[#171A2B] dark:text-white focus:outline-none"
                      autoFocus
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#635BFF] hover:underline cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Save
                    </button>
                  </form>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[#171A2B] dark:text-white font-semibold">
                    <span>Roll No:</span>
                    <span className="font-mono text-[#635BFF] dark:text-[#A5A0FF]">
                      {state.rollNumber}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setRollDraft(state.rollNumber);
                        setEditingRoll(true);
                      }}
                      aria-label="Edit Roll Number"
                      className="p-0.5 text-[#747B8C] hover:text-[#171A2B] dark:hover:text-white cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </span>
                )}
              </div>

              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#171A2B] dark:text-white leading-[1.12] text-balance">
                Your Skills Are Someone Else&rsquo;s Superpower.
              </h1>

              <p className="text-base sm:text-lg text-[#747B8C] dark:text-slate-400 leading-relaxed max-w-2xl">
                SkillSwap is a peer-to-peer student exchange where every hour you teach earns time credits you can spend learning from fellow students—no money required, every credit reconciled in a transparent ledger.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => scrollToSection('demo-members')}
                  className="px-6 py-3 text-sm font-semibold rounded-xl bg-[#635BFF] text-white hover:bg-[#5249F5] shadow-md shadow-[#635BFF]/20 inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Explore SkillSwap
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('how-it-works')}
                  className="px-6 py-3 text-sm font-semibold rounded-xl border border-[#E8EAF0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#171A2B] dark:text-slate-100 hover:bg-[#F0EEFF]/50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  How It Works
                </button>
              </div>
            </div>

            {/* Right: Clean Platform Summary Card */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl p-6 sm:p-7 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-[#E8EAF0] dark:border-slate-800 pb-4">
                <div>
                  <p className="text-xs font-medium text-[#747B8C] dark:text-slate-400">
                    Student Roll Number
                  </p>
                  <p className="mt-0.5 text-lg font-mono font-bold text-[#635BFF] dark:text-[#A5A0FF]">
                    {state.rollNumber}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-xl bg-[#F0EEFF] dark:bg-[#635BFF]/20 text-xs font-semibold text-[#635BFF] dark:text-[#A5A0FF]">
                  Zero Sign-In Demo
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#F7F8FC] dark:bg-slate-800/60 border border-[#E8EAF0] dark:border-slate-800">
                  <p className="text-xs text-[#747B8C] dark:text-slate-400">Starting Wallet</p>
                  <p className="mt-1 text-2xl font-bold font-mono text-[#171A2B] dark:text-white tabular-nums">
                    10 cr
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#F7F8FC] dark:bg-slate-800/60 border border-[#E8EAF0] dark:border-slate-800">
                  <p className="text-xs text-[#747B8C] dark:text-slate-400">Active Offers</p>
                  <p className="mt-1 text-2xl font-bold font-mono text-[#171A2B] dark:text-white tabular-nums">
                    {state.offers.length}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 text-xs text-[#747B8C] dark:text-slate-400">
                <p className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#16A36A] shrink-0" />
                  14+ peer offers across 8 campus categories
                </p>
                <p className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#16A36A] shrink-0" />
                  Strict slot validation, overlap guard &amp; 2-hour refund rule
                </p>
                <p className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#16A36A] shrink-0" />
                  All sessions and balances persist across page refreshes
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Three Illustrated Steps: How It Works */}
        <section
          id="how-it-works"
          className="border-y border-[#E8EAF0] dark:border-slate-800 bg-white dark:bg-slate-900 py-14 sm:py-16"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#635BFF] dark:text-[#A5A0FF]">
                How It Works
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#171A2B] dark:text-white">
                Three simple steps to trade skills fairly
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="rounded-2xl border border-[#E8EAF0] dark:border-slate-800 bg-[#F7F8FC] dark:bg-slate-800/40 p-6 space-y-4">
                <div className="w-11 h-11 rounded-2xl bg-[#F0EEFF] dark:bg-[#635BFF]/20 text-[#635BFF] dark:text-[#A5A0FF] flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-mono font-semibold text-[#635BFF] dark:text-[#A5A0FF]">
                    01. Share Your Skills
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-[#171A2B] dark:text-white">
                    List 30- or 60-minute sessions
                  </h3>
                  <p className="mt-2 text-sm text-[#747B8C] dark:text-slate-400 leading-relaxed">
                    Publish what you know—from TypeScript and Figma to Spanish or guitar—with open time slots over the next 7 days.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E8EAF0] dark:border-slate-800 bg-[#F7F8FC] dark:bg-slate-800/40 p-6 space-y-4">
                <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-[#16A36A] flex items-center justify-center">
                  <Coins className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-mono font-semibold text-[#16A36A]">
                    02. Earn Time Credits
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-[#171A2B] dark:text-white">
                    Get paid in honest credits
                  </h3>
                  <p className="mt-2 text-sm text-[#747B8C] dark:text-slate-400 leading-relaxed">
                    When a learner completes a session you mentor, credits move directly to your wallet ledger—never before completion.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E8EAF0] dark:border-slate-800 bg-[#F7F8FC] dark:bg-slate-800/40 p-6 space-y-4">
                <div className="w-11 h-11 rounded-2xl bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-mono font-semibold text-sky-600 dark:text-sky-400">
                    03. Learn Something New
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-[#171A2B] dark:text-white">
                    Book peers and grow together
                  </h3>
                  <p className="mt-2 text-sm text-[#747B8C] dark:text-slate-400 leading-relaxed">
                    Spend your credits on 1-on-1 sessions across 8 categories, track your schedule, and rate mentors after learning.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How Time Credits Work */}
        <section
          id="time-credits"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16"
        >
          <div className="bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-3">
                <span className="text-xs font-semibold text-[#635BFF] dark:text-[#A5A0FF]">
                  Time-Credit Integrity
                </span>
                <h2 className="text-2xl font-bold text-[#171A2B] dark:text-white">
                  How time credits keep every exchange fair
                </h2>
                <p className="text-sm text-[#747B8C] dark:text-slate-400 leading-relaxed">
                  Every member starts with 10 credits. Every booking, cancellation refund, and completed mentor earning is recorded in a double-checked ledger that always reconciles.
                </p>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-[#E8EAF0] dark:border-slate-800 bg-[#F7F8FC] dark:bg-slate-800/40">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#171A2B] dark:text-white">
                    <ShieldCheck className="w-4 h-4 text-[#635BFF]" />
                    Booking Protection
                  </div>
                  <p className="mt-1.5 text-xs text-[#747B8C] dark:text-slate-400 leading-relaxed">
                    Blocks insufficient balances, self-booking, taken or past slots, overlapping times, and holding more than 3 active bookings.
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-[#E8EAF0] dark:border-slate-800 bg-[#F7F8FC] dark:bg-slate-800/40">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#171A2B] dark:text-white">
                    <Clock className="w-4 h-4 text-[#16A36A]" />
                    2-Hour Refund Rule
                  </div>
                  <p className="mt-1.5 text-xs text-[#747B8C] dark:text-slate-400 leading-relaxed">
                    Cancel at least 2 hours before start for a 100% refund, or less than 2 hours before for a 50% refund rounded down.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Demo Member Selection */}
        <section
          id="demo-members"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#635BFF] dark:text-[#A5A0FF]">
                <Users className="w-4 h-4" />
                Instant Access · No Sign-In Required
              </div>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[#171A2B] dark:text-white">
                Select a demo member to enter SkillSwap
              </h2>
              <p className="mt-1 text-sm text-[#747B8C] dark:text-slate-400">
                Choose any student profile below to test booking, mentoring, cancellations, and ratings. You can switch members anytime inside the app.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {state.members.map((member: Member) => {
              const balance = getMemberBalance(state, member.id);
              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => onEnterWithMember(member.id)}
                  className="group text-left bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 hover:border-[#635BFF] rounded-2xl p-5 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-4 cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`w-11 h-11 rounded-xl border text-sm font-bold flex items-center justify-center ${getAvatarTone(
                          member.id
                        )}`}
                      >
                        {getMemberInitials(member.name)}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-[#F0EEFF] dark:bg-[#635BFF]/20 text-xs font-mono font-bold text-[#635BFF] dark:text-[#A5A0FF] tabular-nums">
                        {balance} cr
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-bold text-[#171A2B] dark:text-white">
                      {member.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#747B8C] dark:text-slate-400">
                      {member.major}
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#635BFF] dark:text-[#A5A0FF] group-hover:gap-2 transition-all">
                    Enter as {member.name.split(' ')[0]}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E8EAF0] dark:border-slate-800 bg-white dark:bg-slate-900 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#747B8C] dark:text-slate-400">
          <p>
            SkillSwap · Teach What You Know. Learn What You Love. · Roll No:{' '}
            <span className="font-mono font-semibold text-[#171A2B] dark:text-white">
              {state.rollNumber}
            </span>
          </p>
          <p>Peer-to-Peer Time-Credit Exchange Platform</p>
        </div>
      </footer>
    </div>
  );
}
