import * as ImageManipulator from 'expo-image-manipulator';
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
  | 'film_90s_iso400'
  | 'vintage_cassette_cam'
  | 'capturing_moments_oval'
  | 'theater_ticket_maroon'
  | 'photolookup_retro'
  | 'movie_theatre_stamp'
  | 'denim_1989'
  | 'underground_ug'
  | 'ourbox_film'
  | 'airmail_postcard'
  | 'ticket_anywhere_tape'
  | 'about_you_mono'
  | 'song_lany_xxl_navy'
  | 'song_about_you_bw';

export interface StripTemplate {
  id: string;
  name: string;
  frameStyle: StripFrameStyle;
  bgColor: string;
  secondaryBg: string;
  borderColor: string;
  textColor: string;
  accentColor: string;
  songTitle?: string;
  songArtist?: string;
  songCurrentTime?: string;
  songTotalTime?: string;
}

export interface PhotoSlot {
  uri: string | null;
  cropX: number;
  cropY: number;
  zoom: number;
}

// Tepat 5 filter utama: Normal, Glowing, Retro, Noir/Hitam, Kaca Cembung
export const CAMERA_FILTERS: FilterPreset[] = [
  { id: 'normal', name: 'Normal', cssFilter: 'none' },
  {
    id: 'glowing',
    name: 'Glowing',
    cssFilter: 'brightness(1.14) contrast(1.03) saturate(1.18)',
    overlayColor: 'rgba(255, 234, 240, 0.16)',
    glowStrength: 0.36,
  },
  {
    id: 'retro',
    name: 'Retro',
    cssFilter: 'sepia(0.32) contrast(1.16) brightness(1.04) saturate(1.28)',
    overlayColor: 'rgba(245, 194, 112, 0.14)',
  },
  {
    id: 'noir',
    name: 'Noir / Hitam',
    cssFilter: 'grayscale(1) contrast(1.42) brightness(0.96)',
    overlayColor: 'rgba(15, 15, 18, 0.18)',
  },
  {
    id: 'fisheye',
    name: 'Kaca Cembung',
    cssFilter: 'contrast(1.16) saturate(1.22) brightness(1.03)',
    overlayColor: 'rgba(255, 255, 255, 0.04)',
    isFisheye: true,
  },
];

