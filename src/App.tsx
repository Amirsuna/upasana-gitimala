/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Bookmark, Check, Search, X} from 'lucide-react';
import {getLanguageById, LANGUAGES} from './config/baserow';
import {SEED_SONGS} from './data/seedSongs';
import type {LanguageId, Song, SongCacheEntry, SyncStatus, ThemeMode} from './types/song';
import {
  buildFavoriteKey,
  getCachedSongs,
  getStoredActiveLanguage,
  getStoredFavorites,
  getStoredFontSize,
  getStoredTheme,
  saveCachedSongs,
  saveStoredActiveLanguage,
  saveStoredFavorites,
  saveStoredFontSize,
  saveStoredTheme,
} from './utils/cache';
import {
  clampFontSize,
  FONT_SIZE_STEP,
  filterSongs,
  formatSongShareText,
  getLetterBuckets,
  getSongIndexLetter,
  sortSongs,
} from './utils/songbook';
import {syncLanguageSongs} from './utils/sync';
import {useOnlineStatus} from './hooks/useOnlineStatus';
import {usePWAInstall} from './hooks/usePWAInstall';
import {Header} from './components/Header';
import {LanguageTabs} from './components/LanguageTabs';
import {SongList} from './components/SongList';
import {LyricsReader} from './components/LyricsReader';
import {OfflineBanner} from './components/OfflineBanner';
import {LetterFilterSheet} from './components/LetterFilterSheet';
import {NavigationDrawer} from './components/NavigationDrawer';
import {InfoModal, type InfoModalType} from './components/InfoModal';

