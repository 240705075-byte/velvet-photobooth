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
  songSubtitle?: string;
}

export interface CropBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PhotoSlot {
  uri: string | null;
  cropX: number;
  cropY: number;
  zoom: number;
  cropBox?: CropBox;
}

export interface FrameLayoutSpec {
  id: LayoutMode;
  photoCount: number;
  canvasWidth: number;
  canvasHeight: number;
  cols: number;
  rows: number;
  photoWidth: number;
  photoHeight: number;
  marginX: number;
  marginTop: number;
  gapX: number;
  gapY: number;
  footerHeight: number;
  shortLabel: string;
  canvasLabel: string;
}

export const FRAME_LAYOUT_SPECS: Record<LayoutMode, FrameLayoutSpec> = {
  '2_foto': {
    id: '2_foto',
    photoCount: 2,
    canvasWidth: 600,
    canvasHeight: 1800,
    cols: 1,
    rows: 2,
    photoWidth: 530,
    photoHeight: 745,
    marginX: 35,
    marginTop: 40,
    gapX: 0,
    gapY: 28,
    footerHeight: 142,
    shortLabel: '2 Foto • 1x2',
    canvasLabel: '600×1800 • 530×745',
  },
  '3_foto': {
    id: '3_foto',
    photoCount: 3,
    canvasWidth: 600,
    canvasHeight: 1800,
    cols: 1,
    rows: 3,
    photoWidth: 520,
    photoHeight: 515,
    marginX: 40,
    marginTop: 36,
    gapX: 0,
    gapY: 22,
    footerHeight: 175,
    shortLabel: '3 Foto • 1x3',
    canvasLabel: '600×1800 • 520×515',
  },
  '4_foto': {
    id: '4_foto',
    photoCount: 4,
    canvasWidth: 1200,
    canvasHeight: 1800,
    cols: 2,
    rows: 2,
    photoWidth: 540,
    photoHeight: 750,
    marginX: 45,
    marginTop: 40,
    gapX: 30,
    gapY: 28,
    footerHeight: 232,
    shortLabel: '4 Foto • 2x2',
    canvasLabel: '1200×1800 • 540×750',
  },
  '6_foto': {
    id: '6_foto',
    photoCount: 6,
    canvasWidth: 1200,
    canvasHeight: 1800,
    cols: 2,
    rows: 3,
    photoWidth: 540,
    photoHeight: 515,
    marginX: 45,
    marginTop: 36,
    gapX: 30,
    gapY: 22,
    footerHeight: 175,
    shortLabel: '6 Foto • 2x3',
    canvasLabel: '1200×1800 • 540×515',
  },
  '8_foto': {
    id: '8_foto',
    photoCount: 8,
    canvasWidth: 1200,
    canvasHeight: 1800,
    cols: 2,
    rows: 4,
    photoWidth: 540,
    photoHeight: 385,
    marginX: 45,
    marginTop: 32,
    gapX: 30,
    gapY: 18,
    footerHeight: 144,
    shortLabel: '8 Foto • 2x4',
    canvasLabel: '1200×1800 • 540×385',
  },
};

