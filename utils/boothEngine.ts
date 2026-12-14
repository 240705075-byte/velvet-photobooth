import { Platform } from 'react-native';

export interface FilterPreset {
  id: string;
  name: string;
  cssFilter: string;
  overlayColor?: string;
  isFisheye?: boolean;
  isGlow?: boolean;
}

export type StripFrameStyle =
  | 'film_reel_black'
  | 'film_reel_gold'
  | 'ticket_barcode_maroon'
  | 'ticket_barcode_cream'
  | 'music_player_dark'
  | 'music_player_snow'
  | 'stamp_crimson'
  | 'stamp_denim'
  | 'doodle_bowery'
  | 'doodle_pink'
  | 'vintage_paper_lace'
  | 'velvet_curtain_luxe'
  | 'cinema_premiere'
  | 'cyber_hud_lens'
  | 'coquette_ribbon'
  | 'retro_newspaper'
  | 'emerald_club'
  | 'polaroid_classic'
  | 'midnight_starlight'
  | 'espresso_minimal';

export interface StripTemplate {
  id: string;
  name: string;
  tag: string;
  frameStyle: StripFrameStyle;
  bgColor: string;
  secondaryBg: string;
  borderColor: string;
  textColor: string;
  accentColor: string;
  headerTitle: string;
  subLabel: string;
}

export interface PhotoSlot {
  uri: string | null;
  cropX: number;
  cropY: number;
  zoom: number;
}

export const CAMERA_FILTERS: FilterPreset[] = [
  { id: 'normal', name: 'Normal', cssFilter: 'none' },
  { id: 'fisheye', name: 'Fisheye Full', cssFilter: 'contrast(1.14) saturate(1.2)', isFisheye: true },
  { id: 'glow', name: 'Glowing Soft', cssFilter: 'brightness(1.1) contrast(1.04) saturate(1.16)', isGlow: true },
  { id: 'noir', name: 'Classic Noir', cssFilter: 'grayscale(1) contrast(1.38) brightness(0.95)' },
  { id: 'retro98', name: 'Retro Film 98', cssFilter: 'sepia(0.32) contrast(1.16) brightness(1.03) saturate(1.28)' },
  { id: 'maroon', name: 'Dark Maroon', cssFilter: 'sepia(0.24) hue-rotate(-22deg) saturate(1.42) contrast(1.14)', overlayColor: 'rgba(95, 6, 24, 0.18)' },
  { id: 'rosegold', name: 'Rose Gold', cssFilter: 'sepia(0.24) saturate(1.32) brightness(1.06)', overlayColor: 'rgba(229, 193, 133, 0.14)' },
  { id: 'golden', name: 'Golden Hour', cssFilter: 'sepia(0.38) saturate(1.48) contrast(1.08) brightness(1.05)' },
  { id: 'arctic', name: 'Cold Arctic', cssFilter: 'hue-rotate(180deg) saturate(0.85) brightness(1.07) contrast(1.12)' },
  { id: 'sepia', name: 'Sepia Luxe', cssFilter: 'sepia(0.78) contrast(1.16) brightness(0.98)' },
];