export const STRIP_TEMPLATES: StripTemplate[] = [
  {
    id: 'song_lany_xxl_navy',
    name: 'XXL • LANY (Ticket)',
    frameStyle: 'song_lany_xxl_navy',
    bgColor: '#0B1D3A',
    secondaryBg: '#122B54',
    borderColor: '#93C5FD',
    textColor: '#FFFFFF',
    accentColor: '#22C55E',
    songTitle: 'XXL',
    songArtist: 'LANY',
    songCurrentTime: '1:13',
    songTotalTime: '3:26',
  },
  {
    id: 'song_about_you_bw',
    name: 'About You • The 1975',
    frameStyle: 'song_about_you_bw',
    bgColor: '#121214',
    secondaryBg: '#1E1E22',
    borderColor: '#FFFFFF',
    textColor: '#FFFFFF',
    accentColor: '#FFFFFF',
    songTitle: 'About You',
    songArtist: 'The 1975',
    songCurrentTime: '2:14',
    songTotalTime: '5:26',
  },
  {
    id: 'film_90s_iso400',
    name: '90s ISO 400 Film',
    frameStyle: 'film_90s_iso400',
    bgColor: '#E5E3DC',
    secondaryBg: '#D8D5CC',
    borderColor: '#141414',
    textColor: '#141414',
    accentColor: '#FFFFFF',
  },
  {
    id: 'vintage_cassette_cam',
    name: 'Playlist & Camera',
    frameStyle: 'vintage_cassette_cam',
    bgColor: '#CBB494',
    secondaryBg: '#B89E7B',
    borderColor: '#1F1812',
    textColor: '#1F1812',
    accentColor: '#F5EFE6',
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
];

function applyFullConvexMirrorFisheye(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const srcData = ctx.getImageData(0, 0, width, height);
  const src = srcData.data;
  const dstData = ctx.createImageData(width, height);
  const dst = dstData.data;

  const cx = width * 0.5;
  const cy = height * 0.5;
  const maxNorm = Math.SQRT2;

  for (let y = 0; y < height; y++) {
    const ny = (y - cy) / cy;
    const ny2 = ny * ny;
    for (let x = 0; x < width; x++) {
      const nx = (x - cx) / cx;
      const r = Math.sqrt(nx * nx + ny2);
      const rn = r / maxNorm;

      const distortedRn = Math.pow(rn, 1.65) * 0.72 + rn * 0.28;
      const scale = rn === 0 ? 0.28 : distortedRn / rn;

      const sx = Math.min(width - 1, Math.max(0, Math.round(cx + nx * scale * cx)));
      const sy = Math.min(height - 1, Math.max(0, Math.round(cy + ny * scale * cy)));
      const srcIdx = (sy * width + sx) * 4;
      const dstIdx = (y * width + x) * 4;

      const glassHighlight = Math.max(0.84, 1.05 - rn * rn * 0.22);
      dst[dstIdx] = Math.min(255, src[srcIdx] * glassHighlight);
      dst[dstIdx + 1] = Math.min(255, src[srcIdx + 1] * glassHighlight);
      dst[dstIdx + 2] = Math.min(255, src[srcIdx + 2] * glassHighlight);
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
    try {
      const actions: ImageManipulator.Action[] = [];
      if (applyMirrorToOutput) {
        actions.push({ flip: ImageManipulator.FlipType.Horizontal });
      }
      actions.push({ resize: { width: 720 } });

      const result = await ImageManipulator.manipulateAsync(rawUri, actions, {
        compress: 0.92,
        format: ImageManipulator.SaveFormat.PNG,
      });
      return result.uri;
    } catch {
      return rawUri;
    }
  }

  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const targetSize = 640;
        const canvas = document.createElement('canvas');
        canvas.width = targetSize;
        canvas.height = targetSize;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(rawUri);

        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;

        ctx.save();
        if (applyMirrorToOutput) {
          ctx.translate(targetSize, 0);
          ctx.scale(-1, 1);
        }
        const cleanFilter = (filter.cssFilter || 'none').trim() || 'none';
        ctx.filter = cleanFilter;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, targetSize, targetSize);
        ctx.restore();

        if (filter.glowStrength && filter.glowStrength > 0) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.globalAlpha = filter.glowStrength;
          ctx.filter = 'blur(14px) brightness(1.16)';
          ctx.drawImage(canvas, 0, 0);
          ctx.restore();

          ctx.save();
          ctx.globalAlpha = filter.glowStrength * 0.5;
          ctx.filter = 'blur(5px)';
          ctx.drawImage(canvas, 0, 0);
          ctx.restore();
        }

        if (filter.isFisheye) {
          applyFullConvexMirrorFisheye(ctx, targetSize, targetSize);
        }

        if (filter.overlayColor) {
          ctx.fillStyle = filter.overlayColor;
          ctx.fillRect(0, 0, targetSize, targetSize);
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

function drawFourPointSparkle(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - size);
  ctx.quadraticCurveTo(cx, cy, cx + size, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + size);
  ctx.quadraticCurveTo(cx, cy, cx - size, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - size);
  ctx.closePath();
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

function traceNotchedTicketPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  cornerNotch: number,
  tearY?: number,
  tearRadius = 15
) {
  ctx.beginPath();
  ctx.moveTo(x + cornerNotch, y);
  ctx.lineTo(x + w - cornerNotch, y);
  ctx.arc(x + w, y, cornerNotch, Math.PI, Math.PI * 0.5, true);

  if (tearY && tearY > y + cornerNotch && tearY < y + h - cornerNotch) {
    ctx.lineTo(x + w, tearY - tearRadius);
    ctx.arc(x + w, tearY, tearRadius, -Math.PI * 0.5, Math.PI * 0.5, true);
  }

  ctx.lineTo(x + w, y + h - cornerNotch);
  ctx.arc(x + w, y + h, cornerNotch, -Math.PI * 0.5, Math.PI, true);
  ctx.lineTo(x + cornerNotch, y + h);
  ctx.arc(x, y + h, cornerNotch, 0, -Math.PI * 0.5, true);

  if (tearY && tearY > y + cornerNotch && tearY < y + h - cornerNotch) {
    ctx.lineTo(x, tearY + tearRadius);
    ctx.arc(x, tearY, tearRadius, Math.PI * 0.5, -Math.PI * 0.5, true);
  }

  ctx.lineTo(x, y + cornerNotch);
  ctx.arc(x, y, cornerNotch, Math.PI * 0.5, 0, true);
  ctx.closePath();
}

// Menggambar panel pemutar lagu mirip tampilan screenshot lagu
function drawSongPlayerSectionCanvas(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  options: {
    panelBg: string;
    panelBorder: string;
    title: string;
    artist: string;
    currentTime: string;
    totalTime: string;
    badgeColor: string;
    checkColor: string;
    progressRatio: number;
    textColor: string;
    subTextColor: string;
    trackBg: string;
    trackFill: string;
  },
  s: (v: number) => number
) {
  ctx.save();
  ctx.fillStyle = options.panelBg;
  ctx.strokeStyle = options.panelBorder;
  ctx.lineWidth = s(2);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, s(16));
  ctx.fill();
  ctx.stroke();

  const innerX = x + s(16);
  const innerW = w - s(32);

  // Judul lagu & penyanyi + badge centang di kanan
  ctx.textAlign = 'left';
  ctx.fillStyle = options.textColor;
  ctx.font = `900 ${s(20)}px sans-serif`;
  ctx.fillText(options.title, innerX, y + s(32));

  ctx.fillStyle = options.subTextColor;
  ctx.font = `600 ${s(14)}px sans-serif`;
  ctx.fillText(options.artist, innerX, y + s(52));

  const badgeR = s(13);
  const badgeCx = x + w - s(28);
  const badgeCy = y + s(36);
  ctx.beginPath();
  ctx.arc(badgeCx, badgeCy, badgeR, 0, Math.PI * 2);
  ctx.fillStyle = options.badgeColor;
  ctx.fill();

  ctx.strokeStyle = options.checkColor;
  ctx.lineWidth = s(2.4);
  ctx.beginPath();
  ctx.moveTo(badgeCx - s(5), badgeCy);
  ctx.lineTo(badgeCx - s(1.2), badgeCy + s(4.5));
  ctx.lineTo(badgeCx + s(6), badgeCy - s(4.5));
  ctx.stroke();

  // Progress bar + thumb bulat
  const barY = y + s(74);
  const barH = s(5);
  ctx.fillStyle = options.trackBg;
  ctx.beginPath();
  ctx.roundRect(innerX, barY, innerW, barH, s(3));
  ctx.fill();

  const activeW = Math.max(s(8), innerW * options.progressRatio);
  ctx.fillStyle = options.trackFill;
  ctx.beginPath();
  ctx.roundRect(innerX, barY, activeW, barH, s(3));
  ctx.fill();

  const thumbX = innerX + activeW;
  ctx.beginPath();
  ctx.arc(thumbX, barY + barH / 2, s(7), 0, Math.PI * 2);
  ctx.fillStyle = options.trackFill;
  ctx.fill();

  // Waktu kiri & kanan
  const timeY = y + s(96);
  ctx.fillStyle = options.subTextColor;
  ctx.font = `600 ${s(12)}px monospace`;
  ctx.textAlign = 'left';
  ctx.fillText(options.currentTime, innerX, timeY);

  ctx.textAlign = 'right';
  ctx.fillText(options.totalTime, innerX + innerW, timeY);

  // Tombol kontrol: Shuffle | Prev | Play/Pause Circle | Next | Repeat
  const ctrlY = y + s(134);
  const centerX = x + w / 2;

  ctx.fillStyle = options.textColor;
  ctx.font = `bold ${s(16)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('⇄', innerX + s(12), ctrlY + s(5));
  ctx.fillText('⏮', centerX - s(64), ctrlY + s(5));
  ctx.fillText('⏭', centerX + s(64), ctrlY + s(5));
  ctx.fillText('🔁', innerX + innerW - s(12), ctrlY + s(5));

  ctx.beginPath();
  ctx.arc(centerX, ctrlY, s(22), 0, Math.PI * 2);
  ctx.fillStyle = options.textColor;
  ctx.fill();

  ctx.fillStyle = options.panelBg;
  ctx.fillRect(centerX - s(7), ctrlY - s(9), s(4.5), s(18));
  ctx.fillRect(centerX + s(2.5), ctrlY - s(9), s(4.5), s(18));

  ctx.restore();
}

export async function renderFinalStripCanvas(
  slots: PhotoSlot[],
  layoutMode: LayoutMode,
  template: StripTemplate,
  previewScale = 1
): Promise<string> {
  if (Platform.OS !== 'web') {
    return '';
  }

  const isSingleCol = layoutMode === '2_foto' || layoutMode === '3_foto' || layoutMode === '4_foto';
  const cols = isSingleCol ? 1 : 2;
  const rows =
    layoutMode === '2_foto'
      ? 2
      : layoutMode === '3_foto' || layoutMode === '6_foto'
      ? 3
      : 4;

  const basePhotoSize = isSingleCol ? 420 : 340;
  const photoW = Math.round(basePhotoSize * previewScale);
  const photoH = Math.round(basePhotoSize * previewScale);

  const s = (val: number) => Math.round(val * previewScale);

  const isTicketSong =
    template.frameStyle === 'song_lany_xxl_navy' ||
    template.frameStyle === 'song_about_you_bw';

  const padX =
    template.frameStyle === 'film_90s_iso400'
      ? s(78)
      : template.frameStyle === 'vintage_cassette_cam'
      ? s(95)
      : isSingleCol
      ? s(62)
      : s(54);

  const padTop =
    isTicketSong
      ? s(64)
      : template.frameStyle === 'movie_theatre_stamp'
      ? s(148)
      : template.frameStyle === 'capturing_moments_oval'
      ? s(156)
      : template.frameStyle === 'film_90s_iso400'
      ? s(72)
      : template.frameStyle === 'vintage_cassette_cam'
      ? s(86)
      : template.frameStyle === 'ourbox_film'
      ? s(82)
      : template.frameStyle === 'ticket_anywhere_tape'
      ? s(54)
      : template.frameStyle === 'about_you_mono'
      ? s(42)
      : s(66);

  const padBottom =
    isTicketSong
      ? s(226)
      : template.frameStyle === 'ticket_anywhere_tape' ||
        template.frameStyle === 'about_you_mono' ||
        template.frameStyle === 'ourbox_film'
      ? s(48)
      : template.frameStyle === 'vintage_cassette_cam'
      ? s(145)
      : s(172);

  const gapX = s(40);
  const gapY =
    template.frameStyle === 'film_90s_iso400'
      ? s(44)
      : template.frameStyle === 'vintage_cassette_cam'
      ? s(48)
      : template.frameStyle === 'about_you_mono' || template.frameStyle === 'ticket_anywhere_tape'
      ? s(22)
      : s(28);

  const canvasW = padX * 2 + photoW * cols + (cols > 1 ? gapX : 0);
  const canvasH = padTop + photoH * rows + gapY * (rows - 1) + padBottom;

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.fillStyle = template.bgColor;
  ctx.fillRect(0, 0, canvasW, canvasH);

  // ================= FRAME THEATER TICKET + PANEL LAGU DI BAWAH =================
  if (template.frameStyle === 'song_lany_xxl_navy') {
    const tearY = canvasH - s(198);
    ctx.save();
    ctx.fillStyle = '#122B54';
    traceNotchedTicketPath(
      ctx,
      s(22),
      s(22),
      canvasW - s(44),
      canvasH - s(44),
      s(18),
      tearY,
      s(16)
    );
    ctx.fill();

    ctx.strokeStyle = '#93C5FD';
    ctx.lineWidth = s(2.5);
    traceNotchedTicketPath(
      ctx,
      s(32),
      s(32),
      canvasW - s(64),
      canvasH - s(64),
      s(14),
      tearY,
      s(16)
    );
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([s(7), s(6)]);
    ctx.strokeStyle = '#93C5FD';
    ctx.lineWidth = s(2);
    ctx.beginPath();
    ctx.moveTo(s(44), tearY);
    ctx.lineTo(canvasW - s(44), tearY);
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    drawSongPlayerSectionCanvas(
      ctx,
      s(42),
      tearY + s(12),
      canvasW - s(84),
      s(162),
      {
        panelBg: '#0B1D3A',
        panelBorder: '#93C5FD',
        title: template.songTitle || 'XXL',
        artist: template.songArtist || 'LANY',
        currentTime: template.songCurrentTime || '1:13',
        totalTime: template.songTotalTime || '3:26',
        badgeColor: '#22C55E',
        checkColor: '#0B1D3A',
        progressRatio: 0.42,
        textColor: '#FFFFFF',
        subTextColor: '#CBD5E1',
        trackBg: 'rgba(148, 163, 184, 0.35)',
        trackFill: '#FFFFFF',
      },
      s
    );
  } else if (template.frameStyle === 'song_about_you_bw') {
    const tearY = canvasH - s(198);
    ctx.save();
    ctx.fillStyle = '#F5F5F5';
    traceNotchedTicketPath(
      ctx,
      s(22),
      s(22),
      canvasW - s(44),
      canvasH - s(44),
      s(18),
      tearY,
      s(16)
    );
    ctx.fill();

    ctx.strokeStyle = '#18181B';
    ctx.lineWidth = s(2.5);
    traceNotchedTicketPath(
      ctx,
      s(32),
      s(32),
      canvasW - s(64),
      canvasH - s(64),
      s(14),
      tearY,
      s(16)
    );
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([s(7), s(6)]);
    ctx.strokeStyle = '#18181B';
    ctx.lineWidth = s(2);
    ctx.beginPath();
    ctx.moveTo(s(44), tearY);
    ctx.lineTo(canvasW - s(44), tearY);
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    drawSongPlayerSectionCanvas(
      ctx,
      s(42),
      tearY + s(12),
      canvasW - s(84),
      s(162),
      {
        panelBg: '#121214',
        panelBorder: '#18181B',
        title: template.songTitle || 'About You',
        artist: template.songArtist || 'The 1975',
        currentTime: template.songCurrentTime || '2:14',
        totalTime: template.songTotalTime || '5:26',
        badgeColor: '#FFFFFF',
        checkColor: '#121214',
        progressRatio: 0.56,
        textColor: '#FFFFFF',
        subTextColor: '#D4D4D8',
        trackBg: 'rgba(255, 255, 255, 0.25)',
        trackFill: '#FFFFFF',
      },
      s
    );
  } else if (template.frameStyle === 'film_90s_iso400') {
    ctx.strokeStyle = 'rgba(0,0,0,0.045)';
    ctx.lineWidth = 1;
    for (let i = 0; i < canvasH; i += s(18)) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(canvasW, i + s(6));
      ctx.stroke();
    }

    ctx.fillStyle = '#141414';
    ctx.font = `italic bold ${s(17)}px monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('PHOTO TEMPLATE • 90s • ISO 400', canvasW / 2, s(42));

    const stripLeft = padX - s(46);
    const stripWidth = canvasW - (padX - s(46)) * 2;
    ctx.fillStyle = '#141414';
    ctx.fillRect(stripLeft, s(56), stripWidth, canvasH - s(126));

    ctx.fillStyle = template.bgColor;
    const holeW = s(18);
    const holeH = s(12);
    for (let hy = s(68); hy < canvasH - s(84); hy += s(26)) {
      ctx.beginPath();
      ctx.roundRect(stripLeft + s(12), hy, holeW, holeH, s(3));
      ctx.roundRect(stripLeft + stripWidth - s(12) - holeW, hy, holeW, holeH, s(3));
      ctx.fill();
    }

    ctx.save();
    ctx.setLineDash([s(3), s(3)]);
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = s(1.5);
    ctx.beginPath();
    ctx.moveTo(stripLeft, canvasH - s(52));
    ctx.lineTo(stripLeft + stripWidth, canvasH - s(52));
    ctx.moveTo(stripLeft, canvasH - s(24));
    ctx.lineTo(stripLeft + stripWidth, canvasH - s(24));
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#141414';
    ctx.font = `bold ${s(11)}px monospace`;
    ctx.fillText('DEVELOP  •  CONTACT SHEET  •  LOAD YOUR PHOTOS HERE', canvasW / 2, canvasH - s(34));
  } else if (template.frameStyle === 'vintage_cassette_cam') {
    ctx.fillStyle = '#B79C77';
    ctx.fillRect(0, 0, s(120), s(160));
    ctx.fillStyle = '#DFD5C5';
    ctx.fillRect(canvasW - s(140), canvasH - s(170), s(140), s(170));

    const filmX = padX - s(16);
    const filmW = canvasW - padX + s(16);
    ctx.fillStyle = '#231710';
    ctx.fillRect(filmX, s(12), filmW, canvasH - s(95));

    ctx.fillStyle = '#F5EFE6';
    for (let hx = filmX + s(18); hx < canvasW - s(18); hx += s(30)) {
      ctx.fillRect(hx, s(42), s(13), s(11));
      for (let r = 0; r < rows; r++) {
        const rowBottomY = padTop + r * (photoH + gapY) + photoH + s(18);
        ctx.fillRect(hx, rowBottomY, s(13), s(11));
      }
    }

    ctx.fillStyle = '#D9B382';
    ctx.font = `bold ${s(12)}px monospace`;
    ctx.textAlign = 'left';
    ctx.fillText('11A ►', filmX + s(24), s(30));
    ctx.fillText('12', filmX + photoW * 0.62, s(30));

    ctx.save();
    ctx.translate(s(95), s(75));
    ctx.rotate(-0.75);
    ctx.fillStyle = '#1E1E1E';
    ctx.strokeStyle = '#F5EFE6';
    ctx.lineWidth = s(3);
    ctx.beginPath();
    ctx.roundRect(-s(95), -s(52), s(190), s(104), s(8));
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#EDE6D6';
    ctx.fillRect(-s(78), -s(38), s(156), s(44));
    ctx.fillStyle = '#181818';
    ctx.font = `900 ${s(14)}px monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('2   PLAYLIST', 0, -s(18));
    ctx.fillStyle = '#EDE6D6';
    ctx.font = `bold ${s(9)}px monospace`;
    ctx.fillText('BLACKWOOD   ORIGINAL', 0, s(34));
    ctx.restore();

    ctx.save();
    ctx.translate(s(46), canvasH * 0.52);
    ctx.rotate(-0.35);
    ctx.fillStyle = '#F5EFE6';
    ctx.fillRect(-s(24), -s(30), s(48), s(60));
    ctx.strokeStyle = '#78716C';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-s(19), -s(25), s(38), s(50));
    ctx.fillStyle = '#657054';
    ctx.beginPath();
    ctx.arc(0, -s(4), s(10), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const camX = s(42);
    const camY = canvasH - s(130);
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(camX - s(8), camY - s(14), s(216), s(112), s(16));
    ctx.fill();

    ctx.fillStyle = '#18181B';
    ctx.beginPath();
    ctx.roundRect(camX, camY, s(200), s(90), s(10));
    ctx.fill();
    ctx.fillStyle = '#D4D4D8';
    ctx.fillRect(camX, camY, s(200), s(24));
    ctx.beginPath();
    ctx.arc(camX + s(115), camY + s(50), s(34), 0, Math.PI * 2);
    ctx.fillStyle = '#E4E4E7';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(camX + s(115), camY + s(50), s(26), 0, Math.PI * 2);
    ctx.fillStyle = '#09090B';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(camX + s(107), camY + s(42), s(6), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fill();
    ctx.restore();
  } else if (template.frameStyle === 'capturing_moments_oval') {
    ctx.fillStyle = '#FFFFFF';
    for (let rx = s(8); rx < canvasW; rx += s(18)) {
      ctx.beginPath();
      ctx.arc(rx, s(6), s(7), 0, Math.PI * 2);
      ctx.arc(rx, canvasH - s(6), s(7), 0, Math.PI * 2);
      ctx.fill();
    }

    drawFourPointSparkle(ctx, s(42), s(44), s(16), '#FFFFFF');
    drawFourPointSparkle(ctx, canvasW - s(48), s(108), s(15), '#FFFFFF');
    drawFourPointSparkle(ctx, s(38), canvasH - s(42), s(14), '#FFFFFF');

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `italic bold ${s(34)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('Capturing', canvasW / 2 + s(32), s(58));
    ctx.font = `italic bold ${s(40)}px Georgia, serif`;
    ctx.fillText('Moments', canvasW / 2 - s(6), s(94));

    ctx.save();
    ctx.fillStyle = '#FAF5EE';
    traceNotchedTicketPath(
      ctx,
      s(34),
      s(124),
      canvasW - s(68),
      canvasH - s(152),
      s(14),
      canvasH - s(126),
      s(14)
    );
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.fillStyle = '#C7B8A8';
    ctx.strokeStyle = '#574B41';
    ctx.lineWidth = s(1.5);
    ctx.beginPath();
    ctx.roundRect(s(62), s(112), s(74), s(18), s(4));
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(s(88), s(84), s(22), s(30), s(8));
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.setLineDash([s(7), s(6)]);
    ctx.strokeStyle = '#6E0A16';
    ctx.lineWidth = s(2);
    ctx.beginPath();
    ctx.moveTo(s(48), canvasH - s(126));
    ctx.lineTo(canvasW - s(48), canvasH - s(126));
    ctx.stroke();
    ctx.restore();

    drawBarcode(ctx, canvasW / 2 - s(135), canvasH - s(106), s(270), s(62), '#111111');
  } else if (template.frameStyle === 'theater_ticket_maroon') {
    ctx.save();
    ctx.fillStyle = '#F7E7B4';
    traceNotchedTicketPath(
      ctx,
      s(22),
      s(22),
      canvasW - s(44),
      canvasH - s(44),
      s(18),
      canvasH - s(156),
      s(16)
    );
    ctx.fill();

    ctx.strokeStyle = '#690B1A';
    ctx.lineWidth = s(2.5);
    traceNotchedTicketPath(
      ctx,
      s(32),
      s(32),
      canvasW - s(64),
      canvasH - s(64),
      s(14),
      canvasH - s(156),
      s(16)
    );
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#690B1A';
    ctx.font = `bold ${s(13)}px sans-serif`;
    ctx.textAlign = 'center';
    for (let sy = s(56); sy < canvasH - s(178); sy += s(22)) {
      ctx.fillText('★', s(44), sy);
      ctx.fillText('★', canvasW - s(44), sy);
    }

    ctx.fillStyle = '#690B1A';
    ctx.font = `900 ${s(30)}px Georgia, serif`;
    ctx.fillText('THEATER', canvasW / 2, canvasH - s(96));
    ctx.font = `bold ${s(20)}px Georgia, serif`;
    ctx.fillText('TICKET', canvasW / 2, canvasH - s(68));
    ctx.font = `italic ${s(15)}px Georgia, serif`;
    ctx.fillText('Seat no. 12 Row 3', canvasW / 2, canvasH - s(42));
  } else if (template.frameStyle === 'photolookup_retro') {
    ctx.strokeStyle = '#13313D';
    ctx.lineWidth = s(22);
    ctx.strokeRect(0, 0, canvasW, canvasH);

    ctx.strokeStyle = '#991B1B';
    ctx.lineWidth = s(2.5);
    ctx.strokeRect(s(20), s(20), canvasW - s(40), canvasH - s(40));

    ctx.fillStyle = '#13313D';
    ctx.beginPath();
    ctx.arc(s(12), canvasH - s(152), s(14), 0, Math.PI * 2);
    ctx.arc(canvasW - s(12), canvasH - s(152), s(14), 0, Math.PI * 2);
    ctx.fill();

    drawSolidStar(ctx, s(35), s(42), s(8), s(3.5), '#991B1B');
    drawSolidStar(ctx, canvasW - s(35), s(42), s(8), s(3.5), '#991B1B');
    drawSolidStar(ctx, s(35), canvasH - s(188), s(8), s(3.5), '#991B1B');
    drawSolidStar(ctx, canvasW - s(35), canvasH - s(188), s(8), s(3.5), '#991B1B');

    drawVerticalText(ctx, 'GOOD THINGS HAPPINESS', s(34), canvasH * 0.44, -Math.PI / 2, '#991B1B', `bold ${s(14)}px sans-serif`);
    drawVerticalText(ctx, 'GOOD THINGS HAPPINESS', canvasW - s(34), canvasH * 0.44, Math.PI / 2, '#991B1B', `bold ${s(14)}px sans-serif`);

    ctx.save();
    ctx.setLineDash([s(8), s(6)]);
    ctx.strokeStyle = '#13313D';
    ctx.lineWidth = s(3);
    ctx.beginPath();
    ctx.moveTo(s(24), canvasH - s(152));
    ctx.lineTo(canvasW - s(24), canvasH - s(152));
    ctx.stroke();
    ctx.restore();

    drawVerticalText(ctx, '2026', s(42), canvasH - s(76), -Math.PI / 2, '#991B1B', `900 ${s(18)}px sans-serif`);
    drawVerticalText(ctx, '2026', canvasW - s(42), canvasH - s(76), Math.PI / 2, '#991B1B', `900 ${s(18)}px sans-serif`);

    ctx.fillStyle = '#991B1B';
    ctx.font = `900 ${s(30)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('PHOTOLOOKUP', canvasW / 2, canvasH - s(84));

    ctx.fillStyle = '#13313D';
    ctx.font = `bold ${s(15)}px sans-serif`;
    ctx.fillText('★ ★ ★ ★ ★ ★ ★ ★ ★ ★ ★ ★', canvasW / 2, canvasH - s(52));
  } else if (template.frameStyle === 'movie_theatre_stamp') {
    ctx.fillStyle = '#292020';
    for (let py = s(10); py < canvasH - s(10); py += s(14)) {
      ctx.beginPath();
      ctx.arc(s(4), py, s(4.5), 0, Math.PI * 2);
      ctx.arc(canvasW - s(4), py, s(4.5), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = '#3B2F2F';
    ctx.lineWidth = s(2);
    ctx.strokeRect(s(24), s(24), canvasW - s(48), s(104));

    ctx.fillStyle = '#292020';
    ctx.font = `italic bold ${s(28)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('Movie Theatre', canvasW / 2, s(62));

    ctx.beginPath();
    ctx.moveTo(s(36), s(76));
    ctx.lineTo(canvasW - s(36), s(76));
    ctx.stroke();

    ctx.font = `900 ${s(17)}px sans-serif`;
    ctx.fillText('15¢  |  ADMIT ONE  |  ONE DAY', canvasW / 2, s(106));

    ctx.fillStyle = '#881337';
    ctx.fillRect(s(24), canvasH - s(64), s(118), s(40));
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold ${s(11.5)}px monospace`;
    ctx.fillText('TICKET MOVIE', s(83), canvasH - s(40));

    ctx.fillStyle = '#292020';
    ctx.font = `bold ${s(10.5)}px sans-serif`;
    ctx.fillText('VW.COFFEE', canvasW / 2 + s(45), canvasH - s(46));
    ctx.fillText('LESUNPIPI.STUDIO', canvasW / 2 + s(45), canvasH - s(32));
  } else if (template.frameStyle === 'denim_1989') {
    ctx.strokeStyle = 'rgba(255,255,255,0.09)';
    ctx.lineWidth = 1;
    for (let i = -canvasH; i < canvasW + canvasH; i += s(6)) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + canvasH * 0.5, canvasH);
      ctx.stroke();
    }

    drawStitchedStar(ctx, s(42), s(42), s(24), s(11), '#3B6294', '#93C5FD');
    drawStitchedStar(ctx, canvasW - s(44), s(46), s(26), s(12), '#3B6294', '#93C5FD');
    drawStitchedStar(ctx, s(32), padTop + photoH + s(14), s(22), s(10), '#3B6294', '#93C5FD');
    drawStitchedStar(ctx, canvasW - s(58), canvasH - s(46), s(30), s(14), '#3B6294', '#93C5FD');

    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = `900 ${s(64)}px Impact, sans-serif`;
    ctx.fillStyle = '#537BB0';
    ctx.fillText('1989', canvasW / 2 - s(12), canvasH - s(82));
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = s(4);
    ctx.strokeText('1989', canvasW / 2 - s(12), canvasH - s(82));

    ctx.translate(canvasW / 2, canvasH - s(36));
    ctx.rotate(-0.04);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${s(23)}px sans-serif`;
    ctx.fillText("TAYLOR'S VERSION", 0, 0);
    ctx.restore();
  } else if (template.frameStyle === 'underground_ug') {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold ${s(20)}px monospace`;
    ctx.textAlign = 'left';
    ctx.fillText('HDTV', padX, canvasH - s(125));

    if (!isSingleCol) {
      ctx.fillText('RVB', padX + photoW + gapX, canvasH - s(125));
    }

    ctx.textAlign = 'right';
    ctx.fillText('8.5', canvasW - padX, canvasH - s(125));

    ctx.textAlign = 'left';
    ctx.font = `bold ${s(28)}px sans-serif`;
    ctx.fillText('UNDERGROUND', padX, canvasH - s(80));
    ctx.fillText('LEVEL (UG) ▲', padX, canvasH - s(48));

    const circleBaseX = isSingleCol ? canvasW - padX - s(55) : padX + photoW + gapX + photoW * 0.5;
    const nums = [
      ['1', '2'],
      ['3', '4'],
      ['5', '6'],
    ];
    nums.forEach((pair, rIdx) => {
      pair.forEach((num, cIdx) => {
        const cx = circleBaseX + cIdx * s(32);
        const cy = canvasH - s(96) + rIdx * s(28);
        ctx.beginPath();
        ctx.arc(cx, cy, s(11), 0, Math.PI * 2);
        if (num === '3') {
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = s(1.5);
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
        } else {
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          ctx.fillStyle = '#0A0A0A';
        }
        ctx.font = `900 ${s(12)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(num, cx, cy + s(4));
      });
    });

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(padX + s(45), canvasH - s(28), s(120), s(17));
    ctx.fillStyle = '#0A0A0A';
    ctx.font = `900 ${s(11)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('PHOTOSTRIP', padX + s(105), canvasH - s(16));
  } else if (template.frameStyle === 'ourbox_film') {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${s(32)}px sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('ourbox', padX, s(56));
    if (!isSingleCol) {
      ctx.fillText('ourbox', padX + photoW + gapX, s(56));
    }
  } else if (template.frameStyle === 'airmail_postcard') {
    for (let y = 0; y < canvasH; y += s(36)) {
      ctx.fillStyle = Math.floor(y / s(36)) % 2 === 0 ? '#991B1B' : '#1E3A8A';
      ctx.fillRect(0, y, s(16), s(18));
      ctx.fillRect(canvasW - s(16), y, s(16), s(18));
    }

    ctx.fillStyle = '#1E3A8A';
    ctx.font = `900 ${s(34)}px Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('KATE & JACKSON', canvasW / 2, canvasH - s(102));

    ctx.fillStyle = '#991B1B';
    ctx.font = `italic bold ${s(20)}px Georgia, serif`;
    ctx.fillText('got hitched!', canvasW / 2 + s(24), canvasH - s(72));

    ctx.fillStyle = '#1E3A8A';
    ctx.font = `900 ${s(22)}px monospace`;
    ctx.fillText('1.10.14', canvasW / 2 + s(24), canvasH - s(42));
  } else if (template.frameStyle === 'ticket_anywhere_tape') {
    ctx.fillStyle = 'rgba(226, 217, 198, 0.88)';
    ctx.fillRect(canvasW / 2 - s(75), s(8), s(150), s(34));
  }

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

      if (template.frameStyle === 'film_90s_iso400') {
        ctx.fillStyle = '#EAE8E1';
        ctx.fillRect(x - s(5), y - s(5), photoW + s(10), photoH + s(30));
        ctx.fillStyle = '#141414';
        ctx.font = `bold ${s(12)}px monospace`;
        ctx.textAlign = 'center';
        ctx.fillText(`FRAME 0${idx + 1}  •  1997`, x + photoW / 2, y + photoH + s(18));
      }

      ctx.save();
      ctx.beginPath();
      if (template.frameStyle === 'capturing_moments_oval') {
        ctx.ellipse(x + photoW / 2, y + photoH / 2, photoW * 0.48, photoH * 0.46, 0, 0, Math.PI * 2);
      } else if (template.frameStyle === 'denim_1989') {
        ctx.roundRect(x, y, photoW, photoH, s(36));
      } else {
        ctx.rect(x, y, photoW, photoH);
      }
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
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.font = `bold ${s(22)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(`0${idx + 1}`, x + photoW / 2, y + photoH / 2 + s(8));
      }
      ctx.restore();

      if (template.frameStyle === 'ourbox_film') {
        drawVerticalText(ctx, '▲ U', x - s(14), y + s(40), -Math.PI / 2, '#FFFFFF', `bold ${s(11)}px monospace`);
        drawVerticalText(ctx, 'OURBOX', x + photoW + s(16), y + photoH / 2, -Math.PI / 2, '#FFFFFF', `bold ${s(11)}px monospace`);
      }
    }
  }

  if (template.frameStyle === 'capturing_moments_oval') {
    const firstX = padX + photoW * 0.85;
    const firstY = padTop + photoH * 0.88;
    drawSolidStar(ctx, firstX, firstY, s(22), s(9), '#881337');

    const lastY = padTop + (rows - 1) * (photoH + gapY) + photoH * 0.15;
    drawSolidStar(ctx, firstX + s(6), lastY, s(20), s(8), '#6E0A16');
  }

  return canvas.toDataURL('image/png', 0.95);
}