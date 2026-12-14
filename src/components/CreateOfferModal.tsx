import React, { useState } from 'react';
import { X, Plus, Trash2, AlertCircle } from 'lucide-react';
import {
  SessionDuration,
  SkillCategory,
  SkillLevel,
} from '../types/skillswap';
import { CreateOfferInput } from '../engine/skillSwapEngine';
import { formatDateTimeRange } from '../utils/formatters';

interface CreateOfferModalProps {
  mentorId: string;
  mentorName: string;
  onClose: () => void;
  onCreateOffer: (input: CreateOfferInput) => { ok: boolean; message: string };
}

const CATEGORIES: SkillCategory[] = [
  'Programming',
  'Web Development',
  'Design',
  'Languages',
  'Business',
  'Photography',
  'Music',
  'Academics',
];

const LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

function getDefaultFutureDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

export function CreateOfferModal({
  mentorId,
  mentorName,
  onClose,
  onCreateOffer,
}: CreateOfferModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Programming');
  const [level, setLevel] = useState<SkillLevel>('Beginner');
  const [duration, setDuration] = useState<SessionDuration>(60);
  const [creditCost, setCreditCost] = useState<number>(3);

  const [slotDate, setSlotDate] = useState<string>(getDefaultFutureDate());
  const [slotTime, setSlotTime] = useState<string>('15:00');
  const [slotList, setSlotList] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAddSlot = () => {
    setErrorMsg(null);
    if (!slotDate || !slotTime) {
      setErrorMsg('Choose both a date and start time before adding a slot.');
      return;
    }
    const candidate = new Date(`${slotDate}T${slotTime}:00`);
    if (Number.isNaN(candidate.getTime())) {
      setErrorMsg('Invalid date or time selected.');
      return;
    }
    if (candidate.getTime() <= Date.now()) {
      setErrorMsg('Time slots must be in the future.');
      return;
    }
    const iso = candidate.toISOString();
    if (slotList.includes(iso)) {
      setErrorMsg('That exact slot is already added.');
      return;
    }
    setSlotList((prev) =>
      [...prev, iso].sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = onCreateOffer({
      mentorId,
      title,
      description,
      category,
      level,
      duration,
      creditCost,
      slotStartTimes: slotList,
    });
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-offer-title"
    >
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-[#E8EAF0] dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-5 border-b border-[#E8EAF0] dark:border-slate-800 flex items-center justify-between shrink-0">
          <div>
            <h2
              id="create-offer-title"
              className="text-lg font-bold text-[#171A2B] dark:text-white"
            >
              Create Skill Offer
            </h2>
            <p className="text-xs text-[#777E90] dark:text-slate-400">
              Publishing as {mentorName} · At least 1 future time slot required
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-xl text-[#777E90] hover:text-[#171A2B] hover:bg-[#F8F9FC] dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          <div>
            <label
              htmlFor="modal-offer-title"
              className="block text-xs font-semibold text-[#171A2B] dark:text-slate-200 mb-1.5"
            >
              Skill Title
            </label>
            <input
              id="modal-offer-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setErrorMsg(null);
              }}
              placeholder="e.g. Docker Containers & Compose Basics"
              className="w-full h-10 px-3.5 text-sm rounded-xl border border-[#E8EAF0] dark:border-slate-700 bg-[#F8F9FC] dark:bg-slate-800/70 text-[#171A2B] dark:text-white focus:outline-none focus:border-[#635BFF] focus:bg-white dark:focus:bg-slate-900"
            />
          </div>

          <div>
            <label
              htmlFor="modal-offer-desc"
              className="block text-xs font-semibold text-[#171A2B] dark:text-slate-200 mb-1.5"
            >
              Description (optional)
            </label>
            <textarea
              id="modal-offer-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe what students will learn in this session..."
              className="w-full p-3 text-sm rounded-xl border border-[#E8EAF0] dark:border-slate-700 bg-[#F8F9FC] dark:bg-slate-800/70 text-[#171A2B] dark:text-white focus:outline-none focus:border-[#635BFF] focus:bg-white dark:focus:bg-slate-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="modal-offer-cat"
                className="block text-xs font-semibold text-[#171A2B] dark:text-slate-200 mb-1.5"
              >
                Category
              </label>
              <select
                id="modal-offer-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as SkillCategory)}
                className="w-full h-10 px-3 text-sm rounded-xl border border-[#E8EAF0] dark:border-slate-700 bg-[#F8F9FC] dark:bg-slate-800/70 text-[#171A2B] dark:text-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="modal-offer-lvl"
                className="block text-xs font-semibold text-[#171A2B] dark:text-slate-200 mb-1.5"
              >
                Level
              </label>
              <select
                id="modal-offer-lvl"
                value={level}
                onChange={(e) => setLevel(e.target.value as SkillLevel)}
                className="w-full h-10 px-3 text-sm rounded-xl border border-[#E8EAF0] dark:border-slate-700 bg-[#F8F9FC] dark:bg-slate-800/70 text-[#171A2B] dark:text-white"
              >
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="modal-offer-dur"
                className="block text-xs font-semibold text-[#171A2B] dark:text-slate-200 mb-1.5"
              >
                Duration
              </label>
              <select
                id="modal-offer-dur"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value) as SessionDuration)}
                className="w-full h-10 px-3 text-sm rounded-xl border border-[#E8EAF0] dark:border-slate-700 bg-[#F8F9FC] dark:bg-slate-800/70 text-[#171A2B] dark:text-white"
              >
                <option value={30}>30 minutes</option>
                <option value={60}>60 minutes</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="modal-offer-cr"
                className="block text-xs font-semibold text-[#171A2B] dark:text-slate-200 mb-1.5"
              >
                Credit Cost (1–5)
              </label>
              <select
                id="modal-offer-cr"
                value={creditCost}
                onChange={(e) => setCreditCost(Number(e.target.value))}
                className="w-full h-10 px-3 text-sm rounded-xl border border-[#E8EAF0] dark:border-slate-700 bg-[#F8F9FC] dark:bg-slate-800/70 text-[#171A2B] dark:text-white font-mono"
              >
                {[1, 2, 3, 4, 5].map((c) => (
                  <option key={c} value={c}>
                    {c} {c === 1 ? 'credit' : 'credits'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-2 border-t border-[#E8EAF0] dark:border-slate-800">
            <label className="block text-xs font-semibold text-[#171A2B] dark:text-slate-200 mb-2">
              Available Time Slots
            </label>
            <div className="flex flex-wrap sm:flex-nowrap gap-2">
              <input
                type="date"
                aria-label="Slot date"
                value={slotDate}
                onChange={(e) => setSlotDate(e.target.value)}
                className="flex-1 h-10 px-3 text-sm rounded-xl border border-[#E8EAF0] dark:border-slate-700 bg-[#F8F9FC] dark:bg-slate-800/70 text-[#171A2B] dark:text-white font-mono"
              />
              <input
                type="time"
                aria-label="Slot start time"
                value={slotTime}
                onChange={(e) => setSlotTime(e.target.value)}
                className="w-32 h-10 px-3 text-sm rounded-xl border border-[#E8EAF0] dark:border-slate-700 bg-[#F8F9FC] dark:bg-slate-800/70 text-[#171A2B] dark:text-white font-mono"
              />
              <button
                type="button"
                onClick={handleAddSlot}
                className="h-10 px-3.5 text-sm font-semibold rounded-xl bg-[#F0EEFF] text-[#635BFF] hover:bg-[#E5E1FF] dark:bg-[#635BFF]/20 dark:text-[#A5A0FF] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>

            {slotList.length === 0 ? (
              <p className="mt-2 text-xs text-[#777E90] dark:text-slate-400">
                No time slots added yet.
              </p>
            ) : (
              <ul className="mt-3 space-y-1.5 max-h-32 overflow-y-auto">
                {slotList.map((iso) => {
                  const endIso = new Date(
                    new Date(iso).getTime() + duration * 60_000
                  ).toISOString();
                  return (
                    <li
                      key={iso}
                      className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#F8F9FC] dark:bg-slate-800/70 border border-[#E8EAF0] dark:border-slate-700 text-xs"
                    >
                      <span className="font-mono text-[#171A2B] dark:text-slate-200 tabular-nums">
                        {formatDateTimeRange(iso, endIso)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setSlotList((prev) => prev.filter((item) => item !== iso))
                        }
                        aria-label="Remove slot"
                        className="text-[#777E90] hover:text-rose-600 cursor-pointer p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-800 dark:text-rose-200"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 border-t border-[#E8EAF0] dark:border-slate-800">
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
              Publish Offer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
