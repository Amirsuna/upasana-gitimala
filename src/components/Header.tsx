import React from 'react';
import {Bookmark, Menu, Search} from 'lucide-react';
import {BrandEmblem} from './BrandEmblem';

interface HeaderProps {
  showSavedOnly: boolean;
  hasLetterFilter: boolean;
  isSearchOpen: boolean;
  onOpenDrawer: () => void;
  onToggleSavedOnly: () => void;
  onOpenLetterFilter: () => void;
  onToggleSearch: () => void;
}

const AzFilterIcon: React.FC<{className?: string}> = ({className = 'h-[22px] w-[22px]'}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M5 17L8.5 7L12 17" />
    <path d="M6.2 14h4.6" />
    <path d="M14 9h6l-6 8h6" />
    <path d="M17 5l-1.5 1.5L17 8" opacity="0.9" />
    <path d="M15.5 4.5h3" />
    <path d="M15.5 19.5l1.5 1.5 1.5-1.5" />
  </svg>
);

export const Header: React.FC<HeaderProps> = ({
  showSavedOnly,
  hasLetterFilter,
  isSearchOpen,
  onOpenDrawer,
  onToggleSavedOnly,
  onOpenLetterFilter,
  onToggleSearch,
}) => {
  return (
    <header className="bg-upasana-gradient sticky top-0 z-30 text-white shadow-md pt-safe">
      <div className="mx-auto flex h-[60px] max-w-7xl items-center justify-between gap-1 px-1.5 sm:gap-2 sm:px-3 md:px-5">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={onOpenDrawer}
            aria-label="Open navigation menu"
            className="flex min-h-[42px] min-w-[40px] shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 sm:min-h-[44px] sm:min-w-[44px]"
          >
            <Menu className="h-[22px] w-[22px]" aria-hidden="true" />
          </button>

          <BrandEmblem size="sm" className="!h-8 !w-8 sm:!h-9 sm:!w-9" />

          <h1 className="font-odia whitespace-nowrap text-[17px] font-medium tracking-tight text-white sm:text-[19px] md:text-xl">
            ଉପାସନା ଗୀତିମାଳା
          </h1>
        </div>

        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={onToggleSavedOnly}
            aria-pressed={showSavedOnly}
            aria-label={showSavedOnly ? 'Show all songs' : 'Show favorites'}
            title="Favorites"
            className={`flex min-h-[42px] min-w-[38px] items-center justify-center rounded-full transition-colors sm:min-h-[44px] sm:min-w-[44px] ${
              showSavedOnly ? 'bg-white/20 text-[#FFDDF6]' : 'text-white hover:bg-white/15'
            }`}
          >
            <Bookmark
              className="h-[20px] w-[20px] sm:h-[21px] sm:w-[21px]"
              fill={showSavedOnly ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={onOpenLetterFilter}
            aria-label="Filter songs by letter"
            title="Filter by letter"
            className={`relative flex min-h-[42px] min-w-[38px] items-center justify-center rounded-full transition-colors sm:min-h-[44px] sm:min-w-[44px] ${
              hasLetterFilter ? 'bg-white/20 text-[#FFDDF6]' : 'text-white hover:bg-white/15'
            }`}
          >
            <AzFilterIcon className="h-[21px] w-[21px] sm:h-[22px] sm:w-[22px]" />
            {hasLetterFilter && (
              <span
                aria-hidden="true"
                className="absolute right-1.5 top-2 h-2 w-2 rounded-full bg-[#F7C6EE]"
              />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleSearch}
            aria-pressed={isSearchOpen}
            aria-label={isSearchOpen ? 'Close search' : 'Search songs'}
            title="Search"
            className={`flex min-h-[42px] min-w-[38px] items-center justify-center rounded-full transition-colors sm:min-h-[44px] sm:min-w-[44px] ${
              isSearchOpen ? 'bg-white/20 text-[#FFDDF6]' : 'text-white hover:bg-white/15'
            }`}
          >
            <Search className="h-[20px] w-[20px] sm:h-[21px] sm:w-[21px]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
};
