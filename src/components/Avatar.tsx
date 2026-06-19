
import { initials } from '@/utils/format';
import { User } from 'lucide-react';

interface Props {
  name: string | null;
  isAnonymous?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-12 h-12 text-base',
  lg: 'w-16 h-16 text-xl',
};

export default function Avatar({ name, isAnonymous, size = 'md', className = '' }: Props) {
  const base = `rounded-full flex items-center justify-center font-semibold ${sizeMap[size]} ${className}`;
  if (isAnonymous || !name) {
    return (
      <div className={`${base} bg-cream-200 text-warmgray-500`}>
        <User size={size === 'sm' ? 14 : size === 'md' ? 20 : 28} strokeWidth={1.75} />
      </div>
    );
  }
  return (
    <div className={`${base} bg-gradient-to-br from-brand-300 to-brand-500 text-white`}>
      {initials(name)}
    </div>
  );
}
