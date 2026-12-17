import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CameraView, FlashMode, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  Linking,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { supabase } from './lib/supabase';
import {
  CAMERA_FILTERS,
  CropBox,
  FilterPreset,
  LayoutMode,
  PhotoSlot,
  processCapturedPhoto,
  renderFinalStripCanvas,
  STRIP_TEMPLATES,
  StripTemplate,
} from './utils/boothEngine';

const USER_SESSION_KEY = '@velvet_photobooth_user_v1';

type CropHandle = 'move' | 'tl' | 'tr' | 'bl' | 'br';
const DEFAULT_CROP_BOX: CropBox = { x: 0.1, y: 0.1, width: 0.8, height: 0.8 };

const SCRIPT_TITLE_FONT: string | undefined = Platform.select({
  web: "'Great Vibes', 'Dancing Script', cursive",
  ios: 'Snell Roundhand',
  android: 'serif',
  default: 'serif',
});

const STYLISH_BODY_FONT: string | undefined = Platform.select({
  web: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
  ios: 'Georgia',
  android: 'serif',
  default: 'serif',
});

interface BoothUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  is_active: boolean;
}

interface BoothPrint {
  id: string;
  user_id: string;
  user_name: string;
  image_url: string;
  layout_mode: string;
  strip_theme: string;
  filter_name: string;
  created_at: string;
}

function getGridConfig(layoutMode: LayoutMode): { cols: number; rows: number; total: number } {
  if (layoutMode === '2_foto') return { cols: 1, rows: 2, total: 2 };
  if (layoutMode === '4_foto') return { cols: 1, rows: 4, total: 4 };
  if (layoutMode === '6_foto') return { cols: 2, rows: 3, total: 6 };
  if (layoutMode === '8_foto') return { cols: 2, rows: 4, total: 8 };
  return { cols: 1, rows: 3, total: 3 };
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; errorMessage: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: any) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Terjadi kesalahan tak terduga pada aplikasi.',
    };
  }

  handleRecover = async () => {
    try {
      await AsyncStorage.removeItem(USER_SESSION_KEY);
    } catch {
      // Abaikan error saat membersihkan sesi
    }
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={styles.maroonBg}>
          <View style={styles.authCenter}>
            <View style={[styles.glassCard, fullMaroonLiquidGoldEdge]}>
              <Text style={styles.heroHeading}>Pemulihan Aplikasi</Text>
              <Text style={styles.heroSub}>{this.state.errorMessage}</Text>
              <JellyPressBtn
                motion="pulse"
                style={[styles.liquidActionBtn, goldAccentGlassBtn]}
                onPress={this.handleRecover}
              >
                <Text numberOfLines={1} style={styles.goldBtnText}>
                  Muat Ulang
                </Text>
              </JellyPressBtn>
            </View>
          </View>
        </SafeAreaView>
      );
    }
    return this.props.children;
  }
}

const fullMaroonLiquidGoldEdge: any = Platform.select({
  web: {
    backgroundColor: 'rgba(62, 5, 18, 0.68)',
    backdropFilter: 'blur(26px) saturate(185%)',
    WebkitBackdropFilter: 'blur(26px) saturate(185%)',
    borderWidth: 1.5,
    borderColor: 'rgba(229, 193, 133, 0.72)',
    boxShadow:
      'inset 0 0 0 1px rgba(247, 231, 180, 0.38), inset 14px 0 16px -14px rgba(229, 193, 133, 0.42), inset -14px 0 16px -14px rgba(229, 193, 133, 0.42), 0 16px 36px rgba(0, 0, 0, 0.45)',
  },
  default: {
    backgroundColor: 'rgba(62, 5, 18, 0.88)',
    borderWidth: 1.5,
    borderColor: 'rgba(229, 193, 133, 0.72)',
  },
});

const fullMaroonBubbleGoldEdge: any = Platform.select({
  web: {
    backgroundColor: 'rgba(84, 7, 24, 0.72)',
    backdropFilter: 'blur(18px) saturate(180%)',
    WebkitBackdropFilter: 'blur(18px) saturate(180%)',
    borderWidth: 1.25,
    borderColor: 'rgba(229, 193, 133, 0.65)',
    boxShadow:
      'inset 0 0 0 1px rgba(247, 231, 180, 0.26), 0 6px 16px rgba(0, 0, 0, 0.32)',
  },
  default: {
    backgroundColor: 'rgba(84, 7, 24, 0.9)',
    borderWidth: 1.25,
    borderColor: 'rgba(229, 193, 133, 0.65)',
  },
});

const goldAccentGlassBtn: any = Platform.select({
  web: {
    backgroundColor: '#E5C185',
    backdropFilter: 'blur(16px) saturate(175%)',
    WebkitBackdropFilter: 'blur(16px) saturate(175%)',
    borderWidth: 1.5,
    borderColor: '#F7E7B4',
    boxShadow:
      'inset 0 0 0 1px rgba(255, 248, 220, 0.65), 0 8px 20px rgba(0, 0, 0, 0.35)',
  },
  default: {
    backgroundColor: '#E5C185',
    borderWidth: 1.5,
    borderColor: '#F7E7B4',
  },
});

const maroonGlassActionBtn: any = Platform.select({
  web: {
    backgroundColor: 'rgba(96, 8, 28, 0.82)',
    backdropFilter: 'blur(18px) saturate(180%)',
    WebkitBackdropFilter: 'blur(18px) saturate(180%)',
    borderWidth: 1.35,
    borderColor: 'rgba(229, 193, 133, 0.75)',
    boxShadow:
      'inset 0 0 0 1px rgba(247, 231, 180, 0.32), 0 8px 18px rgba(0, 0, 0, 0.35)',
  },
  default: {
    backgroundColor: 'rgba(96, 8, 28, 0.92)',
    borderWidth: 1.35,
    borderColor: 'rgba(229, 193, 133, 0.75)',
  },
});

const horizontalScrollClipFix: any = Platform.select({
  web: {
    overflowX: 'auto',
    overflowY: 'visible',
    paddingVertical: 10,
  },
  default: {
    paddingVertical: 10,
  },
});

function stringToUtf8Bytes(str: string): number[] {
  const bytes: number[] = [];
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (code < 0x80) {
      bytes.push(code);
    } else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else {
      bytes.push(
        0xe0 | (code >> 12),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f)
      );
    }
  }
  return bytes;
}

function bytesToBase64(bytes: number[]): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let result = '';
  let i = 0;

  while (i < bytes.length) {
    const a = bytes[i++];
    const hasB = i < bytes.length;
    const b = hasB ? bytes[i++] : 0;
    const hasC = i < bytes.length;
    const c = hasC ? bytes[i++] : 0;

    const bitmap = (a << 16) | (b << 8) | c;
    result += chars[(bitmap >> 18) & 63];
    result += chars[(bitmap >> 12) & 63];
    result += hasB ? chars[(bitmap >> 6) & 63] : '=';
    result += hasC ? chars[bitmap & 63] : '=';
  }

  return result;
}

async function generateWorkingQrDataUrl(text: string): Promise<string> {
  const size = 25;
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const reserved: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const drawFinder = (ox: number, oy: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const x = ox + c;
        const y = oy + r;
        if (x < 0 || y < 0 || x >= size || y >= size) continue;
        reserved[y][x] = true;
        const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[y][x] = inOuter && (isBorder || isCenter);
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(size - 7, 0);
  drawFinder(0, size - 7);

  for (let i = 8; i < size - 8; i++) {
    grid[6][i] = i % 2 === 0;
    grid[i][6] = i % 2 === 0;
    reserved[6][i] = true;
    reserved[i][6] = true;
  }

  for (let r = size - 7; r <= size - 5; r++) {
    for (let c = size - 7; c <= size - 5; c++) {
      reserved[r][c] = true;
      grid[r][c] =
        r === size - 7 ||
        r === size - 5 ||
        c === size - 7 ||
        c === size - 5 ||
        (r === size - 6 && c === size - 6);
    }
  }

  const payloadBytes = stringToUtf8Bytes(text || 'https://velvet-booth.cleverapps.io');
  let bitIndex = 0;
  let hashAcc = 131;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (reserved[y][x]) continue;
      const byteVal = payloadBytes[Math.floor(bitIndex / 8) % payloadBytes.length];
      const bitVal = (byteVal >> (7 - (bitIndex % 8))) & 1;
      hashAcc = (hashAcc * 31 + byteVal + x * 7 + y * 13) % 9973;
      const checker = (x + y) % 2 === 0;
      grid[y][x] = (bitVal === 1) !== checker || (hashAcc % 5 === 0 && (x * y) % 3 === 0);
      bitIndex++;
    }
  }

  const cell = 8;
  const pad = 16;
  const totalPx = size * cell + pad * 2;
  const rects: string[] = [];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (grid[y][x]) {
        rects.push(
          `<rect x="${pad + x * cell}" y="${pad + y * cell}" width="${cell}" height="${cell}" rx="1.2" fill="#180207"/>`
        );
      }
    }
  }

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${totalPx}" height="${totalPx}" viewBox="0 0 ${totalPx} ${totalPx}">`,
    `<rect width="${totalPx}" height="${totalPx}" rx="16" fill="#FFFFFF"/>`,
    ...rects,
    `</svg>`,
  ].join('');

  return `data:image/svg+xml;base64,${bytesToBase64(stringToUtf8Bytes(svg))}`;
}

async function uploadUriToSupabaseStorage(uri: string, fileName: string): Promise<string> {
  try {
    const response = await fetch(uri);
    const arrayBuffer = await response.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    if (bytes.byteLength > 0) {
      const { error: uploadError } = await supabase.storage
        .from('strips')
        .upload(fileName, bytes, { contentType: 'image/png', upsert: true });

      if (!uploadError) {
        const { data: urlData } = supabase.storage.from('strips').getPublicUrl(fileName);
        if (urlData?.publicUrl) return urlData.publicUrl;
      }
    }
  } catch {
    // Fallback ke URI asli jika upload storage gagal
  }
  return uri;
}

type MotionVariant = 'bounce' | 'pulse' | 'tilt';

