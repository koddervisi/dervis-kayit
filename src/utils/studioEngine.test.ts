import assert from 'node:assert/strict';
import {
  WALLPAPERS,
  DEFAULT_SETTINGS,
  computeFrameLayout,
  getOutputDimensions,
  getWallpaperById,
  pickSupportedMimeType,
  formatDuration,
  formatFileSize,
  buildRecordingFilename,
} from './studioEngine.ts';

// 1. Curated wallpapers count & uniqueness
assert.equal(WALLPAPERS.length, 6, 'Expected 6 curated studio wallpapers');
const ids = new Set(WALLPAPERS.map((w) => w.id));
assert.equal(ids.size, 6, 'Wallpaper IDs must be unique');
assert.equal(getWallpaperById('missing-id').id, WALLPAPERS[0].id, 'Fallback wallpaper should be first item');

// 2. Resolution presets
assert.deepEqual(getOutputDimensions('1080p'), { width: 1920, height: 1080 });
assert.deepEqual(getOutputDimensions('720p'), { width: 1280, height: 720 });

// 3. Frame layout geometry + aspect ratio preservation + padding clamping
const layout1080 = computeFrameLayout(1920, 1080, 1600, 900, DEFAULT_SETTINGS);
const expectedH = 1080 - DEFAULT_SETTINGS.padding * 2;
const expectedW = Math.round(expectedH * (16 / 9));
assert.equal(layout1080.frameY, DEFAULT_SETTINGS.padding);
assert.equal(layout1080.frameH, expectedH);
assert.equal(layout1080.frameW, expectedW);
assert.equal(layout1080.frameX, Math.round((1920 - expectedW) / 2));
assert.ok(layout1080.bubbleCx > 1500 && layout1080.bubbleCy > 800, 'BR bubble should sit in bottom-right corner');

const layoutTL = computeFrameLayout(1280, 720, 1920, 1080, {
  padding: 600, // huge padding should clamp safely
  borderRadius: 24,
  webcamCorner: 'tl',
});
assert.ok(layoutTL.frameW > 300 && layoutTL.frameH > 200, 'Clamped padding must keep visible frame');
assert.ok(layoutTL.bubbleCx < 300 && layoutTL.bubbleCy < 300, 'TL bubble should sit in top-left corner');

// 4. MIME selection priority
const vp9 = pickSupportedMimeType((m) => m === 'video/webm;codecs=vp9,opus');
assert.deepEqual(vp9, { mimeType: 'video/webm;codecs=vp9,opus', extension: 'webm' });
const mp4Only = pickSupportedMimeType((m) => m === 'video/mp4');
assert.deepEqual(mp4Only, { mimeType: 'video/mp4', extension: 'mp4' });
const noneSupported = pickSupportedMimeType(() => false);
assert.deepEqual(noneSupported, { mimeType: '', extension: 'webm' });

// 5. Formatting helpers
assert.equal(formatDuration(0), '00:00');
assert.equal(formatDuration(65_400), '01:05');
assert.equal(formatDuration(-500), '00:00');
assert.equal(formatFileSize(512), '512 B');
assert.equal(formatFileSize(15_360), '15.0 KB');
assert.equal(formatFileSize(2 * 1024 * 1024), '2.00 MB');

const fname = buildRecordingFilename('webm', new Date(2026, 11, 25, 9, 5, 7));
assert.equal(fname, 'dervis-kayit-20261225-090507.webm');

console.log('ALL studioEngine.test.ts ASSERTIONS PASSED');
