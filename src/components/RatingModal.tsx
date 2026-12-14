import React, { useState } from 'react';
import { Star, X } from 'lucide-react';
import { Booking } from '../types/skillswap';

interface RatingModalProps {
  booking: Booking;
  onClose: () => void;
  onSubmitRating: (bookingId: string, rating: number) => void;
}

const RATING_LABELS = [
  '',
  'Needs improvement',
  'Below expectations',
  'Good session',
  'Very helpful',
  'Outstanding mentor!',
];

export function RatingModal({
  booking,
  onClose,
  onSubmitRating,
}: RatingModalProps) {
  const [selected, setSelected] = useState<number>(5);
  const [hovered, setHovered] = useState<number>(0);

  const activeStar = hovered || selected;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitRating(booking.id, selected);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rating-modal-title"
    >
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-[#E8EAF0] dark:border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-mono text-[#635BFF] dark:text-[#A5A0FF]">
              {booking.id}
            </p>
            <h2
              id="rating-modal-title"
              className="text-lg font-bold text-[#171A2B] dark:text-white"
            >
              Rate Your Session
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rating modal"
            className="p-2 rounded-xl text-[#777E90] hover:text-[#171A2B] hover:bg-[#F8F9FC] dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <p className="text-sm font-semibold text-[#171A2B] dark:text-white">
              {booking.skillTitle}
            </p>
            <p className="text-xs text-[#777E90] dark:text-slate-400 mt-0.5">
              Mentor: {booking.mentorName}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#F8F9FC] dark:bg-slate-800/60 border border-[#E8EAF0] dark:border-slate-700 text-center">
            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() => setHovered(star)}
                  onMouseLeave={() => setHovered(0)}
                  onClick={() => setSelected(star)}
                  aria-label={`Select ${star} stars`}
                  className="p-1.5 rounded-xl hover:scale-110 transition-transform cursor-pointer"
                >
                  <Star
                    className={`w-8 h-8 transition-colors ${
                      star <= activeStar
                        ? 'text-amber-500 fill-amber-500'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </button>
              ))}
            </div>
            <p className="mt-3 text-sm font-semibold text-[#171A2B] dark:text-white">
              {activeStar} / 5 — {RATING_LABELS[activeStar]}
            </p>
            <p className="mt-1 text-xs text-[#777E90] dark:text-slate-400">
              Each completed session can be rated once. This updates the mentor&rsquo;s average rating.
            </p>
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2.5 text-sm font-medium rounded-xl border border-[#E8EAF0] dark:border-slate-700 text-[#171A2B] dark:text-slate-200 hover:bg-[#F8F9FC] dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-full sm:w-auto px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#635BFF] text-white hover:bg-[#5249F5] cursor-pointer shadow-sm shadow-[#635BFF]/20"
            >
              Submit Rating
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
