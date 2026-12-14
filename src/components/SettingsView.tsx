import React, { useEffect, useRef, useState } from 'react';
import { Sun, Moon, RotateCcw, Check, ShieldCheck, UserCheck } from 'lucide-react';
import { DEFAULT_ROLL_NUMBER, MAX_ROLL_NUMBER_LENGTH } from '../constants/skillswap';
import { Member, SkillSwapState } from '../types/skillswap';
import { sanitizeRollNumber } from '../utils/sanitize';
import { MemberAvatar } from './MemberAvatar';

interface SettingsViewProps {
  state: SkillSwapState;
  activeMember: Member;
  getBalance: (memberId: string) => number;
  theme: 'light' | 'dark';
  onChangeTheme: (theme: 'light' | 'dark') => void;
  onUpdateRollNumber: (rollNumber: string) => void;
  onSelectMember: (memberId: string) => void;
  onResetDemo: () => void;
}

export function SettingsView({
  state,
  activeMember,
  getBalance,
  theme,
  onChangeTheme,
  onUpdateRollNumber,
  onSelectMember,
  onResetDemo,
}: SettingsViewProps) {
  const [rollDraft, setRollDraft] = useState(state.rollNumber);
  const [savedNotice, setSavedNotice] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setRollDraft(state.rollNumber);
  }, [state.rollNumber]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleSaveRoll = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeRollNumber(rollDraft, DEFAULT_ROLL_NUMBER);
    onUpdateRollNumber(cleaned);
    setRollDraft(cleaned);
    setSavedNotice(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#171A2B] dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-[#777E90] dark:text-slate-400">
          Customize your student roll number, appearance, demo account, and reset sandbox state.
        </p>
      </div>

      {/* Student Roll Number */}
      <section className="bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl p-6 shadow-xs">
        <h2 className="text-base font-bold text-[#171A2B] dark:text-white">
          Student Submission Details
        </h2>
        <p className="mt-1 text-xs text-[#777E90] dark:text-slate-400">
          Displayed prominently on the Overview landing screen and sidebar.
        </p>
        <form onSubmit={handleSaveRoll} className="mt-4 flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label htmlFor="settings-roll" className="sr-only">
              Student Roll Number
            </label>
            <input
              id="settings-roll"
              type="text"
              maxLength={MAX_ROLL_NUMBER_LENGTH}
              value={rollDraft}
              onChange={(e) => setRollDraft(e.target.value)}
              className="w-full h-10 px-3.5 text-sm font-mono rounded-xl border border-[#E8EAF0] dark:border-slate-700 bg-[#F8F9FC] dark:bg-slate-800/70 text-[#171A2B] dark:text-white focus:outline-none focus:border-[#635BFF]"
            />
          </div>
          <button
            type="submit"
            className="h-10 px-5 text-sm font-semibold rounded-xl bg-[#635BFF] text-white hover:bg-[#5249F5] inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            {savedNotice ? (
              <>
                <Check className="w-4 h-4" />
                Saved
              </>
            ) : (
              'Update Roll Number'
            )}
          </button>
        </form>
      </section>

      {/* Appearance */}
      <section className="bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#171A2B] dark:text-white">
            Interface Theme
          </h2>
          <p className="mt-1 text-xs text-[#777E90] dark:text-slate-400">
            Choose between crisp daylight SaaS mode and low-glare dark mode.
          </p>
        </div>

        <div
          role="group"
          aria-label="Interface theme"
          className="flex items-center gap-2 p-1 bg-[#F8F9FC] dark:bg-slate-800 border border-[#E8EAF0] dark:border-slate-700 rounded-xl self-start sm:self-auto"
        >
          <button
            type="button"
            onClick={() => onChangeTheme('light')}
            aria-pressed={theme === 'light'}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer ${
              theme === 'light'
                ? 'bg-white text-[#635BFF] shadow-xs'
                : 'text-[#5E6576] dark:text-slate-300 hover:text-[#171A2B] dark:hover:text-white'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            Light
          </button>
          <button
            type="button"
            onClick={() => onChangeTheme('dark')}
            aria-pressed={theme === 'dark'}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer ${
              theme === 'dark'
                ? 'bg-slate-900 text-[#A5A0FF] shadow-xs'
                : 'text-[#5E6576] hover:text-[#171A2B] dark:hover:text-white'
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            Dark
          </button>
        </div>
      </section>

      {/* Demo Members Quick Switcher */}
      <section className="bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <UserCheck className="w-4.5 h-4.5 text-[#635BFF]" />
          <h2 className="text-base font-bold text-[#171A2B] dark:text-white">
            Demo Member Accounts
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {state.members.map((m) => {
            const isActive = m.id === activeMember.id;
            const bal = getBalance(m.id);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMember(m.id)}
                className={`p-3.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[#635BFF] bg-[#F0EEFF]/60 dark:bg-[#635BFF]/20'
                    : 'border-[#E8EAF0] dark:border-slate-800 hover:bg-[#F8F9FC] dark:hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <MemberAvatar memberId={m.id} name={m.name} size="md" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#171A2B] dark:text-white truncate">
                      {m.name}
                    </p>
                    <p className="text-xs text-[#777E90] dark:text-slate-400 truncate">
                      {m.major}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-[#635BFF] dark:text-[#A5A0FF] shrink-0 tabular-nums">
                  {bal} cr
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Platform Rules & Reset Demo */}
      <section className="bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4.5 h-4.5 text-[#16A36A]" />
          <h2 className="text-base font-bold text-[#171A2B] dark:text-white">
            Platform Rules &amp; Demo Reset
          </h2>
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#777E90] dark:text-slate-400">
          <li>• Every new member starts with 10 time credits.</li>
          <li>• Maximum 3 active learner bookings at any time.</li>
          <li>• 2-hour rule: 100% refund ≥ 2h before start, 50% rounded down &lt; 2h.</li>
          <li>• Mentors earn credits only when a session is marked Completed after start.</li>
        </ul>

        <div className="pt-3 border-t border-[#E8EAF0] dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-[#777E90] dark:text-slate-400">
            Restore initial 14 skill offers, 5 demo members, and starting credit balances.
          </p>
          <button
            type="button"
            onClick={onResetDemo}
            className="px-4 py-2.5 text-xs font-semibold rounded-xl border border-rose-200 dark:border-rose-800/70 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Data
          </button>
        </div>
      </section>
    </div>
  );
}
