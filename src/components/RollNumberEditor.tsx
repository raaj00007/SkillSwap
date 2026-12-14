import React, { useRef, useState } from 'react';
import { Check, Pencil, X } from 'lucide-react';
import { DEFAULT_ROLL_NUMBER, MAX_ROLL_NUMBER_LENGTH } from '../constants/skillswap';
import { sanitizeRollNumber } from '../utils/sanitize';

interface RollNumberEditorProps {
  rollNumber: string;
  onSave: (nextRollNumber: string) => void;
  inputId: string;
}

export function RollNumberEditor({
  rollNumber,
  onSave,
  inputId,
}: RollNumberEditorProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(rollNumber);
  const editButtonRef = useRef<HTMLButtonElement>(null);

  const exitEditing = () => {
    setEditing(false);
    requestAnimationFrame(() => editButtonRef.current?.focus());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeRollNumber(draft, DEFAULT_ROLL_NUMBER);
    onSave(cleaned);
    setDraft(cleaned);
    exitEditing();
  };

  if (editing) {
    return (
      <form
        onSubmit={handleSubmit}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            exitEditing();
          }
        }}
        className="inline-flex items-center gap-2"
      >
        <label htmlFor={inputId} className="sr-only">
          Roll Number
        </label>
        <input
          id={inputId}
          type="text"
          maxLength={MAX_ROLL_NUMBER_LENGTH}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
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
        <button
          type="button"
          onClick={exitEditing}
          aria-label="Cancel editing Roll Number"
          className="p-0.5 text-[#5E6576] hover:text-[#171A2B] dark:text-slate-400 dark:hover:text-white cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </form>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 font-medium text-[#171A2B] dark:text-slate-200">
      <span>Roll No:</span>
      <span className="font-mono font-semibold text-[#635BFF] dark:text-[#A5A0FF]">
        {rollNumber}
      </span>
      <button
        ref={editButtonRef}
        type="button"
        onClick={() => {
          setDraft(rollNumber);
          setEditing(true);
        }}
        aria-label="Edit Roll Number"
        className="p-0.5 text-[#5E6576] hover:text-[#171A2B] dark:text-slate-400 dark:hover:text-white cursor-pointer"
      >
        <Pencil className="w-3.5 h-3.5" />
      </button>
    </span>
  );
}
