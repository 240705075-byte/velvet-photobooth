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
  | 'film_35mm_kodak'
  | 'film_bw_ilford'
  | 'cinema_imax'
  | 'vhs_camcorder'
  | 'bts_contact_sheet'
  | 'baroque_gold'
  | 'checkerboard_y2k'
  | 'postage_stamp'
  | 'cyber_hud'
  | 'starlight_celestial'
  | 'newspaper_gazette'
  | 'botanical_vine'
  | 'vinyl_record'
  | 'polaroid_tape'
  | 'velvet_curtain'
  | 'blueprint_grid'
  | 'crimson_lace'
  | 'chrome_rivets'
  | 'sakura_petals'
  | 'emerald_crest';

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
  stampCode: string;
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
    id: 'film_35mm_kodak',
    name: 'Kodak Gold 35mm',
    tag: 'FILM ROLL',
    frameStyle: 'film_35mm_kodak',
    bgColor: '#111111',
    secondaryBg: '#1C1917',
    borderColor: '#F59E0B',
    textColor: '#FBBF24',
    accentColor: '#F59E0B',
    stampCode: 'KODAK 400 • 35MM',
  },
  {
    id: 'velvet_curtain',
    name: 'Velvet Royale',
    tag: 'SIGNATURE',
    frameStyle: 'velvet_curtain',
    bgColor: '#2B030B',
    secondaryBg: '#470613',
    borderColor: '#E5C185',
    textColor: '#FCE8C5',
    accentColor: '#E5C185',
    stampCode: 'NO. 01 • VELVET',
  },
  {
    id: 'cinema_imax',
    name: 'Cinema Premiere',
    tag: 'TICKET',
    frameStyle: 'cinema_imax',
    bgColor: '#1A0509',
    secondaryBg: '#2E0910',
    borderColor: '#FBBF24',
    textColor: '#FEF3C7',
    accentColor: '#F59E0B',
    stampCode: 'ADMIT ONE • VIP',
  },
  {
    id: 'vhs_camcorder',
    name: '1998 Camcorder',
    tag: 'VHS RAW',
    frameStyle: 'vhs_camcorder',
    bgColor: '#0F172A',
    secondaryBg: '#1E293B',
    borderColor: '#EF4444',
    textColor: '#F8FAFC',
    accentColor: '#EF4444',
    stampCode: 'SP • HI-FI STEREO',
  },
  {
    id: 'bts_contact_sheet',
    name: 'BTS Contact Sheet',
    tag: 'BACKSTAGE',
    frameStyle: 'bts_contact_sheet',
    bgColor: '#141414',
    secondaryBg: '#222222',
    borderColor: '#E4E4E7',
    textColor: '#FAFAFA',
    accentColor: '#A1A1AA',
    stampCode: 'PROOF SHEET • 120',
  },
  {
    id: 'film_bw_ilford',
    name: 'Ilford HP5 Noir',
    tag: 'MONO FILM',
    frameStyle: 'film_bw_ilford',
    bgColor: '#09090B',
    secondaryBg: '#18181B',
    borderColor: '#D4D4D8',
    textColor: '#FFFFFF',
    accentColor: '#A1A1AA',
    stampCode: 'ILFORD HP5 • 400',
  },
  {
    id: 'baroque_gold',
    name: 'Baroque Gilded',
    tag: 'ORNATE',
    frameStyle: 'baroque_gold',
    bgColor: '#24040A',
    secondaryBg: '#3B0711',
    borderColor: '#D4AF37',
    textColor: '#FDF6E3',
    accentColor: '#D4AF37',
    stampCode: 'EST. 2026 • LUXE',
  },
  {
    id: 'checkerboard_y2k',
    name: 'Y2K Checkerboard',
    tag: 'RETRO POP',
    frameStyle: 'checkerboard_y2k',
    bgColor: '#1E1B4B',
    secondaryBg: '#312E81',
    borderColor: '#F472B6',
    textColor: '#FDF2F8',
    accentColor: '#F472B6',
    stampCode: 'Y2K • ARCHIVE',
  },
  {
    id: 'postage_stamp',
    name: 'Vintage Postage',
    tag: 'PHILATELY',
    frameStyle: 'postage_stamp',
    bgColor: '#F5EFE6',
    secondaryBg: '#EAE0D2',
    borderColor: '#7F1D1D',
    textColor: '#292524',
    accentColor: '#991B1B',
    stampCode: 'AIR MAIL • 2026',
  },
  {
    id: 'cyber_hud',
    name: 'Optical Viewfinder',
    tag: 'CAMERA HUD',
    frameStyle: 'cyber_hud',
    bgColor: '#090D16',
    secondaryBg: '#111827',
    borderColor: '#10B981',
    textColor: '#ECFDF5',
    accentColor: '#34D399',
    stampCode: 'F/1.4 • 1/250S',
  },
  {
    id: 'starlight_celestial',
    name: 'Celestial Midnight',
    tag: 'ASTRO',
    frameStyle: 'starlight_celestial',
    bgColor: '#0B091E',
    secondaryBg: '#17133B',
    borderColor: '#E5C185',
    textColor: '#FEF9C3',
    accentColor: '#FDE047',
    stampCode: 'NOCTURNE • 00:00',
  },
  {
    id: 'newspaper_gazette',
    name: 'The Daily Gazette',
    tag: 'PRESS',
    frameStyle: 'newspaper_gazette',
    bgColor: '#E7E2D5',
    secondaryBg: '#DBD4C3',
    borderColor: '#1C1917',
    textColor: '#1C1917',
    accentColor: '#7F1D1D',
    stampCode: 'VOL. 26 • EDITION',
  },
  {
    id: 'botanical_vine',
    name: 'Kyoto Botanical',
    tag: 'FLORAL',
    frameStyle: 'botanical_vine',
    bgColor: '#1D2B22',
    secondaryBg: '#2A3D31',
    borderColor: '#A7C4B0',
    textColor: '#F0F7F2',
    accentColor: '#B8D4C0',
    stampCode: 'BOTANICA • 2026',
  },
  {
    id: 'vinyl_record',
    name: 'Analog Vinyl LP',
    tag: 'MUSIC',
    frameStyle: 'vinyl_record',
    bgColor: '#1C1917',
    secondaryBg: '#292524',
    borderColor: '#FB923C',
    textColor: '#FFF7ED',
    accentColor: '#FB923C',
    stampCode: '33 RPM • STEREO',
  },
  {
    id: 'polaroid_tape',
    name: 'Washi Scrapbook',
    tag: 'JOURNAL',
    frameStyle: 'polaroid_tape',
    bgColor: '#FAF5EE',
    secondaryBg: '#F0E7DA',
    borderColor: '#A8A29E',
    textColor: '#292524',
    accentColor: '#881337',
    stampCode: 'ARCHIVE • 04',
  },
  {
    id: 'blueprint_grid',
    name: 'Studio Blueprint',
    tag: 'DRAFT',
    frameStyle: 'blueprint_grid',
    bgColor: '#0C2442',
    secondaryBg: '#13345E',
    borderColor: '#93C5FD',
    textColor: '#EFF6FF',
    accentColor: '#60A5FA',
    stampCode: 'SCALE 1:1 • FIG',
  },
  {
    id: 'crimson_lace',
    name: 'Crimson Filigree',
    tag: 'GOTHIC',
    frameStyle: 'crimson_lace',
    bgColor: '#29030A',
    secondaryBg: '#3D0510',
    borderColor: '#FDA4AF',
    textColor: '#FFF1F2',
    accentColor: '#FB7185',
    stampCode: 'VELVET • NOIR',
  },
  {
    id: 'chrome_rivets',
    name: 'Industrial Chrome',
    tag: 'METAL',
    frameStyle: 'chrome_rivets',
    bgColor: '#27272A',
    secondaryBg: '#3F3F46',
    borderColor: '#E4E4E7',
    textColor: '#FAFAFA',
    accentColor: '#D4D4D8',
    stampCode: 'SERIES • X99',
  },
  {
    id: 'sakura_petals',
    name: 'Blossom Kimono',
    tag: 'SOFT',
    frameStyle: 'sakura_petals',
    bgColor: '#FDF2F8',
    secondaryBg: '#FCE7F3',
    borderColor: '#DB2777',
    textColor: '#831843',
    accentColor: '#BE185D',
    stampCode: 'SPRING • 2026',
  },
  {
    id: 'emerald_crest',
    name: 'Emerald Heritage',
    tag: 'ROYAL',
    frameStyle: 'emerald_crest',
    bgColor: '#04261C',
    secondaryBg: '#083B2C',
    borderColor: '#D4AF37',
    textColor: '#F5F0E1',
    accentColor: '#D4AF37',
    stampCode: 'CLUB • 1926',
  },
];

