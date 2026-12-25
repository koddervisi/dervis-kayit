export type Lang = 'tr' | 'en';

export interface Dict {
  appName: string;
  appSubtitle: string;
  privacyBadge: string;
  privacyShort: string;
  shareScreen: string;
  stopScreen: string;
  tryDemo: string;
  demoActive: string;
  cameraOn: string;
  cameraOff: string;
  startRecording: string;
  stopRecording: string;
  recordingLive: string;
  previewReady: string;
  idleBadge: string;
  emptyTitle: string;
  emptySub: string;
  panelTitle: string;
  wallpapersLabel: string;
  paddingLabel: string;
  radiusLabel: string;
  shadowLabel: string;
  webcamLabel: string;
  cornerLabel: string;
  resolutionLabel: string;
  panelFoot: string;
  downloadReadyTitle: string;
  downloadBtn: string;
  recordAgain: string;
  zeroServerProof: string;
  errorScreen: string;
  errorCamera: string;
  errorRecorder: string;
  corners: {
    bl: string;
    br: string;
    tl: string;
    tr: string;
  };
}

export const I18N: Record<Lang, Dict> = {
  tr: {
    appName: 'Derviş Kayıt',
    appSubtitle: 'Stüdyo Ekran & Kamera Kaydedici',
    privacyBadge: '0 Byte Sunucu · %100 Tarayıcı İçi',
    privacyShort: '0 Byte Sunucu',
    shareScreen: 'Ekranı Paylaş',
    stopScreen: 'Ekranı Kapat',
    tryDemo: 'Örnek Ekranla Dene',
    demoActive: 'Canlı Stüdyo Demo',
    cameraOn: 'Kamera Açık',
    cameraOff: 'Kamera Ekle',
    startRecording: 'Kaydı Başlat',
    stopRecording: 'Kaydı Durdur',
    recordingLive: 'KAYITTA',
    previewReady: 'CANLI ÖNİZLEME',
    idleBadge: 'KAYNAK BEKLENİYOR',
    emptyTitle: 'Sinematik Ekran Kaydına Hazır',
    emptySub:
      'Ekranını paylaş veya tek tıkla canlı stüdyo demo ekranını aç — gradyan çerçeve, yuvarlatılmış köşe ve kamera balonuyla 1080p kaydet.',
    panelTitle: 'Stüdyo Ayarları',
    wallpapersLabel: 'STÜDYO ARKA PLANI',
    paddingLabel: 'Çerçeve Boşluğu',
    radiusLabel: 'Köşe Yuvarlaklığı',
    shadowLabel: 'Derin Gölge',
    webcamLabel: 'Kamera Balonu',
    cornerLabel: 'Balon Köşesi',
    resolutionLabel: 'ÇIKTI ÇÖZÜNÜRLÜĞÜ',
    panelFoot: '0 Byte Sunucu · Yerel MediaRecorder · Filigransız',
    downloadReadyTitle: 'Kayıt Hazır — %100 Tarayıcıda Oluşturuldu',
    downloadBtn: 'Videoyu İndir',
    recordAgain: 'Yeni Kayıt',
    zeroServerProof: '0 Byte Yüklendi',
    errorScreen: 'Ekran paylaşımı iptal edildi veya izin verilmedi.',
    errorCamera: 'Kamera açılamadı — demo avatar kullanılıyor.',
    errorRecorder: 'Bu tarayıcı MediaRecorder video kaydını desteklemiyor.',
    corners: { bl: 'Sol Alt', br: 'Sağ Alt', tl: 'Sol Üst', tr: 'Sağ Üst' },
  },
  en: {
    appName: 'Dervis Record',
    appSubtitle: 'Studio Screen & Webcam Recorder',
    privacyBadge: '0 Bytes Server · 100% In-Browser',
    privacyShort: '0 Bytes Server',
    shareScreen: 'Share Screen',
    stopScreen: 'Stop Screen',
    tryDemo: 'Try Demo Screen',
    demoActive: 'Live Studio Demo',
    cameraOn: 'Camera On',
    cameraOff: 'Add Camera',
    startRecording: 'Start Recording',
    stopRecording: 'Stop Recording',
    recordingLive: 'RECORDING',
    previewReady: 'LIVE PREVIEW',
    idleBadge: 'NO SOURCE',
    emptyTitle: 'Ready for Studio-Grade Screen Capture',
    emptySub:
      'Share your screen or launch the interactive demo window — record crisp 1080p video with gradient frames, rounded corners & webcam bubble.',
    panelTitle: 'Studio Controls',
    wallpapersLabel: 'STUDIO WALLPAPER',
    paddingLabel: 'Frame Padding',
    radiusLabel: 'Corner Radius',
    shadowLabel: 'Drop Shadow',
    webcamLabel: 'Webcam Bubble',
    cornerLabel: 'Bubble Corner',
    resolutionLabel: 'OUTPUT RESOLUTION',
    panelFoot: '0 Bytes Server · Local MediaRecorder · No Watermark',
    downloadReadyTitle: 'Recording Ready — Rendered 100% Locally',
    downloadBtn: 'Download Video',
    recordAgain: 'Record New',
    zeroServerProof: '0 Bytes Uploaded',
    errorScreen: 'Screen sharing was cancelled or blocked.',
    errorCamera: 'Camera unavailable — using animated avatar fallback.',
    errorRecorder: 'MediaRecorder video capture is unsupported in this browser.',
    corners: { bl: 'Bottom L', br: 'Bottom R', tl: 'Top L', tr: 'Top R' },
  },
};

export function detectInitialLang(): Lang {
  const params = new URLSearchParams(window.location.search);
  const q = params.get('lang');
  if (q === 'en' || q === 'tr') return q;
  try {
    const saved = localStorage.getItem('dervis-kayit-lang');
    if (saved === 'en' || saved === 'tr') return saved;
  } catch {
    // ignore storage restrictions
  }
  return 'tr';
}