export function getFrameSpec(layoutMode: LayoutMode | string): FrameLayoutSpec {
  const normalized = String(layoutMode || '3_foto').toLowerCase() as LayoutMode;
  if (normalized in FRAME_LAYOUT_SPECS) {
    return FRAME_LAYOUT_SPECS[normalized];
  }
  return FRAME_LAYOUT_SPECS['3_foto'];
}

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
    id: 'theater_ticket_maroon',
    name: 'Theater Ticket',
    frameStyle: 'theater_ticket_maroon',
    bgColor: '#690B1A',
    secondaryBg: '#F7E7B4',
    borderColor: '#690B1A',
    textColor: '#F7E7B4',
    accentColor: '#F7E7B4',
  },
  {
    id: 'song_lany_xxl_navy',
    name: 'XXL • LANY (Ticket)',
    frameStyle: 'song_lany_xxl_navy',
    bgColor: '#0B1D3A',
    secondaryBg: '#DCE8FA',
    borderColor: '#0B1D3A',
    textColor: '#93C5FD',
    accentColor: '#22C55E',
    songTitle: 'XXL',
    songArtist: 'LANY',
    songSubtitle: '1:13  •  3:26',
  },
  {
    id: 'song_about_you_bw',
    name: 'About You • The 1975',
    frameStyle: 'song_about_you_bw',
    bgColor: '#121214',
    secondaryBg: '#F5F5F5',
    borderColor: '#121214',
    textColor: '#FFFFFF',
    accentColor: '#121214',
    songTitle: 'About You',
    songArtist: 'The 1975',
    songSubtitle: '2:14  •  5:26',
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

function applyFullConvexMirrorFisheye(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
) {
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
  const outW = 900;
  const outH = 1200;

  if (Platform.OS !== 'web') {
    try {
      const actions: ImageManipulator.Action[] = [];
      if (applyMirrorToOutput) {
        actions.push({ flip: ImageManipulator.FlipType.Horizontal });
      }
      actions.push({ resize: { width: outW, height: outH } });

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
        const canvas = document.createElement('canvas');
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(rawUri);

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        const targetRatio = outW / outH;
        const srcRatio = img.width / img.height;
        let sw = img.width;
        let sh = img.height;
        let sx = 0;
        let sy = 0;

        if (srcRatio > targetRatio) {
          sw = img.height * targetRatio;
          sx = (img.width - sw) / 2;
        } else if (srcRatio < targetRatio) {
          sh = img.width / targetRatio;
          sy = (img.height - sh) / 2;
        }

        ctx.save();
        if (applyMirrorToOutput) {
          ctx.translate(outW, 0);
          ctx.scale(-1, 1);
        }
        const cleanFilter = (filter.cssFilter || 'none').trim() || 'none';
        ctx.filter = cleanFilter;
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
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
          applyFullConvexMirrorFisheye(ctx, outW, outH);
        }

        if (filter.overlayColor) {
          ctx.fillStyle = filter.overlayColor;
          ctx.fillRect(0, 0, outW, outH);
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

function drawFourPointSparkle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string
) {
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

function drawFlourishScroll(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  color: string,
  s: (v: number) => number
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = s(2);

  ctx.beginPath();
  ctx.moveTo(cx - s(48), cy + s(4));
  ctx.quadraticCurveTo(cx - s(20), cy - s(6), cx, cy + s(2));
  ctx.quadraticCurveTo(cx + s(20), cy - s(6), cx + s(48), cy + s(4));
  ctx.stroke();

  [-1, 1].forEach((dir) => {
    ctx.beginPath();
    ctx.arc(cx + dir * s(24), cy - s(4), s(5.5), 0, Math.PI * 1.65);
    ctx.stroke();
  });

  ctx.beginPath();
  ctx.ellipse(cx, cy - s(6), s(5.5), s(2.8), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTicketBottomBlock(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  canvasH: number,
  footerHeight: number,
  opts: {
    ticketBg: string;
    borderStroke: string;
    ornamentColor: string;
    mainTitle: string;
    subTitle: string;
    footerNote: string;
    showGreenCheck?: boolean;
    showWhiteCheck?: boolean;
  },
  s: (v: number) => number
) {
  const blockH = Math.max(118, footerHeight - 16);
  const tearY = canvasH - s(blockH);

  ctx.save();
  ctx.fillStyle = opts.ticketBg;
  traceNotchedTicketPath(
    ctx,
    s(14),
    s(14),
    canvasW - s(28),
    canvasH - s(28),
    s(14),
    tearY,
    s(12)
  );
  ctx.fill();

  ctx.strokeStyle = opts.borderStroke;
  ctx.lineWidth = s(2.2);
  traceNotchedTicketPath(
    ctx,
    s(20),
    s(20),
    canvasW - s(40),
    canvasH - s(40),
    s(10),
    tearY,
    s(12)
  );
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.setLineDash([s(5), s(4)]);
  ctx.strokeStyle = opts.borderStroke;
  ctx.lineWidth = s(1.5);
  ctx.beginPath();
  ctx.moveTo(s(28), tearY);
  ctx.lineTo(canvasW - s(28), tearY);
  ctx.stroke();
  ctx.restore();

  drawFlourishScroll(ctx, canvasW / 2, tearY + s(18), opts.ornamentColor, s);

  ctx.save();
  ctx.fillStyle = opts.borderStroke;
  ctx.font = `900 ${s(22)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText(opts.mainTitle, canvasW / 2, tearY + s(48));

  ctx.font = `bold ${s(15)}px Georgia, serif`;
  ctx.fillText(opts.subTitle, canvasW / 2, tearY + s(70));

  ctx.font = `italic ${s(12)}px Georgia, serif`;
  ctx.fillText(opts.footerNote, canvasW / 2, tearY + s(92));

  if (opts.showGreenCheck || opts.showWhiteCheck) {
    const cx = canvasW - s(46);
    const cy = tearY + s(62);
    ctx.beginPath();
    ctx.arc(cx, cy, s(10), 0, Math.PI * 2);
    ctx.fillStyle = opts.showGreenCheck ? '#22C55E' : '#121214';
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = s(2);
    ctx.beginPath();
    ctx.moveTo(cx - s(4), cy);
    ctx.lineTo(cx - s(0.8), cy + s(3.8));
    ctx.lineTo(cx + s(4.8), cy - s(3.8));
    ctx.stroke();
  }
  ctx.restore();
}

// Gambar dengan proporsi cover yang tepat agar tidak gepeng
function drawCoverImageInBox(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
  cropBox?: CropBox,
  zoomVal = 1,
  cropXVal = 0,
  cropYVal = 0
) {
  let srcX = 0;
  let srcY = 0;
  let srcW = img.width;
  let srcH = img.height;

  if (cropBox) {
    srcX = Math.max(0, Math.min(img.width - 1, cropBox.x * img.width));
    srcY = Math.max(0, Math.min(img.height - 1, cropBox.y * img.height));
    srcW = Math.max(1, Math.min(img.width - srcX, cropBox.width * img.width));
    srcH = Math.max(1, Math.min(img.height - srcY, cropBox.height * img.height));
  }

  const targetRatio = boxW / boxH;
  const subRatio = srcW / srcH;

  let cropDrawW = srcW;
  let cropDrawH = srcH;
  let cropDrawX = srcX;
  let cropDrawY = srcY;

  if (subRatio > targetRatio) {
    cropDrawW = srcH * targetRatio;
    cropDrawX = srcX + (srcW - cropDrawW) / 2;
  } else if (subRatio < targetRatio) {
    cropDrawH = srcW / targetRatio;
    cropDrawY = srcY + (srcH - cropDrawH) / 2;
  }

  if (!cropBox) {
    const zoom = Math.max(1, zoomVal || 1);
    const zoomedW = cropDrawW / zoom;
    const zoomedH = cropDrawH / zoom;
    cropDrawX = Math.max(
      0,
      Math.min(img.width - zoomedW, cropDrawX + (cropDrawW - zoomedW) / 2 - cropXVal * zoomedW)
    );
    cropDrawY = Math.max(
      0,
      Math.min(img.height - zoomedH, cropDrawY + (cropDrawH - zoomedH) / 2 - cropYVal * zoomedH)
    );
    cropDrawW = zoomedW;
    cropDrawH = zoomedH;
  }

  ctx.drawImage(img, cropDrawX, cropDrawY, cropDrawW, cropDrawH, boxX, boxY, boxW, boxH);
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

  const spec = getFrameSpec(layoutMode);
  const {
    photoCount: totalNeeded,
    canvasWidth,
    canvasHeight,
    cols,
    rows,
    photoWidth,
    photoHeight,
    marginX,
    marginTop,
    gapX,
    gapY,
    footerHeight,
  } = spec;

  const s = (val: number) => val * previewScale;

  const canvasW = Math.max(1, Math.round(canvasWidth * previewScale));
  const canvasH = Math.max(1, Math.round(canvasHeight * previewScale));

  const photoW = photoWidth * previewScale;
  const photoH = photoHeight * previewScale;
  const stepX = photoW + gapX * previewScale;
  const stepY = photoH + gapY * previewScale;

  const offsetX = s(marginX);
  const offsetY = s(marginTop);

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.filter = 'none';
  ctx.setLineDash([]);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  ctx.fillStyle = template.bgColor;
  ctx.fillRect(0, 0, canvasW, canvasH);

  const footerCenterY = canvasH - s(footerHeight * 0.45);

  if (template.frameStyle === 'theater_ticket_maroon') {
    drawTicketBottomBlock(
      ctx,
      canvasW,
      canvasH,
      footerHeight,
      {
        ticketBg: '#F7E7B4',
        borderStroke: '#690B1A',
        ornamentColor: '#8A6D2F',
        mainTitle: 'THEATER',
        subTitle: 'TICKET',
        footerNote: `${spec.shortLabel} • ${spec.canvasLabel}`,
      },
      s
    );
  } else if (template.frameStyle === 'song_lany_xxl_navy') {
    drawTicketBottomBlock(
      ctx,
      canvasW,
      canvasH,
      footerHeight,
      {
        ticketBg: '#DCE8FA',
        borderStroke: '#0B1D3A',
        ornamentColor: '#1E3A8A',
        mainTitle: template.songTitle || 'XXL',
        subTitle: template.songArtist || 'LANY',
        footerNote: template.songSubtitle || '1:13  •  3:26',
        showGreenCheck: true,
      },
      s
    );
  } else if (template.frameStyle === 'song_about_you_bw') {
    drawTicketBottomBlock(
      ctx,
      canvasW,
      canvasH,
      footerHeight,
      {
        ticketBg: '#F5F5F5',
        borderStroke: '#121214',
        ornamentColor: '#3F3F46',
        mainTitle: template.songTitle || 'About You',
        subTitle: template.songArtist || 'The 1975',
        footerNote: template.songSubtitle || '2:14  •  5:26',
        showWhiteCheck: true,
      },
      s
    );
  } else if (template.frameStyle === 'film_90s_iso400') {
    ctx.save();
    ctx.fillStyle = '#141414';
    ctx.font = `italic bold ${s(14)}px monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(`90s ISO 400 • ${spec.shortLabel}`, canvasW / 2, Math.max(s(20), offsetY - s(10)));

    ctx.font = `bold ${s(12)}px monospace`;
    ctx.fillText(`DEVELOP • ${spec.canvasLabel}`, canvasW / 2, footerCenterY + s(6));
    ctx.restore();
  } else if (template.frameStyle === 'vintage_cassette_cam') {
    ctx.save();
    ctx.fillStyle = '#1F1812';
    ctx.font = `900 ${s(18)}px monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('VELVET PLAYLIST & CAM', canvasW / 2, footerCenterY - s(8));
    ctx.font = `bold ${s(12)}px monospace`;
    ctx.fillText(`${spec.shortLabel} • ${spec.canvasLabel}`, canvasW / 2, footerCenterY + s(14));
    ctx.restore();
  } else if (template.frameStyle === 'capturing_moments_oval') {
    drawFourPointSparkle(ctx, s(24), s(24), s(10), '#FFFFFF');
    drawFourPointSparkle(ctx, canvasW - s(24), s(24), s(10), '#FFFFFF');
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `italic bold ${s(18)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('Capturing Moments', canvasW / 2, Math.max(s(22), offsetY - s(10)));
    ctx.restore();
    drawBarcode(ctx, canvasW / 2 - s(95), footerCenterY - s(16), s(190), s(30), '#FFFFFF');
  } else if (template.frameStyle === 'photolookup_retro') {
    ctx.save();
    ctx.strokeStyle = '#13313D';
    ctx.lineWidth = s(10);
    ctx.strokeRect(0, 0, canvasW, canvasH);
    ctx.fillStyle = '#991B1B';
    ctx.font = `900 ${s(20)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('PHOTOLOOKUP', canvasW / 2, footerCenterY - s(8));
    ctx.fillStyle = '#13313D';
    ctx.font = `bold ${s(12)}px sans-serif`;
    ctx.fillText(`${spec.shortLabel} • ${spec.canvasLabel}`, canvasW / 2, footerCenterY + s(14));
    ctx.restore();
  } else if (template.frameStyle === 'movie_theatre_stamp') {
    ctx.save();
    ctx.fillStyle = '#292020';
    ctx.font = `italic bold ${s(18)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('Movie Theatre', canvasW / 2, Math.max(s(22), offsetY - s(10)));
    ctx.fillStyle = '#881337';
    ctx.font = `900 ${s(13)}px monospace`;
    ctx.fillText(`ADMIT ONE • ${spec.shortLabel}`, canvasW / 2, footerCenterY + s(6));
    ctx.restore();
  } else if (template.frameStyle === 'denim_1989') {
    drawStitchedStar(ctx, s(22), s(22), s(11), s(5), '#3B6294', '#93C5FD');
    drawStitchedStar(ctx, canvasW - s(22), s(22), s(11), s(5), '#3B6294', '#93C5FD');
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${s(24)}px Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('1989', canvasW / 2, footerCenterY + s(8));
    ctx.restore();
  } else if (template.frameStyle === 'underground_ug') {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold ${s(17)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(`UNDERGROUND LEVEL • ${spec.shortLabel}`, canvasW / 2, footerCenterY + s(6));
    ctx.restore();
  } else if (template.frameStyle === 'ourbox_film') {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${s(18)}px sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('ourbox', offsetX, Math.max(s(22), offsetY - s(9)));
    ctx.restore();
  } else if (template.frameStyle === 'airmail_postcard') {
    for (let y = 0; y < canvasH; y += s(32)) {
      ctx.fillStyle = Math.floor(y / s(32)) % 2 === 0 ? '#991B1B' : '#1E3A8A';
      ctx.fillRect(0, y, s(12), s(16));
      ctx.fillRect(canvasW - s(12), y, s(12), s(16));
    }
    ctx.save();
    ctx.fillStyle = '#1E3A8A';
    ctx.font = `900 ${s(20)}px Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('AIRMAIL POSTCARD', canvasW / 2, footerCenterY + s(6));
    ctx.restore();
  } else if (template.frameStyle === 'ticket_anywhere_tape') {
    ctx.save();
    ctx.fillStyle = 'rgba(226, 217, 198, 0.88)';
    ctx.fillRect(canvasW / 2 - s(60), s(5), s(120), s(18));
    ctx.fillStyle = '#1C1917';
    ctx.font = `bold ${s(12)}px monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(`${spec.shortLabel} • ${spec.canvasLabel}`, canvasW / 2, footerCenterY + s(6));
    ctx.restore();
  } else {
    ctx.save();
    ctx.fillStyle = template.textColor;
    ctx.font = `bold ${s(13)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(`${spec.shortLabel} • ${spec.canvasLabel}`, canvasW / 2, footerCenterY + s(6));
    ctx.restore();
  }

  const targetSlots = slots.slice(0, totalNeeded);
  const loadedImages: (HTMLImageElement | null)[] = await Promise.all(
    targetSlots.map(
      (slot) =>
        new Promise<HTMLImageElement | null>((resolve) => {
          if (!slot?.uri) return resolve(null);
          const im = new window.Image();
          im.crossOrigin = 'anonymous';
          im.onload = () => resolve(im);
          im.onerror = () => resolve(null);
          im.src = slot.uri;
        })
    )
  );

  for (let idx = 0; idx < totalNeeded; idx++) {
    const slot = targetSlots[idx];
    const img = loadedImages[idx];

    let colIdx = 0;
    let rowIdx = 0;

    if (cols === 1) {
      colIdx = 0;
      rowIdx = idx;
    } else if (cols === 2) {
      colIdx = Math.floor(idx / rows);
      rowIdx = idx % rows;
    } else {
      colIdx = idx % cols;
      rowIdx = Math.floor(idx / cols);
    }

    const x = offsetX + colIdx * stepX;
    const y = offsetY + rowIdx * stepY;

    ctx.save();
    ctx.beginPath();
    if (template.frameStyle === 'capturing_moments_oval') {
      ctx.ellipse(
        x + photoW / 2,
        y + photoH / 2,
        photoW * 0.48,
        photoH * 0.46,
        0,
        0,
        Math.PI * 2
      );
    } else if (template.frameStyle === 'denim_1989') {
      ctx.roundRect(x, y, photoW, photoH, s(22));
    } else {
      ctx.rect(x, y, photoW, photoH);
    }
    ctx.clip();

    ctx.fillStyle = '#140307';
    ctx.fillRect(x, y, photoW, photoH);

    if (img && slot) {
      drawCoverImageInBox(
        ctx,
        img,
        x,
        y,
        photoW,
        photoH,
        slot.cropBox,
        slot.zoom,
        slot.cropX,
        slot.cropY
      );
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.font = `bold ${s(20)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(`0${idx + 1}`, x + photoW / 2, y + photoH / 2 + s(7));
    }
    ctx.restore();
  }

  return canvas.toDataURL('image/png', 0.95);
}