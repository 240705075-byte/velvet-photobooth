import { Platform } from 'react-native';

export interface FilterPreset {
  id: string;
  name: string;
  cssFilter: string;
  overlayColor?: string;
  isFisheye?: boolean;
  glowStrength?: number;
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
  frameStyle: StripFrameStyle;
  bgColor: string;
  secondaryBg: string;
  borderColor: string;
  textColor: string;
  accentColor: string;
}

export interface PhotoSlot {
  uri: string | null;
  cropX: number;
  cropY: number;
  zoom: number;
}

// HANYA FILTER YANG DIMINTA: Normal, 3 Varian Glowing Mulus, Noir, dan Fisheye Cermin Cembung
export const CAMERA_FILTERS: FilterPreset[] = [
  { id: 'normal', name: 'Normal', cssFilter: 'none' },
  {
    id: 'glow_soft',
    name: 'Glowing Soft',
    cssFilter: 'brightness(1.12) contrast(1.02) saturate(1.12)',
    overlayColor: 'rgba(255, 236, 240, 0.12)',
    glowStrength: 0.34,
  },
  {
    id: 'glow_porcelain',
    name: 'Glowing Porcelain',
    cssFilter: 'brightness(1.18) contrast(0.98) saturate(1.06)',
    overlayColor: 'rgba(255, 248, 252, 0.16)',
    glowStrength: 0.42,
  },
  {
    id: 'glow_peach',
    name: 'Glowing Peach',
    cssFilter: 'brightness(1.13) contrast(1.03) sepia(0.14) saturate(1.22)',
    overlayColor: 'rgba(255, 218, 198, 0.15)',
    glowStrength: 0.36,
  },
  {
    id: 'noir',
    name: 'Noir',
    cssFilter: 'grayscale(1) contrast(1.42) brightness(0.95)',
  },
  {
    id: 'fisheye',
    name: 'Fisheye Cembung',
    cssFilter: 'contrast(1.16) saturate(1.18)',
    isFisheye: true,
  },
];

// 10 FRAME SAMA PERSIS DENGAN GAMBAR REFERENSI TANPA TAMBAHAN TEKS ASING
export const STRIP_TEMPLATES: StripTemplate[] = [
  {
    id: 'denim_1989',
    name: '1989 Denim',
    frameStyle: 'denim_1989',
    bgColor: '#2B4870',
    secondaryBg: '#223B5E',
    borderColor: '#93C5FD',
    textColor: '#FFFFFF',
    accentColor: '#DBEAFE',
  },
  {
    id: 'photolookup_retro',
    name: 'Photolookup 2026',
    frameStyle: 'photolookup_retro',
    bgColor: '#F3D299',
    secondaryBg: '#EBC687',
    borderColor: '#13313D',
    textColor: '#991B1B',
    accentColor: '#13313D',
  },
  {
    id: 'underground_ug',
    name: 'Underground Level',
    frameStyle: 'underground_ug',
    bgColor: '#0A0A0A',
    secondaryBg: '#0A0A0A',
    borderColor: '#FFFFFF',
    textColor: '#FFFFFF',
    accentColor: '#FFFFFF',
  },
  {
    id: 'ourbox_film',
    name: 'Ourbox Black',
    frameStyle: 'ourbox_film',
    bgColor: '#09090B',
    secondaryBg: '#09090B',
    borderColor: '#FFFFFF',
    textColor: '#FFFFFF',
    accentColor: '#FFFFFF',
  },
  {
    id: 'theater_ticket_maroon',
    name: 'Theater Ticket',
    frameStyle: 'theater_ticket_maroon',
    bgColor: '#690B1A',
    secondaryBg: '#5A0815',
    borderColor: '#F7E7B4',
    textColor: '#690B1A',
    accentColor: '#F7E7B4',
  },
  {
    id: 'movie_theatre_stamp',
    name: 'Movie Theatre',
    frameStyle: 'movie_theatre_stamp',
    bgColor: '#F4EFE6',
    secondaryBg: '#EDE6D8',
    borderColor: '#3B2F2F',
    textColor: '#292020',
    accentColor: '#881337',
  },
  {
    id: 'ticket_anywhere_tape',
    name: 'White Tape Strip',
    frameStyle: 'ticket_anywhere_tape',
    bgColor: '#F7F6F2',
    secondaryBg: '#F2F0EB',
    borderColor: '#D6D3C9',
    textColor: '#1C1917',
    accentColor: '#78716C',
  },
  {
    id: 'about_you_mono',
    name: 'Pure White Strip',
    frameStyle: 'about_you_mono',
    bgColor: '#FAFAFA',
    secondaryBg: '#F4F4F5',
    borderColor: '#E4E4E7',
    textColor: '#18181B',
    accentColor: '#52525B',
  },
  {
    id: 'airmail_postcard',
    name: 'Airmail Postcard',
    frameStyle: 'airmail_postcard',
    bgColor: '#DFC7A7',
    secondaryBg: '#D6BA96',
    borderColor: '#1E3A8A',
    textColor: '#1E3A8A',
    accentColor: '#991B1B',
  },
  {
    id: 'capturing_moments_oval',
    name: 'Capturing Moments',
    frameStyle: 'capturing_moments_oval',
    bgColor: '#6E0A16',
    secondaryBg: '#5C0711',
    borderColor: '#FAF5EE',
    textColor: '#FFFFFF',
    accentColor: '#FAF5EE',
  },
];