export const STRIP_TEMPLATES: StripTemplate[] = [
  {
    id: 'film_reel_black',
    name: '35mm Film Reel',
    tag: 'FILM STRIP',
    frameStyle: 'film_reel_black',
    bgColor: '#0A0A0A',
    secondaryBg: '#171717',
    borderColor: '#FFFFFF',
    textColor: '#FFFFFF',
    accentColor: '#FBBF24',
    headerTitle: 'PREMIER FILM',
    subLabel: '35MM • 2026',
  },
  {
    id: 'ticket_barcode_maroon',
    name: 'Crimson Barcode Ticket',
    tag: 'TICKET',
    frameStyle: 'ticket_barcode_maroon',
    bgColor: '#5C0716',
    secondaryBg: '#7A0B1F',
    borderColor: '#FFFFFF',
    textColor: '#FFFFFF',
    accentColor: '#FCE8C5',
    headerTitle: 'MAKE A WISH',
    subLabel: 'SPECIAL EDITION',
  },
  {
    id: 'music_player_dark',
    name: 'Now Playing Dark',
    tag: 'MUSIC PLAYER',
    frameStyle: 'music_player_dark',
    bgColor: '#0B0B0D',
    secondaryBg: '#16161A',
    borderColor: '#FFFFFF',
    textColor: '#FFFFFF',
    accentColor: '#F43F5E',
    headerTitle: "IT'S YOUR DAY!",
    subLabel: 'VELVET SOUNDTRACK',
  },
  {
    id: 'stamp_crimson',
    name: 'Maroon Postage Stamp',
    tag: 'STAMP FRAME',
    frameStyle: 'stamp_crimson',
    bgColor: '#580818',
    secondaryBg: '#3D0410',
    borderColor: '#FFFFFF',
    textColor: '#FFFFFF',
    accentColor: '#FDE68A',
    headerTitle: 'VELVET SNAP!',
    subLabel: 'LOVE • ARCHIVE',
  },
  {
    id: 'doodle_bowery',
    name: 'Bowery White Doodle',
    tag: 'HANDWRITTEN',
    frameStyle: 'doodle_bowery',
    bgColor: '#F8FAFC',
    secondaryBg: '#F1F5F9',
    borderColor: '#0F172A',
    textColor: '#0F172A',
    accentColor: '#1D4ED8',
    headerTitle: 'Photomatic',
    subLabel: 'BOWERY STUDIO',
  },
  {
    id: 'vintage_paper_lace',
    name: 'Vintage Scrapbook',
    tag: 'COLLAGE',
    frameStyle: 'vintage_paper_lace',
    bgColor: '#DFD3C3',
    secondaryBg: '#C7B7A3',
    borderColor: '#5C4033',
    textColor: '#3E2723',
    accentColor: '#795548',
    headerTitle: 'Golden Memory',
    subLabel: 'VINTAGE EDITION',
  },
  {
    id: 'stamp_denim',
    name: 'Midnight Denim Stamp',
    tag: 'DENIM POP',
    frameStyle: 'stamp_denim',
    bgColor: '#1E293B',
    secondaryBg: '#0F172A',
    borderColor: '#FFFFFF',
    textColor: '#FFFFFF',
    accentColor: '#93C5FD',
    headerTitle: 'SNAPJOY!',
    subLabel: 'BLUE DENIM 26',
  },
  {
    id: 'music_player_snow',
    name: 'Now Playing Ivory',
    tag: 'MUSIC PLAYER',
    frameStyle: 'music_player_snow',
    bgColor: '#FAF9F6',
    secondaryBg: '#F3F1EC',
    borderColor: '#18181B',
    textColor: '#18181B',
    accentColor: '#E11D48',
    headerTitle: 'ON REPEAT',
    subLabel: 'STUDIO TRACK 01',
  },
  {
    id: 'ticket_barcode_cream',
    name: 'Ivory Boarding Pass',
    tag: 'TICKET',
    frameStyle: 'ticket_barcode_cream',
    bgColor: '#FDFBF7',
    secondaryBg: '#F5EFE6',
    borderColor: '#69091E',
    textColor: '#4A0614',
    accentColor: '#881337',
    headerTitle: 'ADMIT ONE',
    subLabel: 'VIP PASS • 2026',
  },
  {
    id: 'film_reel_gold',
    name: 'Kodak Gold Sprocket',
    tag: 'FILM STRIP',
    frameStyle: 'film_reel_gold',
    bgColor: '#1C140D',
    secondaryBg: '#2B1F14',
    borderColor: '#F59E0B',
    textColor: '#FEF3C7',
    accentColor: '#F59E0B',
    headerTitle: 'KODAK GOLD 200',
    subLabel: 'FILM ROLL • 35MM',
  },
  {
    id: 'doodle_pink',
    name: 'Blush Spiral Doodle',
    tag: 'HANDWRITTEN',
    frameStyle: 'doodle_pink',
    bgColor: '#FFF1F2',
    secondaryBg: '#FFE4E6',
    borderColor: '#881337',
    textColor: '#881337',
    accentColor: '#E11D48',
    headerTitle: 'Chérie Studio',
    subLabel: 'XOXO • 2026',
  },
  {
    id: 'velvet_curtain_luxe',
    name: 'Velvet Maroon Royale',
    tag: 'SIGNATURE',
    frameStyle: 'velvet_curtain_luxe',
    bgColor: '#360410',
    secondaryBg: '#520618',
    borderColor: '#E5C185',
    textColor: '#FFF5F7',
    accentColor: '#E5C185',
    headerTitle: 'VELVET BOOTH',
    subLabel: 'CRIMSON ARCHIVE',
  },
  {
    id: 'cinema_premiere',
    name: 'Red Carpet Cinema',
    tag: 'BIOSKOP',
    frameStyle: 'cinema_premiere',
    bgColor: '#240309',
    secondaryBg: '#3D0510',
    borderColor: '#FBBF24',
    textColor: '#FEF3C7',
    accentColor: '#F59E0B',
    headerTitle: 'PREMIERE NIGHT',
    subLabel: 'ROW A • SEAT 01',
  },
  {
    id: 'cyber_hud_lens',
    name: 'Camera Viewfinder',
    tag: 'REC HUD',
    frameStyle: 'cyber_hud_lens',
    bgColor: '#090D16',
    secondaryBg: '#111827',
    borderColor: '#34D399',
    textColor: '#ECFDF5',
    accentColor: '#10B981',
    headerTitle: 'REC ● [RAW]',
    subLabel: 'F/1.4 • ISO 400',
  },
  {
    id: 'coquette_ribbon',
    name: 'Coquette Ribbon Lace',
    tag: 'AESTHETIC',
    frameStyle: 'coquette_ribbon',
    bgColor: '#FDF2F8',
    secondaryBg: '#FCE7F3',
    borderColor: '#DB2777',
    textColor: '#831843',
    accentColor: '#F472B6',
    headerTitle: 'Mon Amour',
    subLabel: 'RIBBON EDITION',
  },
  {
    id: 'retro_newspaper',
    name: 'Daily Press Gazette',
    tag: 'EDITORIAL',
    frameStyle: 'retro_newspaper',
    bgColor: '#EAE4D7',
    secondaryBg: '#DFD7C5',
    borderColor: '#1C1917',
    textColor: '#1C1917',
    accentColor: '#7F1D1D',
    headerTitle: 'THE VELVET TIMES',
    subLabel: 'VOL. 26 • EXTRA',
  },
  {
    id: 'emerald_club',
    name: 'Emerald Heritage',
    tag: 'ROYAL',
    frameStyle: 'emerald_club',
    bgColor: '#04261C',
    secondaryBg: '#083B2C',
    borderColor: '#D4AF37',
    textColor: '#F5F0E1',
    accentColor: '#D4AF37',
    headerTitle: 'HERITAGE CLUB',
    subLabel: 'EST. 2026',
  },
  {
    id: 'polaroid_classic',
    name: 'Instant Cream Frame',
    tag: 'POLAROID',
    frameStyle: 'polaroid_classic',
    bgColor: '#FAF5EE',
    secondaryBg: '#F2E8DC',
    borderColor: '#A8A29E',
    textColor: '#292524',
    accentColor: '#78716C',
    headerTitle: 'INSTANT 600',
    subLabel: 'ANALOG ARCHIVE',
  },
  {
    id: 'midnight_starlight',
    name: 'Starlight Nocturne',
    tag: 'CELESTIAL',
    frameStyle: 'midnight_starlight',
    bgColor: '#0B091E',
    secondaryBg: '#17133B',
    borderColor: '#E5C185',
    textColor: '#FEF9C3',
    accentColor: '#FDE047',
    headerTitle: 'STARLIGHT',
    subLabel: 'MIDNIGHT 00:00',
  },
  {
    id: 'espresso_minimal',
    name: 'Espresso Studio',
    tag: 'MINIMAL',
    frameStyle: 'espresso_minimal',
    bgColor: '#261712',
    secondaryBg: '#3B241C',
    borderColor: '#D6B89C',
    textColor: '#F7EDE4',
    accentColor: '#E0C3A8',
    headerTitle: 'ATELIER NOIR',
    subLabel: 'EDITION 2026',
  },
];

