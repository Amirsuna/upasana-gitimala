import React from 'react';
import {Bookmark, Search, X} from 'lucide-react';

interface SearchBarProps {
  query: string;
  placeholder: string;
  showSavedOnly: boolean;
  savedCount: number;
  onChangeQuery: (next: string) => void;
  onToggleSavedOnly: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  query,
  placeholder,
  showSavedOnly,
  savedCount,
  onChangeQuery,
  onToggleSavedOnly,
}) => {
  return (
    <div className="flex items-center gap-2" role="search">
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6C7380] dark:text-[#8F8B82]"
          aria-hidden="true"
        />
        <label htmlFor="song-search" className="sr-only">
          Search songs by number or title
        </label>
        <input
          id="song-search"
          type="search"
          value={query}
          onChange={(e) => onChangeQuery(e.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="search"
          className="h-11 w-full rounded-xl border border-[#DDD7CB] bg-white pl-10 pr-10 text-sm text-[#1E2430] placeholder-[#7B8290] transition-colors focus:border-[#263B59] focus:outline-none dark:border-[#2C303A] dark:bg-[#1A1C21] dark:text-[#ECEAE4] dark:placeholder-[#7A7770] dark:focus:border-[#DFC387]"
        />
        {query && (
          <button
            type="button"
            onClick={() => onChangeQuery('')}
            aria-label="Clear search"
            className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#6C7380] transition-colors hover:bg-[#EFECE6] hover:text-[#1E2430] dark:text-[#8F8B82] dark:hover:bg-[#23262E] dark:hover:text-[#ECEAE4]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {savedCount > 0 || showSavedOnly ? (
        <button
          type="button"
          onClick={onToggleSavedOnly}
          aria-pressed={showSavedOnly}
          aria-label={showSavedOnly ? 'Show all songs' : 'Show saved songs only'}
          title={showSavedOnly ? 'Showing saved songs' : 'Filter saved songs'}
          className={`inline-flex h-11 min-w-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            showSavedOnly
              ? 'border-[#263B59] bg-[#263B59] text-white dark:border-[#DFC387] dark:bg-[#DFC387] dark:text-[#121316]'
              : 'border-[#DDD7CB] bg-white text-[#535A67] hover:bg-[#EFECE6] dark:border-[#2C303A] dark:bg-[#1A1C21] dark:text-[#B7B3AA] dark:hover:bg-[#23262E]'
          }`}
        >
          <Bookmark
            className="h-4 w-4"
            fill={showSavedOnly ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
          <span className="tabular-nums">{savedCount}</span>
        </button>
      ) : null}
    </div>
  );
};