/**
 * Distorsi Fisheye Cermin Cembung Kuat (Strong Convex Mirror Barrel Distortion)
 */
function applyConvexMirrorFisheye(ctx: CanvasRenderingContext2D, width: number, height: number) {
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

      // Rumus cermin cembung: bagian tengah membesar & tepi melengkung kuat ke dalam
      const r = Math.sqrt(r2);
      const convexFactor = Math.pow(r, 1.55) * 0.85 + 0.34 * r;
      const scale = r === 0 ? 0.34 : convexFactor / r;

      const sx = Math.min(width - 1, Math.max(0, Math.round(cx + nx * scale * cx)));
      const sy = Math.min(height - 1, Math.max(0, Math.round(cy + ny * scale * cy)));
      const srcIdx = (sy * width + sx) * 4;

      // Vignette halus khas cermin cembung di sudut luar
      const edgeShade = Math.max(0.55, 1 - Math.pow(r2, 1.4) * 0.28);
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
        const cleanFilter = (filter.cssFilter || 'none').trim() || 'none';
        ctx.filter = cleanFilter;
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
        ctx.restore();

        // Efek Glowing Mulus (Skin-smoothing soft diffusion glow)
        if (filter.glowStrength && filter.glowStrength > 0) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.globalAlpha = filter.glowStrength;
          ctx.filter = 'blur(14px) brightness(1.18)';
          ctx.drawImage(canvas, 0, 0);
          ctx.restore();

          ctx.save();
          ctx.globalAlpha = filter.glowStrength * 0.55;
          ctx.filter = 'blur(5px)';
          ctx.drawImage(canvas, 0, 0);
          ctx.restore();
        }

        // Efek Fisheye Cermin Cembung
        if (filter.isFisheye) {
          applyConvexMirrorFisheye(ctx, targetW, targetH);
        }

        if (filter.overlayColor) {
          ctx.fillStyle = filter.overlayColor;
          ctx.fillRect(0, 0, targetW, targetH);
        }

        resolve(canvas.toDataURL('image/png', 0.94));
      } catch {
        resolve(rawUri);
      }
    };
    img.onerror = () => resolve(rawUri);
    img.src = rawUri;
  });
}

function drawStitchedStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  fill: string,
  stroke: string
) {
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
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawSolidStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  fill: string
) {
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
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

function drawBarcode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.save();
  ctx.fillStyle = color;
  let curX = x;
  const pattern = [6, 2, 8, 2, 3, 6, 2, 7, 3, 2, 8, 2, 5, 3, 2, 7, 4, 2, 3, 8, 2, 5];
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

function drawVerticalText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  angleRad: number,
  color: string,
  font: string
) {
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
 * Render Strip Final: SAMA PERSIS DENGAN GAMBAR REFERENSI, TANPA TAMBAHAN APAPUN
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
  const padX = isSingleCol ? 58 : 52;

  const padTop =
    template.frameStyle === 'movie_theatre_stamp'
      ? 148
      : template.frameStyle === 'capturing_moments_oval'
      ? 152
      : template.frameStyle === 'ourbox_film'
      ? 86
      : template.frameStyle === 'ticket_anywhere_tape'
      ? 54
      : template.frameStyle === 'about_you_mono'
      ? 42
      : 68;

  const padBottom =
    template.frameStyle === 'ticket_anywhere_tape' ||
    template.frameStyle === 'about_you_mono' ||
    template.frameStyle === 'ourbox_film'
      ? 48
      : 175;

  const gapX = 40;
  const gapY = template.frameStyle === 'about_you_mono' || template.frameStyle === 'ticket_anywhere_tape' ? 22 : 28;

  const canvasW = padX * 2 + photoW * cols + (cols > 1 ? gapX : 0);
  const canvasH = padTop + photoH * rows + gapY * (rows - 1) + padBottom;

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Latar dasar persis warna referensi
  ctx.fillStyle = template.bgColor;
  ctx.fillRect(0, 0, canvasW, canvasH);

  // ================= 1. DENIM 1989 (SAMA PERSIS GAMBAR 1) =================
  if (template.frameStyle === 'denim_1989') {
    // Tekstur tenunan denim diagonal
    ctx.strokeStyle = 'rgba(255,255,255,0.09)';
    ctx.lineWidth = 1;
    for (let i = -canvasH; i < canvasW + canvasH; i += 6) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + canvasH * 0.5, canvasH);
      ctx.stroke();
    }

    // Bintang jahitan biru muda persis posisi referensi
    drawStitchedStar(ctx, 42, 42, 24, 11, '#3B6294', '#93C5FD');
    drawStitchedStar(ctx, canvasW - 44, 46, 26, 12, '#3B6294', '#93C5FD');
    drawStitchedStar(ctx, 32, padTop + photoH + 14, 22, 10, '#3B6294', '#93C5FD');
    drawStitchedStar(ctx, canvasW - 58, canvasH - 46, 30, 14, '#3B6294', '#93C5FD');

    // Tulisan "1989" besar bergaris tepi putih & "TAYLOR'S VERSION" miring persis gambar
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '900 66px Impact, sans-serif';
    ctx.fillStyle = '#537BB0';
    ctx.fillText('1989', canvasW / 2 - 12, canvasH - 82);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.strokeText('1989', canvasW / 2 - 12, canvasH - 82);

    ctx.translate(canvasW / 2, canvasH - 36);
    ctx.rotate(-0.04);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 24px sans-serif';
    ctx.fillText("TAYLOR'S VERSION", 0, 0);
    ctx.restore();
  }

  // ================= 2. PHOTOLOOKUP 2026 (SAMA PERSIS GAMBAR 2) =================
  else if (template.frameStyle === 'photolookup_retro') {
    // Bingkai luar biru gelap & garis merah tipis di dalam
    ctx.strokeStyle = '#13313D';
    ctx.lineWidth = 22;
    ctx.strokeRect(0, 0, canvasW, canvasH);

    ctx.strokeStyle = '#991B1B';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(20, 20, canvasW - 40, canvasH - 40);

    // Bintang merah kecil di sudut atas & bawah area foto
    drawSolidStar(ctx, 35, 42, 8, 3.5, '#991B1B');
    drawSolidStar(ctx, canvasW - 35, 42, 8, 3.5, '#991B1B');
    drawSolidStar(ctx, 35, canvasH - 188, 8, 3.5, '#991B1B');
    drawSolidStar(ctx, canvasW - 35, canvasH - 188, 8, 3.5, '#991B1B');

    // Teks vertikal "GOOD THINGS HAPPINESS" kiri & kanan
    drawVerticalText(ctx, 'GOOD THINGS HAPPINESS', 34, canvasH * 0.44, -Math.PI / 2, '#991B1B', 'bold 14px sans-serif');
    drawVerticalText(ctx, 'GOOD THINGS HAPPINESS', canvasW - 34, canvasH * 0.44, Math.PI / 2, '#991B1B', 'bold 14px sans-serif');

    // Garis sobekan putus-putus & "2026" vertikal + "PHOTOLOOKUP" + 12 bintang hitam
    ctx.save();
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = '#13313D';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(18, canvasH - 150);
    ctx.lineTo(canvasW - 18, canvasH - 150);
    ctx.stroke();
    ctx.restore();

    drawVerticalText(ctx, '2026', 42, canvasH - 76, -Math.PI / 2, '#991B1B', '900 18px sans-serif');
    drawVerticalText(ctx, '2026', canvasW - 42, canvasH - 76, Math.PI / 2, '#991B1B', '900 18px sans-serif');

    ctx.fillStyle = '#991B1B';
    ctx.font = '900 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('PHOTOLOOKUP', canvasW / 2, canvasH - 84);

    ctx.fillStyle = '#13313D';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('★ ★ ★ ★ ★ ★ ★ ★ ★ ★ ★ ★', canvasW / 2, canvasH - 52);
  }

  // ================= 3. UNDERGROUND LEVEL (SAMA PERSIS GAMBAR 3) =================
  else if (template.frameStyle === 'underground_ug') {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('HDTV', padX, canvasH - 125);

    if (!isSingleCol) {
      ctx.fillText('RVB', padX + photoW + gapX, canvasH - 125);
    }

    ctx.textAlign = 'right';
    ctx.fillText('8.5', canvasW - padX, canvasH - 125);

    ctx.textAlign = 'left';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('UNDERGROUND', padX, canvasH - 80);
    ctx.fillText('LEVEL (UG) ▲', padX, canvasH - 48);

    // Lingkaran nomor 1-6 di sisi kanan bawah persis referensi
    const circleBaseX = isSingleCol ? canvasW - padX - 55 : padX + photoW + gapX + photoW * 0.5;
    const nums = [
      ['1', '2'],
      ['3', '4'],
      ['5', '6'],
    ];
    nums.forEach((pair, rIdx) => {
      pair.forEach((num, cIdx) => {
        const cx = circleBaseX + cIdx * 32;
        const cy = canvasH - 96 + rIdx * 28;
        ctx.beginPath();
        ctx.arc(cx, cy, 11, 0, Math.PI * 2);
        if (num === '3') {
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
        } else {
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          ctx.fillStyle = '#0A0A0A';
        }
        ctx.font = '900 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(num, cx, cy + 4);
      });
    });

    // Kotak putih "PHOTOSTRIP" bawah
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(padX + 45, canvasH - 28, 120, 17);
    ctx.fillStyle = '#0A0A0A';
    ctx.font = '900 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PHOTOSTRIP', padX + 105, canvasH - 16);
  }

  // ================= 4. OURBOX BLACK FILM (SAMA PERSIS GAMBAR 4) =================
  else if (template.frameStyle === 'ourbox_film') {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 32px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('ourbox', padX, 56);
    if (!isSingleCol) {
      ctx.fillText('ourbox', padX + photoW + gapX, 56);
    }
  }

  // ================= 5. THEATER TICKET MAROON (SAMA PERSIS GAMBAR 5) =================
  else if (template.frameStyle === 'theater_ticket_maroon') {
    ctx.fillStyle = '#F7E7B4';
    ctx.beginPath();
    ctx.roundRect(22, 22, canvasW - 44, canvasH - 44, 14);
    ctx.fill();

    ctx.strokeStyle = '#690B1A';
    ctx.lineWidth = 3;
    ctx.strokeRect(32, 32, canvasW - 64, canvasH - 64);

    // Deretan bintang maroon di sisi kiri & kanan
    ctx.fillStyle = '#690B1A';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    for (let sy = 54; sy < canvasH - 175; sy += 22) {
      ctx.fillText('★', 44, sy);
      ctx.fillText('★', canvasW - 44, sy);
    }

    // Coakan tiket di bawah
    ctx.fillStyle = '#690B1A';
    ctx.beginPath();
    ctx.arc(22, canvasH - 155, 16, 0, Math.PI * 2);
    ctx.arc(canvasW - 22, canvasH - 155, 16, 0, Math.PI * 2);
    ctx.fill();

    // Teks persis gambar: THEATER / TICKET / Seat no. 12 Row 3
    ctx.fillStyle = '#690B1A';
    ctx.font = '900 30px Georgia, serif';
    ctx.fillText('THEATER', canvasW / 2, canvasH - 96);
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('TICKET', canvasW / 2, canvasH - 68);
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('Seat no. 12 Row 3', canvasW / 2, canvasH - 42);
  }

  // ================= 6. MOVIE THEATRE STAMP (SAMA PERSIS GAMBAR 6) =================
  else if (template.frameStyle === 'movie_theatre_stamp') {
    // Bergerigi perangko rapat di pinggir kiri & kanan
    ctx.fillStyle = '#292020';
    for (let py = 12; py < canvasH - 12; py += 15) {
      ctx.beginPath();
      ctx.arc(5, py, 4.5, 0, Math.PI * 2);
      ctx.arc(canvasW - 5, py, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = '#3B2F2F';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, canvasW - 48, 104);

    ctx.fillStyle = '#292020';
    ctx.font = 'italic bold 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Movie Theatre', canvasW / 2, 62);

    ctx.beginPath();
    ctx.moveTo(36, 76);
    ctx.lineTo(canvasW - 36, 76);
    ctx.stroke();

    ctx.font = '900 17px sans-serif';
    ctx.fillText('15¢  |  ADMIT ONE  |  ONE DAY', canvasW / 2, 106);

    // Label merah "TICKET MOVIE" & "VW.COFFEE LESUNPIPI.STUDIO" persis gambar
    ctx.fillStyle = '#881337';
    ctx.fillRect(24, canvasH - 64, 118, 40);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 11.5px monospace';
    ctx.fillText('TICKET MOVIE', 83, canvasH - 40);

    ctx.fillStyle = '#292020';
    ctx.font = 'bold 10.5px sans-serif';
    ctx.fillText('VW.COFFEE', canvasW / 2 + 45, canvasH - 46);
    ctx.fillText('LESUNPIPI.STUDIO', canvasW / 2 + 45, canvasH - 32);
  }

  // ================= 7. WHITE TAPE STRIP (SAMA PERSIS GAMBAR 7) =================
  else if (template.frameStyle === 'ticket_anywhere_tape') {
    // Hanya selotip kertas semi-transparan di bagian atas tengah, tanpa teks tambahan
    ctx.fillStyle = 'rgba(226, 217, 198, 0.85)';
    ctx.fillRect(canvasW / 2 - 75, 8, 150, 34);
  }

  // ================= 8. PURE WHITE STRIP (SAMA PERSIS GAMBAR 8) =================
  else if (template.frameStyle === 'about_you_mono') {
    // Polos putih bersih tanpa tambahan teks apapun
  }

  // ================= 9. AIRMAIL POSTCARD (SAMA PERSIS GAMBAR 9) =================
  else if (template.frameStyle === 'airmail_postcard') {
    for (let y = 0; y < canvasH; y += 36) {
      ctx.fillStyle = (y / 36) % 2 === 0 ? '#991B1B' : '#1E3A8A';
      ctx.fillRect(0, y, 16, 18);
      ctx.fillRect(canvasW - 16, y, 16, 18);
    }

    ctx.fillStyle = '#1E3A8A';
    ctx.font = '900 34px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KATE & JACKSON', canvasW / 2, canvasH - 102);

    ctx.fillStyle = '#991B1B';
    ctx.font = 'italic bold 20px Georgia, serif';
    ctx.fillText('got hitched!', canvasW / 2 + 24, canvasH - 72);

    ctx.fillStyle = '#1E3A8A';
    ctx.font = '900 22px monospace';
    ctx.fillText('1.10.14', canvasW / 2 + 24, canvasH - 42);
  }

  // ================= 10. CAPTURING MOMENTS OVAL (SAMA PERSIS GAMBAR 10) =================
  else if (template.frameStyle === 'capturing_moments_oval') {
    // Renda putih atas & bawah
    ctx.fillStyle = '#FFFFFF';
    for (let rx = 10; rx < canvasW; rx += 20) {
      ctx.beginPath();
      ctx.arc(rx, 8, 8, 0, Math.PI * 2);
      ctx.arc(rx, canvasH - 8, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Header kaligrafi "Capturing Moments"
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'italic bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Capturing Moments', canvasW / 2, 84);

    // Kartu krem di dalam latar maroon
    ctx.fillStyle = '#FAF5EE';
    ctx.beginPath();
    ctx.roundRect(34, 120, canvasW - 68, canvasH - 146, 16);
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
        ctx.ellipse(x + photoW / 2, y + photoH / 2, photoW * 0.47, photoH * 0.46, 0, 0, Math.PI * 2);
      } else if (template.frameStyle === 'denim_1989') {
        ctx.roundRect(x, y, photoW, photoH, 36);
      } else {
        ctx.rect(x, y, photoW, photoH);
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

      // Label samping "▲ U" & "OURBOX" khusus frame Ourbox Film
      if (template.frameStyle === 'ourbox_film') {
        drawVerticalText(ctx, '▲ U', x - 14, y + 40, -Math.PI / 2, '#FFFFFF', 'bold 11px monospace');
        drawVerticalText(ctx, 'OURBOX', x + photoW + 16, y + photoH / 2, -Math.PI / 2, '#FFFFFF', 'bold 11px monospace');
      }
    }
  }

  return canvas.toDataURL('image/png', 0.95);
}