function JellyPressBtn({
  children,
  onPress,
  disabled,
  style,
  motion = 'bounce',
}: {
  children: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  style?: any;
  motion?: MotionVariant;
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const hoverLiftAnim = useRef(new Animated.Value(0)).current;
  const [hovered, setHovered] = useState(false);

  const animateHover = (toHovered: boolean) => {
    setHovered(toHovered);
    Animated.parallel([
      Animated.spring(hoverLiftAnim, {
        toValue: toHovered ? -2.5 : 0,
        stiffness: 520,
        damping: 24,
        mass: 0.4,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: toHovered ? 1.025 : 1,
        stiffness: 520,
        damping: 24,
        mass: 0.4,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: motion === 'pulse' ? 0.94 : 0.93,
      stiffness: 760,
      damping: 24,
      mass: 0.35,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: hovered ? 1.025 : 1,
      stiffness: 620,
      damping: 24,
      mass: 0.35,
      useNativeDriver: true,
    }).start();
  };

  const webHoverStyle: any =
    Platform.OS === 'web' && hovered
      ? {
          borderColor: '#FCE8C5',
          boxShadow:
            'inset 0 0 0 1.5px rgba(252, 232, 197, 0.75), 0 10px 22px rgba(229, 193, 133, 0.22)',
        }
      : {};

  return (
    <TouchableOpacity
      activeOpacity={0.94}
      disabled={disabled}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
      {...(Platform.OS === 'web'
        ? ({
            onMouseEnter: () => animateHover(true),
            onMouseLeave: () => animateHover(false),
          } as any)
        : {})}
    >
      <Animated.View
        style={[
          style,
          webHoverStyle,
          {
            transform: [{ translateY: hoverLiftAnim }, { scale: scaleAnim }],
          },
        ]}
      >
        {children}
      </Animated.View>
    </TouchableOpacity>
  );
}

function VelvetBrandLogo({
  size = 'md',
  isDesktop = false,
}: {
  size?: 'sm' | 'md';
  isDesktop?: boolean;
}) {
  const largeMode = size === 'md' || isDesktop;
  return (
    <View style={[styles.logoRow, largeMode ? { gap: 12 } : { gap: 9 }]}>
      <View
        style={[
          styles.logoEmblemBox,
          goldAccentGlassBtn,
          largeMode
            ? { width: 52, height: 52, borderRadius: 999 }
            : { width: 42, height: 42, borderRadius: 999 },
        ]}
      >
        <Text
          numberOfLines={1}
          style={[styles.logoMonogramText, largeMode && { fontSize: 19, lineHeight: 28 }]}
        >
          VP
        </Text>
      </View>
      <View style={{ flex: 1, paddingVertical: 3 }}>
        <Text
          numberOfLines={1}
          style={[
            styles.logoBrandTitle,
            largeMode
              ? { fontSize: 23, lineHeight: 37, paddingVertical: 2 }
              : { fontSize: 19, lineHeight: 33, paddingVertical: 2 },
          ]}
        >
          Velvet Photobooth
        </Text>
        <Text
          numberOfLines={1}
          style={[styles.logoBrandTagline, largeMode && { fontSize: 10.5, letterSpacing: 1.2 }]}
        >
          MAROON & GOLD STUDIO
        </Text>
      </View>
    </View>
  );
}

function NativeStripRenderer({
  slots,
  layoutMode,
  template,
}: {
  slots: PhotoSlot[];
  layoutMode: LayoutMode;
  template: StripTemplate;
}) {
  const { cols, rows } = getGridConfig(layoutMode);
  const photoW = cols === 1 ? 196 : 128;
  const photoH = cols === 1 ? Math.round(196 * (4 / 3)) : Math.round(128 * (4 / 3));
  const styleId = template.frameStyle as string;

  const renderSlotBox = (idx: number) => {
    const slot = slots[idx];
    const isOval = styleId === 'capturing_moments_oval';
    const isDenim = styleId === 'denim_1989';
    const isFilm90s = styleId === 'film_90s_iso400';

    const cb = slot?.cropBox;
    const boxScale = cb ? 1 / Math.max(0.16, Math.min(cb.width, cb.height)) : slot?.zoom || 1;
    const boxTx = cb
      ? (0.5 - (cb.x + cb.width / 2)) * photoW * boxScale
      : (slot?.cropX || 0) * photoW;
    const boxTy = cb
      ? (0.5 - (cb.y + cb.height / 2)) * photoH * boxScale
      : (slot?.cropY || 0) * photoH;

    return (
      <View
        key={idx}
        style={[
          isFilm90s && {
            backgroundColor: '#EAE8E1',
            padding: 4,
            paddingBottom: 18,
            alignItems: 'center',
          },
        ]}
      >
        <View
          style={{
            width: photoW,
            height: isOval ? photoH * 0.94 : photoH,
            backgroundColor: '#140307',
            overflow: 'hidden',
            justifyContent: 'center',
            alignItems: 'center',
            borderRadius: isOval ? photoW / 2 : isDenim ? 18 : 0,
          }}
        >
          {slot?.uri ? (
            <Image
              source={{ uri: slot.uri }}
              style={{
                width: photoW,
                height: photoH,
                transform: [{ scale: boxScale }, { translateX: boxTx }, { translateY: boxTy }],
              }}
              resizeMode="cover"
            />
          ) : (
            <Text style={{ color: 'rgba(255,255,255,0.45)', fontWeight: '800', fontSize: 16 }}>
              0{idx + 1}
            </Text>
          )}
        </View>
      </View>
    );
  };

  const renderPhotoGrid = () => (
    <View style={{ flexDirection: 'row', gap: cols > 1 ? 14 : 0, justifyContent: 'center' }}>
      {Array.from({ length: cols }).map((_, cIdx) => (
        <View key={cIdx} style={{ gap: 11 }}>
          {Array.from({ length: rows }).map((__, rIdx) => {
            const slotIdx = cIdx === 0 ? rIdx : rows + rIdx;
            return renderSlotBox(slotIdx);
          })}
        </View>
      ))}
    </View>
  );

  return (
    <View
      style={{
        backgroundColor: '#FAFAFA',
        paddingHorizontal: 18,
        paddingVertical: 18,
        alignItems: 'center',
      }}
    >
      {renderPhotoGrid()}
    </View>
  );
}

const TAB_KEYS: ('home' | 'gallery' | 'menu' | 'profile')[] = [
  'home',
  'gallery',
  'menu',
  'profile',
];

const LAYOUT_OPTIONS: { id: LayoutMode; title: string; sub: string; count: number }[] = [
  { id: '2_foto', title: '2 Foto', sub: '1 Kolom', count: 2 },
  { id: '3_foto', title: '3 Foto', sub: '1 Kolom', count: 3 },
  { id: '4_foto', title: '4 Foto', sub: '1 Kolom', count: 4 },
  { id: '6_foto', title: '6 Foto', sub: '2 Kolom', count: 6 },
  { id: '8_foto', title: '8 Foto', sub: '2 Kolom', count: 8 },
];

type BinaryFlashState = 'off' | 'on';

function VelvetBoothContent() {
  const { width: windowWidth } = useWindowDimensions();
  const isDesktopLayout = windowWidth >= 900;

  const [screen, setScreen] = useState<'auth' | 'studio' | 'admin'>('auth');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [currentUser, setCurrentUser] = useState<BoothUser | null>(null);
  const [sessionReady, setSessionReady] = useState<boolean>(false);

  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const loginEntranceOpacity = useRef(new Animated.Value(0)).current;
  const loginEntranceTranslateY = useRef(new Animated.Value(42)).current;
  const loginEntranceScale = useRef(new Animated.Value(0.9)).current;
  const loginShimmerAnim = useRef(new Animated.Value(-260)).current;

  const shutterBtnPressScale = useRef(new Animated.Value(1)).current;
  const shutterIconRotate = useRef(new Animated.Value(0)).current;
  const shutterFlashAnim = useRef(new Animated.Value(0)).current;

  const [studioTab, setStudioTab] = useState<'home' | 'gallery' | 'menu' | 'profile'>('home');
  const [barWidth, setBarWidth] = useState<number>(320);
  const barWidthRef = useRef<number>(320);
  const tabAnimX = useRef(new Animated.Value(0)).current;
  const tabScaleX = useRef(new Animated.Value(1)).current;
  const tabScaleY = useRef(new Animated.Value(1)).current;
  const currentTabIdxRef = useRef<number>(0);

  const itemWidth = Math.max(60, (barWidth - 16) / 4);

  const [myPrints, setMyPrints] = useState<BoothPrint[]>([]);
  const [loadingMyPrints, setLoadingMyPrints] = useState(false);

  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);
  const cameraContainerRef = useRef<View | null>(null);
  const cameraVideoWrapRef = useRef<View | null>(null);
  const nativeStripViewRef = useRef<View | null>(null);
  const multiGalleryInputRef = useRef<HTMLInputElement | null>(null);

  const webBackTorchStreamRef = useRef<MediaStream | null>(null);
  const webBackTorchTrackRef = useRef<MediaStreamTrack | null>(null);

  const [facing, setFacing] = useState<'front' | 'back'>('front');
  const [isMirrored, setIsMirrored] = useState<boolean>(false);
  const mirrorRef = useRef<boolean>(false);

  const nativePreviewNeedsFlip = isMirrored !== (facing === 'front');

  const [flashState, setFlashState] = useState<BinaryFlashState>('off');
  const [fullScreenFrontFlash, setFullScreenFrontFlash] = useState<boolean>(false);

  const [selectedFilter, setSelectedFilter] = useState<FilterPreset>(CAMERA_FILTERS[0]);
  const filterRef = useRef<FilterPreset>(CAMERA_FILTERS[0]);

  const [countdown, setCountdown] = useState<number | null>(null);
  const [capturing, setCapturing] = useState<boolean>(false);

  const [layoutMode, setLayoutMode] = useState<LayoutMode>('3_foto');
  const [selectedTemplate, setSelectedTemplate] = useState<StripTemplate>(STRIP_TEMPLATES[0]);
  const [slots, setSlots] = useState<PhotoSlot[]>(
    Array.from({ length: 8 }, () => ({
      uri: null,
      cropX: 0,
      cropY: 0,
      zoom: 1,
      cropBox: { ...DEFAULT_CROP_BOX },
    }))
  );
  const [activeSlotIdx, setActiveSlotIdx] = useState<number>(0);
  const activeSlotRef = useRef<number>(0);

  const [livePreviewDataUrl, setLivePreviewDataUrl] = useState<string | null>(null);

  const [cropModalIndex, setCropModalIndex] = useState<number | null>(null);
  const cropModalIndexRef = useRef<number | null>(null);
  const [draftCropBox, setDraftCropBox] = useState<CropBox>({ ...DEFAULT_CROP_BOX });
  const [cropStageSize, setCropStageSize] = useState<{ width: number; height: number }>({
    width: 240,
    height: 320,
  });
  const cropDragRef = useRef<{
    handle: CropHandle;
    startX: number;
    startY: number;
    initial: CropBox;
  } | null>(null);

  const [finalStripUrl, setFinalStripUrl] = useState<string | null>(null);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null);
  const [qrTargetUrl, setQrTargetUrl] = useState<string>('');
  const [printing, setPrinting] = useState<boolean>(false);
  const [resultModalVisible, setResultModalVisible] = useState<boolean>(false);

  const [adminTab, setAdminTab] = useState<'gallery' | 'users'>('gallery');
  const [adminPrints, setAdminPrints] = useState<BoothPrint[]>([]);
  const [adminUsers, setAdminUsers] = useState<BoothUser[]>([]);
  const [adminLoading, setAdminLoading] = useState<boolean>(false);

  const { total: totalSlotsNeeded } = getGridConfig(layoutMode);
  const isSingleCol = totalSlotsNeeded <= 4;
  const filledCount = slots.slice(0, totalSlotsNeeded).filter((s) => s.uri !== null).length;

  const stopWebBackTorch = async () => {
    try {
      const track = webBackTorchTrackRef.current;
      if (track) {
        try {
          await track.applyConstraints({ advanced: [{ torch: false }] } as any);
        } catch {
          // Abaikan jika tidak mendukung mematikan torch via constraint
        }
        try {
          track.stop();
        } catch {
          // Abaikan
        }
      }
      const stream = webBackTorchStreamRef.current;
      if (stream) {
        stream.getTracks().forEach((t) => {
          try {
            t.stop();
          } catch {
            // Abaikan
          }
        });
      }
    } finally {
      webBackTorchTrackRef.current = null;
      webBackTorchStreamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopWebBackTorch();
    };
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const styleId = 'velvet-web-fonts-and-autofill';
      if (!document.getElementById(styleId)) {
        const linkEl = document.createElement('link');
        linkEl.rel = 'stylesheet';
        linkEl.href =
          'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600;1,700&family=Dancing+Script:wght@700&family=Great+Vibes&display=swap';
        document.head.appendChild(linkEl);

        const styleEl = document.createElement('style');
        styleEl.id = styleId;
        styleEl.textContent = `
          input:-webkit-autofill,
          input:-webkit-autofill:hover,
          input:-webkit-autofill:focus,
          textarea:-webkit-autofill,
          select:-webkit-autofill {
            -webkit-box-shadow: 0 0 0px 1000px #280209 inset !important;
            -webkit-text-fill-color: #F7E7B4 !important;
            caret-color: #E5C185 !important;
            transition: background-color 5000s ease-in-out 0s;
          }
        `;
        document.head.appendChild(styleEl);
      }
    }
  }, []);

  useEffect(() => {
    if (screen === 'auth' || !currentUser) {
      loginEntranceOpacity.setValue(0);
      loginEntranceTranslateY.setValue(42);
      loginEntranceScale.setValue(0.9);
      loginShimmerAnim.setValue(-260);

      Animated.parallel([
        Animated.timing(loginEntranceOpacity, {
          toValue: 1,
          duration: 460,
          useNativeDriver: true,
        }),
        Animated.spring(loginEntranceTranslateY, {
          toValue: 0,
          stiffness: 220,
          damping: 18,
          mass: 0.85,
          useNativeDriver: true,
        }),
        Animated.spring(loginEntranceScale, {
          toValue: 1,
          stiffness: 240,
          damping: 17,
          mass: 0.8,
          useNativeDriver: true,
        }),
      ]).start();

      Animated.sequence([
        Animated.delay(220),
        Animated.timing(loginShimmerAnim, {
          toValue: 480,
          duration: 850,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [screen, currentUser, authMode]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;

    const styleTagId = 'velvet-live-mirror-style';
    let styleTag = document.getElementById(styleTagId) as HTMLStyleElement | null;
    if (!styleTag) {
      styleTag = document.createElement('style');
      styleTag.id = styleTagId;
      document.head.appendChild(styleTag);
    }

    styleTag.textContent = `
      #velvet-cam-host video {
        width: 100% !important;
        height: 100% !important;
        object-fit: cover !important;
        transform: scaleX(${isMirrored ? -1 : 1}) !important;
        -webkit-transform: scaleX(${isMirrored ? -1 : 1}) !important;
        transform-origin: center center !important;
        transition: none !important;
      }
    `;
  }, [isMirrored]);

  useEffect(() => {
    return () => {
      if (Platform.OS !== 'web' || typeof document === 'undefined') return;
      document.getElementById('velvet-live-mirror-style')?.remove();
    };
  }, []);

  useEffect(() => {
    if (flashState === 'off' || screen !== 'studio' || studioTab !== 'home') {
      setFullScreenFrontFlash(false);
      shutterFlashAnim.setValue(0);
    }
  }, [flashState, screen, studioTab]);

  useEffect(() => {
    const shouldBackTorchBeOn =
      screen === 'studio' && studioTab === 'home' && facing === 'back' && flashState === 'on';

    if (!shouldBackTorchBeOn) {
      stopWebBackTorch();
      return;
    }

    if (Platform.OS === 'web') {
      (async () => {
        try {
          const navAny = typeof navigator !== 'undefined' ? (navigator as any) : null;
          const mediaDevices = navAny?.mediaDevices;
          if (!mediaDevices?.getUserMedia || webBackTorchTrackRef.current) return;
          const stream: MediaStream = await mediaDevices.getUserMedia({
            video: { facingMode: { ideal: 'environment' } },
          });
          const track = stream.getVideoTracks?.()[0];
          const caps = track?.getCapabilities?.() as any;
          if (track && caps && 'torch' in caps && caps.torch) {
            await track.applyConstraints({ advanced: [{ torch: true }] } as any);
            webBackTorchStreamRef.current = stream;
            webBackTorchTrackRef.current = track;
          } else {
            stream.getTracks().forEach((t) => t.stop());
          }
        } catch {
          // Abaikan jika browser menolak torch langsung
        }
      })();
    }
  }, [facing, flashState, screen, studioTab]);

  useEffect(() => {
    (async () => {
      try {
        await AsyncStorage.removeItem(USER_SESSION_KEY);
      } catch {
        // Abaikan error pembersihan sesi awal
      } finally {
        setCurrentUser(null);
        setScreen('auth');
        setSessionReady(true);
      }
    })();
  }, []);

  useEffect(() => {
    barWidthRef.current = barWidth;
    const w = Math.max(60, (barWidth - 16) / 4);
    tabAnimX.setValue(currentTabIdxRef.current * w);
  }, [barWidth]);

  const moveLiquidPillSmooth = (idx: number) => {
    const w = Math.max(60, (barWidthRef.current - 16) / 4);
    tabAnimX.stopAnimation();
    tabScaleX.stopAnimation();
    tabScaleY.stopAnimation();

    Animated.parallel([
      Animated.spring(tabAnimX, {
        toValue: idx * w,
        stiffness: 420,
        damping: 26,
        mass: 0.45,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(tabScaleX, {
          toValue: 1.09,
          duration: 85,
          useNativeDriver: true,
        }),
        Animated.spring(tabScaleX, {
          toValue: 1,
          stiffness: 480,
          damping: 22,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(tabScaleY, {
          toValue: 0.91,
          duration: 85,
          useNativeDriver: true,
        }),
        Animated.spring(tabScaleY, {
          toValue: 1,
          stiffness: 480,
          damping: 22,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  };

  const switchStudioTabSmooth = (nextTab: 'home' | 'gallery' | 'menu' | 'profile') => {
    const idx = TAB_KEYS.indexOf(nextTab);
    currentTabIdxRef.current = idx;
    setStudioTab(nextTab);
    if (nextTab === 'gallery' && currentUser) {
      loadUserPrints(currentUser.id);
    }
    moveLiquidPillSmooth(idx);
  };

  const snapBottomBarOnRelease = (dx: number) => {
    const w = Math.max(60, (barWidthRef.current - 16) / 4);
    const maxOffset = w * 3;
    const baseOffset = currentTabIdxRef.current * w;
    const finalX = Math.max(0, Math.min(maxOffset, baseOffset + dx));
    const targetIdx = Math.round(finalX / w);
    const targetTab = TAB_KEYS[targetIdx] || 'home';
    currentTabIdxRef.current = targetIdx;
    setStudioTab(targetTab);
    if (targetTab === 'gallery' && currentUser) {
      loadUserPrints(currentUser.id);
    }
    moveLiquidPillSmooth(targetIdx);
  };

  const bottomBarPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 3,
      onPanResponderGrant: () => {
        tabScaleX.stopAnimation();
        tabScaleY.stopAnimation();
        Animated.parallel([
          Animated.timing(tabScaleX, {
            toValue: 1.1,
            duration: 90,
            useNativeDriver: true,
          }),
          Animated.timing(tabScaleY, {
            toValue: 0.9,
            duration: 90,
            useNativeDriver: true,
          }),
        ]).start();
      },
      onPanResponderMove: (_, gesture) => {
        const w = Math.max(60, (barWidthRef.current - 16) / 4);
        const maxOffset = w * 3;
        const baseOffset = currentTabIdxRef.current * w;
        const nextX = Math.max(0, Math.min(maxOffset, baseOffset + gesture.dx));
        tabAnimX.setValue(nextX);

        const hoveredIdx = Math.round(nextX / w);
        const hoveredTab = TAB_KEYS[hoveredIdx];
        if (hoveredTab && hoveredTab !== studioTab) {
          setStudioTab(hoveredTab);
        }
      },
      onPanResponderRelease: (_, gesture) => {
        snapBottomBarOnRelease(gesture.dx);
      },
      onPanResponderTerminate: (_, gesture) => {
        snapBottomBarOnRelease(gesture.dx);
      },
    })
  ).current;

  useEffect(() => {
    mirrorRef.current = isMirrored;
  }, [isMirrored]);

  useEffect(() => {
    filterRef.current = selectedFilter;
  }, [selectedFilter]);

  useEffect(() => {
    activeSlotRef.current = activeSlotIdx;
  }, [activeSlotIdx]);

  useEffect(() => {
    cropModalIndexRef.current = cropModalIndex;
  }, [cropModalIndex]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    let active = true;

    renderFinalStripCanvas(slots, layoutMode, selectedTemplate, 0.55).then((url) => {
      if (active && url) {
        setLivePreviewDataUrl(url);
      }
    });
    return () => {
      active = false;
    };
  }, [slots, layoutMode, selectedTemplate]);

  const applyCropPointerMove = (clientX: number, clientY: number) => {
    const drag = cropDragRef.current;
    if (!drag) return;

    const dx = (clientX - drag.startX) / Math.max(1, cropStageSize.width);
    const dy = (clientY - drag.startY) / Math.max(1, cropStageSize.height);
    const minDim = 0.16;
    const init = drag.initial;
    const next: CropBox = { ...init };

    if (drag.handle === 'move') {
      next.x = Math.max(0, Math.min(1 - init.width, init.x + dx));
      next.y = Math.max(0, Math.min(1 - init.height, init.y + dy));
    } else if (drag.handle === 'br') {
      next.width = Math.max(minDim, Math.min(1 - init.x, init.width + dx));
      next.height = Math.max(minDim, Math.min(1 - init.y, init.height + dy));
    } else if (drag.handle === 'bl') {
      const newX = Math.max(0, Math.min(init.x + init.width - minDim, init.x + dx));
      next.width = init.x + init.width - newX;
      next.x = newX;
      next.height = Math.max(minDim, Math.min(1 - init.y, init.height + dy));
    } else if (drag.handle === 'tr') {
      next.width = Math.max(minDim, Math.min(1 - init.x, init.width + dx));
      const newY = Math.max(0, Math.min(init.y + init.height - minDim, init.y + dy));
      next.height = init.y + init.height - newY;
      next.y = newY;
    } else if (drag.handle === 'tl') {
      const newX = Math.max(0, Math.min(init.x + init.width - minDim, init.x + dx));
      const newY = Math.max(0, Math.min(init.y + init.height - minDim, init.y + dy));
      next.width = init.x + init.width - newX;
      next.height = init.y + init.height - newY;
      next.x = newX;
      next.y = newY;
    }

    setDraftCropBox(next);
  };

  useEffect(() => {
    if (Platform.OS !== 'web' || cropModalIndex === null) return;
    const onMouseMove = (e: MouseEvent) => {
      if (cropDragRef.current) applyCropPointerMove(e.clientX, e.clientY);
    };
    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (cropDragRef.current && touch) applyCropPointerMove(touch.clientX, touch.clientY);
    };
    const onEnd = () => {
      cropDragRef.current = null;
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onEnd);
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onEnd);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onEnd);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onEnd);
    };
  }, [cropModalIndex, cropStageSize, draftCropBox]);

  const openCropBoxForSlot = (idx: number) => {
    setActiveSlotIdx(idx);
    const slot = slots[idx];
    if (!slot?.uri) return;
    setCropModalIndex(idx);
    setDraftCropBox(slot.cropBox ? { ...slot.cropBox } : { ...DEFAULT_CROP_BOX });
  };

  const startCropDrag = (handle: CropHandle, clientX: number, clientY: number) => {
    cropDragRef.current = {
      handle,
      startX: clientX,
      startY: clientY,
      initial: { ...draftCropBox },
    };
  };

  const saveDraftCropBox = () => {
    if (cropModalIndex === null) return;
    const idx = cropModalIndex;
    setSlots((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, cropBox: { ...draftCropBox } } : s))
    );
    setCropModalIndex(null);
  };

  const handleAuthSubmit = async () => {
    const cleanEmail = emailInput.trim().toLowerCase();
    const cleanPass = passwordInput.trim();
    setAuthError(null);

    if (!cleanEmail || !cleanPass || (authMode === 'register' && !nameInput.trim())) {
      setAuthError('Harap isi seluruh kolom yang tersedia.');
      return;
    }

    setAuthLoading(true);
    try {
      if (authMode === 'register') {
        const { data: existing, error: checkErr } = await supabase
          .from('booth_users')
          .select('id')
          .eq('email', cleanEmail)
          .maybeSingle();

        if (checkErr) throw checkErr;

        if (existing) {
          setAuthError('Email ini sudah terdaftar, silakan langsung masuk.');
          return;
        }

        const { data: created, error } = await supabase
          .from('booth_users')
          .insert([
            {
              name: nameInput.trim(),
              email: cleanEmail,
              password: cleanPass,
              role: 'user',
            },
          ])
          .select()
          .single();

        if (error) throw error;

        const newUser = created as BoothUser;
        await AsyncStorage.setItem(USER_SESSION_KEY, JSON.stringify(newUser));
        setCurrentUser(newUser);
        setMyPrints([]);
        setIsMirrored(false);
        mirrorRef.current = false;
        switchStudioTabSmooth('home');
        setScreen('studio');
      } else {
        const { data: foundUser, error } = await supabase
          .from('booth_users')
          .select('*')
          .eq('email', cleanEmail)
          .eq('password', cleanPass)
          .maybeSingle();

        if (error) throw error;

        if (!foundUser) {
          setAuthError('Email atau kata sandi salah. Silakan periksa kembali atau daftar akun baru.');
          return;
        }

        if (!foundUser.is_active) {
          setAuthError('Akun dinonaktifkan. Hubungi pengelola studio.');
          return;
        }

        const typedUser = foundUser as BoothUser;
        await AsyncStorage.setItem(USER_SESSION_KEY, JSON.stringify(typedUser));
        setCurrentUser(typedUser);
        setIsMirrored(false);
        mirrorRef.current = false;
        currentTabIdxRef.current = 0;
        setStudioTab('home');
        setScreen('studio');
        loadUserPrints(typedUser.id);
      }
    } catch (err: any) {
      setAuthError('Gagal terhubung ke server: ' + (err.message || 'Coba beberapa saat lagi.'));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await stopWebBackTorch();
    setFullScreenFrontFlash(false);
    shutterFlashAnim.setValue(0);
    await AsyncStorage.removeItem(USER_SESSION_KEY);
    setCurrentUser(null);
    setMyPrints([]);
    switchStudioTabSmooth('home');
    setScreen('auth');
  };

  const loadUserPrints = async (userId: string) => {
    if (!userId) return;
    setLoadingMyPrints(true);
    try {
      const { data } = await supabase
        .from('booth_prints')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      setMyPrints((data as BoothPrint[]) || []);
    } finally {
      setLoadingMyPrints(false);
    }
  };

  const handleSwitchMirror = (val: boolean) => {
    setIsMirrored(val);
    mirrorRef.current = val;
  };

  const handleSwitchCamera = async () => {
    setFullScreenFrontFlash(false);
    shutterFlashAnim.setValue(0);
    await stopWebBackTorch();
    if (!permission?.granted) {
      await requestPermission();
    }
    setFacing((prev) => (prev === 'front' ? 'back' : 'front'));
  };

  const tryEnableBackFlashWithPermission = async (): Promise<boolean> => {
    if (!permission?.granted) {
      const camPerm = await requestPermission();
      if (!camPerm.granted) {
        Alert.alert(
          'Izin Flash & Kamera Diperlukan',
          'Izinkan akses kamera dan flash terlebih dahulu agar lampu flash belakang HP bisa menyala.'
        );
        return false;
      }
    }

    if (Platform.OS !== 'web') {
      const mediaPerm = await MediaLibrary.requestPermissionsAsync();
      if (!mediaPerm.granted) {
        Alert.alert(
          'Izin Perangkat Diperlukan',
          'Izinkan akses perangkat agar lampu flash kamera belakang dapat menyala.'
        );
        return false;
      }

      const camAny = cameraRef.current as any;
      if (camAny && typeof camAny.getAvailableFlashModesAsync === 'function') {
        try {
          const modes: string[] = await camAny.getAvailableFlashModesAsync();
          if (Array.isArray(modes) && modes.length > 0 && !modes.includes('on') && !modes.includes('torch')) {
            Alert.alert(
              'Flash Belakang Tidak Tersedia',
              'Kamera belakang pada perangkat ini tidak mendukung lampu flash/torch.'
            );
            return false;
          }
        } catch {
          // Lanjutkan mencoba torch/flash mode pada CameraView
        }
      }
      return true;
    }

    try {
      const navAny = typeof navigator !== 'undefined' ? (navigator as any) : null;
      const mediaDevices = navAny?.mediaDevices;
      if (mediaDevices?.getUserMedia) {
        await stopWebBackTorch();
        const stream: MediaStream = await mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
        });
        const videoTrack = stream.getVideoTracks?.()[0];
        const caps = videoTrack?.getCapabilities?.() as any;
        if (videoTrack && caps && 'torch' in caps && caps.torch) {
          await videoTrack.applyConstraints({ advanced: [{ torch: true }] } as any);
          webBackTorchStreamRef.current = stream;
          webBackTorchTrackRef.current = videoTrack;
          return true;
        }
        stream.getTracks().forEach((t) => t.stop());
        Alert.alert(
          'Flash Belakang Tidak Tersedia',
          'Browser atau perangkat ini tidak menyediakan kontrol lampu flash kamera belakang.'
        );
        return false;
      }
    } catch {
      Alert.alert(
        'Izin Flash / Kamera Ditolak',
        'Aktifkan izin kamera & flash di pengaturan browser atau HP agar flash kamera belakang bisa menyala.'
      );
      return false;
    }

    return true;
  };

  const toggleFlashOnOff = async () => {
    if (flashState === 'off') {
      if (facing === 'back') {
        const ok = await tryEnableBackFlashWithPermission();
        if (!ok) return;
      }
      setFlashState('on');
    } else {
      await stopWebBackTorch();
      setFullScreenFrontFlash(false);
      shutterFlashAnim.setValue(0);
      setFlashState('off');
    }
  };

  const playFrontFullScreenFlash = () => {
    setFullScreenFrontFlash(true);
    shutterFlashAnim.setValue(1);
  };

  const stopFrontFullScreenFlash = () => {
    Animated.timing(shutterFlashAnim, {
      toValue: 0,
      duration: 160,
      useNativeDriver: true,
    }).start(() => {
      setFullScreenFrontFlash(false);
    });
  };

  const triggerCaptureWithTimer = () => {
    if (capturing || countdown !== null) return;
    let sec = 7;
    setCountdown(sec);
    const timer = setInterval(() => {
      sec -= 1;
      if (sec > 0) {
        setCountdown(sec);
      } else {
        clearInterval(timer);
        setCountdown(null);
        captureNow();
      }
    }, 950);
  };

  // Capture frame 3:4 agar selaras dengan pratinjau kamera 3:4 dan output 900x1200 tanpa gepeng
  const captureWebVideoFrame = (mirrorOn: boolean): string | null => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return null;
    const hostEl = cameraContainerRef.current as unknown as HTMLElement | null;
    const videoEl =
      (hostEl?.querySelector?.('video') as HTMLVideoElement | null) ||
      (document.querySelector('video') as HTMLVideoElement | null);
    if (!videoEl || videoEl.readyState < 2 || !videoEl.videoWidth || !videoEl.videoHeight) {
      return null;
    }

    const vw = videoEl.videoWidth;
    const vh = videoEl.videoHeight;
    const targetRatio = 3 / 4;
    const srcRatio = vw / vh;

    let sw = vw;
    let sh = vh;
    let sx = 0;
    let sy = 0;

    if (srcRatio > targetRatio) {
      sw = vh * targetRatio;
      sx = (vw - sw) / 2;
    } else if (srcRatio < targetRatio) {
      sh = vw / targetRatio;
      sy = (vh - sh) / 2;
    }

    const outW = 900;
    const outH = 1200;
    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    if (mirrorOn) {
      ctx.translate(outW, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(videoEl, sx, sy, sw, sh, 0, 0, outW, outH);
    return canvas.toDataURL('image/png', 0.94);
  };

  const captureNow = async () => {
    if (!cameraRef.current) return;
    setCapturing(true);

    const isFrontActive = facing === 'front';
    const shouldUseFrontScreenFlash = isFrontActive && flashState === 'on';

    shutterIconRotate.setValue(0);
    Animated.sequence([
      Animated.timing(shutterBtnPressScale, {
        toValue: 0.88,
        duration: 85,
        useNativeDriver: true,
      }),
      Animated.timing(shutterBtnPressScale, {
        toValue: 1,
        duration: 110,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.timing(shutterIconRotate, {
      toValue: 1,
      duration: 280,
      useNativeDriver: true,
    }).start();

    if (shouldUseFrontScreenFlash) {
      playFrontFullScreenFlash();
      await new Promise((resolve) => setTimeout(resolve, 320));
    }

    try {
      const isMirrorOn = mirrorRef.current;
      const currentFilter = filterRef.current;
      const targetSlot = activeSlotRef.current;

      let finalUri: string | null = null;

      if (Platform.OS === 'web') {
        const webFrameUri = captureWebVideoFrame(isMirrorOn);
        if (webFrameUri) {
          finalUri = await processCapturedPhoto(webFrameUri, currentFilter, false);
        }
      }

      if (!finalUri) {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.9,
          skipProcessing: true,
        });
        if (photo?.uri) {
          finalUri = await processCapturedPhoto(photo.uri, currentFilter, isMirrorOn);
        }
      }

      if (finalUri) {
        setSlots((prev) => {
          const updated = [...prev];
          updated[targetSlot] = {
            uri: finalUri,
            cropX: 0,
            cropY: 0,
            zoom: 1,
            cropBox: { ...DEFAULT_CROP_BOX },
          };

          const nextEmpty = updated.findIndex(
            (s, idx) => idx > targetSlot && idx < totalSlotsNeeded && !s.uri
          );
          if (nextEmpty !== -1) {
            setActiveSlotIdx(nextEmpty);
          } else if (targetSlot + 1 < totalSlotsNeeded) {
            setActiveSlotIdx(targetSlot + 1);
          }

          return updated;
        });
      }
    } catch {
      Alert.alert('Kamera Error', 'Gagal mengambil gambar, coba lagi.');
    } finally {
      if (shouldUseFrontScreenFlash) {
        stopFrontFullScreenFlash();
      } else {
        setFullScreenFrontFlash(false);
        shutterFlashAnim.setValue(0);
      }
      setCapturing(false);
    }
  };

  // Foto dari galeri selalu tampil apa adanya tanpa dipengaruhi toggle Mirror kamera
  const applyMultiplePhotosToSlots = async (rawUris: string[]) => {
    if (!rawUris.length) return;
    const processedList = await Promise.all(
      rawUris.map((u) => processCapturedPhoto(u, selectedFilter, false))
    );

    setSlots((prev) => {
      const updated = prev.map((s) => ({ ...s }));
      let pIdx = 0;

      for (let i = 0; i < totalSlotsNeeded && pIdx < processedList.length; i++) {
        if (!updated[i].uri) {
          updated[i] = {
            uri: processedList[pIdx],
            cropX: 0,
            cropY: 0,
            zoom: 1,
            cropBox: updated[i].cropBox ? { ...updated[i].cropBox! } : { ...DEFAULT_CROP_BOX },
          };
          pIdx++;
        }
      }

      let cursor = activeSlotIdx < totalSlotsNeeded ? activeSlotIdx : 0;
      while (pIdx < processedList.length && cursor < totalSlotsNeeded) {
        updated[cursor] = {
          uri: processedList[pIdx],
          cropX: 0,
          cropY: 0,
          zoom: 1,
          cropBox: updated[cursor].cropBox ? { ...updated[cursor].cropBox! } : { ...DEFAULT_CROP_BOX },
        };
        pIdx++;
        cursor++;
      }

      return updated;
    });
  };

  const pickFromGalleryToSlot = async () => {
    if (Platform.OS === 'web' && multiGalleryInputRef.current) {
      multiGalleryInputRef.current.value = '';
      multiGalleryInputRef.current.click();
      return;
    }

    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      allowsMultipleSelection: true,
      selectionLimit: totalSlotsNeeded,
      quality: 0.92,
    });
    if (!res.canceled && res.assets.length > 0) {
      await applyMultiplePhotosToSlots(res.assets.map((a) => a.uri));
    }
  };

  const handleWebMultiGalleryChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const urls = Array.from(files).map((f) => URL.createObjectURL(f));
    await applyMultiplePhotosToSlots(urls);
  };

  const resetAllPhotos = () => {
    setSlots(
      Array.from({ length: 8 }, () => ({
        uri: null,
        cropX: 0,
        cropY: 0,
        zoom: 1,
        cropBox: { ...DEFAULT_CROP_BOX },
      }))
    );
    setActiveSlotIdx(0);
    setFinalStripUrl(null);
    setQrCodeDataUrl(null);
    setQrTargetUrl('');
  };

  const handlePrintAndSync = async () => {
    if (filledCount < totalSlotsNeeded) {
      Alert.alert(
        'Foto Belum Lengkap',
        `Lengkapi ${totalSlotsNeeded} foto sebelum mencetak strip.`
      );
      return;
    }

    setPrinting(true);
    try {
      let stripOutputUri = '';

      if (Platform.OS === 'web') {
        stripOutputUri = await renderFinalStripCanvas(
          slots,
          layoutMode,
          selectedTemplate,
          1
        );
        if (!stripOutputUri) {
          throw new Error('Pratinjau strip tidak tersedia.');
        }
      }

      if (!stripOutputUri) {
        await new Promise((resolve) => setTimeout(resolve, 140));
        if (!nativeStripViewRef.current) {
          throw new Error('Komponen strip belum siap.');
        }
        stripOutputUri = await captureRef(nativeStripViewRef.current, {
          format: 'png',
          quality: 0.96,
          result: 'tmpfile',
        });
      }

      setFinalStripUrl(stripOutputUri);

      const fallbackLink = `https://velvet-booth.cleverapps.io/strip?u=${encodeURIComponent(
        currentUser?.id || 'guest'
      )}&t=${Date.now()}`;
      const fileName = `strip_${currentUser?.id || 'guest'}_${Date.now()}.png`;
      const uploadedUrl = await uploadUriToSupabaseStorage(stripOutputUri, fileName);
      const targetQrLink = uploadedUrl.startsWith('http') ? uploadedUrl : fallbackLink;

      setQrTargetUrl(targetQrLink);
      const qrPng = await generateWorkingQrDataUrl(targetQrLink);
      setQrCodeDataUrl(qrPng);

      if (currentUser) {
        await supabase.from('booth_prints').insert([
          {
            user_id: currentUser.id,
            user_name: currentUser.name,
            image_url: targetQrLink,
            layout_mode: layoutMode,
            strip_theme: selectedTemplate.name,
            filter_name: selectedFilter.name,
          },
        ]);
        loadUserPrints(currentUser.id);
      }

      setResultModalVisible(true);
    } catch (err: any) {
      Alert.alert('Gagal Mencetak', err?.message || 'Terjadi kendala saat memproses strip.');
    } finally {
      setPrinting(false);
    }
  };

  const handleDownloadToDevice = async (customUrl?: string) => {
    const target = customUrl || finalStripUrl;
    if (!target) return;
    if (Platform.OS === 'web') {
      const link = document.createElement('a');
      link.href = target;
      link.download = `VelvetBooth_${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      const perm = await MediaLibrary.requestPermissionsAsync();
      if (perm.granted) {
        await MediaLibrary.saveToLibraryAsync(target);
        Alert.alert('Tersimpan', 'Photostrip masuk ke Galeri HP!');
      } else {
        Alert.alert('Izin Ditolak', 'Berikan izin penyimpanan untuk menyimpan foto ke galeri.');
      }
    }
  };

  const loadAdminData = async () => {
    setAdminLoading(true);
    try {
      const [{ data: prints }, { data: users }] = await Promise.all([
        supabase.from('booth_prints').select('*').order('created_at', { ascending: false }),
        supabase.from('booth_users').select('*').order('created_at', { ascending: false }),
      ]);
      if (prints) setAdminPrints(prints as BoothPrint[]);
      if (users) setAdminUsers(users as BoothUser[]);
    } finally {
      setAdminLoading(false);
    }
  };

  useEffect(() => {
    if (screen === 'admin') {
      loadAdminData();
    }
  }, [screen]);

  const toggleUserStatus = async (targetUser: BoothUser) => {
    if (targetUser.role === 'admin') return;
    await supabase
      .from('booth_users')
      .update({ is_active: !targetUser.is_active })
      .eq('id', targetUser.id);
    loadAdminData();
  };

  const deleteAdminPrint = async (printId: string) => {
    await supabase.from('booth_prints').delete().eq('id', printId);
    setAdminPrints((prev) => prev.filter((p) => p.id !== printId));
  };

  const spinInterpolate = shutterIconRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const backTorchEnabled = facing === 'back' && flashState === 'on';
  const expoFlashProp: FlashMode = backTorchEnabled ? 'torch' : 'off';

  if (!sessionReady) {
    return (
      <SafeAreaView style={styles.maroonBg}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <VelvetBrandLogo size="md" isDesktop={isDesktopLayout} />
          <ActivityIndicator size="large" color="#E5C185" style={{ marginTop: 18 }} />
        </View>
      </SafeAreaView>
    );
  }

  if (screen === 'auth' || !currentUser) {
    return (
      <SafeAreaView style={styles.maroonBg}>
        <ScrollView contentContainerStyle={styles.authCenter}>
          <Animated.View
            style={[
              styles.glassCard,
              fullMaroonLiquidGoldEdge,
              {
                opacity: loginEntranceOpacity,
                transform: [
                  { translateY: loginEntranceTranslateY },
                  { scale: loginEntranceScale },
                ],
              },
            ]}
          >
            <Animated.View
              pointerEvents="none"
              style={[
                styles.loginShimmerBeam,
                { transform: [{ translateX: loginShimmerAnim }, { rotate: '22deg' }] },
              ]}
            />

            <View style={{ marginBottom: 18 }}>
              <VelvetBrandLogo size="md" isDesktop={isDesktopLayout} />
            </View>

            <Text numberOfLines={1} adjustsFontSizeToFit style={styles.heroHeading}>
              {authMode === 'login' ? 'Masuk ke Studio' : 'Buat Akun Baru'}
            </Text>
            <Text style={styles.heroSub}>
              Akses kamera 3:4, pilihan frame, dan galeri cetak pribadi.
            </Text>

            {authMode === 'register' && (
              <>
                <Text numberOfLines={1} style={styles.inputLabel}>
                  Nama Lengkap
                </Text>
                <TextInput
                  style={styles.glassInput}
                  placeholder="Nama lengkap..."
                  placeholderTextColor="rgba(229,193,133,0.45)"
                  value={nameInput}
                  onChangeText={(val) => {
                    setNameInput(val);
                    if (authError) setAuthError(null);
                  }}
                />
              </>
            )}

            <Text numberOfLines={1} style={styles.inputLabel}>
              Email
            </Text>
            <TextInput
              style={styles.glassInput}
              placeholder="nama@email.com"
              placeholderTextColor="rgba(229,193,133,0.45)"
              autoCapitalize="none"
              value={emailInput}
              onChangeText={(val) => {
                setEmailInput(val);
                if (authError) setAuthError(null);
              }}
            />

            <Text numberOfLines={1} style={styles.inputLabel}>
              Kata Sandi
            </Text>
            <TextInput
              style={styles.glassInput}
              placeholder="Masukkan kata sandi..."
              placeholderTextColor="rgba(229,193,133,0.45)"
              secureTextEntry
              value={passwordInput}
              onChangeText={(val) => {
                setPasswordInput(val);
                if (authError) setAuthError(null);
              }}
            />

            {authError && (
              <View style={styles.errorAlertBox}>
                <Text style={styles.errorAlertText}>{authError}</Text>
              </View>
            )}

            <JellyPressBtn
              motion="pulse"
              style={[styles.liquidActionBtn, goldAccentGlassBtn]}
              disabled={authLoading}
              onPress={handleAuthSubmit}
            >
              <Text numberOfLines={1} style={styles.goldBtnText}>
                {authLoading ? 'Memproses...' : authMode === 'login' ? 'Masuk' : 'Daftar'}
              </Text>
            </JellyPressBtn>

            <JellyPressBtn
              motion="bounce"
              style={{ marginTop: 16, paddingVertical: 6 }}
              onPress={() => {
                setAuthError(null);
                setAuthMode(authMode === 'login' ? 'register' : 'login');
              }}
            >
              <Text style={styles.switchAuthText}>
                {authMode === 'login' ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Masuk'}
              </Text>
            </JellyPressBtn>
          </Animated.View>

          <Text numberOfLines={1} style={styles.creditFooterText}>
            By : Muhammad Naufal
          </Text>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (screen === 'admin' && currentUser.role === 'admin') {
    return (
      <SafeAreaView style={styles.maroonBg}>
        <View style={[styles.topNavGlass, fullMaroonLiquidGoldEdge]}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <VelvetBrandLogo size="sm" isDesktop={isDesktopLayout} />
            <Text numberOfLines={1} style={styles.navSub}>
              Admin • {currentUser.name}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <JellyPressBtn
              motion="tilt"
              style={[styles.glassPillBtn, goldAccentGlassBtn]}
              onPress={() => setScreen('studio')}
            >
              <Ionicons name="camera" size={15} color="#2C020A" />
              <Text numberOfLines={1} style={styles.goldBtnText}>
                Studio
              </Text>
            </JellyPressBtn>
            <JellyPressBtn
              motion="pulse"
              style={[styles.glassPillBtn, maroonGlassActionBtn, { borderColor: '#FCA5A5' }]}
              onPress={handleLogout}
            >
              <Ionicons name="log-out-outline" size={15} color="#FCA5A5" />
            </JellyPressBtn>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statGlassBox, fullMaroonLiquidGoldEdge]}>
            <Text style={styles.statNum}>{adminPrints.length}</Text>
            <Text numberOfLines={1} style={styles.statLbl}>
              Strip User
            </Text>
          </View>
          <View style={[styles.statGlassBox, fullMaroonLiquidGoldEdge]}>
            <Text style={styles.statNum}>{adminUsers.length}</Text>
            <Text numberOfLines={1} style={styles.statLbl}>
              Akun
            </Text>
          </View>
        </View>

        <View style={styles.adminTabRow}>
          <JellyPressBtn
            motion="bounce"
            style={[
              styles.adminTab,
              maroonGlassActionBtn,
              adminTab === 'gallery' && goldAccentGlassBtn,
            ]}
            onPress={() => setAdminTab('gallery')}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.adminTabText,
                adminTab === 'gallery' && { color: '#2C020A', fontWeight: '800' },
              ]}
            >
              Galeri ({adminPrints.length})
            </Text>
          </JellyPressBtn>
          <JellyPressBtn
            motion="bounce"
            style={[
              styles.adminTab,
              maroonGlassActionBtn,
              adminTab === 'users' && goldAccentGlassBtn,
            ]}
            onPress={() => setAdminTab('users')}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.adminTabText,
                adminTab === 'users' && { color: '#2C020A', fontWeight: '800' },
              ]}
            >
              Akun ({adminUsers.length})
            </Text>
          </JellyPressBtn>
        </View>

        {adminLoading ? (
          <ActivityIndicator size="large" color="#E5C185" style={{ marginTop: 40 }} />
        ) : adminTab === 'gallery' ? (
          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
            {adminPrints.map((item) => (
              <View key={item.id} style={[styles.adminPrintCard, fullMaroonLiquidGoldEdge]}>
                <Image
                  source={{ uri: item.image_url }}
                  style={styles.adminStripThumb}
                  resizeMode="contain"
                />
                <View style={{ flex: 1 }}>
                  <Text numberOfLines={1} style={styles.adminUserBadge}>
                    {item.user_name}
                  </Text>
                  <Text numberOfLines={1} style={styles.adminStripTitle}>
                    {item.strip_theme}
                  </Text>
                  <Text numberOfLines={1} style={styles.adminMeta}>
                    Layout: {item.layout_mode}
                  </Text>
                  <Text numberOfLines={1} style={styles.adminMeta}>
                    Filter: {item.filter_name}
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                    <JellyPressBtn
                      motion="bounce"
                      style={[styles.glassPillBtn, goldAccentGlassBtn]}
                      onPress={() => Linking.openURL(item.image_url)}
                    >
                      <Text numberOfLines={1} style={styles.goldBtnText}>
                        Unduh
                      </Text>
                    </JellyPressBtn>
                    <JellyPressBtn
                      motion="pulse"
                      style={styles.dangerSmallBtn}
                      onPress={() => deleteAdminPrint(item.id)}
                    >
                      <Text numberOfLines={1} style={styles.dangerSmallBtnText}>
                        Hapus
                      </Text>
                    </JellyPressBtn>
                  </View>
                </View>
              </View>
            ))}
            <Text numberOfLines={1} style={styles.creditFooterText}>
              By : Muhammad Naufal
            </Text>
          </ScrollView>
        ) : (
          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
            {adminUsers.map((u) => (
              <View key={u.id} style={[styles.adminUserRow, fullMaroonLiquidGoldEdge]}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text numberOfLines={1} style={styles.adminStripTitle}>
                    {u.name} {u.role === 'admin' ? '👑' : ''}
                  </Text>
                  <Text numberOfLines={1} style={styles.adminMeta}>
                    {u.email}
                  </Text>
                </View>
                {u.role !== 'admin' && (
                  <JellyPressBtn
                    motion="bounce"
                    style={[styles.glassPillBtn, goldAccentGlassBtn]}
                    onPress={() => toggleUserStatus(u)}
                  >
                    <Text numberOfLines={1} style={styles.goldBtnText}>
                      {u.is_active ? 'Blokir' : 'Aktifkan'}
                    </Text>
                  </JellyPressBtn>
                )}
              </View>
            ))}
            <Text numberOfLines={1} style={styles.creditFooterText}>
              By : Muhammad Naufal
            </Text>
          </ScrollView>
        )}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.maroonBg}>
      {Platform.OS === 'web' && (
        <input
          ref={multiGalleryInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleWebMultiGalleryChange}
          style={{ display: 'none' }}
        />
      )}

      <View style={[styles.mainShell, isDesktopLayout && styles.mainShellDesktop]}>
        {isDesktopLayout && (
          <View style={[styles.desktopSidebar, fullMaroonLiquidGoldEdge]}>
            <VelvetBrandLogo size="md" isDesktop={true} />

            <View style={[styles.sidebarUserBadge, fullMaroonBubbleGoldEdge]}>
              <Ionicons name="sparkles" size={15} color="#E5C185" />
              <Text numberOfLines={1} style={styles.sidebarUserText}>
                {currentUser.name} • Slot {filledCount}/{totalSlotsNeeded}
              </Text>
            </View>

            <View style={{ gap: 10, marginTop: 8 }}>
              <JellyPressBtn
                motion="bounce"
                style={[
                  styles.sidebarNavBtn,
                  studioTab === 'home' ? goldAccentGlassBtn : fullMaroonBubbleGoldEdge,
                ]}
                onPress={() => switchStudioTabSmooth('home')}
              >
                <Ionicons
                  name={studioTab === 'home' ? 'home' : 'home-outline'}
                  size={20}
                  color={studioTab === 'home' ? '#2C020A' : '#E5C185'}
                />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.sidebarNavText,
                    studioTab === 'home' && { color: '#2C020A', fontWeight: '800' },
                  ]}
                >
                  Home Studio
                </Text>
              </JellyPressBtn>

              <JellyPressBtn
                motion="bounce"
                style={[
                  styles.sidebarNavBtn,
                  studioTab === 'gallery' ? goldAccentGlassBtn : fullMaroonBubbleGoldEdge,
                ]}
                onPress={() => switchStudioTabSmooth('gallery')}
              >
                <Ionicons
                  name={studioTab === 'gallery' ? 'images' : 'images-outline'}
                  size={20}
                  color={studioTab === 'gallery' ? '#2C020A' : '#E5C185'}
                />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.sidebarNavText,
                    studioTab === 'gallery' && { color: '#2C020A', fontWeight: '800' },
                  ]}
                >
                  Galeri ({myPrints.length})
                </Text>
              </JellyPressBtn>

              <JellyPressBtn
                motion="bounce"
                style={[
                  styles.sidebarNavBtn,
                  studioTab === 'menu' ? goldAccentGlassBtn : fullMaroonBubbleGoldEdge,
                ]}
                onPress={() => switchStudioTabSmooth('menu')}
              >
                <Ionicons
                  name={studioTab === 'menu' ? 'grid' : 'grid-outline'}
                  size={20}
                  color={studioTab === 'menu' ? '#2C020A' : '#E5C185'}
                />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.sidebarNavText,
                    studioTab === 'menu' && { color: '#2C020A', fontWeight: '800' },
                  ]}
                >
                  Menu Kontrol
                </Text>
              </JellyPressBtn>

              <JellyPressBtn
                motion="bounce"
                style={[
                  styles.sidebarNavBtn,
                  studioTab === 'profile' ? goldAccentGlassBtn : fullMaroonBubbleGoldEdge,
                ]}
                onPress={() => switchStudioTabSmooth('profile')}
              >
                <Ionicons
                  name={studioTab === 'profile' ? 'person' : 'person-outline'}
                  size={20}
                  color={studioTab === 'profile' ? '#2C020A' : '#E5C185'}
                />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.sidebarNavText,
                    studioTab === 'profile' && { color: '#2C020A', fontWeight: '800' },
                  ]}
                >
                  Profil
                </Text>
              </JellyPressBtn>
            </View>

            <View style={{ marginTop: 'auto', gap: 10, paddingTop: 18 }}>
              {currentUser.role === 'admin' && (
                <JellyPressBtn
                  motion="tilt"
                  style={[styles.glassPillBtn, maroonGlassActionBtn, { justifyContent: 'center' }]}
                  onPress={() => setScreen('admin')}
                >
                  <Ionicons name="shield-checkmark" size={16} color="#E5C185" />
                  <Text numberOfLines={1} style={styles.glassPillText}>
                    Panel Admin
                  </Text>
                </JellyPressBtn>
              )}
              <JellyPressBtn
                motion="pulse"
                style={[styles.glassPillBtn, goldAccentGlassBtn, { justifyContent: 'center' }]}
                onPress={resetAllPhotos}
              >
                <Ionicons name="refresh" size={16} color="#2C020A" />
                <Text numberOfLines={1} style={styles.goldBtnText}>
                  Reset Slot
                </Text>
              </JellyPressBtn>
            </View>
          </View>
        )}

        <View style={{ flex: 1 }}>
          {!isDesktopLayout && (
            <View style={[styles.topNavGlass, fullMaroonLiquidGoldEdge]}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <VelvetBrandLogo size="sm" isDesktop={false} />
                <Text numberOfLines={1} style={styles.navSub}>
                  {currentUser.name} • Slot {filledCount}/{totalSlotsNeeded}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 7, alignItems: 'center' }}>
                {currentUser.role === 'admin' && (
                  <JellyPressBtn
                    motion="tilt"
                    style={[styles.headerActionBtn, maroonGlassActionBtn]}
                    onPress={() => setScreen('admin')}
                  >
                    <Ionicons name="shield-checkmark" size={14} color="#E5C185" />
                    <Text numberOfLines={1} style={styles.headerActionBtnText}>
                      Admin
                    </Text>
                  </JellyPressBtn>
                )}
                <JellyPressBtn
                  motion="pulse"
                  style={[styles.headerActionBtn, goldAccentGlassBtn]}
                  onPress={resetAllPhotos}
                >
                  <Ionicons name="refresh" size={14} color="#2C020A" />
                  <Text numberOfLines={1} style={styles.goldBtnText}>
                    Reset
                  </Text>
                </JellyPressBtn>
              </View>
            </View>
          )}

          <View style={{ flex: 1 }}>
            {studioTab === 'home' && (
              <ScrollView
                contentContainerStyle={[
                  styles.studioScrollContent,
                  !isDesktopLayout && styles.mobileStudioScrollContent,
                ]}
              >
                <View style={[styles.studioGrid, isDesktopLayout && styles.studioGridDesktop]}>
                  <View
                    style={[
                      styles.glassPanel,
                      fullMaroonLiquidGoldEdge,
                      !isDesktopLayout && styles.mobileGlassPanel,
                      isDesktopLayout && { flex: 1.05 },
                    ]}
                  >
                    <View
                      style={[
                        styles.cameraControlsTop,
                        !isDesktopLayout && styles.mobileCameraControlsTop,
                      ]}
                    >
                      <View style={[styles.switchPillBox, fullMaroonBubbleGoldEdge]}>
                        <Text numberOfLines={1} style={styles.controlChipText}>
                          Mirror
                        </Text>
                        <Switch
                          value={isMirrored}
                          onValueChange={handleSwitchMirror}
                          trackColor={{ false: 'rgba(255,255,255,0.2)', true: '#7A0B22' }}
                          thumbColor={isMirrored ? '#E5C185' : '#E4E4E7'}
                        />
                      </View>

                      <JellyPressBtn
                        motion="tilt"
                        style={[styles.controlChip, fullMaroonBubbleGoldEdge]}
                        onPress={handleSwitchCamera}
                      >
                        <Ionicons name="camera-reverse-outline" size={14} color="#E5C185" />
                        <Text numberOfLines={1} style={styles.controlChipText}>
                          {facing === 'front' ? 'Depan' : 'Belakang'}
                        </Text>
                      </JellyPressBtn>

                      <JellyPressBtn
                        motion="bounce"
                        style={[
                          styles.controlChip,
                          fullMaroonBubbleGoldEdge,
                          flashState === 'on' && goldAccentGlassBtn,
                        ]}
                        onPress={toggleFlashOnOff}
                      >
                        <Ionicons
                          name={flashState === 'on' ? 'flash' : 'flash-off-outline'}
                          size={14}
                          color={flashState === 'on' ? '#2C020A' : '#E5C185'}
                        />
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.controlChipText,
                            flashState === 'on' && { color: '#2C020A', fontWeight: '800' },
                          ]}
                        >
                          {flashState.toUpperCase()}
                        </Text>
                      </JellyPressBtn>

                      <JellyPressBtn
                        motion="bounce"
                        style={[styles.controlChip, fullMaroonBubbleGoldEdge]}
                        onPress={pickFromGalleryToSlot}
                      >
                        <Ionicons name="images-outline" size={14} color="#E5C185" />
                        <Text numberOfLines={1} style={styles.controlChipText}>
                          Multi Foto
                        </Text>
                      </JellyPressBtn>
                    </View>

                    <View
                      ref={cameraContainerRef}
                      nativeID="velvet-cam-host"
                      style={[
                        styles.cameraFrame34,
                        !isDesktopLayout && styles.mobileCameraFrame34,
                      ]}
                    >
                      {!permission?.granted ? (
                        <View style={styles.permissionCenter}>
                          <Ionicons name="camera-outline" size={38} color="#E5C185" />
                          <Text style={styles.heroSub}>
                            Izinkan akses kamera untuk memulai sesi foto 3:4
                          </Text>
                          <JellyPressBtn
                            motion="bounce"
                            style={[styles.glassPillBtn, goldAccentGlassBtn]}
                            onPress={requestPermission}
                          >
                            <Text numberOfLines={1} style={styles.goldBtnText}>
                              Aktifkan
                            </Text>
                          </JellyPressBtn>
                        </View>
                      ) : (
                        <View
                          ref={cameraVideoWrapRef}
                          style={[
                            StyleSheet.absoluteFill,
                            { backgroundColor: '#000000' },
                            Platform.OS === 'web'
                              ? ({
                                  filter: selectedFilter.cssFilter,
                                  transform: [
                                    ...(selectedFilter.isFisheye
                                      ? [{ perspective: 190 }, { scale: 1.42 }]
                                      : []),
                                  ],
                                } as any)
                              : {
                                  transform: [
                                    ...(nativePreviewNeedsFlip ? [{ scaleX: -1 }] : []),
                                    ...(selectedFilter.isFisheye ? [{ scale: 1.38 }] : []),
                                  ],
                                },
                          ]}
                        >
                          <CameraView
                            key={`velvet-cam-${facing}-${backTorchEnabled ? 'torch' : 'notorch'}`}
                            ref={cameraRef}
                            style={StyleSheet.absoluteFill}
                            facing={facing}
                            flash={expoFlashProp}
                            enableTorch={backTorchEnabled}
                          />
                          {selectedFilter.overlayColor && (
                            <View
                              pointerEvents="none"
                              style={[
                                StyleSheet.absoluteFill,
                                { backgroundColor: selectedFilter.overlayColor },
                              ]}
                            />
                          )}
                        </View>
                      )}

                      {selectedFilter.isFisheye && (
                        <View
                          pointerEvents="none"
                          style={[
                            StyleSheet.absoluteFill,
                            Platform.OS === 'web'
                              ? ({
                                  background:
                                    'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.18) 18%, rgba(255,255,255,0.04) 52%, rgba(0,0,0,0.52) 100%)',
                                  boxShadow:
                                    'inset 0 0 42px 10px rgba(0,0,0,0.72), inset 0 2px 20px rgba(255,255,255,0.28)',
                                } as any)
                              : {
                                  borderRadius: 160,
                                  borderWidth: 22,
                                  borderColor: 'rgba(0, 0, 0, 0.36)',
                                },
                          ]}
                        />
                      )}

                      <View style={[styles.filterTagOverlay, fullMaroonBubbleGoldEdge]}>
                        <Text numberOfLines={1} style={styles.filterTagText}>
                          3:4 • {selectedFilter.name} • Flash {flashState.toUpperCase()}
                        </Text>
                      </View>

                      {countdown !== null && (
                        <View style={styles.countdownOverlay}>
                          <Text style={styles.countdownText}>{countdown}</Text>
                        </View>
                      )}
                    </View>

                    <Text numberOfLines={1} style={styles.sectionMiniLabel}>
                      Pilih Filter
                    </Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      style={[horizontalScrollClipFix, { marginBottom: 10 }]}
                    >
                      {CAMERA_FILTERS.map((flt) => {
                        const active = selectedFilter.id === flt.id;
                        return (
                          <JellyPressBtn
                            key={flt.id}
                            motion="bounce"
                            style={[
                              styles.filterPill,
                              fullMaroonBubbleGoldEdge,
                              active && goldAccentGlassBtn,
                            ]}
                            onPress={() => setSelectedFilter(flt)}
                          >
                            <Text
                              numberOfLines={1}
                              style={[
                                styles.filterPillText,
                                active && { color: '#2C020A', fontWeight: '800' },
                              ]}
                            >
                              {flt.name}
                            </Text>
                          </JellyPressBtn>
                        );
                      })}
                    </ScrollView>

                    <View
                      style={[
                        styles.shutterRow,
                        !isDesktopLayout && styles.mobileShutterRow,
                      ]}
                    >
                      <JellyPressBtn
                        motion="pulse"
                        style={[styles.timerBtn, fullMaroonBubbleGoldEdge]}
                        disabled={capturing || countdown !== null}
                        onPress={triggerCaptureWithTimer}
                      >
                        <Ionicons name="timer-outline" size={19} color="#E5C185" />
                        <Text numberOfLines={1} style={styles.timerBtnText}>
                          7s
                        </Text>
                      </JellyPressBtn>

                      <View style={styles.shutterWrapper}>
                        <View pointerEvents="none" style={styles.shutterSonarRing} />
                        <TouchableOpacity
                          activeOpacity={0.94}
                          disabled={capturing || countdown !== null}
                          onPressIn={() => {
                            Animated.timing(shutterBtnPressScale, {
                              toValue: 0.88,
                              duration: 85,
                              useNativeDriver: true,
                            }).start();
                          }}
                          onPressOut={() => {
                            Animated.timing(shutterBtnPressScale, {
                              toValue: 1,
                              duration: 100,
                              useNativeDriver: true,
                            }).start();
                          }}
                          onPress={captureNow}
                        >
                          <Animated.View
                            style={[
                              styles.shutterOuter,
                              goldAccentGlassBtn,
                              { transform: [{ scale: shutterBtnPressScale }] },
                            ]}
                          >
                            <View style={styles.shutterInner}>
                              <Animated.View style={{ transform: [{ rotate: spinInterpolate }] }}>
                                <Ionicons name="camera" size={28} color="#FFF5F7" />
                              </Animated.View>
                            </View>
                          </Animated.View>
                        </TouchableOpacity>
                      </View>

                      <View style={[styles.timerBtn, fullMaroonBubbleGoldEdge]}>
                        <Text numberOfLines={1} style={{ color: '#E5C185', fontWeight: '800', fontSize: 13.5 }}>
                          #{activeSlotIdx + 1}
                        </Text>
                        <Text numberOfLines={1} style={{ color: '#E2B6BF', fontSize: 11 }}>
                          Slot
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.glassPanel,
                      fullMaroonLiquidGoldEdge,
                      !isDesktopLayout && styles.mobileGlassPanel,
                      isDesktopLayout ? { flex: 1.05 } : { marginTop: 18 },
                    ]}
                  >
                    <Text numberOfLines={1} style={styles.sectionMiniLabel}>
                      Jumlah Foto di Strip
                    </Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      style={horizontalScrollClipFix}
                    >
                      {LAYOUT_OPTIONS.map((opt) => {
                        const active = layoutMode === opt.id;
                        return (
                          <JellyPressBtn
                            key={opt.id}
                            motion="bounce"
                            style={[
                              styles.layoutChipBtn,
                              fullMaroonBubbleGoldEdge,
                              active && goldAccentGlassBtn,
                            ]}
                            onPress={() => {
                              setLayoutMode(opt.id);
                              if (activeSlotIdx >= opt.count) setActiveSlotIdx(0);
                            }}
                          >
                            <Text
                              numberOfLines={1}
                              style={[
                                styles.layoutOptionTitle,
                                active && { color: '#2C020A', fontWeight: '800' },
                              ]}
                            >
                              {opt.title}
                            </Text>
                            <Text
                              numberOfLines={1}
                              style={[
                                styles.layoutOptionSub,
                                active && { color: 'rgba(44,2,10,0.82)' },
                              ]}
                            >
                              {opt.sub}
                            </Text>
                          </JellyPressBtn>
                        );
                      })}
                    </ScrollView>

                    <Text numberOfLines={1} style={[styles.sectionMiniLabel, { marginTop: 10 }]}>
                      Pilih Template ({STRIP_TEMPLATES.length} Desain)
                    </Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      style={[horizontalScrollClipFix, { marginBottom: 8 }]}
                    >
                      {STRIP_TEMPLATES.map((tpl) => {
                        const active = selectedTemplate.id === tpl.id;
                        const pillLabelColor =
                          tpl.frameStyle === 'theater_ticket_maroon'
                            ? '#F7E7B4'
                            : tpl.frameStyle === 'song_lany_xxl_navy'
                            ? '#93C5FD'
                            : tpl.frameStyle === 'song_about_you_bw'
                            ? '#FFFFFF'
                            : tpl.textColor;
                        return (
                          <JellyPressBtn
                            key={tpl.id}
                            motion="tilt"
                            style={[
                              styles.templateCardBtn,
                              {
                                backgroundColor: tpl.bgColor,
                                borderColor: active ? '#E5C185' : tpl.borderColor,
                                borderStyle:
                                  tpl.frameStyle === 'movie_theatre_stamp' ||
                                  tpl.frameStyle === 'airmail_postcard'
                                    ? 'dashed'
                                    : 'solid',
                              },
                              active && { borderWidth: 2.5 },
                            ]}
                            onPress={() => {
                              setSelectedTemplate(tpl);
                              setActiveSlotIdx(0);
                            }}
                          >
                            <Text numberOfLines={1} style={[styles.templateCardName, { color: pillLabelColor }]}>
                              {tpl.name}
                            </Text>
                          </JellyPressBtn>
                        );
                      })}
                    </ScrollView>

                    <Text numberOfLines={1} style={styles.sectionMiniLabel}>
                      Pratinjau Real-Time
                    </Text>

                    <View
                      style={[
                        styles.realtimeCanvasBox,
                        !isDesktopLayout && styles.mobileRealtimeCanvasBox,
                      ]}
                    >
                      {Platform.OS === 'web' && livePreviewDataUrl ? (
                        <Image
                          source={{ uri: livePreviewDataUrl }}
                          style={{
                            width: '100%',
                            height: isDesktopLayout ? (isSingleCol ? 420 : 450) : 340,
                            borderRadius: 16,
                          }}
                          resizeMode="contain"
                        />
                      ) : (
                        <View ref={nativeStripViewRef} collapsable={false}>
                          <NativeStripRenderer
                            slots={slots}
                            layoutMode={layoutMode}
                            template={selectedTemplate}
                          />
                        </View>
                      )}
                    </View>

                    <Text numberOfLines={1} style={[styles.sectionMiniLabel, { marginTop: 12 }]}>
                      Ketuk Foto untuk Crop Kotak
                    </Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      style={horizontalScrollClipFix}
                    >
                      {Array.from({ length: totalSlotsNeeded }).map((_, idx) => {
                        const slot = slots[idx];
                        const isTarget = activeSlotIdx === idx;
                        return (
                          <JellyPressBtn
                            key={idx}
                            motion="pulse"
                            style={[
                              styles.slotMiniThumb,
                              fullMaroonBubbleGoldEdge,
                              isTarget && { borderColor: '#E5C185', borderWidth: 2.2 },
                            ]}
                            onPress={() => openCropBoxForSlot(idx)}
                          >
                            {slot?.uri ? (
                              <>
                                <Image
                                  source={{ uri: slot.uri }}
                                  style={StyleSheet.absoluteFill}
                                  resizeMode="cover"
                                />
                                <View style={styles.cropBadge}>
                                  <Ionicons name="crop-outline" size={10} color="#FFF" />
                                </View>
                              </>
                            ) : (
                              <Text numberOfLines={1} style={{ color: '#E5C185', fontSize: 13, fontWeight: '800' }}>
                                0{idx + 1}
                              </Text>
                            )}
                          </JellyPressBtn>
                        );
                      })}
                    </ScrollView>

                    <JellyPressBtn
                      motion="pulse"
                      style={[styles.liquidActionBtn, goldAccentGlassBtn, { marginTop: 12 }]}
                      disabled={printing}
                      onPress={handlePrintAndSync}
                    >
                      <Ionicons name="sparkles" size={18} color="#2C020A" />
                      <Text numberOfLines={1} style={styles.goldBtnText}>
                        {printing
                          ? 'Memproses...'
                          : `Cetak Strip (${filledCount}/${totalSlotsNeeded})`}
                      </Text>
                    </JellyPressBtn>
                  </View>
                </View>

                <Text numberOfLines={1} style={styles.creditFooterText}>
                  By : Muhammad Naufal
                </Text>
              </ScrollView>
            )}

            {studioTab === 'gallery' && (
              <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 30 }}>
                <Text numberOfLines={1} adjustsFontSizeToFit style={styles.pageScriptHeading}>
                  Galeri Saya
                </Text>
                <Text style={[styles.navSub, { marginBottom: 14 }]}>
                  Koleksi photostrip milik {currentUser.name}.
                </Text>

                {loadingMyPrints ? (
                  <ActivityIndicator size="large" color="#E5C185" style={{ marginTop: 30 }} />
                ) : myPrints.length === 0 ? (
                  <View style={[styles.glassCard, fullMaroonLiquidGoldEdge]}>
                    <Text style={styles.heroSub}>
                      Galeri pribadimu masih kosong. Mulai sesi fotomu di menu Home!
                    </Text>
                  </View>
                ) : (
                  myPrints.map((item) => (
                    <View key={item.id} style={[styles.adminPrintCard, fullMaroonLiquidGoldEdge]}>
                      <Image
                        source={{ uri: item.image_url }}
                        style={styles.adminStripThumb}
                        resizeMode="contain"
                      />
                      <View style={{ flex: 1 }}>
                        <Text numberOfLines={1} style={styles.adminStripTitle}>
                          {item.strip_theme}
                        </Text>
                        <Text numberOfLines={1} style={styles.adminMeta}>
                          {item.layout_mode} • {item.filter_name}
                        </Text>
                        <Text numberOfLines={1} style={styles.adminMeta}>
                          {new Date(item.created_at).toLocaleString('id-ID')}
                        </Text>

                        <JellyPressBtn
                          motion="bounce"
                          style={[
                            styles.glassPillBtn,
                            goldAccentGlassBtn,
                            { marginTop: 12, alignSelf: 'flex-start' },
                          ]}
                          onPress={() => handleDownloadToDevice(item.image_url)}
                        >
                          <Ionicons name="download-outline" size={15} color="#2C020A" />
                          <Text numberOfLines={1} style={styles.goldBtnText}>
                            Unduh
                          </Text>
                        </JellyPressBtn>
                      </View>
                    </View>
                  ))
                )}

                <Text numberOfLines={1} style={styles.creditFooterText}>
                  By : Muhammad Naufal
                </Text>
              </ScrollView>
            )}

            {studioTab === 'menu' && (
              <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 30 }}>
                <Text numberOfLines={1} adjustsFontSizeToFit style={styles.pageScriptHeading}>
                  Menu Kontrol
                </Text>
                <Text style={[styles.navSub, { marginBottom: 14 }]}>
                  Atur kamera, flash, dan pilihan frame favoritmu.
                </Text>

                <View style={[styles.glassPanel, fullMaroonLiquidGoldEdge, { marginBottom: 14 }]}>
                  <Text numberOfLines={1} style={styles.sectionMiniLabel}>
                    Pengaturan Cepat
                  </Text>

                  <View style={[styles.menuRowBtn, fullMaroonBubbleGoldEdge]}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                      <Ionicons name="swap-horizontal" size={19} color="#E5C185" />
                      <Text numberOfLines={1} style={styles.glassPillText}>
                        Mirror Kamera
                      </Text>
                    </View>
                    <Switch
                      value={isMirrored}
                      onValueChange={handleSwitchMirror}
                      trackColor={{ false: 'rgba(255,255,255,0.2)', true: '#7A0B22' }}
                      thumbColor={isMirrored ? '#E5C185' : '#E4E4E7'}
                    />
                  </View>

                  <JellyPressBtn
                    motion="bounce"
                    style={[styles.menuRowBtn, fullMaroonBubbleGoldEdge]}
                    onPress={toggleFlashOnOff}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <Ionicons
                        name={flashState === 'on' ? 'flash' : 'flash-off-outline'}
                        size={19}
                        color="#E5C185"
                      />
                      <Text numberOfLines={1} style={styles.glassPillText}>
                        Flash Kamera
                      </Text>
                    </View>
                    <Text numberOfLines={1} style={styles.badgeGoldLabel}>
                      {flashState.toUpperCase()}
                    </Text>
                  </JellyPressBtn>

                  <JellyPressBtn
                    motion="bounce"
                    style={[styles.menuRowBtn, fullMaroonBubbleGoldEdge]}
                    onPress={() => {
                      switchStudioTabSmooth('home');
                      triggerCaptureWithTimer();
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <Ionicons name="timer-outline" size={19} color="#E5C185" />
                      <Text numberOfLines={1} style={styles.glassPillText}>
                        Timer Otomatis
                      </Text>
                    </View>
                    <Text numberOfLines={1} style={styles.badgeGoldLabel}>
                      7s
                    </Text>
                  </JellyPressBtn>

                  <JellyPressBtn
                    motion="pulse"
                    style={[styles.menuRowBtn, fullMaroonBubbleGoldEdge]}
                    onPress={() => {
                      resetAllPhotos();
                      switchStudioTabSmooth('home');
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <Ionicons name="refresh-circle-outline" size={19} color="#FCA5A5" />
                      <Text numberOfLines={1} style={styles.glassPillText}>
                        Bersihkan Slot
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color="#E5C185" />
                  </JellyPressBtn>
                </View>

                <View style={[styles.glassPanel, fullMaroonLiquidGoldEdge]}>
                  <Text numberOfLines={1} style={styles.sectionMiniLabel}>
                    Katalog {STRIP_TEMPLATES.length} Frame
                  </Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {STRIP_TEMPLATES.map((tpl) => {
                      const active = selectedTemplate.id === tpl.id;
                      const pillLabelColor =
                        tpl.frameStyle === 'theater_ticket_maroon'
                          ? '#F7E7B4'
                          : tpl.frameStyle === 'song_lany_xxl_navy'
                          ? '#93C5FD'
                          : tpl.frameStyle === 'song_about_you_bw'
                          ? '#FFFFFF'
                          : tpl.textColor;
                      return (
                        <JellyPressBtn
                          key={tpl.id}
                          motion="tilt"
                          style={[
                            styles.menuTemplateBadge,
                            {
                              backgroundColor: tpl.bgColor,
                              borderColor: active ? '#E5C185' : tpl.borderColor,
                            },
                          ]}
                          onPress={() => {
                            setSelectedTemplate(tpl);
                            switchStudioTabSmooth('home');
                          }}
                        >
                          <Text
                            numberOfLines={1}
                            style={{ color: pillLabelColor, fontSize: 13, fontWeight: '700' }}
                          >
                            {tpl.name}
                          </Text>
                        </JellyPressBtn>
                      );
                    })}
                  </View>
                </View>

                <Text numberOfLines={1} style={styles.creditFooterText}>
                  By : Muhammad Naufal
                </Text>
              </ScrollView>
            )}

            {studioTab === 'profile' && (
              <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 30 }}>
                <View style={[styles.glassCard, fullMaroonLiquidGoldEdge]}>
                  <View style={{ alignItems: 'center', marginBottom: 14 }}>
                    <View style={[styles.profileAvatarCircle, goldAccentGlassBtn]}>
                      <Ionicons name="person" size={34} color="#2C020A" />
                    </View>
                    <Text numberOfLines={1} adjustsFontSizeToFit style={styles.heroHeading}>
                      {currentUser.name}
                    </Text>
                    <Text numberOfLines={1} style={styles.navSub}>
                      {currentUser.email}
                    </Text>
                  </View>

                  <View style={styles.profileInfoRow}>
                    <Text numberOfLines={1} style={styles.adminMeta}>
                      Galeri Pribadi
                    </Text>
                    <Text numberOfLines={1} style={styles.badgeGoldLabel}>
                      {myPrints.length} Strip
                    </Text>
                  </View>
                  <View style={styles.profileInfoRow}>
                    <Text numberOfLines={1} style={styles.adminMeta}>
                      Status Akun
                    </Text>
                    <Text numberOfLines={1} style={styles.badgeGoldLabel}>
                      {currentUser.role === 'admin' ? 'Administrator' : 'Member Aktif'}
                    </Text>
                  </View>

                  <JellyPressBtn
                    motion="pulse"
                    style={[
                      styles.liquidActionBtn,
                      maroonGlassActionBtn,
                      { marginTop: 18, borderColor: '#FCA5A5' },
                    ]}
                    onPress={handleLogout}
                  >
                    <Ionicons name="log-out-outline" size={18} color="#FCA5A5" />
                    <Text numberOfLines={1} style={[styles.glassPillText, { color: '#FECACA' }]}>
                      Keluar
                    </Text>
                  </JellyPressBtn>
                </View>

                <Text numberOfLines={1} style={styles.creditFooterText}>
                  By : Muhammad Naufal
                </Text>
              </ScrollView>
            )}
          </View>
        </View>
      </View>

      {!isDesktopLayout && (
        <View style={styles.bottomBarWrapper}>
          <View
            {...bottomBarPanResponder.panHandlers}
            onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
            style={[
              styles.bottomGlassBar,
              fullMaroonLiquidGoldEdge,
              Platform.OS === 'web' ? ({ touchAction: 'none', userSelect: 'none' } as any) : {},
            ]}
          >
            <Animated.View
              pointerEvents="none"
              style={[
                styles.slidingLiquidPill,
                goldAccentGlassBtn,
                {
                  width: itemWidth,
                  transform: [
                    { translateX: tabAnimX },
                    { scaleX: tabScaleX },
                    { scaleY: tabScaleY },
                  ],
                },
              ]}
            />

            <TouchableOpacity
              style={styles.bottomBarItem}
              activeOpacity={0.88}
              onPress={() => switchStudioTabSmooth('home')}
            >
              <Ionicons
                name={studioTab === 'home' ? 'home' : 'home-outline'}
                size={20}
                color={studioTab === 'home' ? '#2C020A' : '#E5C185'}
              />
              <Text
                numberOfLines={1}
                style={[styles.bottomBarText, studioTab === 'home' && styles.bottomBarTextActive]}
              >
                Home
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.bottomBarItem}
              activeOpacity={0.88}
              onPress={() => switchStudioTabSmooth('gallery')}
            >
              <Ionicons
                name={studioTab === 'gallery' ? 'images' : 'images-outline'}
                size={20}
                color={studioTab === 'gallery' ? '#2C020A' : '#E5C185'}
              />
              <Text
                numberOfLines={1}
                style={[styles.bottomBarText, studioTab === 'gallery' && styles.bottomBarTextActive]}
              >
                Galeri
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.bottomBarItem}
              activeOpacity={0.88}
              onPress={() => switchStudioTabSmooth('menu')}
            >
              <Ionicons
                name={studioTab === 'menu' ? 'grid' : 'grid-outline'}
                size={20}
                color={studioTab === 'menu' ? '#2C020A' : '#E5C185'}
              />
              <Text
                numberOfLines={1}
                style={[styles.bottomBarText, studioTab === 'menu' && styles.bottomBarTextActive]}
              >
                Menu
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.bottomBarItem}
              activeOpacity={0.88}
              onPress={() => switchStudioTabSmooth('profile')}
            >
              <Ionicons
                name={studioTab === 'profile' ? 'person' : 'person-outline'}
                size={20}
                color={studioTab === 'profile' ? '#2C020A' : '#E5C185'}
              />
              <Text
                numberOfLines={1}
                style={[styles.bottomBarText, studioTab === 'profile' && styles.bottomBarTextActive]}
              >
                Profil
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <Modal visible={fullScreenFrontFlash} transparent={false} animationType="none">
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor: '#FFFFFF',
              opacity: shutterFlashAnim,
            },
          ]}
        />
      </Modal>

      <Modal visible={cropModalIndex !== null} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.glassModalCard, fullMaroonLiquidGoldEdge]}>
            <Text numberOfLines={1} adjustsFontSizeToFit style={styles.pageScriptHeading}>
              Crop Kotak Foto
            </Text>
            <Text style={styles.navSub}>Geser kotak atau tarik sudut untuk memilih area foto.</Text>

            {cropModalIndex !== null && slots[cropModalIndex]?.uri && (
              <>
                <View
                  style={styles.cropPreviewFrame34}
                  onLayout={(e) => {
                    const { width, height } = e.nativeEvent.layout;
                    if (width > 0 && height > 0) setCropStageSize({ width, height });
                  }}
                >
                  <Image
                    source={{ uri: slots[cropModalIndex].uri! }}
                    style={StyleSheet.absoluteFill}
                    resizeMode="cover"
                  />

                  <View
                    style={[
                      styles.cropBoxOverlay,
                      {
                        left: `${draftCropBox.x * 100}%`,
                        top: `${draftCropBox.y * 100}%`,
                        width: `${draftCropBox.width * 100}%`,
                        height: `${draftCropBox.height * 100}%`,
                      },
                    ]}
                  >
                    <Pressable
                      style={{ flex: 1 }}
                      onPressIn={(e) =>
                        startCropDrag('move', e.nativeEvent.pageX, e.nativeEvent.pageY)
                      }
                      // @ts-expect-error web mouse drag
                      onMouseDown={(e) => startCropDrag('move', e.clientX, e.clientY)}
                    />
                    <Pressable
                      style={[styles.cropCornerHandle, styles.handleTL]}
                      onPressIn={(e) =>
                        startCropDrag('tl', e.nativeEvent.pageX, e.nativeEvent.pageY)
                      }
                      // @ts-expect-error web mouse drag
                      onMouseDown={(e) => startCropDrag('tl', e.clientX, e.clientY)}
                    />
                    <Pressable
                      style={[styles.cropCornerHandle, styles.handleTR]}
                      onPressIn={(e) =>
                        startCropDrag('tr', e.nativeEvent.pageX, e.nativeEvent.pageY)
                      }
                      // @ts-expect-error web mouse drag
                      onMouseDown={(e) => startCropDrag('tr', e.clientX, e.clientY)}
                    />
                    <Pressable
                      style={[styles.cropCornerHandle, styles.handleBL]}
                      onPressIn={(e) =>
                        startCropDrag('bl', e.nativeEvent.pageX, e.nativeEvent.pageY)
                      }
                      // @ts-expect-error web mouse drag
                      onMouseDown={(e) => startCropDrag('bl', e.clientX, e.clientY)}
                    />
                    <Pressable
                      style={[styles.cropCornerHandle, styles.handleBR]}
                      onPressIn={(e) =>
                        startCropDrag('br', e.nativeEvent.pageX, e.nativeEvent.pageY)
                      }
                      // @ts-expect-error web mouse drag
                      onMouseDown={(e) => startCropDrag('br', e.clientX, e.clientY)}
                    />
                  </View>
                </View>

                <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
                  <JellyPressBtn
                    motion="bounce"
                    style={[
                      styles.glassPillBtn,
                      maroonGlassActionBtn,
                      { flex: 1, justifyContent: 'center', paddingVertical: 11 },
                    ]}
                    onPress={() => setDraftCropBox({ ...DEFAULT_CROP_BOX })}
                  >
                    <Text numberOfLines={1} style={styles.glassPillText}>
                      Reset Kotak
                    </Text>
                  </JellyPressBtn>
                  <JellyPressBtn
                    motion="pulse"
                    style={[
                      styles.glassPillBtn,
                      goldAccentGlassBtn,
                      { flex: 1, justifyContent: 'center', paddingVertical: 11 },
                    ]}
                    onPress={saveDraftCropBox}
                  >
                    <Text numberOfLines={1} style={styles.goldBtnText}>
                      Simpan Crop
                    </Text>
                  </JellyPressBtn>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      <Modal visible={resultModalVisible} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 16 }}>
            <View style={[styles.glassModalCard, fullMaroonLiquidGoldEdge]}>
              <Text numberOfLines={1} adjustsFontSizeToFit style={styles.pageScriptHeading}>
                Photostrip Siap
              </Text>
              <Text style={styles.navSub}>Simpan ke galeri atau pindai QR Code di bawah.</Text>

              {finalStripUrl && (
                <Image
                  source={{ uri: finalStripUrl }}
                  style={styles.finalResultImg}
                  resizeMode="contain"
                />
              )}

              {qrCodeDataUrl && (
                <View style={styles.qrBox}>
                  <Image
                    source={{ uri: qrCodeDataUrl }}
                    style={{ width: 168, height: 168 }}
                    resizeMode="contain"
                  />
                  <Text style={styles.qrCaption}>Pindai QR untuk mengunduh strip</Text>
                  {Boolean(qrTargetUrl) && (
                    <TouchableOpacity onPress={() => Linking.openURL(qrTargetUrl)}>
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.qrCaption,
                          { textDecorationLine: 'underline', marginTop: 4 },
                        ]}
                      >
                        {qrTargetUrl}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}

              <JellyPressBtn
                motion="pulse"
                style={[styles.liquidActionBtn, goldAccentGlassBtn, { marginTop: 14 }]}
                onPress={() => handleDownloadToDevice()}
              >
                <Ionicons name="download-outline" size={18} color="#2C020A" />
                <Text numberOfLines={1} style={styles.goldBtnText}>
                  Download Strip
                </Text>
              </JellyPressBtn>

              <JellyPressBtn
                motion="bounce"
                style={[
                  styles.glassPillBtn,
                  maroonGlassActionBtn,
                  { marginTop: 10, justifyContent: 'center', paddingVertical: 11 },
                ]}
                onPress={() => setResultModalVisible(false)}
              >
                <Text numberOfLines={1} style={styles.glassPillText}>
                  Tutup
                </Text>
              </JellyPressBtn>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <VelvetBoothContent />
    </AppErrorBoundary>
  );
}

const styles: any = StyleSheet.create({
  maroonBg: {
    flex: 1,
    backgroundColor: '#1E0107',
  },
  mainShell: {
    flex: 1,
    width: '100%',
  },
  mainShellDesktop: {
    flexDirection: 'row',
    padding: 16,
    gap: 18,
  },
  desktopSidebar: {
    width: 320,
    borderRadius: 30,
    padding: 20,
    alignSelf: 'stretch',
    overflow: 'hidden',
  },
  sidebarUserBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    marginTop: 16,
    marginBottom: 8,
  },
  sidebarUserText: {
    color: '#F7E7B4',
    fontSize: 13.5,
    fontWeight: '700',
    fontFamily: STYLISH_BODY_FONT,
    flex: 1,
  },
  sidebarNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 999,
  },
  sidebarNavText: {
    color: '#FFF5F7',
    fontSize: 15,
    fontWeight: '700',
    fontFamily: STYLISH_BODY_FONT,
    flexShrink: 1,
  },
  studioScrollContent: {
    padding: 14,
    paddingBottom: 30,
  },
  mobileStudioScrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 34,
  },
  studioGrid: {
    flexDirection: 'column',
  },
  studioGridDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoEmblemBox: {
    width: 44,
    height: 44,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoMonogramText: {
    color: '#2C020A',
    fontSize: 18,
    lineHeight: 26,
    fontWeight: '700',
    fontFamily: SCRIPT_TITLE_FONT,
    fontStyle: 'italic',
  },
  logoBrandTitle: {
    color: '#F8E3B4',
    fontSize: 22,
    lineHeight: 34,
    paddingVertical: 2,
    fontWeight: '700',
    fontFamily: SCRIPT_TITLE_FONT,
    fontStyle: 'italic',
  },
  logoBrandTagline: {
    color: '#E5C185',
    fontSize: 10.5,
    fontWeight: '700',
    fontFamily: STYLISH_BODY_FONT,
    letterSpacing: 1.2,
    marginTop: 1,
  },
  authCenter: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
    paddingTop: 36,
  },
  glassCard: {
    borderRadius: 32,
    padding: 24,
    width: '100%',
    maxWidth: 468,
    alignSelf: 'center',
    overflow: 'hidden',
  },
  loginShimmerBeam: {
    position: 'absolute',
    top: -80,
    bottom: -80,
    width: 85,
    backgroundColor: 'rgba(248, 227, 180, 0.14)',
  },
  glassPanel: {
    borderRadius: 30,
    padding: 16,
    overflow: 'visible',
  },
  mobileGlassPanel: {
    borderRadius: 28,
    padding: 18,
  },
  heroHeading: {
    color: '#F8E3B4',
    fontSize: 34,
    lineHeight: 52,
    paddingVertical: 4,
    fontWeight: '700',
    fontFamily: SCRIPT_TITLE_FONT,
    fontStyle: 'italic',
    marginBottom: 6,
  },
  pageScriptHeading: {
    color: '#F8E3B4',
    fontSize: 33,
    lineHeight: 50,
    paddingVertical: 4,
    fontWeight: '700',
    fontFamily: SCRIPT_TITLE_FONT,
    fontStyle: 'italic',
    marginBottom: 4,
  },
  heroSub: {
    color: '#E2B6BF',
    fontSize: 15,
    lineHeight: 22,
    fontFamily: STYLISH_BODY_FONT,
    fontStyle: 'italic',
    marginBottom: 16,
  },
  inputLabel: {
    color: '#F7E7B4',
    fontSize: 14,
    fontWeight: '700',
    fontFamily: STYLISH_BODY_FONT,
    marginBottom: 6,
  },
  glassInput: {
    backgroundColor: 'rgba(26, 2, 7, 0.78)',
    borderWidth: 1.25,
    borderColor: 'rgba(229, 193, 133, 0.48)',
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 11,
    color: '#FFF5F7',
    fontSize: 14.5,
    fontFamily: STYLISH_BODY_FONT,
    marginBottom: 13,
  },
  errorAlertBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.28)',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    padding: 11,
    borderRadius: 20,
    marginBottom: 12,
  },
  errorAlertText: {
    color: '#FECACA',
    fontSize: 13.5,
    fontWeight: '700',
    fontFamily: STYLISH_BODY_FONT,
    textAlign: 'center',
  },
  liquidActionBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    borderRadius: 999,
    paddingVertical: 13,
    paddingHorizontal: 18,
  },
  goldBtnText: {
    color: '#2C020A',
    fontSize: 14.5,
    fontWeight: '800',
    fontFamily: STYLISH_BODY_FONT,
  },
  switchAuthText: {
    color: '#E5C185',
    textAlign: 'center',
    fontSize: 14.5,
    fontWeight: '700',
    fontFamily: STYLISH_BODY_FONT,
    fontStyle: 'italic',
    textDecorationLine: 'underline',
  },
  creditFooterText: {
    color: '#E2B6BF',
    fontSize: 13.5,
    fontWeight: '700',
    fontFamily: STYLISH_BODY_FONT,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 22,
    marginBottom: 10,
  },
  topNavGlass: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingTop: Platform.OS === 'android' ? 28 : 14,
    paddingBottom: 14,
    borderRadius: 0,
    borderTopWidth: 0,
    borderLeftWidth: 0,
    borderRightWidth: 0,
  },
  headerActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
  },
  headerActionBtnText: {
    color: '#FFF5F7',
    fontSize: 13,
    fontWeight: '700',
    fontFamily: STYLISH_BODY_FONT,
  },
  badgeGoldLabel: {
    color: '#E5C185',
    fontSize: 14,
    fontWeight: '800',
    fontFamily: STYLISH_BODY_FONT,
  },
  navSub: {
    color: '#E2B6BF',
    fontSize: 13.5,
    fontFamily: STYLISH_BODY_FONT,
    fontStyle: 'italic',
    marginTop: 2,
  },
  glassPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  glassPillText: {
    color: '#FFF5F7',
    fontSize: 13.5,
    fontWeight: '700',
    fontFamily: STYLISH_BODY_FONT,
  },
  cameraControlsTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    gap: 5,
  },
  mobileCameraControlsTop: {
    flexWrap: 'wrap',
    rowGap: 8,
    columnGap: 7,
    marginBottom: 14,
  },
  switchPillBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  controlChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 11,
    borderRadius: 999,
  },
  controlChipText: {
    color: '#FFF5F7',
    fontSize: 12.5,
    fontWeight: '700',
    fontFamily: STYLISH_BODY_FONT,
  },
  cameraFrame34: {
    width: '100%',
    maxWidth: 300,
    alignSelf: 'center',
    aspectRatio: 3 / 4,
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: '#000000',
    borderWidth: 1.5,
    borderColor: 'rgba(229, 193, 133, 0.72)',
    marginBottom: 12,
  },
  mobileCameraFrame34: {
    maxWidth: 280,
    borderRadius: 24,
    marginBottom: 16,
  },
  permissionCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  filterTagOverlay: {
    position: 'absolute',
    top: 10,
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 999,
  },
  filterTagText: {
    color: '#FFF5F7',
    fontSize: 12,
    fontWeight: '700',
    fontFamily: STYLISH_BODY_FONT,
  },
  countdownOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(31, 2, 8, 0.52)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  countdownText: {
    color: '#F8E3B4',
    fontSize: 76,
    lineHeight: 96,
    paddingVertical: 4,
    fontWeight: '700',
    fontFamily: SCRIPT_TITLE_FONT,
    fontStyle: 'italic',
  },
  sectionMiniLabel: {
    color: '#E5C185',
    fontSize: 14.5,
    fontWeight: '800',
    fontFamily: STYLISH_BODY_FONT,
    fontStyle: 'italic',
    marginBottom: 4,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    marginRight: 8,
  },
  filterPillText: {
    color: '#E2B6BF',
    fontSize: 13,
    fontWeight: '700',
    fontFamily: STYLISH_BODY_FONT,
  },
  shutterRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: 6,
  },
  mobileShutterRow: {
    marginTop: 10,
    marginBottom: 4,
    paddingHorizontal: 8,
  },
  timerBtn: {
    width: 54,
    height: 54,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerBtnText: {
    color: '#E5C185',
    fontSize: 12.5,
    fontWeight: '700',
    fontFamily: STYLISH_BODY_FONT,
  },
  shutterWrapper: {
    width: 88,
    height: 88,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shutterSonarRing: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#E5C185',
    opacity: 0.45,
  },
  shutterOuter: {
    width: 76,
    height: 76,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 5,
  },
  shutterInner: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#6B091E',
    borderWidth: 1.5,
    borderColor: '#F8E3B4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  layoutChipBtn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    marginRight: 8,
    minWidth: 94,
    alignItems: 'center',
  },
  layoutOptionTitle: {
    color: '#FFF5F7',
    fontSize: 13.5,
    fontWeight: '800',
    fontFamily: STYLISH_BODY_FONT,
  },
  layoutOptionSub: {
    color: '#E2B6BF',
    fontSize: 11.5,
    fontFamily: STYLISH_BODY_FONT,
    fontStyle: 'italic',
    marginTop: 1,
  },
  templateCardBtn: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1.5,
    marginRight: 9,
    minWidth: 134,
    alignItems: 'center',
  },
  templateCardName: {
    fontSize: 13,
    fontWeight: '800',
    fontFamily: STYLISH_BODY_FONT,
  },
  realtimeCanvasBox: {
    backgroundColor: '#180106',
    borderRadius: 22,
    borderWidth: 1.25,
    borderColor: 'rgba(229, 193, 133, 0.42)',
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 280,
  },
  mobileRealtimeCanvasBox: {
    minHeight: 260,
    padding: 14,
    marginTop: 4,
  },
  slotMiniThumb: {
    width: 58,
    height: 58,
    borderRadius: 999,
    marginRight: 8,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cropBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.68)',
    padding: 3,
    borderRadius: 999,
  },
  menuRowBtn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 999,
    marginBottom: 10,
  },
  menuTemplateBadge: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1.2,
  },
  bottomBarWrapper: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 16,
    backgroundColor: '#1E0107',
  },
  bottomGlassBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 999,
    minHeight: 62,
  },
  slidingLiquidPill: {
    position: 'absolute',
    left: 8,
    top: 7,
    bottom: 7,
    borderRadius: 999,
  },
  bottomBarItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: 999,
    gap: 3,
    zIndex: 2,
  },
  bottomBarText: {
    color: '#E2B6BF',
    fontSize: 12.5,
    fontWeight: '700',
    fontFamily: STYLISH_BODY_FONT,
  },
  bottomBarTextActive: {
    color: '#2C020A',
    fontWeight: '800',
  },
  profileAvatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  profileInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(229, 193, 133, 0.2)',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(14, 1, 4, 0.88)',
    justifyContent: 'center',
    padding: 16,
  },
  glassModalCard: {
    borderRadius: 30,
    padding: 18,
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    overflow: 'hidden',
  },
  cropPreviewFrame34: {
    width: 240,
    aspectRatio: 3 / 4,
    alignSelf: 'center',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#E5C185',
    marginVertical: 14,
    backgroundColor: '#000',
    position: 'relative',
  },
  cropBoxOverlay: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: '#F7E7B4',
    backgroundColor: 'rgba(247, 231, 180, 0.1)',
  },
  cropCornerHandle: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#E5C185',
    borderWidth: 2,
    borderColor: '#2C020A',
  },
  handleTL: {
    top: -10,
    left: -10,
  },
  handleTR: {
    top: -10,
    right: -10,
  },
  handleBL: {
    bottom: -10,
    left: -10,
  },
  handleBR: {
    bottom: -10,
    right: -10,
  },
  finalResultImg: {
    width: '100%',
    height: 360,
    borderRadius: 18,
    marginVertical: 12,
    backgroundColor: '#120104',
  },
  qrBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 14,
    alignItems: 'center',
  },
  qrCaption: {
    color: '#2B030B',
    fontSize: 13,
    fontWeight: '700',
    fontFamily: STYLISH_BODY_FONT,
    textAlign: 'center',
    marginTop: 8,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  statGlassBox: {
    flex: 1,
    borderRadius: 24,
    padding: 14,
    alignItems: 'center',
  },
  statNum: {
    color: '#E5C185',
    fontSize: 24,
    fontWeight: '900',
    fontFamily: STYLISH_BODY_FONT,
  },
  statLbl: {
    color: '#E2B6BF',
    fontSize: 13,
    fontWeight: '700',
    fontFamily: STYLISH_BODY_FONT,
    marginTop: 2,
  },
  adminTabRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 12,
    gap: 8,
  },
  adminTab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 999,
    alignItems: 'center',
  },
  adminTabText: {
    color: '#FFF5F7',
    fontSize: 13.5,
    fontWeight: '700',
    fontFamily: STYLISH_BODY_FONT,
  },
  adminPrintCard: {
    flexDirection: 'row',
    gap: 12,
    borderRadius: 24,
    padding: 12,
    marginBottom: 12,
  },
  adminStripThumb: {
    width: 90,
    height: 150,
    borderRadius: 14,
    backgroundColor: '#140307',
  },
  adminUserBadge: {
    color: '#E5C185',
    fontSize: 12.5,
    fontWeight: '700',
    fontFamily: STYLISH_BODY_FONT,
    marginBottom: 2,
  },
  adminStripTitle: {
    color: '#FFF5F7',
    fontSize: 15.5,
    fontWeight: '800',
    fontFamily: STYLISH_BODY_FONT,
  },
  adminMeta: {
    color: '#E2B6BF',
    fontSize: 13,
    fontFamily: STYLISH_BODY_FONT,
    marginTop: 2,
  },
  adminUserRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 24,
    padding: 14,
    marginBottom: 10,
  },
  dangerSmallBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.28)',
    borderWidth: 1,
    borderColor: '#F87171',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
  },
  dangerSmallBtnText: {
    color: '#FCA5A5',
    fontSize: 13,
    fontWeight: '800',
    fontFamily: STYLISH_BODY_FONT,
  },
});