export type ResolutionPreset = '1080p' | '720p';
export type WebcamCorner = 'bl' | 'br' | 'tl' | 'tr';

export interface StudioWallpaper {
  id: string;
  nameTr: string;
  nameEn: string;
  stops: [string, string, string];
  glowA: string;
  glowB: string;
  cssPreview: string;
}

export interface StudioSettings {
  wallpaperId: string;
  padding: number;
  borderRadius: number;
  shadow: boolean;
  webcamEnabled: boolean;
  webcamCorner: WebcamCorner;
  resolution: ResolutionPreset;
}

export interface FrameLayout {
  frameX: number;
  frameY: number;
  frameW: number;
  frameH: number;
  radius: number;
  bubbleCx: number;
  bubbleCy: number;
  bubbleR: number;
}

export interface MimeSelection {
  mimeType: string;
  extension: 'webm' | 'mp4';
}

export const WALLPAPERS: StudioWallpaper[] = [
  {
    id: 'cobalt-studio',
    nameTr: 'Kobalt Stüdyo',
    nameEn: 'Cobalt Studio',
    stops: ['#0b132b', '#1d4ed8', '#06b6d4'],
    glowA: 'rgba(56, 189, 248, 0.38)',
    glowB: 'rgba(59, 130, 246, 0.35)',
    cssPreview: 'linear-gradient(135deg, #0b132b 0%, #1d4ed8 55%, #06b6d4 100%)',
  },
  {
    id: 'emerald-pulse',
    nameTr: 'Zümrüt Işık',
    nameEn: 'Emerald Pulse',
    stops: ['#052e2b', '#047857', '#10b981'],
    glowA: 'rgba(52, 211, 153, 0.4)',
    glowB: 'rgba(14, 165, 233, 0.28)',
    cssPreview: 'linear-gradient(135deg, #052e2b 0%, #047857 52%, #10b981 100%)',
  },
  {
    id: 'aurora-violet',
    nameTr: 'Aurora Mor',
    nameEn: 'Aurora Violet',
    stops: ['#1e103c', '#6d28d9', '#ec4899'],
    glowA: 'rgba(236, 72, 153, 0.38)',
    glowB: 'rgba(129, 140, 248, 0.36)',
    cssPreview: 'linear-gradient(135deg, #1e103c 0%, #6d28d9 52%, #ec4899 100%)',
  },
  {
    id: 'sunset-amber',
    nameTr: 'Gün Batımı',
    nameEn: 'Sunset Amber',
    stops: ['#2e102b', '#be185d', '#f59e0b'],
    glowA: 'rgba(251, 191, 36, 0.38)',
    glowB: 'rgba(244, 63, 94, 0.35)',
    cssPreview: 'linear-gradient(135deg, #2e102b 0%, #be185d 52%, #f59e0b 100%)',
  },
  {
    id: 'obsidian-chrome',
    nameTr: 'Obsidyen Metal',
    nameEn: 'Obsidian Chrome',
    stops: ['#09090b', '#1e293b', '#475569'],
    glowA: 'rgba(148, 163, 184, 0.25)',
    glowB: 'rgba(16, 185, 129, 0.2)',
    cssPreview: 'linear-gradient(135deg, #09090b 0%, #1e293b 55%, #475569 100%)',
  },
  {
    id: 'crimson-forge',
    nameTr: 'Kızıl Kor',
    nameEn: 'Crimson Forge',
    stops: ['#1f0914', '#991b1b', '#ea580c'],
    glowA: 'rgba(249, 115, 22, 0.36)',
    glowB: 'rgba(225, 29, 72, 0.35)',
    cssPreview: 'linear-gradient(135deg, #1f0914 0%, #991b1b 52%, #ea580c 100%)',
  },
];

export const DEFAULT_SETTINGS: StudioSettings = {
  wallpaperId: 'cobalt-studio',
  padding: 68,
  borderRadius: 22,
  shadow: true,
  webcamEnabled: true,
  webcamCorner: 'br',
  resolution: '1080p',
};

export function getOutputDimensions(resolution: ResolutionPreset): { width: number; height: number } {
  return resolution === '720p' ? { width: 1280, height: 720 } : { width: 1920, height: 1080 };
}

export function getWallpaperById(id: string): StudioWallpaper {
  return WALLPAPERS.find((w) => w.id === id) ?? WALLPAPERS[0];
}

