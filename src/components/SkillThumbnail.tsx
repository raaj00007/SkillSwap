import { useState } from 'react';
import {
  Code2,
  Globe,
  Palette,
  Languages,
  Briefcase,
  Camera,
  Music,
  BookOpen,
} from 'lucide-react';
import { SkillCategory } from '../types/skillswap';
import { CATEGORY_GRADIENTS, CATEGORY_THUMBNAILS } from '../utils/categoryMedia';

interface SkillThumbnailProps {
  category: SkillCategory;
  title: string;
  className?: string;
}

const CATEGORY_ICONS: Record<SkillCategory, typeof Code2> = {
  Programming: Code2,
  'Web Development': Globe,
  Design: Palette,
  Languages: Languages,
  Business: Briefcase,
  Photography: Camera,
  Music: Music,
  Academics: BookOpen,
};

export function SkillThumbnail({ category, title, className = '' }: SkillThumbnailProps) {
  const [failed, setFailed] = useState(false);
  const src = CATEGORY_THUMBNAILS[category];
  const Icon = CATEGORY_ICONS[category];

  if (failed || !src) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br ${CATEGORY_GRADIENTS[category]} flex flex-col items-center justify-center p-5 relative overflow-hidden ${className}`}
      >
        <div className="w-12 h-12 rounded-2xl bg-white/80 dark:bg-slate-900/70 border border-white/60 dark:border-slate-700 flex items-center justify-center shadow-xs mb-2.5">
          <Icon className="w-6 h-6" />
        </div>
        <span className="text-xs font-semibold tracking-tight text-center">
          {category}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`${title} (${category})`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
