import React from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Moon,
  Share2,
  Sun,
} from 'lucide-react';
import type {LanguageConfig, Song, ThemeMode} from '../types/song';
import {MAX_FONT_SIZE, MIN_FONT_SIZE, splitIntoStanzas} from '../utils/songbook';

interface LyricsReaderProps {
  song: Song | null;
  language: LanguageConfig;
  fontSize: number;
  theme: ThemeMode;
  isFavorite: boolean;
  hasPrev: boolean;
  hasNext: boolean;
  isMobileModal: boolean;
  onBack: () => void;
  onDecreaseFont: () => void;
  onIncreaseFont: () => void;
  onToggleTheme: () => void;
  onToggleFavorite: (song: Song) => void;
  onShare: (song: Song) => void;
  onPrev: () => void;
  onNext: () => void;
}

export const LyricsReader: React.FC<LyricsReaderProps> = ({
  song,
  language,
  fontSize,
  theme,
  isFavorite,
  hasPrev,
  hasNext,
  isMobileModal,
  onBack,
  onDecreaseFont,
  onIncreaseFont,
  onToggleTheme,
  onToggleFavorite,
  onShare,
  onPrev,
  onNext,
}) => {
  if (!song) {
    return (
      <div className="flex min-h-[460px] flex-col items-center justify-center rounded-[20px] border border-[#E2E7EE] bg-white px-8 py-16 text-center shadow-xs dark:border-[#2B323F] dark:bg-[#181C24]">
        <BookOpen
          className="h-10 w-10 text-[#46063C] dark:text-[#DFB5DE]"
          strokeWidth={1.6}
          aria-hidden="true"
        />
        <h2 className="mt-4 font-english text-xl font-semibold text-[#1B2330] dark:text-[#EEF1F6]">
          Select a song to read
        </h2>
        <p className="mt-1.5 max-w-sm text-sm text-[#667282] dark:text-[#8E97A8]">
          Choose any hymn from the list to view full lyrics, adjust text size, bookmark, or share.
        </p>
      </div>
    );
  }

  const stanzas = splitIntoStanzas(song.lyrics);
  const metaParts = [song.category, song.author, song.tune].filter(Boolean) as string[];
  const isIndic = language.id !== 'english';

  return (
    <article
      className={`flex flex-col bg-white dark:bg-[#141820] ${
        isMobileModal
          ? 'fixed inset-0 z-50 overflow-y-auto'
          : 'h-full min-h-0 overflow-hidden rounded-[20px] border border-[#E2E7EE] shadow-[0_2px_10px_rgba(25,56,73,0.06)] dark:border-[#2B323F]'
      }`}
      aria-label={`Lyrics for song ${song.number}: ${song.title}`}
    >
      {/* Matching Plum-to-Slate-Teal Reader Header */}
      <div className="sticky top-0 z-10 shadow-sm">
        <div className="bg-upasana-gradient text-white pt-safe">
          <div className="flex h-[58px] items-center justify-between gap-2 px-2.5 sm:px-4">
            <div className="flex min-w-0 items-center gap-1.5">
              {isMobileModal && (
                <button
                  type="button"
                  onClick={onBack}
                  aria-label="Back to song list"
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-white transition-colors hover:bg-white/15"
                >
                  <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                </button>
              )}
              <span className="tabular-nums text-sm font-semibold text-[#F8D8F3]">
                {song.number}.
              </span>
              <span className="text-white/50" aria-hidden="true">
                ·
              </span>
              <span className={`${language.scriptClass} truncate text-sm font-medium text-white/95`}>
                {language.shortLabel}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                onClick={() => onToggleFavorite(song)}
                aria-pressed={isFavorite}
                aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
                title={isFavorite ? 'Saved' : 'Save'}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-white transition-colors hover:bg-white/15"
              >
                <Bookmark
                  className="h-[20px] w-[20px]"
                  fill={isFavorite ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={() => onShare(song)}
                aria-label={`Share ${song.title}`}
                title="Share song"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-white transition-colors hover:bg-white/15"
              >
                <Share2 className="h-[19px] w-[19px]" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-white transition-colors hover:bg-white/15"
              >
                {theme === 'dark' ? (
                  <Sun className="h-[19px] w-[19px]" aria-hidden="true" />
                ) : (
                  <Moon className="h-[19px] w-[19px]" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Font Size Bar */}
        <div className="flex items-center justify-between border-b border-[#E2E7EE] bg-[#F5F7FA] px-4 py-2 dark:border-[#262D3A] dark:bg-[#1A1F29]">
          <span className="text-xs font-medium text-[#5C6675] dark:text-[#98A2B3]">
            Text size
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onDecreaseFont}
              disabled={fontSize <= MIN_FONT_SIZE}
              aria-label="Decrease font size"
              className="inline-flex min-h-[38px] min-w-[44px] items-center justify-center rounded-full border border-[#CFD8E3] bg-white px-2.5 text-sm font-semibold text-[#1B2330] transition-colors hover:bg-[#EDF1F6] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#323A4A] dark:bg-[#232936] dark:text-[#EEF1F6]"
            >
              A-
            </button>
            <span
              data-testid="reader-font-size"
              className="tabular-nums w-11 text-center text-xs font-medium text-[#4D596A] dark:text-[#B9C1CE]"
            >
              {fontSize}px
            </span>
            <button
              type="button"
              onClick={onIncreaseFont}
              disabled={fontSize >= MAX_FONT_SIZE}
              aria-label="Increase font size"
              className="inline-flex min-h-[38px] min-w-[44px] items-center justify-center rounded-full border border-[#CFD8E3] bg-white px-2.5 text-sm font-semibold text-[#1B2330] transition-colors hover:bg-[#EDF1F6] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#323A4A] dark:bg-[#232936] dark:text-[#EEF1F6]"
            >
              A+
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable Lyrics Body */}
      <div
        className={`mx-auto w-full max-w-2xl flex-1 px-5 py-7 sm:px-8 sm:py-8 ${
          isMobileModal ? '' : 'min-h-0 overflow-y-auto'
        }`}
      >
        <header className="border-b border-[#E5E9F0] pb-4 dark:border-[#262D3A]">
          <h2
            className={`${language.scriptClass} text-balance text-2xl font-semibold leading-snug text-[#1B2330] sm:text-[28px] dark:text-[#F1F4F9]`}
          >
            <span className="tabular-nums mr-1.5 text-[#46063C] dark:text-[#DFB5DE]">
              {song.number}.
            </span>
            {song.title}
          </h2>
          {metaParts.length > 0 && (
            <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#667282] dark:text-[#8E97A8]">
              {metaParts.map((part, index) => (
                <React.Fragment key={part}>
                  {index > 0 && <span aria-hidden="true">·</span>}
                  <span>{part}</span>
                </React.Fragment>
              ))}
            </p>
          )}
        </header>

        <div
          className={`${language.scriptClass} mt-6 space-y-6 text-[#1D2430] dark:text-[#EAEFF5]`}
          style={{
            fontSize: `${fontSize}px`,
            lineHeight: isIndic ? 1.9 : 1.75,
          }}
        >
          {song.chorus && (
            <section
              aria-label="Chorus"
              className="rounded-2xl border border-[#E5D3E4] bg-[#FBF3FA] px-5 py-4 dark:border-[#41263F] dark:bg-[#221721]"
            >
              <p className="mb-2 font-ui text-xs font-semibold tracking-wide text-[#46063C] dark:text-[#DFB5DE]">
                Chorus
              </p>
              <p className="whitespace-pre-line font-medium">{song.chorus}</p>
            </section>
          )}

          {stanzas.length > 0 ? (
            stanzas.map((stanza, index) => (
              <p key={index} className="whitespace-pre-line">
                {stanza}
              </p>
            ))
          ) : (
            <p className="text-sm text-[#667282] dark:text-[#8E97A8]">
              Lyrics for this song are not available yet.
            </p>
          )}
        </div>
      </div>

      {/* Previous / Next Footer */}
      <footer className="mt-auto border-t border-[#E2E7EE] bg-[#F5F7FA] px-4 py-3 pb-safe dark:border-[#262D3A] dark:bg-[#101318]">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          <button
            type="button"
            onClick={onPrev}
            disabled={!hasPrev}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#CFD8E3] bg-white px-4 py-2 text-xs font-medium text-[#1B2330] transition-colors hover:bg-[#EDF1F6] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#323A4A] dark:bg-[#1A1F29] dark:text-[#EEF1F6]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>Previous</span>
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={!hasNext}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#CFD8E3] bg-white px-4 py-2 text-xs font-medium text-[#1B2330] transition-colors hover:bg-[#EDF1F6] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#323A4A] dark:bg-[#1A1F29] dark:text-[#EEF1F6]"
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </footer>
    </article>
  );
};
