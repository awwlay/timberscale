import type { Translations } from '../i18n/translations';

interface TopBarProps {
  onUploadClick: () => void;
  savedCount: number;
  t: Translations['nav'];
}

export function TopBar({ onUploadClick, savedCount, t }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#estimator"
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 rounded"
        >
          TimberScale
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#estimator"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-slate-400"
          >
            {t.estimator}
          </a>
          <a
            href="#cut-list"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-slate-400"
          >
            {t.cutList}
          </a>
          <a
            href="#methodology"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-slate-400"
          >
            {t.methodology}
          </a>
          <a
            href="#saved-log"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-slate-400"
          >
            {savedCount > 0 ? `${t.savedLog} (${savedCount})` : t.savedLog}
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onUploadClick}
            className="px-4 py-2 text-sm font-medium text-white bg-green-800 hover:bg-green-900 active:bg-green-950 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 focus-visible:ring-offset-2"
          >
            {t.uploadPhoto}
          </button>
        </div>
      </div>
    </header>
  );
}
