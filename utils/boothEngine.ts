import { Platform } from 'react-native';

export interface FilterPreset {
  id: string;
  name: string;
  cssFilter: string;
  overlayColor?: string;
  isBulge?: boolean;
  isGlow?: boolean;
}

export interface StripTemplate {
  id: string;
  name: string;
  bgColor: string;
  secondaryBg: string;
  borderColor: string;
  textColor: string;
  accentColor: string;
  footerText: string;
  pattern: 'solid' | 'film' | 'minimal' | 'glass';
}

export interface PhotoSlot {
  uri: string | null;
  cropX: number;
  cropY: number;
  zoom: number;
}

export const CAMERA_FILTERS: FilterPreset[] = [
  { id: 'normal', name: 'Normal', cssFilter: 'none' },
  { id: 'glow', name: 'Glowing Soft', cssFilter: 'brightness(1.1) contrast(1.04) saturate(1.15) drop-shadow(0 0 8px rgba(255,235,210,0.45))', isGlow: true },
  { id: 'bulge', name: 'Kaca Cembung', cssFilter: 'contrast(1.1) saturate(1.12)', isBulge: true },
  { id: 'noir', name: 'Classic Noir', cssFilter: 'grayscale(1) contrast(1.38) brightness(0.95)' },
  { id: 'retro98', name: 'Retro Film 98', cssFilter: 'sepia(0.32) contrast(1.16) brightness(1.03) saturate(1.28)' },
  { id: 'maroon', name: 'Velvet Maroon', cssFilter: 'sepia(0.24) hue-rotate(-25deg) saturate(1.4) contrast(1.12)', overlayColor: 'rgba(115, 0, 28, 0.16)' },
  { id: 'rosegold', name: 'Rose Gold', cssFilter: 'sepia(0.24) saturate(1.32) brightness(1.06)', overlayColor: 'rgba(229, 193, 133, 0.14)' },
  { id: 'golden', name: 'Golden Hour', cssFilter: 'sepia(0.38) saturate(1.48) contrast(1.08) brightness(1.05)' },
  { id: 'arctic', name: 'Cold Arctic', cssFilter: 'hue-rotate(180deg) saturate(0.85) brightness(1.07) contrast(1.12)' },
  { id: 'sepia', name: 'Sepia Luxe', cssFilter: 'sepia(0.78) contrast(1.16) brightness(0.98)' },
];