export function computeFrameLayout(
  canvasW: number,
  canvasH: number,
  sourceW: number,
  sourceH: number,
  settings: Pick<StudioSettings, 'padding' | 'borderRadius' | 'webcamCorner'>,
): FrameLayout {
  const scaleFactor = canvasH / 1080;
  const maxPad = Math.min(canvasW, canvasH) * 0.28;
  const pad = Math.max(0, Math.min(settings.padding * scaleFactor, maxPad));

  const availW = Math.max(64, canvasW - pad * 2);
  const availH = Math.max(64, canvasH - pad * 2);
  const srcRatio = sourceW > 0 && sourceH > 0 ? sourceW / sourceH : 16 / 9;

  let frameW = availW;
  let frameH = frameW / srcRatio;
  if (frameH > availH) {
    frameH = availH;
    frameW = frameH * srcRatio;
  }

  const frameX = (canvasW - frameW) / 2;
  const frameY = (canvasH - frameH) / 2;
  const radius = Math.max(0, Math.min(settings.borderRadius * scaleFactor, Math.min(frameW, frameH) * 0.25));

  const bubbleR = Math.round(canvasH * 0.095);
  const margin = Math.round(canvasH * 0.042);
  const isLeft = settings.webcamCorner === 'bl' || settings.webcamCorner === 'tl';
  const isTop = settings.webcamCorner === 'tl' || settings.webcamCorner === 'tr';

  const bubbleCx = isLeft ? margin + bubbleR : canvasW - margin - bubbleR;
  const bubbleCy = isTop ? margin + bubbleR : canvasH - margin - bubbleR;

  return {
    frameX: Math.round(frameX),
    frameY: Math.round(frameY),
    frameW: Math.round(frameW),
    frameH: Math.round(frameH),
    radius: Math.round(radius),
    bubbleCx,
    bubbleCy,
    bubbleR,
  };
}

