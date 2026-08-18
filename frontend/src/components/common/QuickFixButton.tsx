import { Link } from 'react-router-dom';
import { Zap } from 'lucide-react';

interface QuickFixButtonProps {
  className?: string;
  label?: string;
  fullWidthMobile?: boolean;
}

export function QuickFixButton({
  className = '',
  label = 'New Quick Fix (Rapid Service)',
  fullWidthMobile = true,
}: QuickFixButtonProps) {
  return (
    <Link
      to="/tech/quick-fix"
      className={`flex items-center justify-center space-x-2 ${
        fullWidthMobile ? 'w-full sm:w-auto' : ''
      } py-3 sm:py-2.5 px-4 rounded-md font-bold bg-[#df9f4b] hover:bg-[#c98b3c] text-white text-xs transition-all shadow-sm hover:shadow-md active:scale-95 flex-shrink-0 ${className}`}
    >
      <Zap className="h-4 w-4 fill-current text-white flex-shrink-0" />
      <span className="whitespace-nowrap">{label}</span>
    </Link>
  );
}
