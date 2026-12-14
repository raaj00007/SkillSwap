export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SkillCategory =
  | 'Programming'
  | 'Web Development'
  | 'Design'
  | 'Languages'
  | 'Business'
  | 'Photography'
  | 'Music'
  | 'Academics';

export type SessionDuration = 30 | 60;

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export type LedgerEntryType = 'booking' | 'refund' | 'earning';

export type NavTab =
  | 'overview'
  | 'marketplace'
  | 'wallet'
  | 'sessions'
  | 'mentor'
  | 'settings';

export type SortOption = 'default' | 'cost-asc' | 'cost-desc' | 'rating-desc';

export interface Member {
  id: string;
  name: string;
  major: string;
  startingCredits: number;
}

export interface TimeSlot {
  id: string;
  offerId: string;
  startTime: string; // ISO string
  endTime: string;   // ISO string
  bookedByBookingId: string | null;
}

export interface SkillOffer {
  id: string;
  mentorId: string;
  mentorName: string;
  title: string;
  description: string;
  category: SkillCategory;
  level: SkillLevel;
  duration: SessionDuration;
  creditCost: number;
  baseRatingSum: number;
  baseRatingCount: number;
  slots: TimeSlot[];
}

export interface Booking {
  id: string;
  offerId: string;
  slotId: string;
  learnerId: string;
  learnerName: string;
  mentorId: string;
  mentorName: string;
  skillTitle: string;
  category: SkillCategory;
  duration: SessionDuration;
  startTime: string;
  endTime: string;
  credits: number;
  status: BookingStatus;
  createdAt: string;
  cancelledAt?: string;
  refundAmount?: number;
  completedAt?: string;
  rating: number | null;
}

export interface LedgerEntry {
  id: string;
  memberId: string;
  type: LedgerEntryType;
  amount: number; // positive for refund/earning, negative for booking
  date: string;
  sessionId: string;
  skillTitle: string;
  note: string;
}

export interface SkillSwapState {
  members: Member[];
  offers: SkillOffer[];
  bookings: Booking[];
  ledger: LedgerEntry[];
  activeMemberId: string;
  enteredApp: boolean;
  nextBookingSeq: number;
  nextOfferSeq: number;
  nextLedgerSeq: number;
  rollNumber: string;
}

export interface ActionResult<T = void> {
  ok: boolean;
  state: SkillSwapState;
  message: string;
  data?: T;
}
