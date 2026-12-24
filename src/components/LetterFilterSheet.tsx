import React from 'react';
import {X} from 'lucide-react';
import type {LanguageConfig} from '../types/song';
import type {LetterBucket} from '../utils/songbook';

interface LetterFilterSheetProps {
  isOpen: boolean;
  language: LanguageConfig;
  buckets: LetterBucket[];
  totalSongs: number;
  selectedLetter: string | null;
  onSelectLetter: (letter: string | null) => void;
  onClose: () => void;
}

export const LetterFilterSheet: React.FC<LetterFilterSheetProps> = ({
  isOpen,
  language,
  buckets,
  totalSongs,
  selectedLetter,
  onSelectLetter,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[1px] md:items-center md:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="letter-filter-heading"
      onClick={onClose}
    >
      <div
        className="flex max-h-[78vh] w-full max-w-lg flex-col rounded-t-[28px] bg-[#F5F7FA] shadow-2xl md:rounded-[28px] dark:bg-[#181C24]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3.5 pb-1 md:hidden" aria-hidden="true">
          <div className="h-1 w-10 rounded-full bg-[#5D6977] dark:bg-[#5E6776]" />
        </div>

        {/* Sheet Header */}
        <div className="px-6 pt-3 pb-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                id="letter-filter-heading"
                className="font-english text-[22px] font-medium text-[#1D2430] dark:text-[#EEF1F6]"
              >
                Filter by letter{' '}
                <span className="mx-0.5 text-[#5D6977] dark:text-[#8E97A8]">·</span>{' '}
                <span className={`${language.scriptClass} text-[21px]`}>
                  {language.shortLabel}
                </span>
              </h2>
              <p className="mt-2 inline-flex rounded-full bg-[#D9E6F2] px-3.5 py-1 text-xs font-medium text-[#2A3B4C] tabular-nums dark:bg-[#233242] dark:text-[#C9DAEA]">
                {totalSongs} {totalSongs === 1 ? 'song' : 'songs'}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close letter filter"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#1D2430] transition-colors hover:bg-[#E4E9F0] dark:text-[#EEF1F6] dark:hover:bg-[#262C38]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 4-column letter tiles grid */}
        <div className="overflow-y-auto px-6 pb-8 pt-1 pb-safe">
          <div className="grid grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => {
                onSelectLetter(null);
                onClose();
              }}
              aria-pressed={selectedLetter === null}
              className={`flex min-h-[72px] flex-col items-center justify-center rounded-2xl border px-2 py-3 transition-colors ${
                selectedLetter === null
                  ? 'border-[#440439] bg-[#440439] text-white shadow-sm dark:border-[#DFB5DE] dark:bg-[#5E1A54] dark:text-white'
                  : 'border-[#DCE3EC] bg-[#EEF2F7] text-[#1D2430] hover:bg-[#E2E8F0] dark:border-[#2C3341] dark:bg-[#212631] dark:text-[#EEF1F6] dark:hover:bg-[#29303E]'
              }`}
            >
              <span className="text-base font-medium">All</span>
              <span
                className={`mt-1 text-xs tabular-nums ${
                  selectedLetter === null
                    ? 'text-white/90'
                    : 'text-[#5C6675] dark:text-[#98A2B3]'
                }`}
              >
                {totalSongs}
              </span>
            </button>

            {buckets.map(({letter, count}) => {
              const isSelected = selectedLetter === letter;
              return (
                <button
                  key={letter}
                  type="button"
                  onClick={() => {
                    onSelectLetter(letter);
                    onClose();
                  }}
                  aria-pressed={isSelected}
                  className={`flex min-h-[72px] flex-col items-center justify-center rounded-2xl border px-2 py-3 transition-colors ${
                    isSelected
                      ? 'border-[#440439] bg-[#440439] text-white shadow-sm dark:border-[#DFB5DE] dark:bg-[#5E1A54] dark:text-white'
                      : 'border-[#DCE3EC] bg-[#EEF2F7] text-[#1D2430] hover:bg-[#E2E8F0] dark:border-[#2C3341] dark:bg-[#212631] dark:text-[#EEF1F6] dark:hover:bg-[#29303E]'
                  }`}
                >
                  <span className={`${language.scriptClass} text-xl leading-none font-medium`}>
                    {letter}
                  </span>
                  <span
                    className={`mt-1.5 text-xs tabular-nums ${
                      isSelected
                        ? 'text-white/90'
                        : 'text-[#5C6675] dark:text-[#98A2B3]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
