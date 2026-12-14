import { Download, ArrowDownLeft, ArrowUpRight, RotateCcw, ShieldCheck } from 'lucide-react';
import { Member, SkillSwapState } from '../types/skillswap';
import { getMemberLedger, getWalletSummary } from '../engine/skillSwapEngine';
import { exportLedgerToCsv, formatShortDateTime } from '../utils/formatters';

interface WalletViewProps {
  state: SkillSwapState;
  activeMember: Member;
  onGoToMarketplace: () => void;
}

export function WalletView({
  state,
  activeMember,
  onGoToMarketplace,
}: WalletViewProps) {
  const entries = getMemberLedger(state, activeMember.id);
  const {
    startingCredits,
    ledgerNet,
    balance,
    totalEarned,
    totalSpent,
    totalRefunded,
  } = getWalletSummary(state, activeMember.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#171A2B] dark:text-white">
            Credit Wallet
          </h1>
          <p className="mt-1 text-sm text-[#5E6576] dark:text-slate-400">
            Fintech-grade ledger for {activeMember.name} · Every credit accounted for
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            exportLedgerToCsv(activeMember.name, startingCredits, balance, entries)
          }
          className="px-4 py-2.5 text-sm font-semibold rounded-xl border border-[#E8EAF0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#171A2B] dark:text-slate-200 hover:bg-[#F7F8FC] dark:hover:bg-slate-800 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto shadow-xs"
        >
          <Download className="w-4 h-4 text-[#635BFF]" />
          Export CSV
        </button>
      </div>

      {/* Large Purple Gradient Balance Card */}
      <section className="rounded-2xl bg-gradient-to-br from-[#635BFF] via-[#544AF2] to-[#4338CA] text-white p-6 sm:p-8 shadow-lg shadow-[#635BFF]/20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <span className="text-xs font-medium text-indigo-100">
              Available Credits
            </span>
            <p className="mt-2 text-4xl sm:text-5xl font-bold font-mono tracking-tight tabular-nums">
              {balance}{' '}
              <span className="text-lg font-medium text-indigo-100">
                {balance === 1 ? 'credit' : 'credits'}
              </span>
            </p>
            <div className="mt-4 inline-flex items-center gap-2 text-xs text-indigo-100 bg-white/10 px-3 py-1.5 rounded-xl backdrop-blur-xs">
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              <span className="font-mono tabular-nums">
                {startingCredits} starting{' '}
                {ledgerNet >= 0 ? `+ ${ledgerNet}` : `- ${Math.abs(ledgerNet)}`} net ={' '}
                {balance} credits
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 sm:gap-8 pt-5 lg:pt-0 border-t lg:border-t-0 border-white/15">
            <div>
              <span className="block text-xs text-indigo-100">Total Earned</span>
              <span className="mt-1 block text-2xl font-bold font-mono tabular-nums">
                +{totalEarned}
              </span>
            </div>
            <div>
              <span className="block text-xs text-indigo-100">Total Spent</span>
              <span className="mt-1 block text-2xl font-bold font-mono tabular-nums">
                -{totalSpent}
              </span>
            </div>
            <div>
              <span className="block text-xs text-indigo-100">Refunded</span>
              <span className="mt-1 block text-2xl font-bold font-mono tabular-nums">
                +{totalRefunded}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Transaction History Table */}
      <section className="bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E8EAF0] dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-bold text-[#171A2B] dark:text-white">
            Transaction History
          </h2>
          <span className="text-xs font-mono text-[#5E6576] dark:text-slate-400 tabular-nums">
            {entries.length} {entries.length === 1 ? 'transaction' : 'transactions'}
          </span>
        </div>

        {entries.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-base font-bold text-[#171A2B] dark:text-white">
              No ledger entries yet
            </p>
            <p className="mt-1 text-sm text-[#5E6576] dark:text-slate-400">
              You start with {startingCredits} credits. Book a skill or complete a mentored session to record activity.
            </p>
            <button
              type="button"
              onClick={onGoToMarketplace}
              className="mt-4 px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#635BFF] text-white hover:bg-[#5249F5] cursor-pointer"
            >
              Explore Marketplace
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8EAF0] dark:border-slate-800 bg-[#F7F8FC] dark:bg-slate-800/50 text-xs font-semibold text-[#5E6576] dark:text-slate-400">
                  <th scope="col" className="py-3.5 px-6">Transaction</th>
                  <th scope="col" className="py-3.5 px-4">Type</th>
                  <th scope="col" className="py-3.5 px-4">Date</th>
                  <th scope="col" className="py-3.5 px-4">Session ID</th>
                  <th scope="col" className="py-3.5 px-6 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EAF0] dark:divide-slate-800 text-sm">
                {entries.map((entry) => {
                  const isPositive = entry.amount > 0;
                  const typeLabel =
                    entry.type === 'booking'
                      ? 'Booking'
                      : entry.type === 'refund'
                      ? 'Refund'
                      : 'Earning';
                  return (
                    <tr
                      key={entry.id}
                      className="hover:bg-[#F7F8FC]/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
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
                          <div>
                            <p className="font-semibold text-[#171A2B] dark:text-white">
                              {entry.skillTitle}
                            </p>
                            <p className="text-xs text-[#5E6576] dark:text-slate-400">
                              {entry.note}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-semibold ${
                            entry.type === 'earning'
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                              : entry.type === 'refund'
                              ? 'bg-[#F0EEFF] text-[#635BFF] dark:bg-[#635BFF]/20 dark:text-[#A5A0FF]'
                              : 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                          }`}
                        >
                          {typeLabel}
                        </span>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap font-mono text-xs text-[#5E6576] dark:text-slate-400 tabular-nums">
                        {formatShortDateTime(entry.date)}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap font-mono text-xs font-semibold text-[#635BFF] dark:text-[#A5A0FF]">
                        {entry.sessionId}
                      </td>
                      <td
                        className={`py-4 px-6 text-right whitespace-nowrap font-mono font-bold tabular-nums ${
                          isPositive
                            ? 'text-[#16A36A]'
                            : entry.amount < 0
                            ? 'text-[#E5484D] dark:text-rose-400'
                            : 'text-[#5E6576]'
                        }`}
                      >
                        {entry.amount > 0 ? `+${entry.amount}` : entry.amount} cr
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
