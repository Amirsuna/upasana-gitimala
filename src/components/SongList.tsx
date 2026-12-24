import React from 'react';
import {Bookmark, SearchX} from 'lucide-react';
import type {LanguageConfig, Song} from '../types/song';
import {buildFavoriteKey} from '../utils/cache';

interface SongListProps {
  songs: Song[];
  language: LanguageConfig;
  selectedSongId: number | null;
  favorites: Set<string>;
  isLoading: boolean;
  hasActiveFilter: boolean;
  onSelectSong: (song: Song) => void;
  onToggleFavorite: (song: Song) => void;
  onClearFilters: () => void;
}

export const SongList: React.FC<SongListProps> = ({
  songs,
  language,
  selectedSongId,
  favorites,
  isLoading,
  hasActiveFilter,
  onSelectSong,
  onToggleFavorite,
  onClearFilters,
}) => {
  if (isLoading && songs.length === 0) {
    return (
      <div className="space-y-3" aria-busy="true">
        {[1, 2, 3, 4, 5, 6].map((idx) => (
          <div
            key={idx}
            className="flex h-[68px] items-center gap-3 rounded-[18px] border border-[#E6EAF0] bg-white px-4 shadow-[0_2px_8px_rgba(25,56,73,0.05)] dark:border-[#252C38] dark:bg-[#181C24]"
          >
            <div className="h-7 w-1 rounded-full bg-[#D9E0E8] dark:bg-[#323A4A]" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-[#E6EBF1] dark:bg-[#232A36]" />
          </div>
        ))}
      </div>
    );
  }

  if (songs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-[20px] border border-[#E2E7EE] bg-white px-6 py-14 text-center shadow-xs dark:border-[#2B323F] dark:bg-[#181C24]">
        <SearchX
          className="h-9 w-9 text-[#7D8898] dark:text-[#6C7686]"
          aria-hidden="true"
        />
        <h2 className="mt-3 text-base font-semibold text-[#1B2330] dark:text-[#EEF1F6]">
          No songs found
        </h2>
        <p className="mt-1 max-w-xs text-sm text-[#667282] dark:text-[#8E97A8]">
          {hasActiveFilter
            ? 'Try a different song number, letter, or title keyword.'
            : 'No songs are currently saved in this language.'}
        </p>
        {hasActiveFilter && (
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#46063C] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#5E1152] dark:bg-[#DFB5DE] dark:text-[#1A0D19]"
          >
            Show all songs
          </button>
        )}
      </div>
    );
  }

  return (
    <ul className="space-y-3" role="list">
      {songs.map((song) => {
        const isSelected = selectedSongId === song.id;
        const isFavorite = favorites.has(buildFavoriteKey(song));

        return (
          <li key={`${song.tableId}-${song.id}`}>
            <div
              className={`group flex min-h-[66px] items-center gap-2 rounded-[18px] border bg-white pl-4 pr-1.5 shadow-[0_2px_8px_rgba(25,56,73,0.06)] transition-all dark:bg-[#181C24] dark:shadow-none ${
                isSelected
                  ? 'border-[#E6EAF0] lg:border-[#C9A4C7] lg:bg-[#FBF6FB] lg:ring-1 lg:ring-[#C9A4C7]/40 dark:border-[#252C38] lg:dark:border-[#7B4176] lg:dark:bg-[#231B26]'
                  : 'border-[#E6EAF0] hover:border-[#CFD8E3] dark:border-[#252C38] dark:hover:border-[#343D4F]'
              }`}
            >
              {/* Main clickable song area */}
              <button
                type="button"
                onClick={() => onSelectSong(song)}
                aria-current={isSelected ? 'true' : undefined}
                className="flex min-h-[64px] min-w-0 flex-1 items-center gap-3 py-3 text-left"
              >
                <span
                  aria-hidden="true"
                  className={`h-7 w-[3.5px] shrink-0 rounded-full ${
                    isSelected
                      ? 'bg-[#425D73] lg:bg-[#46063C] dark:bg-[#5F7B94] lg:dark:bg-[#DFB5DE]'
                      : 'bg-[#425D73] dark:bg-[#5F7B94]'
                  }`}
                />

                <p
                  className={`${language.scriptClass} min-w-0 flex-1 truncate text-[16px] leading-snug text-[#1B2330] dark:text-[#EEF1F6]`}
                >
                  <span className="tabular-nums mr-1 font-medium text-[#46063C] dark:text-[#DFB5DE]">
                    {song.number}.
                  </span>
                  <span>{song.title}</span>
                </p>
              </button>

              {/* Inline Bookmark toggle matching Screenshot 1 */}
              <button
                type="button"
                onClick={() => onToggleFavorite(song)}
                aria-pressed={isFavorite}
                aria-label={
                  isFavorite
                    ? `Remove song ${song.number} from favorites`
                    : `Add song ${song.number} to favorites`
                }
                title={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
                className={`flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full transition-colors hover:bg-[#F3F5F8] dark:hover:bg-[#232936] ${
                  isFavorite
                    ? 'text-[#46063C] dark:text-[#DFB5DE]'
                    : 'text-[#425468] dark:text-[#8E97A8]'
                }`}
              >
                <Bookmark
                  className="h-[20px] w-[20px]"
                  fill={isFavorite ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
};
