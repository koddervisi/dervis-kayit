import { Camera, Layers, Monitor, ShieldCheck, Sliders } from 'lucide-react';
import type { Dict, Lang } from '../i18n';
import {
  WALLPAPERS,
  type ResolutionPreset,
  type StudioSettings,
  type WebcamCorner,
} from '../utils/studioEngine';

interface ControlPanelProps {
  lang: Lang;
  t: Dict;
  settings: StudioSettings;
  isRecording: boolean;
  onChange: (next: StudioSettings) => void;
}

const CORNERS: WebcamCorner[] = ['tl', 'tr', 'bl', 'br'];

export function ControlPanel({ lang, t, settings, isRecording, onChange }: ControlPanelProps) {
  const update = <K extends keyof StudioSettings>(key: K, value: StudioSettings[K]) => {
    onChange({ ...settings, [key]: value });
  };

  return (
    <aside className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111216] p-3.5">
      <div className="space-y-3.5">
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-zinc-100">
            <Sliders className="h-3.5 w-3.5 text-emerald-400" />
            <span>{t.panelTitle}</span>
          </div>
          <span className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
            60fps Canvas
          </span>
        </div>

        {/* 6 Curated Studio Wallpapers */}
        <div>
          <div className="mb-1.5 font-mono text-[10px] font-semibold tracking-wider text-zinc-400">
            {t.wallpapersLabel}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {WALLPAPERS.map((wp) => {
              const active = settings.wallpaperId === wp.id;
              return (
                <button
                  key={wp.id}
                  type="button"
                  data-testid={`wp-${wp.id}`}
                  aria-pressed={active}
                  title={lang === 'tr' ? wp.nameTr : wp.nameEn}
                  onClick={() => update('wallpaperId', wp.id)}
                  className={`group relative h-11 overflow-hidden rounded-xl border transition ${
                    active
                      ? 'border-emerald-400 ring-2 ring-emerald-400/40'
                      : 'border-white/10 hover:border-white/30'
                  }`}
                  style={{ background: wp.cssPreview }}
                >
                  <span className="absolute inset-x-1 bottom-1 truncate rounded bg-black/55 px-1 py-0.5 text-[9px] font-semibold text-white/90">
                    {lang === 'tr' ? wp.nameTr.split(' ')[0] : wp.nameEn.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Padding Slider */}
        <div>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-medium text-zinc-300">{t.paddingLabel}</span>
            <span className="font-mono text-[11px] text-emerald-300">{settings.padding}px</span>
          </div>
          <input
            type="range"
            data-testid="slider-padding"
            min={24}
            max={140}
            step={2}
            value={settings.padding}
            onChange={(e) => update('padding', Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-emerald-400"
          />
        </div>

        {/* Corner Radius Slider */}
        <div>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-medium text-zinc-300">{t.radiusLabel}</span>
            <span className="font-mono text-[11px] text-blue-300">{settings.borderRadius}px</span>
          </div>
          <input
            type="range"
            data-testid="slider-radius"
            min={0}
            max={40}
            step={2}
            value={settings.borderRadius}
            onChange={(e) => update('borderRadius', Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-blue-400"
          />
        </div>

        {/* Shadow + Webcam Bubble Toggles */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            data-testid="toggle-shadow"
            aria-pressed={settings.shadow}
            onClick={() => update('shadow', !settings.shadow)}
            className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
              settings.shadow
                ? 'border-blue-500/50 bg-blue-500/15 text-blue-200'
                : 'border-white/10 bg-[#09090b] text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>{t.shadowLabel}</span>
          </button>

          <button
            type="button"
            data-testid="toggle-webcam"
            aria-pressed={settings.webcamEnabled}
            onClick={() => update('webcamEnabled', !settings.webcamEnabled)}
            className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
              settings.webcamEnabled
                ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                : 'border-white/10 bg-[#09090b] text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Camera className="h-3.5 w-3.5" />
            <span>{t.webcamLabel}</span>
          </button>
        </div>

        {/* Webcam Corner Selector */}
        <div>
          <div className="mb-1.5 font-mono text-[10px] font-semibold tracking-wider text-zinc-400">
            {t.cornerLabel}
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {CORNERS.map((corner) => {
              const active = settings.webcamCorner === corner;
              return (
                <button
                  key={corner}
                  type="button"
                  data-testid={`corner-${corner}`}
                  disabled={!settings.webcamEnabled}
                  aria-pressed={active}
                  onClick={() => update('webcamCorner', corner)}
                  className={`rounded-lg border py-1.5 font-mono text-[10px] font-semibold transition disabled:opacity-40 ${
                    active
                      ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                      : 'border-white/10 bg-[#09090b] text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {t.corners[corner]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Resolution Selector */}
        <div>
          <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] font-semibold tracking-wider text-zinc-400">
            <span>{t.resolutionLabel}</span>
            <Monitor className="h-3 w-3 text-zinc-500" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(['1080p', '720p'] as ResolutionPreset[]).map((res) => {
              const active = settings.resolution === res;
              return (
                <button
                  key={res}
                  type="button"
                  data-testid={`res-${res}`}
                  disabled={isRecording}
                  aria-pressed={active}
                  onClick={() => update('resolution', res)}
                  className={`rounded-xl border py-1.5 font-mono text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    active
                      ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                      : 'border-white/10 bg-[#09090b] text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {res === '1080p' ? '1080p Full HD' : '720p HD'}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-2 font-mono text-[10px] text-emerald-300">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
        <span>{t.panelFoot}</span>
      </div>
    </aside>
  );
}