/**
 * Fisheye Full 1 Layar
 */
function applyFullScreenFisheye(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const srcData = ctx.getImageData(0, 0, width, height);
  const src = srcData.data;
  const dstData = ctx.createImageData(width, height);
  const dst = dstData.data;

  const cx = width * 0.5;
  const cy = height * 0.5;

  for (let y = 0; y < height; y++) {
    const ny = (y - cy) / cy;
    const ny2 = ny * ny;
    for (let x = 0; x < width; x++) {
      const nx = (x - cx) / cx;
      const r2 = nx * nx + ny2;
      const dstIdx = (y * width + x) * 4;

      const k = 0.62 + 0.38 * Math.min(1.4, r2);
      const sx = Math.min(width - 1, Math.max(0, Math.round(cx + nx * k * cx)));
      const sy = Math.min(height - 1, Math.max(0, Math.round(cy + ny * k * cy)));
      const srcIdx = (sy * width + sx) * 4;

      const edgeShade = Math.max(0.68, 1 - r2 * 0.22);
      dst[dstIdx] = src[srcIdx] * edgeShade;
      dst[dstIdx + 1] = src[srcIdx + 1] * edgeShade;
      dst[dstIdx + 2] = src[srcIdx + 2] * edgeShade;
      dst[dstIdx + 3] = 255;
    }
  }
  ctx.putImageData(dstData, 0, 0);
}

