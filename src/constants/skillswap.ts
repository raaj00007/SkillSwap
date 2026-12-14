import { SessionDuration, SkillCategory, SkillLevel } from '../types/skillswap';

export const DEFAULT_ROLL_NUMBER = '2601040061';

export const SKILL_CATEGORIES: readonly SkillCategory[] = [
  'Programming',
  'Web Development',
  'Design',
  'Languages',
  'Business',
  'Photography',
  'Music',
  'Academics',
] as const;

export const SKILL_LEVELS: readonly SkillLevel[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
] as const;

export const SESSION_DURATIONS: readonly SessionDuration[] = [30, 60] as const;

export const CREDIT_COST_RANGE = [1, 2, 3, 4, 5] as const;

export const MAX_OFFER_TITLE_LENGTH = 100;
export const MAX_OFFER_DESCRIPTION_LENGTH = 500;
export const MAX_ROLL_NUMBER_LENGTH = 40;
export const MAX_SLOTS_PER_OFFER = 20;
