import { Platform } from 'react-native';

export interface FilterPreset {
  id: string;
  name: string;
  cssFilter: string;
  overlayColor?: string;
  isFisheye?: boolean;
  isGlow?: boolean;
}

export type LayoutMode = '2_foto' | '3_foto' | '4_foto' | '6_foto' | '8_foto';

export type StripFrameStyle =
  | 'denim_1989'
  | 'photolookup_retro'
  | 'underground_ug'
  | 'ourbox_film'
  | 'theater_ticket_maroon'
  | 'movie_theatre_stamp'
  | 'ticket_anywhere_tape'
  | 'about_you_mono'
  | 'airmail_postcard'
  | 'capturing_moments_oval';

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
    id: 'denim_1989',
    name: '1989 Denim Stars',
    tag: 'DENIM',
    frameStyle: 'denim_1989',
    bgColor: '#2B4870',
    secondaryBg: '#1E3554',
    borderColor: '#93C5FD',
    textColor: '#FFFFFF',
    accentColor: '#DBEAFE',
    headerTitle: 'MOMENKU',
    subLabel: "1989 TAYLOR'S VERSION",
  },
  {
    id: 'photolookup_retro',
    name: 'Photolookup 2026',
    tag: 'RETRO TICKET',
    frameStyle: 'photolookup_retro',
    bgColor: '#F3D299',
    secondaryBg: '#EBC380',
    borderColor: '#13313D',
    textColor: '#991B1B',
    accentColor: '#13313D',
    headerTitle: 'GOOD THINGS HAPPINESS',
    subLabel: 'PHOTOLOOKUP • 2026',
  },
  {
    id: 'underground_ug',
    name: 'Underground Level',
    tag: 'CAMERA HUD',
    frameStyle: 'underground_ug',
    bgColor: '#0D0D0D',
    secondaryBg: '#171717',
    borderColor: '#FFFFFF',
    textColor: '#FFFFFF',
    accentColor: '#FACC15',
    headerTitle: 'UNDERGROUND LEVEL (UG)',
    subLabel: 'HDTV • RVB • 8.5',
  },
  {
    id: 'ourbox_film',
    name: 'Ourbox Black Film',
    tag: 'FILM',
    frameStyle: 'ourbox_film',
    bgColor: '#09090B',
    secondaryBg: '#121215',
    borderColor: '#FFFFFF',
    textColor: '#FFFFFF',
    accentColor: '#E4E4E7',
    headerTitle: 'ourbox',
    subLabel: 'OURBOX FILM',
  },
  {
    id: 'theater_ticket_maroon',
    name: 'Theater Ticket Maroon',
    tag: 'THEATER',
    frameStyle: 'theater_ticket_maroon',
    bgColor: '#690B1A',
    secondaryBg: '#4C0611',
    borderColor: '#F5E1A4',
    textColor: '#690B1A',
    accentColor: '#F5E1A4',
    headerTitle: 'THEATER TICKET',
    subLabel: 'Seat no. 12 Row 3',
  },
  {
    id: 'movie_theatre_stamp',
    name: 'Movie Theatre Stamp',
    tag: 'ADMIT ONE',
    frameStyle: 'movie_theatre_stamp',
    bgColor: '#F4EFE6',
    secondaryBg: '#E8E0D2',
    borderColor: '#3B2F2F',
    textColor: '#292020',
    accentColor: '#881337',
    headerTitle: 'Movie Theatre',
    subLabel: '15¢ | ADMIT ONE | ONE DAY',
  },
  {
    id: 'ticket_anywhere_tape',
    name: 'Ticket To Anywhere',
    tag: 'TAPE MINIMAL',
    frameStyle: 'ticket_anywhere_tape',
    bgColor: '#F5F4F0',
    secondaryBg: '#EAE8E1',
    borderColor: '#D6D3C9',
    textColor: '#1C1917',
    accentColor: '#78716C',
    headerTitle: 'Ticket To Anywhere',
    subLabel: 'NO. 146017',
  },
  {
    id: 'about_you_mono',
    name: 'About You White',
    tag: 'MINIMAL',
    frameStyle: 'about_you_mono',
    bgColor: '#FAFAFA',
    secondaryBg: '#F4F4F5',
    borderColor: '#18181B',
    textColor: '#18181B',
    accentColor: '#52525B',
    headerTitle: 'ABOUT YOU',
    subLabel: 'VOL. 1... NO. 1',
  },
  {
    id: 'airmail_postcard',
    name: 'Airmail Postcard',
    tag: 'POSTCARD',
    frameStyle: 'airmail_postcard',
    bgColor: '#DFC7A7',
    secondaryBg: '#D1B590',
    borderColor: '#1E3A8A',
    textColor: '#1E3A8A',
    accentColor: '#991B1B',
    headerTitle: 'FIRST CLASS',
    subLabel: 'LUCKY IN LOVE',
  },
  {
    id: 'capturing_moments_oval',
    name: 'Capturing Moments',
    tag: 'OVAL BARCODE',
    frameStyle: 'capturing_moments_oval',
    bgColor: '#6E0A16',
    secondaryBg: '#4F050E',
    borderColor: '#FAF5EE',
    textColor: '#FFFFFF',
    accentColor: '#FAF5EE',
    headerTitle: 'Capturing Moments',
    subLabel: 'ARCHIVE EDITION',
  },
];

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

function drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, outerR: number, innerR: number, fill?: string, stroke?: string) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawBarcode(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  let curX = x;
  const pattern = [5, 2, 7, 2, 3, 5, 2, 6, 3, 2, 7, 2, 5, 3, 2, 6, 4, 2, 3, 7, 2, 5];
  let i = 0;
  while (curX < x + w - 6) {
    const barW = pattern[i % pattern.length];
    if (i % 2 === 0) {
      ctx.fillRect(curX, y, barW, h);
    }
    curX += barW + 2.5;
    i++;
  }
  ctx.restore();
}

function drawVerticalText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, angleRad: number, color: string, font: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

/**
 * Render Strip Final: Mendukung 2, 3, 4 Foto (1 Kolom) dan 6, 8 Foto (2 Kolom)
 * dengan 10 desain persis seperti gambar referensi
 */
export async function renderFinalStripCanvas(
  slots: PhotoSlot[],
  layoutMode: LayoutMode,
  template: StripTemplate
): Promise<string> {
  if (Platform.OS !== 'web') {
    return slots.find((s) => s.uri)?.uri || '';
  }

  const isSingleCol = layoutMode === '2_foto' || layoutMode === '3_foto' || layoutMode === '4_foto';
  const cols = isSingleCol ? 1 : 2;
  const rows =
    layoutMode === '2_foto'
      ? 2
      : layoutMode === '3_foto' || layoutMode === '6_foto'
      ? 3
      : 4;

  const photoW = isSingleCol ? 420 : 350;
  const photoH = isSingleCol ? 540 : 450;
  const padX = isSingleCol ? 64 : 56;
  const padTop = template.frameStyle === 'movie_theatre_stamp' || template.frameStyle === 'capturing_moments_oval' ? 145 : 96;
  const padBottom = 165;
  const gapX = 44;
  const gapY = 28;

  const canvasW = padX * 2 + photoW * cols + (cols > 1 ? gapX : 0);
  const canvasH = padTop + photoH * rows + gapY * (rows - 1) + padBottom;

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Latar belakang dasar
  const grad = ctx.createLinearGradient(0, 0, canvasW, canvasH);
  grad.addColorStop(0, template.bgColor);
  grad.addColorStop(1, template.secondaryBg);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvasW, canvasH);

  // ================= DETAIL ORNAMEN TIAP FRAME REFERENSI =================
  if (template.frameStyle === 'denim_1989') {
    // Tekstur garis denim diagonal halus & bintangjahitan
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    for (let i = -canvasH; i < canvasW + canvasH; i += 8) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + canvasH * 0.5, canvasH);
      ctx.stroke();
    }
    drawStar(ctx, 48, 48, 22, 10, 'rgba(147,197,253,0.2)', '#93C5FD');
    drawStar(ctx, canvasW - 48, 48, 22, 10, 'rgba(147,197,253,0.2)', '#93C5FD');
    drawStar(ctx, canvasW - 64, canvasH - 54, 28, 13, 'rgba(147,197,253,0.2)', '#93C5FD');

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('MOMENKU', canvasW / 2, 58);

    // Footer "1989 TAYLOR'S VERSION"
    ctx.fillStyle = '#93C5FD';
    ctx.font = '900 54px Impact, sans-serif';
    ctx.fillText('1989', canvasW / 2, canvasH - 76);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.5;
    ctx.strokeText('1989', canvasW / 2, canvasH - 76);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText("TAYLOR'S VERSION", canvasW / 2, canvasH - 36);
  } else if (template.frameStyle === 'photolookup_retro') {
    // Bingkai luar biru tua & border garis merah
    ctx.strokeStyle = '#13313D';
    ctx.lineWidth = 22;
    ctx.strokeRect(0, 0, canvasW, canvasH);

    ctx.strokeStyle = '#991B1B';
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 20, canvasW - 40, canvasH - 40);

    // Bintang merah kecil di sudut atas & bawah
    drawStar(ctx, 36, 46, 9, 4, '#991B1B');
    drawStar(ctx, canvasW - 36, 46, 9, 4, '#991B1B');
    drawStar(ctx, 36, canvasH - 180, 9, 4, '#991B1B');
    drawStar(ctx, canvasW - 36, canvasH - 180, 9, 4, '#991B1B');

    // Teks vertikal "GOOD THINGS HAPPINESS" di sisi kiri & kanan
    drawVerticalText(ctx, 'GOOD THINGS HAPPINESS', 34, canvasH * 0.45, -Math.PI / 2, '#991B1B', 'bold 15px sans-serif');
    drawVerticalText(ctx, 'GOOD THINGS HAPPINESS', canvasW - 34, canvasH * 0.45, Math.PI / 2, '#991B1B', 'bold 15px sans-serif');

    // Garis putus-putus sobekan tiket bawah & footer "2026 PHOTOLOOKUP"
    ctx.save();
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = '#13313D';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(20, canvasH - 145);
    ctx.lineTo(canvasW - 20, canvasH - 145);
    ctx.stroke();
    ctx.restore();

    drawVerticalText(ctx, '2026', 44, canvasH - 75, -Math.PI / 2, '#991B1B', '900 18px sans-serif');
    drawVerticalText(ctx, '2026', canvasW - 44, canvasH - 75, Math.PI / 2, '#991B1B', '900 18px sans-serif');

    ctx.fillStyle = '#991B1B';
    ctx.font = '900 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('PHOTOLOOKUP', canvasW / 2, canvasH - 82);

    ctx.fillStyle = '#13313D';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('★ ★ ★ ★ ★ ★ ★ ★ ★ ★', canvasW / 2, canvasH - 50);
  } else if (template.frameStyle === 'underground_ug') {
    // Teks HUD kamera & UNDERGROUND LEVEL (UG) ▲
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('HDTV', padX, canvasH - 115);

    ctx.textAlign = 'right';
    ctx.fillText('8.5', canvasW - padX, canvasH - 115);

    ctx.textAlign = 'left';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('UNDERGROUND', padX, canvasH - 74);
    ctx.fillText('LEVEL (UG) ▲', padX, canvasH - 42);

    // Badge putih "PHOTOSTRIP"
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(padX, canvasH - 28, 130, 18);
    ctx.fillStyle = '#0D0D0D';
    ctx.font = '900 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PHOTOSTRIP', padX + 65, canvasH - 15);
  } else if (template.frameStyle === 'ourbox_film') {
    // Header "ourbox" putih tebal & penanda film ▲ U / OURBOX
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 32px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('ourbox', padX, 58);
  } else if (template.frameStyle === 'theater_ticket_maroon') {
    // Kartu tiket krem di dalam latar maroon dengan deretan bintang & "THEATER TICKET"
    ctx.fillStyle = '#F7E7B4';
    ctx.beginPath();
    ctx.roundRect(22, 22, canvasW - 44, canvasH - 44, 14);
    ctx.fill();

    ctx.strokeStyle = '#690B1A';
    ctx.lineWidth = 3;
    ctx.strokeRect(32, 32, canvasW - 64, canvasH - 64);

    // Deretan bintang di tepi kiri & kanan
    ctx.fillStyle = '#690B1A';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    for (let sy = 55; sy < canvasH - 175; sy += 22) {
      ctx.fillText('★', 44, sy);
      ctx.fillText('★', canvasW - 44, sy);
    }

    // Coakan tiket di bawah
    ctx.fillStyle = '#690B1A';
    ctx.beginPath();
    ctx.arc(22, canvasH - 155, 16, 0, Math.PI * 2);
    ctx.arc(canvasW - 22, canvasH - 155, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#690B1A';
    ctx.font = '900 30px Georgia, serif';
    ctx.fillText('THEATER', canvasW / 2, canvasH - 96);
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('TICKET', canvasW / 2, canvasH - 68);
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('Seat no. 12 Row 3', canvasW / 2, canvasH - 42);
  } else if (template.frameStyle === 'movie_theatre_stamp') {
    // Bergerigi perangko di pinggir & header "Movie Theatre | 15¢ | ADMIT ONE | ONE DAY"
    ctx.fillStyle = '#292020';
    for (let py = 12; py < canvasH - 12; py += 16) {
      ctx.beginPath();
      ctx.arc(6, py, 5, 0, Math.PI * 2);
      ctx.arc(canvasW - 6, py, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = '#3B2F2F';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, canvasW - 48, 102);

    ctx.fillStyle = '#292020';
    ctx.font = 'italic bold 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Movie Theatre', canvasW / 2, 62);

    ctx.beginPath();
    ctx.moveTo(36, 76);
    ctx.lineTo(canvasW - 36, 76);
    ctx.stroke();

    ctx.font = '900 18px sans-serif';
    ctx.fillText('15¢  |  ADMIT ONE  |  ONE DAY', canvasW / 2, 106);

    // Label merah "TICKET MOVIE" di pojok bawah
    ctx.fillStyle = '#881337';
    ctx.fillRect(24, canvasH - 64, 120, 40);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('TICKET MOVIE', 84, canvasH - 40);

    ctx.fillStyle = '#292020';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('VELVET.STUDIO', canvasW / 2 + 40, canvasH - 40);
  } else if (template.frameStyle === 'ticket_anywhere_tape') {
    // Selotip krem semi-transparan di atas tengah
    ctx.fillStyle = 'rgba(226, 217, 198, 0.85)';
    ctx.fillRect(canvasW / 2 - 75, 10, 150, 34);
    ctx.fillStyle = '#44403C';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Ticket To Anywhere • 146017', canvasW / 2, canvasH - 55);
  } else if (template.frameStyle === 'about_you_mono') {
    ctx.fillStyle = '#18181B';
    ctx.font = '900 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('ABOUT YOU', canvasW / 2, 58);
    ctx.font = 'bold 13px monospace';
    ctx.fillText('VOL. 1... NO. 1', canvasW / 2, canvasH - 55);
  } else if (template.frameStyle === 'airmail_postcard') {
    // Garis miring merah-putih-biru airmail di sekeliling tepi
    for (let y = 0; y < canvasH; y += 36) {
      ctx.fillStyle = (y / 36) % 2 === 0 ? '#991B1B' : '#1E3A8A';
      ctx.fillRect(0, y, 16, 18);
      ctx.fillRect(canvasW - 16, y, 16, 18);
    }
    ctx.fillStyle = '#1E3A8A';
    ctx.font = '900 32px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FIRST CLASS POSTCARD', canvasW / 2, canvasH - 85);
    ctx.fillStyle = '#991B1B';
    ctx.font = 'italic bold 20px Georgia, serif';
    ctx.fillText('got hitched! • 2026', canvasW / 2, canvasH - 45);
  } else if (template.frameStyle === 'capturing_moments_oval') {
    // Renda putih atas-bawah, header kaligrafi "Capturing Moments", kartu krem & barcode bawah
    ctx.fillStyle = '#FFFFFF';
    for (let rx = 10; rx < canvasW; rx += 20) {
      ctx.beginPath();
      ctx.arc(rx, 8, 8, 0, Math.PI * 2);
      ctx.arc(rx, canvasH - 8, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'italic bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Capturing Moments', canvasW / 2, 82);

    ctx.fillStyle = '#FAF5EE';
    ctx.beginPath();
    ctx.roundRect(34, 118, canvasW - 68, canvasH - 144, 16);
    ctx.fill();

    // Garis sobekan & Barcode hitam di bagian bawah
    ctx.save();
    ctx.setLineDash([7, 6]);
    ctx.strokeStyle = '#6E0A16';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(44, canvasH - 125);
    ctx.lineTo(canvasW - 44, canvasH - 125);
    ctx.stroke();
    ctx.restore();

    drawBarcode(ctx, canvasW / 2 - 140, canvasH - 105, 280, 62, '#111111');
  }

  // ================= GAMBAR SEMUA SLOT FOTO =================
  const totalNeeded = rows * cols;
  const loadedImages: (HTMLImageElement | null)[] = await Promise.all(
    slots.slice(0, totalNeeded).map(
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
      if (template.frameStyle === 'capturing_moments_oval') {
        // Bentuk Oval persis seperti referensi Capturing Moments
        ctx.ellipse(x + photoW / 2, y + photoH / 2, photoW * 0.48, photoH * 0.47, 0, 0, Math.PI * 2);
      } else if (template.frameStyle === 'denim_1989') {
        // Sudut membulat besar persis seperti referensi 1989 Denim
        ctx.roundRect(x, y, photoW, photoH, 34);
      } else {
        ctx.roundRect(x, y, photoW, photoH, 4);
      }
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

      // Label samping "OURBOX" khusus frame Ourbox Film
      if (template.frameStyle === 'ourbox_film') {
        drawVerticalText(ctx, '▲ U', x - 14, y + 40, -Math.PI / 2, '#FFFFFF', 'bold 11px monospace');
        drawVerticalText(ctx, 'OURBOX', x + photoW + 16, y + photoH / 2, -Math.PI / 2, '#FFFFFF', 'bold 11px monospace');
      }
    }
  }

  return canvas.toDataURL('image/png', 0.95);
}