function applyThemeToDocument(theme: ThemeMode) {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export default function App() {
  const isOnline = useOnlineStatus();
  const {isInstallable, isInstalled, install} = usePWAInstall();

  const [activeLanguage, setActiveLanguage] = useState<LanguageId>(() => getStoredActiveLanguage());
  const [theme, setTheme] = useState<ThemeMode>(() => getStoredTheme());
  const [fontSize, setFontSize] = useState<number>(() => getStoredFontSize());

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isLetterSheetOpen, setIsLetterSheetOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<InfoModalType>(null);

  const [songsByLang, setSongsByLang] = useState<Partial<Record<LanguageId, SongCacheEntry>>>({});
  const [loadingLang, setLoadingLang] = useState<boolean>(true);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [favorites, setFavorites] = useState<Set<string>>(() => new Set());

  const [selectedSongId, setSelectedSongId] = useState<number | null>(null);
  const [isMobileReaderOpen, setIsMobileReaderOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2100);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    applyThemeToDocument(theme);
    saveStoredTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveStoredFontSize(fontSize);
  }, [fontSize]);

  useEffect(() => {
    saveStoredActiveLanguage(activeLanguage);
  }, [activeLanguage]);

  useEffect(() => {
    if (isSearchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [isSearchOpen]);

  // Load saved favorites once on boot
  useEffect(() => {
    let active = true;
    getStoredFavorites().then((list) => {
      if (active) setFavorites(new Set(list));
    });
    return () => {
      active = false;
    };
  }, []);

  // Offline-first load: read cache immediately, then quietly sync fresh rows from Baserow
  const loadLanguage = useCallback(
    async (langId: LanguageId, options?: {forceSync?: boolean; userTriggered?: boolean}) => {
      const langConfig = getLanguageById(langId);
      setLoadingLang(true);

      let cached = await getCachedSongs(langId);
      if (!cached) {
        const seedEntry: SongCacheEntry = {
          languageId: langId,
          tableId: langConfig.tableId,
          songs: sortSongs(SEED_SONGS[langId]),
          source: 'seed',
          lastSyncedAt: new Date().toISOString(),
        };
        await saveCachedSongs(seedEntry);
        cached = seedEntry;
      }

      setSongsByLang((prev) => ({...prev, [langId]: cached}));
      setLoadingLang(false);

      if (options?.forceSync || navigator.onLine) {
        setSyncStatus('syncing');
        const result = await syncLanguageSongs(langId);
        setSyncStatus(result.status);

        if (result.entry) {
          setSongsByLang((prev) => ({...prev, [langId]: result.entry!}));
          if (options?.userTriggered) {
            showToast(`Synced ${result.entry.songs.length} songs`);
          }
        } else if (options?.userTriggered && result.message) {
          showToast(result.message);
        }
      } else {
        setSyncStatus('offline');
        if (options?.userTriggered) {
          showToast('Offline — keeping saved songs');
        }
      }
    },
    [showToast]
  );

  useEffect(() => {
    void loadLanguage(activeLanguage);
  }, [activeLanguage, loadLanguage]);

  // Pre-warm remaining languages into IndexedDB
  useEffect(() => {
    let cancelled = false;
    const warmOthers = async () => {
      for (const lang of LANGUAGES) {
        if (cancelled) return;
        const existing = await getCachedSongs(lang.id);
        if (!existing) {
          const seedEntry: SongCacheEntry = {
            languageId: lang.id,
            tableId: lang.tableId,
            songs: sortSongs(SEED_SONGS[lang.id]),
            source: 'seed',
            lastSyncedAt: new Date().toISOString(),
          };
          await saveCachedSongs(seedEntry);
        }
      }
    };
    void warmOthers();
    return () => {
      cancelled = true;
    };
  }, []);

  const currentLanguage = getLanguageById(activeLanguage);
  const currentEntry = songsByLang[activeLanguage];
  const allSongs = useMemo(() => currentEntry?.songs ?? [], [currentEntry]);

  // Letter buckets computed across all songs in the active language (matching Screenshot 2)
  const letterBuckets = useMemo(
    () => getLetterBuckets(allSongs, activeLanguage),
    [allSongs, activeLanguage]
  );

  const filteredSongs = useMemo(() => {
    let base = showSavedOnly
      ? allSongs.filter((song) => favorites.has(buildFavoriteKey(song)))
      : allSongs;

    if (selectedLetter) {
      base = base.filter(
        (song) => getSongIndexLetter(song.title, activeLanguage) === selectedLetter
      );
    }

    return filterSongs(base, searchQuery);
  }, [activeLanguage, allSongs, favorites, searchQuery, selectedLetter, showSavedOnly]);

  const hasActiveFilter = Boolean(searchQuery.trim() || showSavedOnly || selectedLetter);

  const selectedSong = useMemo(() => {
    if (selectedSongId === null) return null;
    return (
      filteredSongs.find((song) => song.id === selectedSongId) ??
      allSongs.find((song) => song.id === selectedSongId) ??
      null
    );
  }, [allSongs, filteredSongs, selectedSongId]);

  const activeSongIndex = useMemo(() => {
    if (!selectedSong) return -1;
    return filteredSongs.findIndex((song) => song.id === selectedSong.id);
  }, [filteredSongs, selectedSong]);

  // Auto-select first song on desktop split layout
  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.innerWidth >= 1024 &&
      selectedSong === null &&
      filteredSongs.length > 0
    ) {
      setSelectedSongId(filteredSongs[0].id);
    }
  }, [filteredSongs, selectedSong]);

  const handleSelectLanguage = (id: LanguageId) => {
    if (id === activeLanguage) return;
    setActiveLanguage(id);
    setSearchQuery('');
    setSelectedLetter(null);
    setSelectedSongId(null);
    setIsMobileReaderOpen(false);
  };

  const handleSelectSong = (song: Song) => {
    setSelectedSongId(song.id);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setIsMobileReaderOpen(true);
    }
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleDecreaseFont = () => {
    setFontSize((prev) => clampFontSize(prev - FONT_SIZE_STEP));
  };

  const handleIncreaseFont = () => {
    setFontSize((prev) => clampFontSize(prev + FONT_SIZE_STEP));
  };

  const handleToggleFavorite = (song: Song) => {
    const key = buildFavoriteKey(song);
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
        showToast('Removed from favorites');
      } else {
        next.add(key);
        showToast('Added to favorites');
      }
      void saveStoredFavorites(Array.from(next));
      return next;
    });
  };

  const handleShareSong = async (song: Song) => {
    const shareText = formatSongShareText(song, currentLanguage.label);
    const shareTitle = `${song.number}. ${song.title} — Upasana Gitimala`;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({title: shareTitle, text: shareText});
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
      showToast('Lyrics copied to clipboard');
    } catch {
      showToast('Unable to share on this browser');
    }
  };

  const handleShareApp = async () => {
    const url = typeof window !== 'undefined' ? window.location.origin : '';
    const text = 'Read Upasana Gitimala multilingual songbook offline in Odia, Hindi, and English.';
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({title: 'Upasana Gitimala', text, url});
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`.trim());
      showToast('App link copied');
    } catch {
      showToast('Unable to share app link');
    }
  };

  const handleOpenInstall = async () => {
    if (isInstallable) {
      await install();
    } else {
      setInfoModal('install');
    }
  };

  const handleToggleSearch = () => {
    setIsSearchOpen((prev) => {
      if (prev) setSearchQuery('');
      return !prev;
    });
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setShowSavedOnly(false);
    setSelectedLetter(null);
  };

  const handlePrevSong = () => {
    if (activeSongIndex > 0) {
      setSelectedSongId(filteredSongs[activeSongIndex - 1].id);
    }
  };

  const handleNextSong = () => {
    if (activeSongIndex >= 0 && activeSongIndex < filteredSongs.length - 1) {
      setSelectedSongId(filteredSongs[activeSongIndex + 1].id);
    }
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#F5F7FA] text-[#1B2330] dark:bg-[#101318] dark:text-[#EEF1F6]">
      <div className="shrink-0">
        <Header
          showSavedOnly={showSavedOnly}
          hasLetterFilter={selectedLetter !== null}
          isSearchOpen={isSearchOpen}
          onOpenDrawer={() => setIsDrawerOpen(true)}
          onToggleSavedOnly={() => setShowSavedOnly((prev) => !prev)}
          onOpenLetterFilter={() => setIsLetterSheetOpen(true)}
          onToggleSearch={handleToggleSearch}
        />

        <OfflineBanner isOnline={isOnline} />
      </div>

      <main className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col overflow-hidden px-4 pt-3.5 md:px-6 md:pb-5 md:pt-4">
        {/* Desktop Language Switcher Row (pinned, never scrolls) */}
        <div className="mb-3.5 hidden shrink-0 items-center gap-4 md:flex">
          <LanguageTabs
            activeLanguage={activeLanguage}
            onSelectLanguage={handleSelectLanguage}
            variant="desktop"
          />
        </div>

        {/* Main Responsive Layout: locked outer shell with independent internal scrolling */}
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 overflow-hidden lg:grid-cols-[410px_1fr]">
          {/* Song Index Column */}
          <section
            aria-label={`${currentLanguage.label} song list`}
            className="flex min-h-0 flex-col overflow-hidden"
          >
            {/* Exact Pinned Toolbar Row matching Screenshot 1 */}
            <div className="shrink-0 space-y-3 pb-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowSavedOnly((prev) => !prev)}
                  aria-pressed={showSavedOnly}
                  className={`inline-flex min-h-[38px] items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    showSavedOnly
                      ? 'border-[#46063C] bg-[#F3E0F2] text-[#46063C] dark:border-[#DFB5DE] dark:bg-[#3D1939] dark:text-[#F4D9F2]'
                      : 'border-[#B9C4D0] bg-white text-[#1B2330] hover:bg-[#EEF2F6] dark:border-[#343C4A] dark:bg-[#181C24] dark:text-[#EEF1F6] dark:hover:bg-[#222834]'
                  }`}
                >
                  <Bookmark
                    className="h-4 w-4"
                    fill={showSavedOnly ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                  <span>Favorites</span>
                </button>

                {selectedLetter && (
                  <button
                    type="button"
                    onClick={() => setSelectedLetter(null)}
                    aria-label={`Clear letter filter ${selectedLetter}`}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#46063C] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#5E1152] dark:bg-[#5E1A54]"
                  >
                    <span className={currentLanguage.scriptClass}>{selectedLetter}</span>
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setIsLetterSheetOpen(true)}
                data-testid="header-song-count"
                aria-label={`${currentLanguage.label}, ${filteredSongs.length} songs. Tap to filter by letter`}
                className={`${currentLanguage.scriptClass} tabular-nums inline-flex min-h-[34px] items-center rounded-full border border-[#B9CADB] bg-[#DCE7F2] px-3.5 py-1 text-[13px] font-medium text-[#1F2D3D] transition-colors hover:bg-[#CFDDE9] whitespace-nowrap dark:border-[#34495E] dark:bg-[#203040] dark:text-[#D1E0EE]`}
              >
                {currentLanguage.shortLabel} · {filteredSongs.length}
              </button>
            </div>

            {/* Expandable Search Bar (opened via Header magnifying glass, or always shown if query active) */}
            {(isSearchOpen || searchQuery.trim() !== '') && (
              <div className="relative" role="search">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667282] dark:text-[#8E97A8]"
                  aria-hidden="true"
                />
                <label htmlFor="song-search" className="sr-only">
                  Search songs by number or title
                </label>
                <input
                  ref={searchInputRef}
                  id="song-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={currentLanguage.searchPlaceholder}
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="search"
                  className="h-11 w-full rounded-full border border-[#C8D3DF] bg-white pl-10 pr-10 text-sm text-[#1B2330] placeholder-[#7B8696] shadow-xs focus:border-[#46063C] focus:outline-none dark:border-[#323A4A] dark:bg-[#181C24] dark:text-[#EEF1F6] dark:focus:border-[#DFB5DE]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (searchQuery) {
                      setSearchQuery('');
                    } else {
                      setIsSearchOpen(false);
                    }
                  }}
                  aria-label={searchQuery ? 'Clear search' : 'Close search'}
                  className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[#667282] hover:bg-[#EEF2F6] dark:text-[#8E97A8] dark:hover:bg-[#232936]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-4 pr-0.5">
              <SongList
                songs={filteredSongs}
                language={currentLanguage}
                selectedSongId={selectedSong?.id ?? null}
                favorites={favorites}
                isLoading={loadingLang}
                hasActiveFilter={hasActiveFilter}
                onSelectSong={handleSelectSong}
                onToggleFavorite={handleToggleFavorite}
                onClearFilters={handleClearFilters}
              />
            </div>
          </section>

          {/* Desktop Split Lyrics Reader */}
          <section className="hidden min-h-0 lg:flex lg:flex-col" aria-label="Lyrics reader">
            <LyricsReader
              song={selectedSong}
              language={currentLanguage}
              fontSize={fontSize}
              theme={theme}
              isFavorite={selectedSong ? favorites.has(buildFavoriteKey(selectedSong)) : false}
              hasPrev={activeSongIndex > 0}
              hasNext={activeSongIndex >= 0 && activeSongIndex < filteredSongs.length - 1}
              isMobileModal={false}
              onBack={() => setIsMobileReaderOpen(false)}
              onDecreaseFont={handleDecreaseFont}
              onIncreaseFont={handleIncreaseFont}
              onToggleTheme={handleToggleTheme}
              onToggleFavorite={handleToggleFavorite}
              onShare={(song) => void handleShareSong(song)}
              onPrev={handlePrevSong}
              onNext={handleNextSong}
            />
          </section>
        </div>
      </main>

      {/* Mobile Full-Screen Lyrics Reader */}
      {isMobileReaderOpen && selectedSong && (
        <div className="lg:hidden">
          <LyricsReader
            song={selectedSong}
            language={currentLanguage}
            fontSize={fontSize}
            theme={theme}
            isFavorite={favorites.has(buildFavoriteKey(selectedSong))}
            hasPrev={activeSongIndex > 0}
            hasNext={activeSongIndex >= 0 && activeSongIndex < filteredSongs.length - 1}
            isMobileModal={true}
            onBack={() => setIsMobileReaderOpen(false)}
            onDecreaseFont={handleDecreaseFont}
            onIncreaseFont={handleIncreaseFont}
            onToggleTheme={handleToggleTheme}
            onToggleFavorite={handleToggleFavorite}
            onShare={(song) => void handleShareSong(song)}
            onPrev={handlePrevSong}
            onNext={handleNextSong}
          />
        </div>
      )}

      {/* Mobile Fixed Bottom Navigation Bar matching Screenshot 1 */}
      {!isMobileReaderOpen && (
        <LanguageTabs
          activeLanguage={activeLanguage}
          onSelectLanguage={handleSelectLanguage}
          variant="mobile-bottom"
        />
      )}

      {/* Filter by Letter Bottom Sheet matching Screenshot 2 */}
      <LetterFilterSheet
        isOpen={isLetterSheetOpen}
        language={currentLanguage}
        buckets={letterBuckets}
        totalSongs={allSongs.length}
        selectedLetter={selectedLetter}
        onSelectLetter={setSelectedLetter}
        onClose={() => setIsLetterSheetOpen(false)}
      />

      {/* Side Navigation Drawer matching Screenshot 3 */}
      <NavigationDrawer
        isOpen={isDrawerOpen}
        showSavedOnly={showSavedOnly}
        theme={theme}
        isSyncing={syncStatus === 'syncing'}
        showInstallAction={!isInstalled}
        onClose={() => setIsDrawerOpen(false)}
        onSelectAllHymns={() => setShowSavedOnly(false)}
        onSelectFavorites={() => setShowSavedOnly(true)}
        onShareApp={() => void handleShareApp()}
        onToggleTheme={handleToggleTheme}
        onSync={() => void loadLanguage(activeLanguage, {forceSync: true, userTriggered: true})}
        onOpenInstall={() => void handleOpenInstall()}
        onOpenRating={() => setInfoModal('rating')}
        onOpenPrivacy={() => setInfoModal('privacy')}
      />

      {/* Install / Privacy / Rating Modal */}
      <InfoModal type={infoModal} onClose={() => setInfoModal(null)} />

      {/* Action Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-full bg-[#2B102E] px-4 py-2 text-xs font-medium text-white shadow-lg dark:bg-[#EEF1F6] dark:text-[#101318] ${
            isMobileReaderOpen ? 'bottom-[74px] lg:bottom-6' : 'bottom-20 md:bottom-6'
          }`}
        >
          <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="leading-snug">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
