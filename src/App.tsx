import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  CircleDot,
  Download,
  Monitor,
  MonitorOff,
  ShieldCheck,
  Sparkles,
  Square,
} from 'lucide-react';
import { ControlPanel } from './components/ControlPanel';
import { TopBar } from './components/TopBar';
import { detectInitialLang, I18N, type Lang } from './i18n';
import {
  buildRecordingFilename,
  DEFAULT_SETTINGS,
  formatDuration,
  formatFileSize,
  getOutputDimensions,
  pickSupportedMimeType,
  renderStudioFrame,
  type StudioSettings,
} from './utils/studioEngine';

interface RecordedClip {
  blob: Blob;
  url: string;
  filename: string;
  durationMs: number;
  sizeBytes: number;
  extension: string;
  resolution: string;
}

function triggerDownload(url: string, filename: string) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectInitialLang());
  const [settings, setSettings] = useState<StudioSettings>(DEFAULT_SETTINGS);
  const [useDemoScreen, setUseDemoScreen] = useState(false);
  const [hasLiveScreen, setHasLiveScreen] = useState(false);
  const [hasLiveCamera, setHasLiveCamera] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [recordedClip, setRecordedClip] = useState<RecordedClip | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const screenVideoRef = useRef<HTMLVideoElement | null>(null);
  const webcamVideoRef = useRef<HTMLVideoElement | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const webcamStreamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordStartRef = useRef<number>(0);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const demoRef = useRef(useDemoScreen);
  demoRef.current = useDemoScreen;

  const t = I18N[lang];
  const dims = getOutputDimensions(settings.resolution);
  const hasSource = hasLiveScreen || useDemoScreen;

  const handleLangChange = (next: Lang) => {
    setLang(next);
    try {
      localStorage.setItem('dervis-kayit-lang', next);
    } catch {
      // ignore storage restrictions
    }
    const url = new URL(window.location.href);
    url.searchParams.set('lang', next);
    window.history.replaceState({}, '', url.toString());
  };

  // Continuous 2D studio canvas compositor loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const draw = (now: number) => {
      const cur = settingsRef.current;
      const { width, height } = getOutputDimensions(cur.resolution);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      renderStudioFrame(
        ctx,
        width,
        height,
        screenVideoRef.current,
        webcamVideoRef.current,
        demoRef.current,
        cur,
        now,
      );
    };

    const tick = (now: number) => {
      draw(now);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    // Keep compositor frames pumping at 30fps even if backgrounded/headless
    const fallbackTimer = window.setInterval(() => draw(performance.now()), 33);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearInterval(fallbackTimer);
    };
  }, []);

  // Recording timer
  useEffect(() => {
    if (!isRecording) return;
    const id = window.setInterval(() => {
      setElapsedMs(Date.now() - recordStartRef.current);
    }, 150);
    return () => window.clearInterval(id);
  }, [isRecording]);

  // Cleanup media streams & object URLs on unmount
  useEffect(() => {
    return () => {
      screenStreamRef.current?.getTracks().forEach((tr) => tr.stop());
      webcamStreamRef.current?.getTracks().forEach((tr) => tr.stop());
    };
  }, []);

  useEffect(() => {
    return () => {
      if (recordedClip?.url) URL.revokeObjectURL(recordedClip.url);
    };
  }, [recordedClip]);

  const stopScreenStream = () => {
    screenStreamRef.current?.getTracks().forEach((tr) => tr.stop());
    screenStreamRef.current = null;
    if (screenVideoRef.current) screenVideoRef.current.srcObject = null;
    setHasLiveScreen(false);
  };

  const handleShareScreen = async () => {
    setStatusError(null);
    if (hasLiveScreen) {
      stopScreenStream();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 30 },
        audio: true,
      });
      screenStreamRef.current = stream;
      const video = screenVideoRef.current;
      if (video) {
        video.srcObject = stream;
        await video.play();
      }
      stream.getVideoTracks()[0]?.addEventListener('ended', () => {
        stopScreenStream();
      });
      setUseDemoScreen(false);
      setHasLiveScreen(true);
    } catch {
      setStatusError(t.errorScreen);
    }
  };

  const handleTryDemo = () => {
    setStatusError(null);
    stopScreenStream();
    setUseDemoScreen(true);
  };

  const handleToggleCamera = async () => {
    setStatusError(null);
    if (hasLiveCamera) {
      webcamStreamRef.current?.getTracks().forEach((tr) => tr.stop());
      webcamStreamRef.current = null;
      if (webcamVideoRef.current) webcamVideoRef.current.srcObject = null;
      setHasLiveCamera(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 480, height: 480, facingMode: 'user' },
        audio: false,
      });
      webcamStreamRef.current = stream;
      const video = webcamVideoRef.current;
      if (video) {
        video.srcObject = stream;
        await video.play();
      }
      setHasLiveCamera(true);
      setSettings((prev) => ({ ...prev, webcamEnabled: true }));
    } catch {
      setStatusError(t.errorCamera);
      setSettings((prev) => ({ ...prev, webcamEnabled: true }));
    }
  };

  const handleStartOrStopRecording = () => {
    setStatusError(null);
    if (isRecording) {
      recorderRef.current?.stop();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === 'undefined') {
      setStatusError(t.errorRecorder);
      return;
    }

    // Automatically activate live studio demo if no source was picked yet
    if (!hasLiveScreen && !useDemoScreen) {
      setUseDemoScreen(true);
    }

    const canvasStream = canvas.captureStream(30);
    const audioTracks = screenStreamRef.current?.getAudioTracks() ?? [];
    for (const track of audioTracks) {
      canvasStream.addTrack(track);
    }

    const { mimeType, extension } = pickSupportedMimeType((m) => MediaRecorder.isTypeSupported(m));
    const options: MediaRecorderOptions = mimeType
      ? { mimeType, videoBitsPerSecond: settings.resolution === '1080p' ? 5_000_000 : 2_800_000 }
      : { videoBitsPerSecond: 4_000_000 };

    chunksRef.current = [];
    const recorder = new MediaRecorder(canvasStream, options);
    recorderRef.current = recorder;

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
    };

    recorder.onstop = () => {
      const finalDuration = Math.max(500, Date.now() - recordStartRef.current);
      const blob = new Blob(chunksRef.current, { type: mimeType || 'video/webm' });
      const url = URL.createObjectURL(blob);
      const filename = buildRecordingFilename(extension);
      setRecordedClip({
        blob,
        url,
        filename,
        durationMs: finalDuration,
        sizeBytes: blob.size,
        extension,
        resolution: settingsRef.current.resolution,
      });
      setIsRecording(false);
    };

    recordStartRef.current = Date.now();
    setElapsedMs(0);
    setRecordedClip(null);
    setIsRecording(true);
    recorder.start(250);
  };

  return (
    <div className="studio-grid-bg flex min-h-screen flex-col">
      <TopBar
        lang={lang}
        t={t}
        onLangChange={handleLangChange}
        onTryDemo={handleTryDemo}
        demoActive={useDemoScreen}
      />

      {/* Hidden source video elements for Canvas 2D compositor */}
      <video ref={screenVideoRef} muted playsInline className="hidden" />
      <video ref={webcamVideoRef} muted playsInline className="hidden" />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-3">
        <div className="grid grid-cols-1 items-start gap-3.5 md:grid-cols-[1fr_300px]">
          {/* Left Studio Stage + Controls + Download Card */}
          <section className="flex flex-col gap-3">
            {/* Live Canvas Preview */}
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#111216] shadow-2xl">
              <canvas
                ref={canvasRef}
                data-testid="studio-canvas"
                className="block aspect-video w-full bg-[#09090b]"
              />

              {/* Top-left live status badge */}
              <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2 rounded-full border border-white/15 bg-black/70 px-2.5 py-1 font-mono text-[11px] font-semibold backdrop-blur-md">
                {isRecording ? (
                  <>
                    <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-rose-500" />
                    <span className="text-rose-300">{t.recordingLive}</span>
                    <span data-testid="rec-timer" className="text-white">
                      {formatDuration(elapsedMs)}
                    </span>
                  </>
                ) : hasSource ? (
                  <>
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span className="text-emerald-300">{t.previewReady}</span>
                  </>
                ) : (
                  <>
                    <span className="h-2 w-2 rounded-full bg-zinc-400" />
                    <span className="text-zinc-300">{t.idleBadge}</span>
                  </>
                )}
              </div>

              {/* Top-right resolution badge */}
              <div className="pointer-events-none absolute top-3 right-3 rounded-full border border-white/15 bg-black/70 px-2.5 py-1 font-mono text-[11px] text-zinc-200 backdrop-blur-md">
                {dims.width}×{dims.height} · 30fps
              </div>

              {/* Empty state launcher overlay */}
              {!hasSource && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/55 p-6 text-center backdrop-blur-[2px]">
                  <h1 className="max-w-md text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                    {t.emptyTitle}
                  </h1>
                  <p className="mt-2 max-w-md text-xs leading-relaxed text-zinc-300">
                    {t.emptySub}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      data-testid="btn-hero-share"
                      onClick={handleShareScreen}
                      className="flex items-center gap-2 rounded-xl bg-blue-500 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-blue-500/25 transition hover:bg-blue-400"
                    >
                      <Monitor className="h-4 w-4" />
                      <span>{t.shareScreen}</span>
                    </button>
                    <button
                      type="button"
                      data-testid="btn-hero-demo"
                      onClick={handleTryDemo}
                      className="flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-[#05140E] shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>{t.tryDemo}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Studio Action Dock */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#111216] px-3.5 py-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="btn-share-screen"
                  onClick={handleShareScreen}
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    hasLiveScreen
                      ? 'border-blue-400/60 bg-blue-500/20 text-blue-200'
                      : 'border-white/10 bg-[#09090b] text-zinc-200 hover:border-white/25'
                  }`}
                >
                  {hasLiveScreen ? <MonitorOff className="h-3.5 w-3.5" /> : <Monitor className="h-3.5 w-3.5" />}
                  <span>{hasLiveScreen ? t.stopScreen : t.shareScreen}</span>
                </button>

                <button
                  type="button"
                  data-testid="btn-demo-screen"
                  onClick={handleTryDemo}
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    useDemoScreen
                      ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                      : 'border-white/10 bg-[#09090b] text-zinc-200 hover:border-white/25'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{useDemoScreen ? t.demoActive : t.tryDemo}</span>
                </button>

                <button
                  type="button"
                  data-testid="btn-camera"
                  onClick={handleToggleCamera}
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    hasLiveCamera
                      ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                      : 'border-white/10 bg-[#09090b] text-zinc-300 hover:border-white/25'
                  }`}
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>{hasLiveCamera ? t.cameraOn : t.cameraOff}</span>
                </button>
              </div>

              <button
                type="button"
                data-testid="btn-record"
                onClick={handleStartOrStopRecording}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  isRecording
                    ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30 hover:bg-rose-400'
                    : 'bg-emerald-500 text-[#05140E] shadow-lg shadow-emerald-500/25 hover:bg-emerald-400'
                }`}
              >
                {isRecording ? (
                  <>
                    <Square className="h-3.5 w-3.5 fill-current" />
                    <span>
                      {t.stopRecording} ({formatDuration(elapsedMs)})
                    </span>
                  </>
                ) : (
                  <>
                    <CircleDot className="h-4 w-4" />
                    <span>{t.startRecording}</span>
                  </>
                )}
              </button>
            </div>

            {statusError && (
              <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                {statusError}
              </div>
            )}

            {/* Completed Recording Download Card */}
            {recordedClip ? (
              <div
                data-testid="download-card"
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-emerald-200">{t.downloadReadyTitle}</div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-[11px] text-zinc-300">
                      <span>{recordedClip.filename}</span>
                      <span>·</span>
                      <span>{formatDuration(recordedClip.durationMs)}</span>
                      <span>·</span>
                      <span className="font-semibold text-emerald-300">
                        {formatFileSize(recordedClip.sizeBytes)}
                      </span>
                      <span>·</span>
                      <span>{recordedClip.resolution}</span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-200">
                        <ShieldCheck className="h-3 w-3" />
                        {t.zeroServerProof}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="btn-download"
                  onClick={() => triggerDownload(recordedClip.url, recordedClip.filename)}
                  className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-[#05140E] transition hover:bg-emerald-400"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>
                    {t.downloadBtn} (.{recordedClip.extension})
                  </span>
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#111216]/70 px-4 py-2.5 font-mono text-[11px] text-zinc-400">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  <span>{t.privacyBadge}</span>
                </div>
                <span className="text-zinc-500">WebM / VP9 · 0 TL</span>
              </div>
            )}
          </section>

          {/* Right Studio Control Panel */}
          <ControlPanel
            lang={lang}
            t={t}
            settings={settings}
            isRecording={isRecording}
            onChange={setSettings}
          />
        </div>
      </main>
    </div>
  );
}
