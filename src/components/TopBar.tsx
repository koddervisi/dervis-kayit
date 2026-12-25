import { ShieldCheck, Sparkles, Video } from 'lucide-react';
import type { Dict, Lang } from '../i18n';

interface TopBarProps {
  lang: Lang;
  t: Dict;
  onLangChange: (lang: Lang) => void;
  onTryDemo: () => void;
  demoActive: boolean;
}

export function TopBar({ lang, t, onLangChange, onTryDemo, demoActive }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-12 border-b border-white/10 bg-[#09090b]/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-2 px-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/40 bg-gradient-to-br from-emerald-500/25 to-blue-500/25 text-emerald-300">
            <Video className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-bold tracking-tight text-zinc-100">{t.appName}</div>
            <div className="text-[11px] text-zinc-400">{t.appSubtitle}</div>
          </div>
        </div>

        <div
          data-testid="zero-server-badge"
          className="hidden items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] text-emerald-300 md:flex"
        >
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>{t.privacyBadge}</span>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Language"
            className="flex items-center rounded-lg border border-white/10 bg-[#111216] p-0.5 font-mono text-xs"
          >
            <button
              type="button"
              data-testid="lang-tr"
              aria-pressed={lang === 'tr'}
              onClick={() => onLangChange('tr')}
              className={`rounded-md px-2 py-0.5 font-semibold transition ${
                lang === 'tr' ? 'bg-emerald-500/20 text-emerald-300' : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              TR
            </button>
            <button
              type="button"
              data-testid="lang-en"
              aria-pressed={lang === 'en'}
              onClick={() => onLangChange('en')}
              className={`rounded-md px-2 py-0.5 font-semibold transition ${
                lang === 'en' ? 'bg-emerald-500/20 text-emerald-300' : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            data-testid="btn-top-demo"
            onClick={onTryDemo}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
              demoActive
                ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                : 'border-blue-500/40 bg-blue-500/15 text-blue-200 hover:bg-blue-500/25'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{demoActive ? t.demoActive : t.tryDemo}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