export const STRIP_TEMPLATES: StripTemplate[] = [
  {
    id: 'velvet_maroon',
    name: 'Velvet Maroon Luxe',
    bgColor: '#2B040C',
    secondaryBg: '#4A0816',
    borderColor: '#E5C185',
    textColor: '#FCE8C5',
    accentColor: '#E5C185',
    footerText: 'VELVET BOOTH • SIGNATURE EDITION',
    pattern: 'solid',
  },
  {
    id: 'minimal_pure',
    name: 'Minimalist Pure White',
    bgColor: '#FFFFFF',
    secondaryBg: '#F8FAFC',
    borderColor: '#E2E8F0',
    textColor: '#0F172A',
    accentColor: '#6B0B1E',
    footerText: 'VELVET BOOTH • CLEAN STUDIO',
    pattern: 'minimal',
  },
  {
    id: 'soft_cream',
    name: 'Soft Cream Aesthetic',
    bgColor: '#FAF6F0',
    secondaryBg: '#F2EAE0',
    borderColor: '#D6C7B2',
    textColor: '#3E352C',
    accentColor: '#8C6D46',
    footerText: 'VELVET BOOTH • AESTHETIC ARCHIVE',
    pattern: 'minimal',
  },
  {
    id: 'retro_kodak',
    name: 'Retro Kodak 35mm',
    bgColor: '#121212',
    secondaryBg: '#1E1E1E',
    borderColor: '#F59E0B',
    textColor: '#FBBF24',
    accentColor: '#F59E0B',
    footerText: 'VELVET BOOTH • KODAK 35MM FILM',
    pattern: 'film',
  },
  {
    id: 'oat_milk',
    name: 'Oat Milk Minimal',
    bgColor: '#EFECE6',
    secondaryBg: '#E5E0D5',
    borderColor: '#B8AFA1',
    textColor: '#2D2A26',
    accentColor: '#6B5E4C',
    footerText: 'VELVET BOOTH • ATELIER SERIES',
    pattern: 'minimal',
  },
  {
    id: 'matcha_latte',
    name: 'Matcha Latte',
    bgColor: '#EDF2EA',
    secondaryBg: '#DCE5D7',
    borderColor: '#8FA382',
    textColor: '#283621',
    accentColor: '#4E6642',
    footerText: 'VELVET BOOTH • KYOTO EDITION',
    pattern: 'minimal',
  },
  {
    id: 'sage_botanical',
    name: 'Sage Botanical',
    bgColor: '#2A382E',
    secondaryBg: '#394B3E',
    borderColor: '#B8C9BA',
    textColor: '#F0F5F1',
    accentColor: '#C5D6C7',
    footerText: 'VELVET BOOTH • BOTANICAL STUDIO',
    pattern: 'solid',
  },
  {
    id: 'coquette_ribbon',
    name: 'Coquette Blush',
    bgColor: '#FDF2F8',
    secondaryBg: '#FCE7F3',
    borderColor: '#F472B6',
    textColor: '#831843',
    accentColor: '#DB2777',
    footerText: 'VELVET BOOTH • CHÉRIE COLLECTION',
    pattern: 'minimal',
  },
  {
    id: 'espresso_mocha',
    name: 'Espresso Mocha',
    bgColor: '#2C1E18',
    secondaryBg: '#3E2B23',
    borderColor: '#C8A98E',
    textColor: '#F5EBE1',
    accentColor: '#D6B89C',
    footerText: 'VELVET BOOTH • ROASTERY PRESS',
    pattern: 'solid',
  },
  {
    id: 'lavender_mist',
    name: 'Lavender Mist',
    bgColor: '#F3F0FF',
    secondaryBg: '#E5DEFF',
    borderColor: '#A78BFA',
    textColor: '#3B276B',
    accentColor: '#7C3AED',
    footerText: 'VELVET BOOTH • DREAMSCAPE',
    pattern: 'minimal',
  },
  {
    id: 'midnight_obsidian',
    name: 'Midnight Obsidian',
    bgColor: '#0B0F19',
    secondaryBg: '#161E31',
    borderColor: '#64748B',
    textColor: '#F8FAFC',
    accentColor: '#94A3B8',
    footerText: 'VELVET BOOTH • NOCTURNE',
    pattern: 'glass',
  },
  {
    id: 'editorial_press',
    name: 'Editorial Newsprint',
    bgColor: '#E8E4D9',
    secondaryBg: '#DCD6C6',
    borderColor: '#292524',
    textColor: '#1C1917',
    accentColor: '#7F1D1D',
    footerText: 'VELVET BOOTH • THE DAILY EDITION',
    pattern: 'minimal',
  },
  {
    id: 'champagne_silk',
    name: 'Champagne Silk',
    bgColor: '#F7EFE5',
    secondaryBg: '#EDE0D0',
    borderColor: '#C5A880',
    textColor: '#4A3B2C',
    accentColor: '#9E7B4F',
    footerText: 'VELVET BOOTH • HAUTE COUTURE',
    pattern: 'solid',
  },
  {
    id: 'terracotta_clay',
    name: 'Terracotta Clay',
    bgColor: '#6E352C',
    secondaryBg: '#854237',
    borderColor: '#E6C2B5',
    textColor: '#FDF4F0',
    accentColor: '#F0CFC3',
    footerText: 'VELVET BOOTH • EARTH TONE',
    pattern: 'solid',
  },
  {
    id: 'baby_blue',
    name: 'Baby Blue Cloud',
    bgColor: '#EFF6FF',
    secondaryBg: '#DBEAFE',
    borderColor: '#93C5FD',
    textColor: '#1E3A8A',
    accentColor: '#2563EB',
    footerText: 'VELVET BOOTH • SKYLINE STUDIO',
    pattern: 'minimal',
  },
  {
    id: 'monochrome_noir',
    name: 'Monochrome Noir',
    bgColor: '#09090B',
    secondaryBg: '#18181B',
    borderColor: '#E4E4E7',
    textColor: '#FAFAFA',
    accentColor: '#A1A1AA',
    footerText: 'VELVET BOOTH • MONO ARCHIVE',
    pattern: 'film',
  },
  {
    id: 'cherry_blossom',
    name: 'Cherry Blossom',
    bgColor: '#FFF1F2',
    secondaryBg: '#FFE4E6',
    borderColor: '#FDA4AF',
    textColor: '#881337',
    accentColor: '#E11D48',
    footerText: 'VELVET BOOTH • SAKURA BLOOM',
    pattern: 'minimal',
  },
  {
    id: 'slate_titanium',
    name: 'Slate Titanium',
    bgColor: '#27272A',
    secondaryBg: '#3F3F46',
    borderColor: '#D4D4D8',
    textColor: '#F4F4F5',
    accentColor: '#E4E4E7',
    footerText: 'VELVET BOOTH • TITANIUM PRO',
    pattern: 'glass',
  },
  {
    id: 'sunset_peach',
    name: 'Sunset Peach',
    bgColor: '#FFF7ED',
    secondaryBg: '#FFEDD5',
    borderColor: '#FDBA74',
    textColor: '#7C2D12',
    accentColor: '#EA580C',
    footerText: 'VELVET BOOTH • GOLDEN HOUR',
    pattern: 'minimal',
  },
  {
    id: 'old_money_emerald',
    name: 'Old Money Emerald',
    bgColor: '#062C22',
    secondaryBg: '#0B3E31',
    borderColor: '#D4AF37',
    textColor: '#F3EFE0',
    accentColor: '#D4AF37',
    footerText: 'VELVET BOOTH • HERITAGE CLUB',
    pattern: 'solid',
  },
];

