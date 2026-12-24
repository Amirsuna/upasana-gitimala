import React from 'react';
import {PlusSquare, Share, ShieldCheck, Star, X} from 'lucide-react';
import {BrandEmblem} from './BrandEmblem';

export type InfoModalType = 'install' | 'privacy' | 'rating' | null;

interface InfoModalProps {
  type: InfoModalType;
  onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({type, onClose}) => {
  if (!type) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 backdrop-blur-[1px] sm:items-center"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-[24px] bg-white p-6 shadow-2xl dark:bg-[#181C24]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {type === 'install' ? (
              <BrandEmblem size="sm" />
            ) : type === 'privacy' ? (
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F3E0F2] text-[#46063C] dark:bg-[#3D1939] dark:text-[#DFB5DE]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
            ) : (
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F3E0F2] text-[#46063C] dark:bg-[#3D1939] dark:text-[#DFB5DE]">
                <Star className="h-5 w-5" aria-hidden="true" />
              </span>
            )}
            <h2 className="text-base font-semibold text-[#1B2330] dark:text-[#EEF1F6]">
              {type === 'install'
                ? 'Add to Home Screen'
                : type === 'privacy'
                  ? 'Privacy Policy'
                  : 'Rate Upasana Gitimala'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full text-[#5C6675] hover:bg-[#F3F5F8] dark:text-[#9CA6B5] dark:hover:bg-[#232936]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {type === 'install' && (
          <div className="mt-5 space-y-4 text-sm text-[#394554] dark:text-[#CBD3DF]">
            <div className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F3E0F2] text-[#46063C] dark:bg-[#3D1939] dark:text-[#DFB5DE]">
                <Share className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="leading-relaxed">
                1. Open this app in <strong>Safari</strong> on iPhone/iPad and tap the{' '}
                <strong>Share</strong> button.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F3E0F2] text-[#46063C] dark:bg-[#3D1939] dark:text-[#DFB5DE]">
                <PlusSquare className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="leading-relaxed">
                2. Tap <strong>Add to Home Screen</strong>, then confirm <strong>Add</strong> to use
                it offline like a native app.
              </p>
            </div>
          </div>
        )}

        {type === 'privacy' && (
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#425061] dark:text-[#C4CCD8]">
            <p>
              Upasana Gitimala stores songs, favorites, text size, and theme preferences strictly on
              your own device for offline reading.
            </p>
            <p>
              No personal account, tracking cookies, or advertising data are collected or shared
              with third parties.
            </p>
          </div>
        )}

        {type === 'rating' && (
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#425061] dark:text-[#C4CCD8]">
            <p>
              Thank you for worshipping with Upasana Gitimala! If this songbook blesses your
              fellowship, please share it with your church and leave a review on the Play Store
              listing.
            </p>
            <p className="text-xs text-[#667282] dark:text-[#8E97A8]">
              Developer: Br- Amir Suna · Version 2.1 (Code 67)
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-6 flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#46063C] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5E1152] dark:bg-[#DFB5DE] dark:text-[#1B0D1A]"
        >
          Close
        </button>
      </div>
    </div>
  );
};
