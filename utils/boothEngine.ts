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
  | 'velvet_luxe'
  | 'cinema_ticket'
  | 'retro_35mm'
  | 'bts_backstage'
  | 'polaroid_classic'
  | 'receipt_minimal'
  | 'editorial_press'
  | 'y2k_chrome'
  | 'coquette_lace'
  | 'matcha_gallery'
  | 'vintage_sepia'
  | 'midnight_neon'
  | 'botanical_press'
  | 'minimal_ivory'
  | 'espresso_studio'
  | 'cyber_grid'
  | 'cherry_gloss'
  | 'nordic_slate'
  | 'golden_hour'
  | 'old_money';

export interface StripTemplate {
  id: string;
  name: string;
  category: string;
  frameStyle: StripFrameStyle;
  bgColor: string;
  secondaryBg: string;
  borderColor: string;
  textColor: string;
  accentColor: string;
  footerText: string;
}

export interface PhotoSlot {
  uri: string | null;
  cropX: number;
  cropY: number;
  zoom: number;
}

export const CAMERA_FILTERS: FilterPreset[] = [
  { id: 'normal', name: 'Normal', cssFilter: 'none' },
  { id: 'fisheye', name: 'Fisheye 180°', cssFilter: 'contrast(1.12) saturate(1.18)', isFisheye: true },
  { id: 'glow', name: 'Glowing Soft', cssFilter: 'brightness(1.1) contrast(1.04) saturate(1.16)', isGlow: true },
  { id: 'noir', name: 'Classic Noir', cssFilter: 'grayscale(1) contrast(1.38) brightness(0.95)' },
  { id: 'retro98', name: 'Retro Film 98', cssFilter: 'sepia(0.32) contrast(1.16) brightness(1.03) saturate(1.28)' },
  { id: 'maroon', name: 'Crimson Velvet', cssFilter: 'sepia(0.22) hue-rotate(-22deg) saturate(1.42) contrast(1.12)', overlayColor: 'rgba(135, 10, 38, 0.16)' },
  { id: 'rosegold', name: 'Rose Gold', cssFilter: 'sepia(0.24) saturate(1.32) brightness(1.06)', overlayColor: 'rgba(229, 193, 133, 0.14)' },
  { id: 'golden', name: 'Golden Hour', cssFilter: 'sepia(0.38) saturate(1.48) contrast(1.08) brightness(1.05)' },
  { id: 'arctic', name: 'Cold Arctic', cssFilter: 'hue-rotate(180deg) saturate(0.85) brightness(1.07) contrast(1.12)' },
  { id: 'sepia', name: 'Sepia Luxe', cssFilter: 'sepia(0.78) contrast(1.16) brightness(0.98)' },
];

