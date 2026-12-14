import { X, AlertTriangle, Clock } from 'lucide-react';
import { Booking } from '../types/skillswap';
import { previewCancellationRefund } from '../engine/skillSwapEngine';
import { formatDateTimeRange } from '../utils/formatters';

interface CancelSessionModalProps {
  booking: Booking;
  onClose: () => void;
  onConfirmCancel: (bookingId: string) => void;
}

export function CancelSessionModal({
  booking,
  onClose,
  onConfirmCancel,
}: CancelSessionModalProps) {
  const { refundAmount, isFullRefund } = previewCancellationRefund(booking, Date.now());

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-modal-title"
    >
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-[#E8EAF0] dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <AlertTriangle className="w-4.5 h-4.5" />
            </div>
            <h2
              id="cancel-modal-title"
              className="text-lg font-bold text-[#171A2B] dark:text-white"
            >
              Cancel Session
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cancellation modal"
            className="p-2 rounded-xl text-[#777E90] hover:text-[#171A2B] hover:bg-[#F8F9FC] dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <p className="text-xs font-mono font-semibold text-[#635BFF] dark:text-[#A5A0FF]">
              {booking.id}
            </p>
            <h3 className="mt-0.5 text-base font-bold text-[#171A2B] dark:text-white">
              {booking.skillTitle}
            </h3>
            <p className="mt-1 text-xs text-[#777E90] dark:text-slate-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {formatDateTimeRange(booking.startTime, booking.endTime)}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8F9FC] dark:bg-slate-800/60 border border-[#E8EAF0] dark:border-slate-700 space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#777E90] dark:text-slate-400">Original Cost</span>
              <span className="font-mono font-semibold text-[#171A2B] dark:text-white tabular-nums">
                {booking.credits} {booking.credits === 1 ? 'credit' : 'credits'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#777E90] dark:text-slate-400">2-Hour Rule</span>
              <span
                className={`text-xs font-semibold ${
                  isFullRefund ? 'text-[#16A36A]' : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {isFullRefund ? '≥ 2h before start (100%)' : '< 2h before start (50% floored)'}
              </span>
            </div>
            <div className="pt-2 border-t border-[#E8EAF0] dark:border-slate-700 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#171A2B] dark:text-slate-200">
                Refund to Wallet
              </span>
              <span className="font-mono font-bold text-[#16A36A] tabular-nums">
                +{refundAmount} {refundAmount === 1 ? 'credit' : 'credits'}
              </span>
            </div>
          </div>

          <p className="text-xs text-[#777E90] dark:text-slate-400 leading-relaxed">
            Cancelling immediately returns the refund amount to your ledger and reopens this time slot for other students.
          </p>

          <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2.5 text-sm font-medium rounded-xl border border-[#E8EAF0] dark:border-slate-700 text-[#171A2B] dark:text-slate-200 hover:bg-[#F8F9FC] dark:hover:bg-slate-800 cursor-pointer"
            >
              Keep Session
            </button>
            <button
              type="button"
              onClick={() => {
                onConfirmCancel(booking.id);
                onClose();
              }}
              className="w-full sm:w-auto px-5 py-2.5 text-sm font-semibold rounded-xl bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
            >
              Confirm Cancellation
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
