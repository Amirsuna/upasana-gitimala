import React, {useState} from 'react';
import {Download, PlusSquare, Share, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        aria-label="Install Upasana Gitimala app"
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#263B59] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D2E47] whitespace-nowrap shrink-0 dark:bg-[#DFC387] dark:text-[#121316] dark:hover:bg-[#E7CFA0]"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Install App</span>
        <span className="sm:hidden">Install</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowIOSGuide(true)}
        aria-label={isIOS ? 'How to install on iPhone or iPad' : 'Install app instructions'}
        title="Install app"
        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#263B59] transition-colors hover:bg-[#EFECE6] whitespace-nowrap shrink-0 sm:min-h-[40px] sm:border sm:border-[#D8D2C6] sm:bg-white dark:text-[#DFC387] dark:hover:bg-[#23262E] sm:dark:border-[#343946] sm:dark:bg-[#1A1C21]"
      >
        <Download className="h-[18px] w-[18px] sm:h-3.5 sm:w-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Install</span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 backdrop-blur-[2px] sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#E2DDD3] bg-[#F7F6F2] p-6 shadow-xl dark:border-[#2C303A] dark:bg-[#1A1C21]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="/apple-touch-icon.png"
                  alt="Upasana Gitimala icon"
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 rounded-xl border border-[#E2DDD3] dark:border-[#2C303A]"
                />
                <div>
                  <h2
                    id="install-guide-title"
                    className="text-base font-semibold text-[#1E2430] dark:text-[#ECEAE4]"
                  >
                    Add to Home Screen
                  </h2>
                  <p className="text-xs text-[#6C7380] dark:text-[#8F8B82]">
                    Offline songbook on your phone
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Close install guide"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#535A67] transition-colors hover:bg-[#EFECE6] dark:text-[#B7B3AA] dark:hover:bg-[#23262E]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm text-[#39414E] dark:text-[#D5D1C8]">
              <div className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#263B59]/10 text-[#263B59] dark:bg-[#DFC387]/15 dark:text-[#DFC387]">
                  <Share className="h-4 w-4" aria-hidden="true" />
                </span>
                <p className="leading-relaxed">
                  1. Open this page in <strong>Safari</strong> (iPhone/iPad) and tap the{' '}
                  <strong>Share</strong> button.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#263B59]/10 text-[#263B59] dark:bg-[#DFC387]/15 dark:text-[#DFC387]">
                  <PlusSquare className="h-4 w-4" aria-hidden="true" />
                </span>
                <p className="leading-relaxed">
                  2. Scroll down and tap <strong>Add to Home Screen</strong>, then tap{' '}
                  <strong>Add</strong>.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-6 flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#263B59] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D2E47] dark:bg-[#DFC387] dark:text-[#121316] dark:hover:bg-[#E7CFA0]"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