export const STRIP_TEMPLATES: StripTemplate[] = [
  {
    id: 'velvet_luxe',
    name: 'Velvet Crimson Luxe',
    category: 'Signature',
    frameStyle: 'velvet_luxe',
    bgColor: '#4A0614',
    secondaryBg: '#7A0C24',
    borderColor: '#E5C185',
    textColor: '#FFF5F7',
    accentColor: '#E5C185',
    footerText: 'VELVET BOOTH • SIGNATURE',
  },
  {
    id: 'cinema_ticket',
    name: 'Cinema Premiere Ticket',
    category: 'Bioskop',
    frameStyle: 'cinema_ticket',
    bgColor: '#1E080C',
    secondaryBg: '#330D14',
    borderColor: '#FBBF24',
    textColor: '#FEF3C7',
    accentColor: '#F59E0B',
    footerText: 'ADMIT ONE • ROW A SEAT 01',
  },
  {
    id: 'retro_35mm',
    name: 'Kodak 35mm Film Roll',
    category: 'Retro Film',
    frameStyle: 'retro_35mm',
    bgColor: '#121212',
    secondaryBg: '#1C1C1E',
    borderColor: '#F59E0B',
    textColor: '#FBBF24',
    accentColor: '#F59E0B',
    footerText: 'KODAK PORTRA 400 • 35MM',
  },
  {
    id: 'bts_backstage',
    name: 'BTS Studio Viewfinder',
    category: 'BTS Frame',
    frameStyle: 'bts_backstage',
    bgColor: '#18181B',
    secondaryBg: '#27272A',
    borderColor: '#EF4444',
    textColor: '#FAFAFA',
    accentColor: '#EF4444',
    footerText: 'REC ● RAW CAMERA ROLL',
  },
  {
    id: 'minimal_ivory',
    name: 'Pure Minimalist White',
    category: 'Minimalist',
    frameStyle: 'minimal_ivory',
    bgColor: '#FFFFFF',
    secondaryBg: '#F8FAFC',
    borderColor: '#CBD5E1',
    textColor: '#0F172A',
    accentColor: '#7F1D1D',
    footerText: 'VELVET BOOTH • STUDIO',
  },
  {
    id: 'receipt_minimal',
    name: 'Aesthetic Store Receipt',
    category: 'Editorial',
    frameStyle: 'receipt_minimal',
    bgColor: '#F7F6F2',
    secondaryBg: '#EFECE6',
    borderColor: '#44403C',
    textColor: '#1C1917',
    accentColor: '#57534E',
    footerText: 'THANK YOU FOR VISITING',
  },
  {
    id: 'editorial_press',
    name: 'Vogue Daily Newsprint',
    category: 'Editorial',
    frameStyle: 'editorial_press',
    bgColor: '#EAE4D7',
    secondaryBg: '#DFD7C5',
    borderColor: '#1C1917',
    textColor: '#1C1917',
    accentColor: '#881337',
    footerText: 'THE VELVET CHRONICLE',
  },
  {
    id: 'polaroid_classic',
    name: 'Soft Cream Polaroid',
    category: 'Aesthetic',
    frameStyle: 'polaroid_classic',
    bgColor: '#FAF5EE',
    secondaryBg: '#F2E8DC',
    borderColor: '#D6C5B3',
    textColor: '#3E3228',
    accentColor: '#8C6239',
    footerText: 'INSTANT ARCHIVE EDITION',
  },
  {
    id: 'y2k_chrome',
    name: 'Y2K Silver Chrome',
    category: 'Modern',
    frameStyle: 'y2k_chrome',
    bgColor: '#1E293B',
    secondaryBg: '#334155',
    borderColor: '#E2E8F0',
    textColor: '#F8FAFC',
    accentColor: '#38BDF8',
    footerText: 'CYBER BOOTH • 2000s',
  },
  {
    id: 'coquette_lace',
    name: 'Coquette Ribbon Blush',
    category: 'Aesthetic',
    frameStyle: 'coquette_lace',
    bgColor: '#FDF2F8',
    secondaryBg: '#FCE7F3',
    borderColor: '#F472B6',
    textColor: '#831843',
    accentColor: '#DB2777',
    footerText: 'CHÉRIE MON AMOUR',
  },
  {
    id: 'matcha_gallery',
    name: 'Kyoto Matcha Minimal',
    category: 'Aesthetic',
    frameStyle: 'matcha_gallery',
    bgColor: '#EDF3EA',
    secondaryBg: '#DCE6D7',
    borderColor: '#7C9473',
    textColor: '#24331E',
    accentColor: '#4A6340',
    footerText: 'KYOTO STUDIO ARCHIVE',
  },
  {
    id: 'midnight_neon',
    name: 'Late Night Cinema',
    category: 'Bioskop',
    frameStyle: 'midnight_neon',
    bgColor: '#090D16',
    secondaryBg: '#131B2E',
    borderColor: '#F43F5E',
    textColor: '#FFE4E6',
    accentColor: '#FB7185',
    footerText: 'MIDNIGHT SCREENING',
  },
  {
    id: 'vintage_sepia',
    name: '1970s Super 8 Film',
    category: 'Retro Film',
    frameStyle: 'vintage_sepia',
    bgColor: '#2B1D14',
    secondaryBg: '#3D2A1D',
    borderColor: '#D97706',
    textColor: '#FDE68A',
    accentColor: '#F59E0B',
    footerText: 'SUPER 8MM • KODACHROME',
  },
  {
    id: 'botanical_press',
    name: 'Sage Botanical Frame',
    category: 'Aesthetic',
    frameStyle: 'botanical_press',
    bgColor: '#243329',
    secondaryBg: '#324739',
    borderColor: '#B8CCB9',
    textColor: '#F0F7F2',
    accentColor: '#C7DBC8',
    footerText: 'BOTANICAL CONSERVATORY',
  },
  {
    id: 'espresso_studio',
    name: 'Espresso Dark Roast',
    category: 'Minimalist',
    frameStyle: 'espresso_studio',
    bgColor: '#261712',
    secondaryBg: '#3B241C',
    borderColor: '#D6B89C',
    textColor: '#F7EDE4',
    accentColor: '#E0C3A8',
    footerText: 'ROASTERY GALLERY',
  },
  {
    id: 'cyber_grid',
    name: 'Behind The Lens Sheet',
    category: 'BTS Frame',
    frameStyle: 'cyber_grid',
    bgColor: '#111827',
    secondaryBg: '#1F2937',
    borderColor: '#10B981',
    textColor: '#ECFDF5',
    accentColor: '#34D399',
    footerText: 'CONTACT SHEET • ISO 800',
  },
  {
    id: 'cherry_gloss',
    name: 'Cherry Velvet Gloss',
    category: 'Signature',
    frameStyle: 'cherry_gloss',
    bgColor: '#69091E',
    secondaryBg: '#940F2C',
    borderColor: '#FECDD3',
    textColor: '#FFF1F2',
    accentColor: '#FDA4AF',
    footerText: 'VELVET BOOTH • CHERRY',
  },
  {
    id: 'nordic_slate',
    name: 'Nordic Stone Minimal',
    category: 'Minimalist',
    frameStyle: 'nordic_slate',
    bgColor: '#E2E8F0',
    secondaryBg: '#CBD5E1',
    borderColor: '#334155',
    textColor: '#0F172A',
    accentColor: '#475569',
    footerText: 'NORDIC ATELIER',
  },
  {
    id: 'golden_hour',
    name: 'Sunset Terracotta',
    category: 'Aesthetic',
    frameStyle: 'golden_hour',
    bgColor: '#7C2D12',
    secondaryBg: '#9A3412',
    borderColor: '#FED7AA',
    textColor: '#FFF7ED',
    accentColor: '#FDBA74',
    footerText: 'GOLDEN HOUR ARCHIVE',
  },
  {
    id: 'old_money',
    name: 'Old Money Emerald',
    category: 'Signature',
    frameStyle: 'old_money',
    bgColor: '#052E22',
    secondaryBg: '#094231',
    borderColor: '#D4AF37',
    textColor: '#F5F0E1',
    accentColor: '#D4AF37',
    footerText: 'VELVET HERITAGE CLUB',
  },
];

