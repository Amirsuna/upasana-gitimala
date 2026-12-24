import React from 'react';
import {
  Bookmark,
  Download,
  ListMusic,
  Moon,
  RefreshCw,
  Share2,
  ShieldCheck,
  Star,
  Sun,
} from 'lucide-react';
import type {ThemeMode} from '../types/song';
import {BrandEmblem} from './BrandEmblem';

interface NavigationDrawerProps {
  isOpen: boolean;
  showSavedOnly: boolean;
  theme: ThemeMode;
  isSyncing: boolean;
  showInstallAction: boolean;
  onClose: () => void;
  onSelectAllHymns: () => void;
  onSelectFavorites: () => void;
  onShareApp: () => void;
  onToggleTheme: () => void;
  onSync: () => void;
  onOpenInstall: () => void;
  onOpenRating: () => void;
  onOpenPrivacy: () => void;
}

export const NavigationDrawer: React.FC<NavigationDrawerProps> = ({
  isOpen,
  showSavedOnly,
  theme,
  isSyncing,
  showInstallAction,
  onClose,
  onSelectAllHymns,
  onSelectFavorites,
  onShareApp,
  onToggleTheme,
  onSync,
  onOpenInstall,
  onOpenRating,
  onOpenPrivacy,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex"
      role="dialog"
      aria-modal="true"
      aria-label="App navigation menu"
    >
      {/* Dimmed backdrop */}
      <div
        className="fixed inset-0 bg-black/45 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <aside className="relative z-10 flex h-full w-[84%] max-w-[320px] flex-col bg-white shadow-2xl dark:bg-[#161A22]">
        {/* Gradient Top Brand Area */}
        <div className="bg-upasana-drawer-gradient px-6 pb-6 pt-12 text-white pt-safe">
          <BrandEmblem size="lg" />

          <h2 className="font-odia mt-4 text-[24px] font-medium leading-tight tracking-tight text-white">
            ଉପାସନା ଗୀତିମାଳା
          </h2>
          <p className="mt-1 text-base font-normal text-white/90">
            UPASANA Gitimala
          </p>
          <span className="mt-3 inline-flex items-center rounded-full border border-white/35 bg-white/10 px-3.5 py-1 text-xs font-medium text-white/95">
            Developer: Br- Amir Suna
          </span>
        </div>

        {/* Scrollable Menu Items */}
        <div className="flex-1 overflow-y-auto px-3 py-4">
          <p className="px-3 pb-2 text-xs font-medium text-[#5C6675] dark:text-[#8E97A8]">
            Library
          </p>

          <button
            type="button"
            onClick={() => {
              onSelectAllHymns();
              onClose();
            }}
            className={`flex min-h-[50px] w-full items-center gap-3.5 rounded-full px-4 text-[15px] font-medium transition-colors ${
              !showSavedOnly
                ? 'bg-[#F3E0F2] text-[#46063C] dark:bg-[#3A1937] dark:text-[#F2D5F0]'
                : 'text-[#1D2430] hover:bg-[#F3F5F8] dark:text-[#E5E9F0] dark:hover:bg-[#212630]'
            }`}
          >
            <ListMusic className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>All Hymns</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectFavorites();
              onClose();
            }}
            className={`mt-1 flex min-h-[50px] w-full items-center gap-3.5 rounded-full px-4 text-[15px] font-medium transition-colors ${
              showSavedOnly
                ? 'bg-[#F3E0F2] text-[#46063C] dark:bg-[#3A1937] dark:text-[#F2D5F0]'
                : 'text-[#1D2430] hover:bg-[#F3F5F8] dark:text-[#E5E9F0] dark:hover:bg-[#212630]'
            }`}
          >
            <Bookmark
              className="h-5 w-5 shrink-0"
              fill={showSavedOnly ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
            <span>Favorites</span>
          </button>

          <div className="my-4 border-t border-[#E5E9F0] dark:border-[#282F3C]" />

          <p className="px-3 pb-2 text-xs font-medium text-[#5C6675] dark:text-[#8E97A8]">
            Connect &amp; Info
          </p>

          <button
            type="button"
            onClick={() => {
              onShareApp();
              onClose();
            }}
            className="flex min-h-[48px] w-full items-center gap-3.5 rounded-xl px-4 text-[15px] text-[#1D2430] transition-colors hover:bg-[#F3F5F8] dark:text-[#E5E9F0] dark:hover:bg-[#212630]"
          >
            <Share2 className="h-5 w-5 shrink-0 text-[#3B4B5E] dark:text-[#A4B0C0]" aria-hidden="true" />
            <span>Share app</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onOpenRating();
              onClose();
            }}
            className="flex min-h-[48px] w-full items-center gap-3.5 rounded-xl px-4 text-[15px] text-[#1D2430] transition-colors hover:bg-[#F3F5F8] dark:text-[#E5E9F0] dark:hover:bg-[#212630]"
          >
            <Star className="h-5 w-5 shrink-0 text-[#3B4B5E] dark:text-[#A4B0C0]" aria-hidden="true" />
            <span>Rating (Play Store)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onOpenPrivacy();
              onClose();
            }}
            className="flex min-h-[48px] w-full items-center gap-3.5 rounded-xl px-4 text-[15px] text-[#1D2430] transition-colors hover:bg-[#F3F5F8] dark:text-[#E5E9F0] dark:hover:bg-[#212630]"
          >
            <ShieldCheck className="h-5 w-5 shrink-0 text-[#3B4B5E] dark:text-[#A4B0C0]" aria-hidden="true" />
            <span>Privacy policy</span>
          </button>

          <div className="my-3 border-t border-[#E5E9F0] dark:border-[#282F3C]" />

          <button
            type="button"
            onClick={onToggleTheme}
            className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl px-4 text-[15px] text-[#1D2430] transition-colors hover:bg-[#F3F5F8] dark:text-[#E5E9F0] dark:hover:bg-[#212630]"
          >
            <span className="flex items-center gap-3.5">
              {theme === 'dark' ? (
                <Sun className="h-5 w-5 shrink-0 text-[#E0C17F]" aria-hidden="true" />
              ) : (
                <Moon className="h-5 w-5 shrink-0 text-[#3B4B5E]" aria-hidden="true" />
              )}
              <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
            </span>
            <span className="text-xs font-medium text-[#667282] dark:text-[#8E97A8]">
              {theme === 'dark' ? 'On' : 'Off'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSync();
              onClose();
            }}
            disabled={isSyncing}
            className="flex min-h-[48px] w-full items-center gap-3.5 rounded-xl px-4 text-[15px] text-[#1D2430] transition-colors hover:bg-[#F3F5F8] disabled:opacity-60 dark:text-[#E5E9F0] dark:hover:bg-[#212630]"
          >
            <RefreshCw
              className={`h-5 w-5 shrink-0 text-[#3B4B5E] dark:text-[#A4B0C0] ${
                isSyncing ? 'animate-spin' : ''
              }`}
              aria-hidden="true"
            />
            <span>Sync songs</span>
          </button>

          {showInstallAction && (
            <button
              type="button"
              onClick={() => {
                onOpenInstall();
                onClose();
              }}
              className="flex min-h-[48px] w-full items-center gap-3.5 rounded-xl px-4 text-[15px] text-[#46063C] transition-colors hover:bg-[#F8ECF7] dark:text-[#DFB5DE] dark:hover:bg-[#2D1A2B]"
            >
              <Download className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>Add to Home Screen</span>
            </button>
          )}
        </div>

        {/* Version Footer matching Screenshot 3 */}
        <footer className="border-t border-[#E2E7EE] bg-[#EBF0F5] px-5 py-3.5 pb-safe dark:border-[#262D3A] dark:bg-[#1E232E]">
          <p className="text-xs font-medium text-[#526071] dark:text-[#9CA6B5]">
            Version Code: 67 / Version Name: 2.1
          </p>
        </footer>
      </aside>
    </div>
  );
};
