import React from 'react';
import {WifiOff} from 'lucide-react';

interface OfflineBannerProps {
  isOnline: boolean;
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({isOnline}) => {
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-center gap-2 border-b border-[#E5CFA3] bg-[#FDF6E7] px-4 py-2 text-xs font-medium text-[#6B4D18] dark:border-[#534222] dark:bg-[#231C11] dark:text-[#E5C98B]"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Offline mode — showing saved songs from your device</span>
    </div>
  );
};
