import { SkillCategory } from '../types/skillswap';

export const CATEGORY_THUMBNAILS: Partial<Record<SkillCategory, string>> = {
  Programming: '/src/assets/images/skill_programming_thumb_1797238026318.jpg',
  'Web Development': '/src/assets/images/skill_programming_thumb_1797238026318.jpg',
  Design: '/src/assets/images/skill_design_thumb_1797238026777.jpg',
  Languages: '/src/assets/images/skill_languages_thumb_1797238027686.jpg',
  Music: '/src/assets/images/skill_music_thumb_1797238029009.jpg',
  Academics: '/src/assets/images/skill_academics_thumb_1797238030404.jpg',
};

export const CATEGORY_GRADIENTS: Record<SkillCategory, string> = {
  Programming: 'from-indigo-500/15 to-violet-500/15 text-[#635BFF]',
  'Web Development': 'from-violet-500/15 to-indigo-500/15 text-[#635BFF]',
  Design: 'from-purple-500/15 to-fuchsia-500/15 text-purple-700',
  Languages: 'from-emerald-500/15 to-teal-500/15 text-emerald-700',
  Business: 'from-slate-500/15 to-indigo-500/15 text-[#635BFF]',
  Photography: 'from-amber-500/15 to-rose-500/15 text-amber-700',
  Music: 'from-amber-500/15 to-orange-500/15 text-amber-700',
  Academics: 'from-sky-500/15 to-indigo-500/15 text-sky-700',
};

export function getMemberInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const AVATAR_TONES = [
  'bg-[#F0EEFF] text-[#635BFF] border-[#635BFF]/20',
  'bg-emerald-50 text-emerald-700 border-emerald-200',
  'bg-amber-50 text-amber-700 border-amber-200',
  'bg-sky-50 text-sky-700 border-sky-200',
  'bg-rose-50 text-rose-700 border-rose-200',
];

export function getAvatarTone(memberIdOrName: string): string {
  let hash = 0;
  for (let i = 0; i < memberIdOrName.length; i++) {
    hash = (hash * 31 + memberIdOrName.charCodeAt(i)) | 0;
  }
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
}