/**
 * Proses foto jepretan: Rasio 3:4, Mirror kebalikan layar kamera, & Filter
 */
export async function processCapturedPhoto(
  rawUri: string,
  filter: FilterPreset,
  applyMirrorToOutput: boolean
): Promise<string> {
  if (Platform.OS !== 'web') {
    return rawUri;
  }

  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const targetW = 540;
        const targetH = 720;
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(rawUri);

        const srcRatio = img.width / img.height;
        const targetRatio = 3 / 4;
        let sw = img.width;
        let sh = img.height;
        let sx = 0;
        let sy = 0;

        if (srcRatio > targetRatio) {
          sw = img.height * targetRatio;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / targetRatio;
          sy = (img.height - sh) / 2;
        }

        ctx.save();
        if (applyMirrorToOutput) {
          ctx.translate(targetW, 0);
          ctx.scale(-1, 1);
        }
        const cleanFilter = (filter.cssFilter || 'none').replace(/drop-shadow\([^)]*\)/g, '').trim() || 'none';
        ctx.filter = cleanFilter;
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
        ctx.restore();

        if (filter.isFisheye) {
          applyFullScreenFisheye(ctx, targetW, targetH);
        }

        if (filter.isGlow) {
          ctx.save();
          ctx.globalAlpha = 0.26;
          ctx.filter = 'blur(12px) brightness(1.22)';
          ctx.drawImage(canvas, 0, 0);
          ctx.restore();
        }

        if (filter.overlayColor) {
          ctx.fillStyle = filter.overlayColor;
          ctx.fillRect(0, 0, targetW, targetH);
        }

        resolve(canvas.toDataURL('image/png', 0.92));
      } catch {
        resolve(rawUri);
      }
    };
    img.onerror = () => resolve(rawUri);
    img.src = rawUri;
  });
}

/**
 * Gambar Barcode dekoratif seperti pada referensi Ticket Frame
 */
function drawBarcode(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  let curX = x;
  const pattern = [4, 2, 6, 2, 3, 4, 2, 5, 3, 2, 6, 2, 4, 3, 2, 5, 4, 2, 3, 6, 2, 4];
  let i = 0;
  while (curX < x + w - 6) {
    const barW = pattern[i % pattern.length];
    if (i % 2 === 0) {
      ctx.fillRect(curX, y, barW, h);
    }
    curX += barW + 2;
    i++;
  }
  ctx.restore();
}

/**
 * Gambar bingkai bergerigi perangko di sekeliling slot foto
 */
