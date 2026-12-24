import React from 'react';
import {BookOpen, Languages, Music2} from 'lucide-react';
import {LANGUAGES} from '../config/baserow';
import type {LanguageId} from '../types/song';

interface LanguageTabsProps {
  activeLanguage: LanguageId;
  onSelectLanguage: (id: LanguageId) => void;
  variant: 'desktop' | 'mobile-bottom';
}

function getTabIcon(id: LanguageId, active: boolean) {
  const cls = 'h-5 w-5';
  if (id === 'hindi-odia') return <Music2 className={cls} aria-hidden="true" />;
  if (id === 'english') return <Languages className={cls} aria-hidden="true" />;
  return <BookOpen className={cls} fill={active ? 'currentColor' : 'none'} aria-hidden="true" />;
}

export const LanguageTabs: React.FC<LanguageTabsProps> = ({
  activeLanguage,
  onSelectLanguage,
  variant,
}) => {
  if (variant === 'desktop') {
    return (
      <nav
        aria-label="Songbook languages"
        className="inline-flex items-center gap-1 rounded-full border border-[#DCE3EC] bg-white p-1 shadow-xs dark:border-[#2B323F] dark:bg-[#181C24]"
      >
        {LANGUAGES.map((lang) => {
          const isActive = lang.id === activeLanguage;
          return (
            <button
              key={lang.id}
              type="button"
              onClick={() => onSelectLanguage(lang.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[38px] rounded-full px-4 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                lang.id === 'hindi-dev'
                  ? 'font-devanagari'
                  : lang.id === 'english'
                    ? 'font-ui'
                    : 'font-odia'
              } ${
                isActive
                  ? 'bg-[#F3E0F2] text-[#46063C] dark:bg-[#3D1939] dark:text-[#F4D9F2]'
                  : 'text-[#4D596A] hover:text-[#1B2330] dark:text-[#B9C1CE] dark:hover:text-[#EEF1F6]'
              }`}
            >
              {lang.shortLabel}
            </button>
          );
        })}
      </nav>
    );
  }

  return (
    <nav
      aria-label="Songbook languages"
      className="z-40 shrink-0 border-t border-[#E2E7EE] bg-white pb-safe md:hidden dark:border-[#262D3A] dark:bg-[#161A22]"
    >
      <div className="grid h-[68px] grid-cols-4 items-center px-1">
        {LANGUAGES.map((lang) => {
          const isActive = lang.id === activeLanguage;
          return (
            <button
              key={lang.id}
              type="button"
              onClick={() => onSelectLanguage(lang.id)}
              aria-current={isActive ? 'page' : undefined}
              aria-label={lang.label}
              className="flex h-full min-h-[44px] flex-col items-center justify-center gap-1 transition-colors"
            >
              <span
                className={`flex h-8 w-14 items-center justify-center rounded-full transition-colors ${
                  isActive
                    ? 'bg-[#F3E0F2] text-[#46063C] dark:bg-[#3D1939] dark:text-[#F4D9F2]'
                    : 'text-[#4D596A] dark:text-[#9CA6B5]'
                }`}
              >
                {getTabIcon(lang.id, isActive)}
              </span>
              <span
                className={`text-[12px] leading-tight whitespace-nowrap ${
                  lang.id === 'hindi-dev'
                    ? 'font-devanagari'
                    : lang.id === 'english'
                      ? 'font-ui'
                      : 'font-odia'
                } ${
                  isActive
                    ? 'font-semibold text-[#1B2330] dark:text-[#EEF1F6]'
                    : 'font-normal text-[#4D596A] dark:text-[#9CA6B5]'
                }`}
              >
                {lang.shortLabel}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