/**
 * Fisheye Full 1 Layar: Melengkungkan seluruh bidang foto 3:4 secara penuh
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

      // Barrel distortion penuh mengisi seluruh layar tanpa lingkaran hitam terpotong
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
 * Proses foto jepretan: Rasio 3:4, Mirror kebalikan dari layar kamera, & Filter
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
 * Gambar ornamen pinggiran & detail khusus untuk masing-masing dari 20 template
 */
function drawTemplateDecorations(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tpl: StripTemplate
) {
  ctx.save();

  switch (tpl.frameStyle) {
    case 'film_35mm_kodak':
    case 'film_bw_ilford': {
      // Lubang sprocket 35mm di tepi kiri, tengah, kanan + garis rel negatif film
      ctx.fillStyle = '#050505';
      for (let y = 20; y < h - 20; y += 32) {
        ctx.beginPath();
        ctx.roundRect(11, y, 16, 20, 4);
        ctx.roundRect(w / 2 - 7, y, 14, 20, 4);
        ctx.roundRect(w - 27, y, 16, 20, 4);
        ctx.fill();
      }
      ctx.strokeStyle = tpl.borderColor;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(33, 14, w - 66, h - 28);
      break;
    }

    case 'cinema_imax': {
      // Perforasi gerigi tiket bioskop & bingkai ganda emas
      ctx.strokeStyle = tpl.borderColor;
      ctx.lineWidth = 3;
      ctx.strokeRect(16, 16, w - 32, h - 32);
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(24, 24, w - 48, h - 48);
      ctx.setLineDash([]);

      ctx.fillStyle = '#0B0204';
      for (let x = 32; x < w - 24; x += 40) {
        ctx.beginPath();
        ctx.arc(x, 0, 9, 0, Math.PI * 2);
        ctx.arc(x, h, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'vhs_camcorder':
    case 'cyber_hud': {
      // Siku viewfinder kamera di 4 sudut + garis skala tepi
      const len = 36;
      ctx.strokeStyle = tpl.borderColor;
      ctx.lineWidth = 4;
      // Kiri atas
      ctx.beginPath();
      ctx.moveTo(18, 18 + len);
      ctx.lineTo(18, 18);
      ctx.lineTo(18 + len, 18);
      // Kanan atas
      ctx.moveTo(w - 18 - len, 18);
      ctx.lineTo(w - 18, 18);
      ctx.lineTo(w - 18, 18 + len);
      // Kiri bawah
      ctx.moveTo(18, h - 18 - len);
      ctx.lineTo(18, h - 18);
      ctx.lineTo(18 + len, h - 18);
      // Kanan bawah
      ctx.moveTo(w - 18 - len, h - 18);
      ctx.lineTo(w - 18, h - 18);
      ctx.lineTo(w - 18, h - 18 - len);
      ctx.stroke();

      // Garis penggaris samping
      ctx.lineWidth = 1.5;
      for (let y = 90; y < h - 90; y += 24) {
        ctx.beginPath();
        ctx.moveTo(12, y);
        ctx.lineTo(y % 48 === 0 ? 24 : 18, y);
        ctx.moveTo(w - 12, y);
        ctx.lineTo(y % 48 === 0 ? w - 24 : w - 18, y);
        ctx.stroke();
      }
      break;
    }

    case 'checkerboard_y2k': {
      // Bingkai papan catur Y2K di sekeliling pinggiran strip
      const sq = 16;
      ctx.fillStyle = tpl.borderColor;
      for (let x = 0; x < w; x += sq) {
        if ((x / sq) % 2 === 0) {
          ctx.fillRect(x, 0, sq, sq);
          ctx.fillRect(x, h - sq, sq, sq);
        }
      }
      for (let y = 0; y < h; y += sq) {
        if ((y / sq) % 2 === 0) {
          ctx.fillRect(0, y, sq, sq);
          ctx.fillRect(w - sq, y, sq, sq);
        }
      }
      break;
    }

    case 'postage_stamp': {
      // Pinggiran bergerigi perangko klasik
      ctx.fillStyle = '#1E0308';
      for (let x = 12; x < w; x += 24) {
        ctx.beginPath();
        ctx.arc(x, 0, 7, 0, Math.PI * 2);
        ctx.arc(x, h, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let y = 12; y < h; y += 24) {
        ctx.beginPath();
        ctx.arc(0, y, 7, 0, Math.PI * 2);
        ctx.arc(w, y, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = tpl.borderColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(18, 18, w - 36, h - 36);
      break;
    }

    case 'baroque_gold':
    case 'emerald_crest':
    case 'velvet_curtain':
    case 'crimson_lace': {
      // Bingkai ganda mewah dengan ornamen berlian di sudut & tengah tepi
      ctx.strokeStyle = tpl.borderColor;
      ctx.lineWidth = 3;
      ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.lineWidth = 1.2;
      ctx.strokeRect(22, 22, w - 44, h - 44);

      const corners = [
        [22, 22],
        [w - 22, 22],
        [22, h - 22],
        [w - 22, h - 22],
      ];
      ctx.fillStyle = tpl.borderColor;
      corners.forEach(([cx, cy]) => {
        ctx.beginPath();
        ctx.moveTo(cx, cy - 9);
        ctx.lineTo(cx + 9, cy);
        ctx.lineTo(cx, cy + 9);
        ctx.lineTo(cx - 9, cy);
        ctx.closePath();
        ctx.fill();
      });
      break;
    }

    case 'starlight_celestial':
    case 'sakura_petals':
    case 'botanical_vine': {
      // Taburan bintang / kelopak di tepi luar frame
      ctx.strokeStyle = tpl.borderColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(18, 18, w - 36, h - 36);
      ctx.fillStyle = tpl.accentColor;
      for (let y = 40; y < h - 40; y += 54) {
        [10, w - 10].forEach((x) => {
          ctx.beginPath();
          ctx.arc(x, y, 3.5, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      break;
    }

    case 'blueprint_grid':
    case 'bts_contact_sheet': {
      // Grid teknis & penanda nomor kolom di pinggir
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1;
      for (let x = 24; x < w; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 24; y < h; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.strokeStyle = tpl.borderColor;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(14, 14, w - 28, h - 28);
      break;
    }

    default: {
      // Vinyl, Chrome, Gazette, Polaroid Tape: bingkai tebal berlapis + baut/paku sudut
      ctx.strokeStyle = tpl.borderColor;
      ctx.lineWidth = 3.5;
      ctx.strokeRect(15, 15, w - 30, h - 30);
      ctx.fillStyle = tpl.accentColor;
      [
        [24, 24],
        [w - 24, 24],
        [24, h - 24],
        [w - 24, h - 24],
      ].forEach(([cx, cy]) => {
        ctx.beginPath();
        ctx.arc(cx, cy, 4, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }
  }

  ctx.restore();
}

/**
 * Render Strip Final: Tanpa kalimat basa-basi & tanpa bahasa Indonesia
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
  const padX = 44;
  const padTop = 92;
  const padBottom = 94;
  const gapX = 28;
  const gapY = 24;

  const canvasW = padX * 2 + photoW * cols + gapX;
  const canvasH = padTop + photoH * rows + gapY * (rows - 1) + padBottom;

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const grad = ctx.createLinearGradient(0, 0, canvasW, canvasH);
  grad.addColorStop(0, template.bgColor);
  grad.addColorStop(1, template.secondaryBg);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvasW, canvasH);

  // Gambar ornamen tepi khas masing-masing template
  drawTemplateDecorations(ctx, canvasW, canvasH, template);

  // Header Tipografi Minimalis Editorial
  ctx.fillStyle = template.textColor;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('VELVET BOOTH', canvasW / 2, 54);

  ctx.fillStyle = template.accentColor;
  ctx.font = 'bold 11.5px monospace';
  ctx.fillText(template.stampCode, canvasW / 2, 75);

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

      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, photoW, photoH);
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

      // Penanda nomor frame kecil di sudut bawah foto
      ctx.fillStyle = 'rgba(0,0,0,0.58)';
      ctx.fillRect(x + 10, y + photoH - 26, 54, 18);
      ctx.fillStyle = template.accentColor;
      ctx.font = 'bold 10.5px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`0${idx + 1}A`, x + 16, y + photoH - 13);

      ctx.restore();

      ctx.strokeStyle = template.borderColor;
      ctx.lineWidth = 2.2;
      ctx.strokeRect(x, y, photoW, photoH);
    }
  }

  // Footer Tipografi Bersih (Hanya kode seri & tahun, tanpa ucapan basa-basi / bahasa Indonesia)
  ctx.fillStyle = template.accentColor;
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`★  ${template.name.toUpperCase()}  •  2026  ★`, canvasW / 2, canvasH - 42);

  return canvas.toDataURL('image/png', 0.95);
}