function applyBulgeEffect(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const imgData = ctx.getImageData(0, 0, width, height);
  const src = imgData.data;
  const out = ctx.createImageData(width, height);
  const dst = out.data;

  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(cx, cy) * 0.95;
  const strength = 0.55;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const dstIdx = (y * width + x) * 4;

      if (dist < radius) {
        const norm = dist / radius;
        const factor = Math.pow(norm, 1 + strength * (1 - norm));
        const sx = Math.min(width - 1, Math.max(0, Math.round(cx + (dx / (norm || 1)) * factor * radius)));
        const sy = Math.min(height - 1, Math.max(0, Math.round(cy + (dy / (norm || 1)) * factor * radius)));
        const srcIdx = (sy * width + sx) * 4;
        dst[dstIdx] = src[srcIdx];
        dst[dstIdx + 1] = src[srcIdx + 1];
        dst[dstIdx + 2] = src[srcIdx + 2];
        dst[dstIdx + 3] = src[srcIdx + 3];
      } else {
        dst[dstIdx] = src[dstIdx];
        dst[dstIdx + 1] = src[dstIdx + 1];
        dst[dstIdx + 2] = src[dstIdx + 2];
        dst[dstIdx + 3] = src[dstIdx + 3];
      }
    }
  }
  ctx.putImageData(out, 0, 0);
}

/**
 * Proses foto hasil jepretan: Kunci rasio 3:4, sinkronisasi mirror 100%, & filter warna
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
      const targetW = 600;
      const targetH = 800;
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
      // Ambil filter bersih tanpa drop-shadow agar kompatibel penuh di canvas
      const cleanCanvasFilter = (filter.cssFilter || 'none').replace(/drop-shadow\([^)]*\)/g, '').trim() || 'none';
      ctx.filter = cleanCanvasFilter;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
      ctx.restore();

      if (filter.isBulge) {
        applyBulgeEffect(ctx, targetW, targetH);
      }

      if (filter.isGlow) {
        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.filter = 'blur(14px) brightness(1.25)';
        ctx.drawImage(canvas, 0, 0);
        ctx.restore();
      }

      if (filter.overlayColor) {
        ctx.fillStyle = filter.overlayColor;
        ctx.fillRect(0, 0, targetW, targetH);
      }

      resolve(canvas.toDataURL('image/png', 0.92));
    };
    img.onerror = () => resolve(rawUri);
    img.src = rawUri;
  });
}

/**
 * Gabungkan 6 atau 8 foto menjadi strip mewah tanpa nama pembuat aplikasi
 */
export async function renderFinalStripCanvas(
  slots: PhotoSlot[],
  layoutMode: '6_foto' | '8_foto',
  template: StripTemplate,
  userName: string
): Promise<string> {
  if (Platform.OS !== 'web') {
    return slots.find((s) => s.uri)?.uri || '';
  }

  const rows = layoutMode === '6_foto' ? 3 : 4;
  const cols = 2;
  const photoW = 360;
  const photoH = 480;
  const padX = 34;
  const padTop = 86;
  const padBottom = 102;
  const gapX = 28;
  const gapY = 22;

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

  ctx.strokeStyle = template.borderColor;
  ctx.lineWidth = 5;
  ctx.strokeRect(10, 10, canvasW - 20, canvasH - 20);

  if (template.pattern === 'film') {
    ctx.fillStyle = '#09090B';
    for (let y = 26; y < canvasH - 26; y += 36) {
      ctx.fillRect(14, y, 10, 18);
      ctx.fillRect(canvasW - 24, y, 10, 18);
    }
  }

  // Header Brand Velvet Photobooth
  ctx.fillStyle = template.accentColor;
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('VP • VELVET PHOTOBOOTH', canvasW / 2, 34);

  ctx.fillStyle = template.textColor;
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(template.name.toUpperCase(), canvasW / 2, 62);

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

      ctx.fillStyle = '#180509';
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

      ctx.strokeStyle = template.borderColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, photoW, photoH);
    }
  }

  // Footer Strip (Hanya nama user & tanggal, tanpa nama pembuat aplikasi)
  const dateStr = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  ctx.fillStyle = template.accentColor;
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${template.footerText}`, canvasW / 2, canvasH - 52);

  ctx.fillStyle = template.textColor;
  ctx.font = '13px sans-serif';
  ctx.fillText(`${userName} • ${dateStr}`, canvasW / 2, canvasH - 28);

  return canvas.toDataURL('image/png', 0.95);
}