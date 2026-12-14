import { getAvatarTone, getMemberInitials } from '../utils/categoryMedia';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg';

interface MemberAvatarProps {
  memberId: string;
  name: string;
  size?: AvatarSize;
  className?: string;
}

const SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: 'w-6 h-6 rounded-lg text-[10px]',
  sm: 'w-7 h-7 rounded-lg text-[11px]',
  md: 'w-9 h-9 rounded-xl text-xs',
  lg: 'w-11 h-11 rounded-xl text-sm',
};

export function MemberAvatar({
  memberId,
  name,
  size = 'md',
  className = '',
}: MemberAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={`border font-bold flex items-center justify-center shrink-0 select-none ${SIZE_CLASSES[size]} ${getAvatarTone(
        memberId
      )} ${className}`}
    >
      {getMemberInitials(name)}
    </span>
  );
}