function drawStampPerforation(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  stampColor: string
) {
  ctx.save();
  ctx.strokeStyle = stampColor;
  ctx.lineWidth = 8;
  ctx.strokeRect(x - 4, y - 4, w + 8, h + 8);

  ctx.fillStyle = stampColor;
  const step = 14;
  for (let px = x - 4; px <= x + w + 4; px += step) {
    ctx.beginPath();
    ctx.arc(px, y - 8, 4.5, 0, Math.PI * 2);
    ctx.arc(px, y + h + 8, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let py = y - 4; py <= y + h + 4; py += step) {
    ctx.beginPath();
    ctx.arc(x - 8, py, 4.5, 0, Math.PI * 2);
    ctx.arc(x + w + 8, py, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Gambar UI Music Player di bagian bawah strip seperti referensi
 */
function drawMusicPlayerFooter(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  w: number,
  tpl: StripTemplate
) {
  ctx.save();
  const barW = w - 120;
  const startX = cx - barW / 2;

  // Judul lagu & ikon hati
  ctx.fillStyle = tpl.textColor;
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(tpl.headerTitle, startX, y - 34);

  ctx.fillStyle = tpl.accentColor;
  ctx.font = 'bold 12px monospace';
  ctx.fillText(tpl.subLabel, startX, y - 16);

  // Ikon Love di kanan
  ctx.fillStyle = tpl.accentColor;
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('♥', startX + barW, y - 22);

  // Progress bar lagu
  ctx.strokeStyle = tpl.borderColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(startX, y);
  ctx.lineTo(startX + barW, y);
  ctx.stroke();

  ctx.fillStyle = tpl.textColor;
  ctx.beginPath();
  ctx.arc(startX + barW * 0.35, y, 6, 0, Math.PI * 2);
  ctx.fill();

  // Tombol kontrol: Shuffle, Prev, Pause Circle, Next, Repeat
  const ctrlY = y + 32;
  ctx.strokeStyle = tpl.textColor;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, ctrlY, 18, 0, Math.PI * 2);
  ctx.stroke();

  // Simbol Pause ||
  ctx.fillStyle = tpl.textColor;
  ctx.fillRect(cx - 5, ctrlY - 7, 3.5, 14);
  ctx.fillRect(cx + 1.5, ctrlY - 7, 3.5, 14);

  // Prev |◀ dan Next ▶|
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('⏮', cx - 55, ctrlY + 6);
  ctx.fillText('⏭', cx + 55, ctrlY + 6);
  ctx.fillText('⇄', cx - 105, ctrlY + 6);
  ctx.fillText('↻', cx + 105, ctrlY + 6);

  ctx.restore();
}

/**
 * Render Strip Final: Mengikuti 4 Referensi Desain Photobox (Film Reel, Barcode Ticket, Music Player, Stamp & Doodle)
 */
export async function renderFinalStripCanvas(
  slots: PhotoSlot[],
  layoutMode: '6_foto' | '8_foto',
  template: StripTemplate
): Promise<string> {
  if (Platform.OS !== 'web') {
    return slots.find((s) => s.uri)?.uri || '';
  }

  const rows = layoutMode === '6_foto' ? 3 : 4;
  const cols = 2;
  const photoW = 360;
  const photoH = 480;
  const padX = 52;
  const padTop = 104;
  const padBottom = 138;
  const gapX = 34;
  const gapY = 30;

  const canvasW = padX * 2 + photoW * cols + gapX;
  const canvasH = padTop + photoH * rows + gapY * (rows - 1) + padBottom;

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Latar belakang strip
  const grad = ctx.createLinearGradient(0, 0, canvasW, canvasH);
  grad.addColorStop(0, template.bgColor);
  grad.addColorStop(1, template.secondaryBg);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvasW, canvasH);

  // ===== ORNAMEN KHUSUS PER GAYA REFERENSI =====
  if (template.frameStyle === 'film_reel_black' || template.frameStyle === 'film_reel_gold') {
    // Lubang sprocket putih kotak-kotak di kiri, tengah, dan kanan persis seperti referensi film strip
    ctx.fillStyle = template.borderColor;
    for (let y = 18; y < canvasH - 18; y += 30) {
      ctx.beginPath();
      ctx.roundRect(14, y, 18, 16, 3);
      ctx.roundRect(canvasW / 2 - 8, y, 16, 16, 3);
      ctx.roundRect(canvasW - 32, y, 18, 16, 3);
      ctx.fill();
    }
  } else if (
    template.frameStyle === 'ticket_barcode_maroon' ||
    template.frameStyle === 'ticket_barcode_cream'
  ) {
    // Kartu putih dalam & Barcode di bagian atas & bawah seperti referensi tiket
    ctx.fillStyle = template.frameStyle === 'ticket_barcode_maroon' ? '#FFFFFF' : '#5C0716';
    ctx.beginPath();
    ctx.roundRect(28, 22, canvasW - 56, canvasH - 44, 18);
    ctx.fill();

    // Lubang coakan tiket di sisi kiri & kanan
    ctx.fillStyle = template.bgColor;
    [92, canvasH - 92].forEach((cy) => {
      ctx.beginPath();
      ctx.arc(28, cy, 14, 0, Math.PI * 2);
      ctx.arc(canvasW - 28, cy, 14, 0, Math.PI * 2);
      ctx.fill();
    });

    // Barcode di atas kiri & bawah kanan
    const barColor = template.frameStyle === 'ticket_barcode_maroon' ? '#5C0716' : '#FFFFFF';
    drawBarcode(ctx, 56, 36, 260, 36, barColor);
    drawBarcode(ctx, canvasW - 316, canvasH - 72, 260, 36, barColor);
  } else if (
    template.frameStyle === 'doodle_bowery' ||
    template.frameStyle === 'doodle_pink'
  ) {
    // Spiral doodle khas referensi Bowery di sela-sela foto
    ctx.strokeStyle = template.borderColor;
    ctx.lineWidth = 2.5;
    [canvasW / 2 - 195, canvasW / 2 + 195].forEach((sx) => {
      const sy = padTop + photoH + gapY / 2;
      ctx.beginPath();
      for (let a = 0; a < 18; a += 0.3) {
        const r = a * 1.1;
        const px = sx + Math.cos(a) * r;
        const py = sy + Math.sin(a) * r;
        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    });
  } else {
    // Bingkai ganda elegan & bintang sudut
    ctx.strokeStyle = template.borderColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, canvasW - 36, canvasH - 36);
  }

  // ===== HEADER STRIP =====
  if (
    template.frameStyle !== 'film_reel_black' &&
    template.frameStyle !== 'film_reel_gold' &&
    template.frameStyle !== 'music_player_dark' &&
    template.frameStyle !== 'music_player_snow'
  ) {
    const isInvertedTicket = template.frameStyle === 'ticket_barcode_maroon';
    ctx.fillStyle = isInvertedTicket ? '#5C0716' : template.textColor;
    ctx.font = 'italic bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(template.headerTitle, canvasW / 2, 62);

    ctx.fillStyle = isInvertedTicket ? '#881337' : template.accentColor;
    ctx.font = 'bold 11px monospace';
    ctx.fillText(template.subLabel, canvasW / 2, 82);
  } else {
    ctx.fillStyle = template.textColor;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('VELVET BOOTH', canvasW / 2, 62);
  }

  // ===== MUAT & GAMBAR SEMUA SLOT FOTO =====
  const loadedImages: (HTMLImageElement | null)[] = await Promise.all(
    slots.slice(0, rows * cols).map(
      (slot) =>
        new Promise<HTMLImageElement | null>((resolve) => {
          if (!slot.uri) return resolve(null);
          const im = new window.Image();
          im.crossOrigin = 'anonymous';
          im.onload = () => resolve(im);
          im.onerror = () => resolve(null);
          im.src = slot.uri;
        })
    )
  );

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = c === 0 ? r : rows + r;
      const slot = slots[idx];
      const img = loadedImages[idx];

      const x = padX + c * (photoW + gapX);
      const y = padTop + r * (photoH + gapY);

      // Bingkai bergerigi perangko khusus tema Stamp
      if (template.frameStyle === 'stamp_crimson' || template.frameStyle === 'stamp_denim') {
        drawStampPerforation(ctx, x, y, photoW, photoH, '#FFFFFF');
      }

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x, y, photoW, photoH, template.frameStyle.includes('music_player') ? 14 : 4);
      ctx.clip();

      ctx.fillStyle = '#120205';
      ctx.fillRect(x, y, photoW, photoH);

      if (img && slot) {
        const zoom = slot.zoom || 1;
        const drawW = photoW * zoom;
        const drawH = photoH * zoom;
        const offsetX = (photoW - drawW) / 2 + slot.cropX * photoW;
        const offsetY = (photoH - drawH) / 2 + slot.cropY * photoH;
        ctx.drawImage(img, x + offsetX, y + offsetY, drawW, drawH);
      }

      ctx.restore();

      if (template.frameStyle !== 'stamp_crimson' && template.frameStyle !== 'stamp_denim') {
        ctx.strokeStyle =
          template.frameStyle === 'ticket_barcode_maroon' ? '#5C0716' : template.borderColor;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(x, y, photoW, photoH, template.frameStyle.includes('music_player') ? 14 : 4);
        ctx.stroke();
      }
    }
  }

  // ===== FOOTER STRIP SESUAI REFERENSI =====
  if (
    template.frameStyle === 'music_player_dark' ||
    template.frameStyle === 'music_player_snow'
  ) {
    drawMusicPlayerFooter(ctx, canvasW / 2, canvasH - 64, canvasW, template);
  } else if (
    template.frameStyle === 'film_reel_black' ||
    template.frameStyle === 'film_reel_gold'
  ) {
    ctx.fillStyle = template.textColor;
    ctx.font = '900 28px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(template.headerTitle, canvasW / 2, canvasH - 72);

    ctx.fillStyle = template.accentColor;
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(template.subLabel, canvasW / 2, canvasH - 42);
  } else {
    const isInvertedTicket = template.frameStyle === 'ticket_barcode_maroon';
    ctx.fillStyle = isInvertedTicket ? '#5C0716' : template.accentColor;
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`★  VELVET BOOTH • 2026  ★`, canvasW / 2, canvasH - 40);
  }

  return canvas.toDataURL('image/png', 0.95);
}