/**
 * Efek Fisheye 180° cepat & anti-crash menggunakan radial barrel distortion teroptimasi
 */
function applySafeFisheye(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const srcData = ctx.getImageData(0, 0, width, height);
  const src = srcData.data;
  const dstData = ctx.createImageData(width, height);
  const dst = dstData.data;

  const cx = width * 0.5;
  const cy = height * 0.5;
  const maxR = Math.sqrt(cx * cx + cy * cy);

  for (let y = 0; y < height; y++) {
    const ny = (y - cy) / maxR;
    const ny2 = ny * ny;
    for (let x = 0; x < width; x++) {
      const nx = (x - cx) / maxR;
      const r2 = nx * nx + ny2;
      const dstIdx = (y * width + x) * 4;

      // Distorsi cembung fisheye lembut
      const factor = 0.72 + 0.48 * r2;
      const sx = Math.round(cx + nx * factor * maxR);
      const sy = Math.round(cy + ny * factor * maxR);

      if (sx >= 0 && sx < width && sy >= 0 && sy < height) {
        const srcIdx = (sy * width + sx) * 4;
        // Vinyet tepi lensa lebar halus
        const vignette = Math.max(0.55, 1 - r2 * 0.55);
        dst[dstIdx] = src[srcIdx] * vignette;
        dst[dstIdx + 1] = src[srcIdx + 1] * vignette;
        dst[dstIdx + 2] = src[srcIdx + 2] * vignette;
        dst[dstIdx + 3] = 255;
      } else {
        dst[dstIdx] = 15;
        dst[dstIdx + 1] = 4;
        dst[dstIdx + 2] = 8;
        dst[dstIdx + 3] = 255;
      }
    }
  }
  ctx.putImageData(dstData, 0, 0);
}

/**
 * Proses foto jepretan: Rasio 3:4, Mirror sinkron 100%, & Filter bebas crash
 */