export function pickSupportedMimeType(isTypeSupported: (mime: string) => boolean): MimeSelection {
  const candidates: Array<{ mimeType: string; extension: 'webm' | 'mp4' }> = [
    { mimeType: 'video/webm;codecs=vp9,opus', extension: 'webm' },
    { mimeType: 'video/webm;codecs=vp8,opus', extension: 'webm' },
    { mimeType: 'video/webm;codecs=vp9', extension: 'webm' },
    { mimeType: 'video/webm;codecs=vp8', extension: 'webm' },
    { mimeType: 'video/webm', extension: 'webm' },
    { mimeType: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', extension: 'mp4' },
    { mimeType: 'video/mp4', extension: 'mp4' },
  ];
  for (const c of candidates) {
    if (isTypeSupported(c.mimeType)) return c;
  }
  return { mimeType: '', extension: 'webm' };
}

export function formatDuration(ms: number): string {
  const safeSec = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(safeSec / 60);
  const secs = safeSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function buildRecordingFilename(extension: string, now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `dervis-kayit-${y}${m}${d}-${hh}${mm}${ss}.${extension}`;
}

function roundedRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function renderDemoScreenWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  timeMs: number,
) {
  const s = w / 1600;
  ctx.save();
  ctx.translate(x, y);

  // Dark IDE window surface
  ctx.fillStyle = '#0c0f17';
  ctx.fillRect(0, 0, w, h);

  // macOS top titlebar
  const barH = Math.round(54 * s);
  ctx.fillStyle = '#141925';
  ctx.fillRect(0, 0, w, barH);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(0, barH - 1, w, 1);

  const dots: Array<[string, number]> = [
    ['#ff5f57', 26],
    ['#febc2e', 50],
    ['#28c840', 74],
  ];
  for (const [color, dx] of dots) {
    ctx.beginPath();
    ctx.fillStyle = color;
    ctx.arc(dx * s, barH / 2, 7.5 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  // Titlebar pill
  const pillW = 360 * s;
  const pillH = 28 * s;
  roundedRectPath(ctx, (w - pillW) / 2, (barH - pillH) / 2, pillW, pillH, 8 * s);
  ctx.fillStyle = '#0c0f17';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = Math.max(1, s);
  ctx.stroke();

  ctx.font = `600 ${Math.round(15 * s)}px "JetBrains Mono", monospace`;
  ctx.fillStyle = '#cbd5e1';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('dervis-kayit — studio-recorder.ts', w / 2, barH / 2 + 1 * s);

  // Left sidebar
  const sideW = Math.round(230 * s);
  ctx.fillStyle = '#0f131d';
  ctx.fillRect(0, barH, sideW, h - barH);
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.fillRect(sideW - 1, barH, 1, h - barH);

  const files = [
    { label: 'src/', dim: true },
    { label: '  studioEngine.ts', active: true },
    { label: '  RecorderApp.tsx', active: false },
    { label: '  ControlPanel.tsx', active: false },
    { label: '  wallpapers.ts', active: false },
    { label: 'tests/', dim: true },
    { label: '  layout.test.ts', active: false },
  ];
  ctx.textAlign = 'left';
  ctx.font = `500 ${Math.round(15 * s)}px "JetBrains Mono", monospace`;
  files.forEach((f, idx) => {
    const fy = barH + (34 + idx * 38) * s;
    if (f.active) {
      roundedRectPath(ctx, 12 * s, fy - 14 * s, sideW - 24 * s, 28 * s, 7 * s);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
      ctx.fill();
    }
    ctx.fillStyle = f.active ? '#34d399' : f.dim ? '#64748b' : '#94a3b8';
    ctx.fillText(f.label, 22 * s, fy);
  });

  // Main code pane (top-left of content)
  const contentX = sideW + 28 * s;
  const contentW = w - sideW - 56 * s;
  const codeW = contentW * 0.56;
  const codeY = barH + 26 * s;
  const codeH = h - barH - 220 * s;

  roundedRectPath(ctx, contentX, codeY, codeW, codeH, 14 * s);
  ctx.fillStyle = '#111622';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.stroke();

  const codeLines: Array<{ num: string; tokens: Array<[string, string]> }> = [
    { num: '01', tokens: [['export ', '#c084fc'], ['async function ', '#60a5fa'], ['captureStudio', '#34d399'], ['() {', '#e2e8f0']] },
    { num: '02', tokens: [['  const ', '#c084fc'], ['stream ', '#e2e8f0'], ['= await ', '#94a3b8'], ['navigator.mediaDevices', '#38bdf8']] },
    { num: '03', tokens: [['    .', '#94a3b8'], ['getDisplayMedia', '#fbbf24'], ['({ video: { frameRate: ', '#e2e8f0'], ['60', '#f472b6'], [' } });', '#e2e8f0']] },
    { num: '04', tokens: [['  const ', '#c084fc'], ['compositor ', '#e2e8f0'], ['= createCanvas2D(', '#94a3b8'], ['1920, 1080', '#34d399'], [');', '#94a3b8']] },
    { num: '05', tokens: [['  compositor.', '#e2e8f0'], ['applyWallpaper', '#38bdf8'], ['(', '#e2e8f0'], ['"cobalt-studio"', '#fbbf24'], [');', '#e2e8f0']] },
    { num: '06', tokens: [['  compositor.', '#e2e8f0'], ['setRoundedFrame', '#38bdf8'], ['({ radius: ', '#e2e8f0'], ['22', '#f472b6'], [', shadow: ', '#e2e8f0'], ['true', '#34d399'], [' });', '#e2e8f0']] },
    { num: '07', tokens: [['  const ', '#c084fc'], ['recorder ', '#e2e8f0'], ['= new ', '#c084fc'], ['MediaRecorder', '#fbbf24'], ['(canvasStream);', '#e2e8f0']] },
    { num: '08', tokens: [['  return ', '#c084fc'], ['{ serverBytes: ', '#e2e8f0'], ['0', '#34d399'], [', watermark: ', '#e2e8f0'], ['false', '#34d399'], [' };', '#e2e8f0']] },
    { num: '09', tokens: [['}', '#e2e8f0']] },
  ];

  const activeLine = Math.floor((timeMs / 900) % codeLines.length);
  ctx.font = `500 ${Math.round(16 * s)}px "JetBrains Mono", monospace`;
  codeLines.forEach((line, idx) => {
    const ly = codeY + (44 + idx * 44) * s;
    if (idx === activeLine) {
      ctx.fillStyle = 'rgba(59, 130, 246, 0.14)';
      ctx.fillRect(contentX + 2, ly - 18 * s, codeW - 4, 34 * s);
    }
    ctx.fillStyle = '#475569';
    ctx.fillText(line.num, contentX + 18 * s, ly);
    let tx = contentX + 56 * s;
    for (const [text, color] of line.tokens) {
      ctx.fillStyle = color;
      ctx.fillText(text, tx, ly);
      tx += ctx.measureText(text).width;
    }
    if (idx === activeLine && Math.floor(timeMs / 400) % 2 === 0) {
      ctx.fillStyle = '#34d399';
      ctx.fillRect(tx + 3 * s, ly - 10 * s, 9 * s, 20 * s);
    }
  });

  // Right live telemetry dashboard card
  const dashX = contentX + codeW + 22 * s;
  const dashW = contentW - codeW - 22 * s;
  roundedRectPath(ctx, dashX, codeY, dashW, codeH, 14 * s);
  ctx.fillStyle = '#111622';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.stroke();

  ctx.font = `700 ${Math.round(17 * s)}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('LOCAL ENCODER TELEMETRY', dashX + 22 * s, codeY + 34 * s);

  // Live animated badge
  const pulse = 0.55 + 0.45 * Math.sin(timeMs / 260);
  ctx.beginPath();
  ctx.fillStyle = `rgba(16, 185, 129, ${pulse.toFixed(2)})`;
  ctx.arc(dashX + dashW - 34 * s, codeY + 34 * s, 7 * s, 0, Math.PI * 2);
  ctx.fill();

  // Animated bar chart
  const bars = 12;
  const chartX = dashX + 22 * s;
  const chartY = codeY + 72 * s;
  const chartW = dashW - 44 * s;
  const chartH = 190 * s;
  const barGap = 10 * s;
  const barW = (chartW - barGap * (bars - 1)) / bars;

  for (let i = 0; i < bars; i++) {
    const wave = 0.35 + 0.58 * Math.abs(Math.sin(timeMs / 750 + i * 0.55));
    const bh = Math.max(18 * s, chartH * wave);
    const bx = chartX + i * (barW + barGap);
    const by = chartY + chartH - bh;
    const grad = ctx.createLinearGradient(bx, by, bx, chartY + chartH);
    grad.addColorStop(0, '#34d399');
    grad.addColorStop(1, '#2563eb');
    roundedRectPath(ctx, bx, by, barW, bh, 6 * s);
    ctx.fillStyle = grad;
    ctx.fill();
  }

  // Metric pills inside dashboard
  const metrics = [
    { k: 'SERVER UPLOAD', v: '0 BYTE', accent: '#34d399' },
    { k: 'RENDER ENGINE', v: 'CANVAS 2D · 60 FPS', accent: '#60a5fa' },
    { k: 'SUBSCRIPTION', v: '$0 / FOREVER', accent: '#fbbf24' },
  ];
  metrics.forEach((m, idx) => {
    const my = chartY + chartH + (26 + idx * 54) * s;
    roundedRectPath(ctx, chartX, my, chartW, 42 * s, 9 * s);
    ctx.fillStyle = '#0b0f18';
    ctx.fill();
    ctx.font = `600 ${Math.round(13 * s)}px "JetBrains Mono", monospace`;
    ctx.fillStyle = '#64748b';
    ctx.fillText(m.k, chartX + 14 * s, my + 22 * s);
    ctx.textAlign = 'right';
    ctx.fillStyle = m.accent;
    ctx.fillText(m.v, chartX + chartW - 14 * s, my + 22 * s);
    ctx.textAlign = 'left';
  });

  // Bottom terminal strip
  const termY = codeY + codeH + 20 * s;
  const termH = h - termY - 22 * s;
  roundedRectPath(ctx, contentX, termY, contentW, termH, 14 * s);
  ctx.fillStyle = '#0a0d14';
  ctx.fill();
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.28)';
  ctx.stroke();

  const pct = Math.min(100, Math.floor(((timeMs / 40) % 100)));
  ctx.font = `600 ${Math.round(15 * s)}px "JetBrains Mono", monospace`;
  ctx.fillStyle = '#34d399';
  ctx.fillText(`$ dervis-kayit --codec vp9 --resolution 1080p --watermark none`, contentX + 20 * s, termY + 34 * s);
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(`✓ Canvas compositor locked · 0 network requests · stream buffer ${pct}%`, contentX + 20 * s, termY + 68 * s);

  // Progress bar inside terminal
  const progX = contentX + 20 * s;
  const progY = termY + 96 * s;
  const progW = contentW - 40 * s;
  roundedRectPath(ctx, progX, progY, progW, 12 * s, 6 * s);
  ctx.fillStyle = '#1e293b';
  ctx.fill();
  roundedRectPath(ctx, progX, progY, Math.max(16 * s, (progW * pct) / 100), 12 * s, 6 * s);
  ctx.fillStyle = '#10b981';
  ctx.fill();

  // Animated smooth cursor gliding across the demo IDE
  const curX = contentX + contentW * (0.28 + 0.34 * Math.sin(timeMs / 1600));
  const curY = codeY + codeH * (0.42 + 0.25 * Math.cos(timeMs / 1300));
  ctx.save();
  ctx.translate(curX, curY);
  // Subtle click ripple
  const ripple = (timeMs % 1800) / 1800;
  if (ripple < 0.35) {
    ctx.beginPath();
    ctx.arc(0, 0, (10 + ripple * 65) * s, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(52, 211, 153, ${(0.75 * (1 - ripple / 0.35)).toFixed(2)})`;
    ctx.lineWidth = 2.5 * s;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 26 * s);
  ctx.lineTo(7 * s, 20 * s);
  ctx.lineTo(13 * s, 30 * s);
  ctx.lineTo(17 * s, 28 * s);
  ctx.lineTo(11 * s, 18 * s);
  ctx.lineTo(20 * s, 18 * s);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#09090b';
  ctx.lineWidth = 2 * s;
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

function renderDemoAvatarBubble(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  timeMs: number,
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  // Studio backdrop inside camera bubble
  const bg = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  bg.addColorStop(0, '#1e293b');
  bg.addColorStop(0.55, '#0f172a');
  bg.addColorStop(1, '#064e3b');
  ctx.fillStyle = bg;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Ambient studio rim light
  const rim = ctx.createRadialGradient(cx + r * 0.45, cy - r * 0.4, r * 0.05, cx + r * 0.4, cy - r * 0.4, r * 0.9);
  rim.addColorStop(0, 'rgba(52, 211, 153, 0.35)');
  rim.addColorStop(1, 'rgba(52, 211, 153, 0)');
  ctx.fillStyle = rim;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  const bob = Math.sin(timeMs / 650) * r * 0.025;

  // Shoulders / hoodie
  ctx.fillStyle = '#18181b';
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.92 + bob, r * 0.72, r * 0.56, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = Math.max(2, r * 0.03);
  ctx.stroke();

  // Neck
  ctx.fillStyle = '#eab696';
  ctx.fillRect(cx - r * 0.14, cy + r * 0.24 + bob, r * 0.28, r * 0.26);

  // Head
  ctx.fillStyle = '#f3c6a5';
  ctx.beginPath();
  ctx.ellipse(cx, cy - r * 0.02 + bob, r * 0.34, r * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair / dark beanie silhouette
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.14 + bob, r * 0.35, Math.PI * 1.02, Math.PI * 1.98);
  ctx.fill();

  // Glasses
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = Math.max(2, r * 0.035);
  ctx.strokeRect(cx - r * 0.26, cy - r * 0.08 + bob, r * 0.21, r * 0.14);
  ctx.strokeRect(cx + r * 0.05, cy - r * 0.08 + bob, r * 0.21, r * 0.14);
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.05, cy - r * 0.01 + bob);
  ctx.lineTo(cx + r * 0.05, cy - r * 0.01 + bob);
  ctx.stroke();

  // Smile / talking indicator
  const talk = 0.02 + 0.02 * Math.abs(Math.sin(timeMs / 180));
  ctx.fillStyle = '#7c2d12';
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.17 + bob, r * 0.1, r * talk, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mini live mic waveform pill at bottom of bubble
  const pillW = r * 0.72;
  const pillH = r * 0.22;
  roundedRectPath(ctx, cx - pillW / 2, cy + r * 0.62, pillW, pillH, pillH / 2);
  ctx.fillStyle = 'rgba(9, 9, 11, 0.78)';
  ctx.fill();
  for (let i = -2; i <= 2; i++) {
    const amp = 0.3 + 0.65 * Math.abs(Math.sin(timeMs / 140 + i * 0.9));
    const bh = pillH * 0.62 * amp;
    ctx.fillStyle = '#34d399';
    ctx.fillRect(cx + i * (r * 0.1) - r * 0.025, cy + r * 0.73 - bh / 2, r * 0.05, bh);
  }

  ctx.restore();
}

export function renderStudioFrame(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  canvasH: number,
  screenVideo: HTMLVideoElement | null,
  webcamVideo: HTMLVideoElement | null,
  useDemoScreen: boolean,
  settings: StudioSettings,
  timeMs: number,
): FrameLayout {
  const wp = getWallpaperById(settings.wallpaperId);

  // 1. Multi-stop studio gradient wallpaper
  const bgGrad = ctx.createLinearGradient(0, 0, canvasW, canvasH);
  bgGrad.addColorStop(0, wp.stops[0]);
  bgGrad.addColorStop(0.52, wp.stops[1]);
  bgGrad.addColorStop(1, wp.stops[2]);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, canvasW, canvasH);

  // Soft mesh ambient studio glows
  const glow1 = ctx.createRadialGradient(canvasW * 0.18, canvasH * 0.2, 10, canvasW * 0.18, canvasH * 0.2, canvasW * 0.55);
  glow1.addColorStop(0, wp.glowA);
  glow1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, canvasW, canvasH);

  const glow2 = ctx.createRadialGradient(canvasW * 0.85, canvasH * 0.82, 10, canvasW * 0.85, canvasH * 0.82, canvasW * 0.52);
  glow2.addColorStop(0, wp.glowB);
  glow2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, canvasW, canvasH);

  const hasLiveScreen = Boolean(screenVideo && screenVideo.readyState >= 2 && screenVideo.videoWidth > 0);
  const srcW = hasLiveScreen ? screenVideo!.videoWidth : 1600;
  const srcH = hasLiveScreen ? screenVideo!.videoHeight : 900;

  const layout = computeFrameLayout(canvasW, canvasH, srcW, srcH, settings);

  // 2. Drop shadow behind rounded screen window
  if (settings.shadow) {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
    ctx.shadowBlur = Math.round(52 * (canvasH / 1080));
    ctx.shadowOffsetY = Math.round(24 * (canvasH / 1080));
    roundedRectPath(ctx, layout.frameX, layout.frameY, layout.frameW, layout.frameH, layout.radius);
    ctx.fillStyle = '#09090b';
    ctx.fill();
    ctx.restore();
  }

  // 3. Clipped rounded screen frame
  ctx.save();
  roundedRectPath(ctx, layout.frameX, layout.frameY, layout.frameW, layout.frameH, layout.radius);
  ctx.clip();

  if (hasLiveScreen) {
    ctx.drawImage(screenVideo!, layout.frameX, layout.frameY, layout.frameW, layout.frameH);
  } else if (useDemoScreen) {
    renderDemoScreenWindow(ctx, layout.frameX, layout.frameY, layout.frameW, layout.frameH, timeMs);
  } else {
    ctx.fillStyle = '#0c0f17';
    ctx.fillRect(layout.frameX, layout.frameY, layout.frameW, layout.frameH);
  }
  ctx.restore();

  // Crisp subtle glass border around window
  ctx.save();
  roundedRectPath(ctx, layout.frameX, layout.frameY, layout.frameW, layout.frameH, layout.radius);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = Math.max(1.5, 2 * (canvasH / 1080));
  ctx.stroke();
  ctx.restore();

  // 4. Circular webcam bubble overlay
  if (settings.webcamEnabled) {
    const { bubbleCx, bubbleCy, bubbleR } = layout;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = Math.round(28 * (canvasH / 1080));
    ctx.shadowOffsetY = Math.round(10 * (canvasH / 1080));
    ctx.beginPath();
    ctx.arc(bubbleCx, bubbleCy, bubbleR, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.restore();

    const hasLiveCam = Boolean(webcamVideo && webcamVideo.readyState >= 2 && webcamVideo.videoWidth > 0);
    if (hasLiveCam) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(bubbleCx, bubbleCy, bubbleR, 0, Math.PI * 2);
      ctx.clip();
      const vw = webcamVideo!.videoWidth;
      const vh = webcamVideo!.videoHeight;
      const side = Math.min(vw, vh);
      const sx = (vw - side) / 2;
      const sy = (vh - side) / 2;
      // Mirror webcam horizontally for natural presenter view
      ctx.translate(bubbleCx * 2, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(webcamVideo!, sx, sy, side, side, bubbleCx - bubbleR, bubbleCy - bubbleR, bubbleR * 2, bubbleR * 2);
      ctx.restore();
    } else {
      renderDemoAvatarBubble(ctx, bubbleCx, bubbleCy, bubbleR, timeMs);
    }

    // Glowing ring around bubble
    ctx.save();
    ctx.beginPath();
    ctx.arc(bubbleCx, bubbleCy, bubbleR, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = Math.max(2.5, 4 * (canvasH / 1080));
    ctx.stroke();
    ctx.restore();
  }

  return layout;
}