export async function processCapturedPhoto(
  rawUri: string,
  filter: FilterPreset,
  shouldMirror: boolean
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
        if (shouldMirror) {
          ctx.translate(targetW, 0);
          ctx.scale(-1, 1);
        }
        const cleanFilter = (filter.cssFilter || 'none').replace(/drop-shadow\([^)]*\)/g, '').trim() || 'none';
        ctx.filter = cleanFilter;
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
        ctx.restore();

        if (filter.isFisheye) {
          applySafeFisheye(ctx, targetW, targetH);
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
 * Render Strip Final dengan berbagai gaya frame (Cinema Ticket, Retro 35mm, BTS Viewfinder, Receipt, Minimalist)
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
  const padX = 42;
  const padTop = 94;
  const padBottom = 108;
  const gapX = 28;
  const gapY = 24;

  const canvasW = padX * 2 + photoW * cols + gapX;
  const canvasH = padTop + photoH * rows + gapY * (rows - 1) + padBottom;

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Latar gradien dasar
  const grad = ctx.createLinearGradient(0, 0, canvasW, canvasH);
  grad.addColorStop(0, template.bgColor);
  grad.addColorStop(1, template.secondaryBg);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvasW, canvasH);

  // Ornamen unik berdasarkan kategori template
  if (template.frameStyle === 'retro_35mm' || template.frameStyle === 'vintage_sepia') {
    // Lubang sprocket rol film 35mm di tepi kiri, tengah, dan kanan
    ctx.fillStyle = '#050505';
    for (let y = 24; y < canvasH - 24; y += 34) {
      ctx.fillRect(12, y, 14, 20);
      ctx.fillRect(canvasW / 2 - 6, y, 12, 20);
      ctx.fillRect(canvasW - 26, y, 14, 20);
    }
    ctx.fillStyle = template.accentColor;
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('▶ 35MM FILM  ISO 400', 42, 26);
  } else if (template.frameStyle === 'cinema_ticket' || template.frameStyle === 'midnight_neon') {
    // Perforasi tiket bioskop & garis putus-putus
    ctx.strokeStyle = template.accentColor;
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    ctx.strokeRect(16, 16, canvasW - 32, canvasH - 32);
    ctx.setLineDash([]);

    ctx.fillStyle = '#0B0305';
    for (let x = 40; x < canvasW - 30; x += 48) {
      ctx.beginPath();
      ctx.arc(x, 0, 10, 0, Math.PI * 2);
      ctx.arc(x, canvasH, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (template.frameStyle === 'bts_backstage' || template.frameStyle === 'cyber_grid') {
    // Grid viewfinder kamera & tanda REC
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < canvasW; gx += 40) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, canvasH);
      ctx.stroke();
    }
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(54, 30, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FAFAFA';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('REC  [00:04:26:18]', 68, 34);
  } else if (template.frameStyle === 'receipt_minimal' || template.frameStyle === 'editorial_press') {
    // Garis pemisah struk / koran klasik
    ctx.strokeStyle = template.borderColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(36, 76);
    ctx.lineTo(canvasW - 36, 76);
    ctx.moveTo(36, canvasH - 84);
    ctx.lineTo(canvasW - 36, canvasH - 84);
    ctx.stroke();
  } else {
    // Bingkai elegan standar
    ctx.strokeStyle = template.borderColor;
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, canvasW - 28, canvasH - 28);
  }

  // Header Minimalis & Simpel (Tanpa nama Admin/Pembuat)
  ctx.fillStyle = template.textColor;
  ctx.font = 'bold 23px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('VELVET BOOTH', canvasW / 2, 46);

  ctx.fillStyle = template.accentColor;
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText(template.name.toUpperCase(), canvasW / 2, 68);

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

      ctx.fillStyle = '#140307';
      ctx.fillRect(x, y, photoW, photoH);

      if (img && slot) {
        const zoom = slot.zoom || 1;
        const drawW = photoW * zoom;
        const drawH = photoH * zoom;
        const offsetX = (photoW - drawW) / 2 + slot.cropX * photoW;
        const offsetY = (photoH - drawH) / 2 + slot.cropY * photoH;
        ctx.drawImage(img, x + offsetX, y + offsetY, drawW, drawH);
      }

      // Nomor frame kecil di sudut foto untuk tema Film & BTS
      if (
        template.frameStyle === 'retro_35mm' ||
        template.frameStyle === 'bts_backstage' ||
        template.frameStyle === 'cyber_grid'
      ) {
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(x + 10, y + photoH - 28, 72, 20);
        ctx.fillStyle = template.accentColor;
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`FRAME 0${idx + 1}`, x + 16, y + photoH - 14);
      }

      ctx.restore();

      ctx.strokeStyle = template.borderColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, photoW, photoH);
    }
  }

  // Footer Minimalis (Hanya tagline template & tanggal)
  const dateStr = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  ctx.fillStyle = template.accentColor;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(template.footerText, canvasW / 2, canvasH - 52);

  ctx.fillStyle = template.textColor;
  ctx.font = '12.5px sans-serif';
  ctx.fillText(dateStr, canvasW / 2, canvasH - 28);

  return canvas.toDataURL('image/png', 0.95);
}