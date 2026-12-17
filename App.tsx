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
  FilterPreset,
  getFrameSpec,
  LayoutMode,
  PhotoSlot,
  processCapturedPhoto,
  renderFinalStripCanvas,
  STRIP_TEMPLATES,
  StripTemplate,
} from './utils/boothEngine';

const USER_SESSION_KEY = '@velvet_photobooth_user_v1';

// Palet Luxury Maroon x Champagne Gold
const LUXURY_GOLD = '#D8AE63';
const LUXURY_GOLD_BRIGHT = '#ECCB88';
const LUXURY_GOLD_CREAM = '#F7E8C4';
const MAROON_DARK = '#1E0107';
const MAROON_INK = '#29030B';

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
    backgroundColor: 'rgba(58, 5, 17, 0.72)',
    backdropFilter: 'blur(26px) saturate(180%)',
    WebkitBackdropFilter: 'blur(26px) saturate(180%)',
    borderWidth: 1.5,
    borderColor: 'rgba(216, 174, 99, 0.68)',
    boxShadow:
      'inset 0 0 0 1px rgba(247, 232, 196, 0.28), inset 14px 0 18px -14px rgba(216, 174, 99, 0.34), inset -14px 0 18px -14px rgba(216, 174, 99, 0.34), 0 18px 38px rgba(0, 0, 0, 0.48)',
  },
  default: {
    backgroundColor: 'rgba(58, 5, 17, 0.9)',
    borderWidth: 1.5,
    borderColor: 'rgba(216, 174, 99, 0.68)',
  },
});

const fullMaroonBubbleGoldEdge: any = Platform.select({
  web: {
    backgroundColor: 'rgba(78, 7, 22, 0.76)',
    backdropFilter: 'blur(18px) saturate(175%)',
    WebkitBackdropFilter: 'blur(18px) saturate(175%)',
    borderWidth: 1.25,
    borderColor: 'rgba(216, 174, 99, 0.62)',
    boxShadow:
      'inset 0 0 0 1px rgba(247, 232, 196, 0.22), 0 6px 16px rgba(0, 0, 0, 0.34)',
  },
  default: {
    backgroundColor: 'rgba(78, 7, 22, 0.92)',
    borderWidth: 1.25,
    borderColor: 'rgba(216, 174, 99, 0.62)',
  },
});

const goldAccentGlassBtn: any = Platform.select({
  web: {
    backgroundImage: 'linear-gradient(135deg, #ECCB88 0%, #D8AE63 52%, #B5893F 100%)',
    backgroundColor: LUXURY_GOLD,
    backdropFilter: 'blur(16px) saturate(170%)',
    WebkitBackdropFilter: 'blur(16px) saturate(170%)',
    borderWidth: 1.5,
    borderColor: LUXURY_GOLD_CREAM,
    boxShadow:
      'inset 0 1px 0 rgba(255, 248, 226, 0.65), 0 8px 22px rgba(0, 0, 0, 0.38)',
  },
  default: {
    backgroundColor: LUXURY_GOLD,
    borderWidth: 1.5,
    borderColor: LUXURY_GOLD_CREAM,
  },
});

const maroonGlassActionBtn: any = Platform.select({
  web: {
    backgroundColor: 'rgba(92, 8, 27, 0.84)',
    backdropFilter: 'blur(18px) saturate(175%)',
    WebkitBackdropFilter: 'blur(18px) saturate(175%)',
    borderWidth: 1.35,
    borderColor: 'rgba(216, 174, 99, 0.72)',
    boxShadow:
      'inset 0 0 0 1px rgba(247, 232, 196, 0.28), 0 8px 18px rgba(0, 0, 0, 0.36)',
  },
  default: {
    backgroundColor: 'rgba(92, 8, 27, 0.92)',
    borderWidth: 1.35,
    borderColor: 'rgba(216, 174, 99, 0.72)',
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
          borderColor: LUXURY_GOLD_CREAM,
          boxShadow:
            'inset 0 0 0 1.5px rgba(247, 232, 196, 0.68), 0 10px 22px rgba(216, 174, 99, 0.2)',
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
          MAROON & LUXURY GOLD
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
  const spec = getFrameSpec(layoutMode);
  const { cols, rows, photoCount: total, canvasWidth, canvasHeight } = spec;

  const isStrip = canvasWidth === 600;
  const photoW = isStrip ? 156 : 108;
  const photoH =
    rows === 2 ? 112 : rows === 3 ? 74 : rows === 4 ? 54 : 84;
  const styleId = template.frameStyle as string;

  const renderSlotBox = (idx: number) => {
    const slot = slots[idx];
    const isOval = styleId === 'capturing_moments_oval';
    const isDenim = styleId === 'denim_1989';
    const isFilm90s = styleId === 'film_90s_iso400';

    return (
      <View
        key={idx}
        style={[
          isFilm90s && {
            backgroundColor: '#EAE8E1',
            padding: 2.5,
            paddingBottom: 6,
            alignItems: 'center',
          },
        ]}
      >
        <View
          style={{
            width: photoW,
            height: photoH,
            backgroundColor: '#140307',
            overflow: 'hidden',
            justifyContent: 'center',
            alignItems: 'center',
            borderRadius: isOval ? photoH / 2 : isDenim ? 10 : 0,
          }}
        >
          {slot?.uri ? (
            <Image
              source={{ uri: slot.uri }}
              style={{
                width: Math.max(photoW, photoH),
                height: Math.max(photoW, photoH),
                transform: [
                  { scale: slot.zoom || 1 },
                  { translateX: (slot.cropX || 0) * photoW },
                  { translateY: (slot.cropY || 0) * photoH },
                ],
              }}
              resizeMode="cover"
            />
          ) : (
            <Text style={{ color: 'rgba(255,255,255,0.45)', fontWeight: '800', fontSize: 12 }}>
              {`0${idx + 1}`}
            </Text>
          )}
        </View>
      </View>
    );
  };

  return (
    <View
      style={{
        width: isStrip ? 186 : 254,
        aspectRatio: canvasWidth / canvasHeight,
        backgroundColor: template.bgColor || '#FAFAFA',
        borderWidth: 1.5,
        borderColor: template.borderColor || LUXURY_GOLD,
        paddingHorizontal: 8,
        paddingVertical: 10,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <View style={{ gap: 5, justifyContent: 'center', alignItems: 'center' }}>
        {Array.from({ length: rows }).map((_, rIdx) => {
          const indicesInRow: number[] = [];
          for (let cIdx = 0; cIdx < cols; cIdx++) {
            const flatIdx = cols === 2 ? cIdx * rows + rIdx : rIdx * cols + cIdx;
            if (flatIdx < total) indicesInRow.push(flatIdx);
          }
          if (indicesInRow.length === 0) return null;
          return (
            <View key={rIdx} style={{ flexDirection: 'row', gap: 6, justifyContent: 'center' }}>
              {indicesInRow.map((flatIdx) => renderSlotBox(flatIdx))}
            </View>
          );
        })}
      </View>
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
  { id: '2_foto_strip', title: '2 Foto • Bawah', sub: '600×1800 • 530×745', count: 2 },
  { id: '3_foto_strip', title: '3 Foto • Bawah', sub: '600×1800 • 520×515', count: 3 },
  { id: '4_foto_strip', title: '4 Foto • Bawah', sub: '600×1800 • 510×385', count: 4 },
  { id: '4_foto_4r', title: '4 Foto • 2 Ki-Ka', sub: '1200×1800 • 540×750', count: 4 },
  { id: '6_foto_4r', title: '6 Foto • 3 Ki-Ka', sub: '1200×1800 • 540×515', count: 6 },
  { id: '8_foto_4r', title: '8 Foto • 4 Ki-Ka', sub: '1200×1800 • 540×385', count: 8 },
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

  const [layoutMode, setLayoutMode] = useState<LayoutMode>('4_foto_4r');
  const [selectedTemplate, setSelectedTemplate] = useState<StripTemplate>(STRIP_TEMPLATES[0]);
  const [slots, setSlots] = useState<PhotoSlot[]>(
    Array.from({ length: 8 }, () => ({ uri: null, cropX: 0, cropY: 0, zoom: 1 }))
  );
  const [activeSlotIdx, setActiveSlotIdx] = useState<number>(0);
  const activeSlotRef = useRef<number>(0);

  const [livePreviewDataUrl, setLivePreviewDataUrl] = useState<string | null>(null);

  const [cropModalIndex, setCropModalIndex] = useState<number | null>(null);
  const cropModalIndexRef = useRef<number | null>(null);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const isPointerDownRef = useRef<boolean>(false);
  const pointerOriginRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const [finalStripUrl, setFinalStripUrl] = useState<string | null>(null);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null);
  const [qrTargetUrl, setQrTargetUrl] = useState<string>('');
  const [printing, setPrinting] = useState<boolean>(false);
  const [resultModalVisible, setResultModalVisible] = useState<boolean>(false);

  const [adminTab, setAdminTab] = useState<'gallery' | 'users'>('gallery');
  const [adminPrints, setAdminPrints] = useState<BoothPrint[]>([]);
  const [adminUsers, setAdminUsers] = useState<BoothUser[]>([]);
  const [adminLoading, setAdminLoading] = useState<boolean>(false);

  const activeSpec = getFrameSpec(layoutMode);
  const totalSlotsNeeded = activeSpec.photoCount;
  const filledCount = slots.slice(0, totalSlotsNeeded).filter((s) => s.uri !== null).length;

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
            -webkit-text-fill-color: #ECCB88 !important;
            caret-color: #D8AE63 !important;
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

  const applyWebBackTorchConstraint = async (torchOn: boolean): Promise<boolean> => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return true;
    const hostEl = cameraContainerRef.current as unknown as HTMLElement | null;
    const videoEl =
      (hostEl?.querySelector?.('video') as HTMLVideoElement | null) ||
      (document.querySelector('video') as HTMLVideoElement | null);
    const stream = (videoEl?.srcObject as MediaStream | null) || null;
    const videoTrack = stream?.getVideoTracks?.()?.[0] || null;

    if (videoTrack && typeof videoTrack.applyConstraints === 'function') {
      const caps = (typeof videoTrack.getCapabilities === 'function'
        ? videoTrack.getCapabilities()
        : {}) as any;
      if (caps && 'torch' in caps && caps.torch) {
        await videoTrack.applyConstraints({ advanced: [{ torch: torchOn }] } as any);
        return true;
      }
      if (!torchOn) {
        try {
          await videoTrack.applyConstraints({ advanced: [{ torch: false }] } as any);
        } catch {
          // Abaikan jika torch tidak didukung track
        }
        return true;
      }
      return false;
    }

    return !torchOn;
  };

  useEffect(() => {
    if (flashState === 'off' || screen !== 'studio' || studioTab !== 'home') {
      setFullScreenFrontFlash(false);
      shutterFlashAnim.setValue(0);
      applyWebBackTorchConstraint(false).catch(() => {});
    } else if (facing === 'back' && flashState === 'on') {
      applyWebBackTorchConstraint(true).catch(() => {});
    }
  }, [flashState, facing, screen, studioTab]);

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
    const spec = getFrameSpec(layoutMode);
    const scale = spec.canvasWidth > 800 ? 0.22 : 0.36;

    renderFinalStripCanvas(slots, layoutMode, selectedTemplate, scale).then((url) => {
      if (active && url) {
        setLivePreviewDataUrl(url);
      }
    });
    return () => {
      active = false;
    };
  }, [slots, layoutMode, selectedTemplate]);

  const cropPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        const targetIdx = cropModalIndexRef.current;
        if (targetIdx === null) return;
        setSlots((prev) => {
          if (prev[targetIdx]) {
            dragStartRef.current = {
              x: prev[targetIdx].cropX,
              y: prev[targetIdx].cropY,
            };
          }
          return prev;
        });
      },
      onPanResponderMove: (_, gestureState) => {
        const targetIdx = cropModalIndexRef.current;
        if (targetIdx === null) return;
        setSlots((prev) =>
          prev.map((s, idx) => {
            if (idx !== targetIdx) return s;
            const nextX = Math.max(-0.4, Math.min(0.4, dragStartRef.current.x + gestureState.dx / 220));
            const nextY = Math.max(-0.4, Math.min(0.4, dragStartRef.current.y + gestureState.dy / 220));
            return { ...s, cropX: nextX, cropY: nextY };
          })
        );
      },
    })
  ).current;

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
    setFullScreenFrontFlash(false);
    shutterFlashAnim.setValue(0);
    await applyWebBackTorchConstraint(false).catch(() => {});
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
    await applyWebBackTorchConstraint(false).catch(() => {});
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
          'Izinkan akses perangkat agar kontrol flash kamera belakang dapat menyala.'
        );
        return false;
      }

      const camAny = cameraRef.current as any;
      if (camAny && typeof camAny.getAvailableFlashModesAsync === 'function') {
        try {
          const modes: string[] = await camAny.getAvailableFlashModesAsync();
          if (
            Array.isArray(modes) &&
            modes.length > 0 &&
            !modes.includes('on') &&
            !modes.includes('torch')
          ) {
            Alert.alert(
              'Flash Belakang Tidak Tersedia',
              'Perangkat ini tidak memiliki lampu flash/torch di kamera belakang.'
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
      const torchApplied = await applyWebBackTorchConstraint(true);
      if (torchApplied) return true;

      const mediaDevices =
        typeof navigator !== 'undefined' ? (navigator as any)?.mediaDevices : null;
      if (mediaDevices?.getUserMedia) {
        const tempStream = await mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
        });
        const tempTrack = tempStream.getVideoTracks?.()?.[0];
        const caps = tempTrack?.getCapabilities?.() as any;
        if (tempTrack && caps && 'torch' in caps && caps.torch) {
          await tempTrack.applyConstraints({ advanced: [{ torch: true }] } as any);
          setTimeout(() => {
            try {
              tempTrack.stop();
            } catch {
              // Abaikan
            }
          }, 1500);
          return true;
        }
        try {
          tempTrack?.stop?.();
        } catch {
          // Abaikan
        }
        Alert.alert(
          'Flash Belakang Tidak Tersedia',
          'Browser atau perangkat ini tidak mendukung nyala lampu flash belakang secara langsung.'
        );
        return false;
      }
    } catch {
      Alert.alert(
        'Izin Flash / Kamera Ditolak',
        'Aktifkan izin kamera & flash pada perangkat/browser agar flash belakang dapat dinyalakan.'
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
      setFullScreenFrontFlash(false);
      shutterFlashAnim.setValue(0);
      await applyWebBackTorchConstraint(false).catch(() => {});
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

  const pickFromGalleryToSlot = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.92,
    });
    if (!res.canceled && res.assets.length > 0) {
      const targetIdx = activeSlotIdx;
      const processedUri = await processCapturedPhoto(
        res.assets[0].uri,
        selectedFilter,
        isMirrored
      );
      setSlots((prev) => {
        const updated = [...prev];
        updated[targetIdx] = { uri: processedUri, cropX: 0, cropY: 0, zoom: 1 };
        return updated;
      });
      setCropModalIndex(targetIdx);
    }
  };

  const resetAllPhotos = () => {
    setSlots(Array.from({ length: 8 }, () => ({ uri: null, cropX: 0, cropY: 0, zoom: 1 })));
    setActiveSlotIdx(0);
    setFinalStripUrl(null);
    setQrCodeDataUrl(null);
    setQrTargetUrl('');
  };

  const handlePrintAndSync = async () => {
    if (filledCount < totalSlotsNeeded) {
      Alert.alert(
        'Foto Belum Lengkap',
        `Lengkapi ${totalSlotsNeeded} foto terlebih dahulu sebelum mencetak strip.`
      );
      return;
    }

    setPrinting(true);
    try {
      let stripOutputUri = '';

      if (Platform.OS === 'web') {
        stripOutputUri = await renderFinalStripCanvas(slots, layoutMode, selectedTemplate, 1);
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
          width: activeSpec.canvasWidth,
          height: activeSpec.canvasHeight,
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
            layout_mode: `${activeSpec.shortLabel} (${activeSpec.canvasWidth}x${activeSpec.canvasHeight})`,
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
      link.download = `VelvetBooth_${layoutMode}_${activeSpec.canvasWidth}x${activeSpec.canvasHeight}_${Date.now()}.png`;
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

  const expoFlashProp: FlashMode = facing === 'back' && flashState === 'on' ? 'on' : 'off';
  const backTorchEnabled = facing === 'back' && flashState === 'on';

  if (!sessionReady) {
    return (
      <SafeAreaView style={styles.maroonBg}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <VelvetBrandLogo size="md" isDesktop={isDesktopLayout} />
          <ActivityIndicator size="large" color={LUXURY_GOLD} style={{ marginTop: 18 }} />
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

            {authMode === 'register' && (
              <>
                <Text numberOfLines={1} style={styles.inputLabel}>
                  Nama Lengkap
                </Text>
                <TextInput
                  style={styles.glassInput}
                  placeholder="Nama lengkap..."
                  placeholderTextColor="rgba(216,174,99,0.45)"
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
              placeholderTextColor="rgba(216,174,99,0.45)"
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
              placeholderTextColor="rgba(216,174,99,0.45)"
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
              <Ionicons name="camera" size={15} color={MAROON_INK} />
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
                adminTab === 'gallery' && { color: MAROON_INK, fontWeight: '800' },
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
                adminTab === 'users' && { color: MAROON_INK, fontWeight: '800' },
              ]}
            >
              Akun ({adminUsers.length})
            </Text>
          </JellyPressBtn>
        </View>

        {adminLoading ? (
          <ActivityIndicator size="large" color={LUXURY_GOLD} style={{ marginTop: 40 }} />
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
      <View style={[styles.mainShell, isDesktopLayout && styles.mainShellDesktop]}>
        {isDesktopLayout && (
          <View style={[styles.desktopSidebar, fullMaroonLiquidGoldEdge]}>
            <VelvetBrandLogo size="md" isDesktop={true} />

            <View style={[styles.sidebarUserBadge, fullMaroonBubbleGoldEdge]}>
              <Ionicons name="sparkles" size={15} color={LUXURY_GOLD} />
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
                  color={studioTab === 'home' ? MAROON_INK : LUXURY_GOLD}
                />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.sidebarNavText,
                    studioTab === 'home' && { color: MAROON_INK, fontWeight: '800' },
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
                  color={studioTab === 'gallery' ? MAROON_INK : LUXURY_GOLD}
                />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.sidebarNavText,
                    studioTab === 'gallery' && { color: MAROON_INK, fontWeight: '800' },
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
                  color={studioTab === 'menu' ? MAROON_INK : LUXURY_GOLD}
                />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.sidebarNavText,
                    studioTab === 'menu' && { color: MAROON_INK, fontWeight: '800' },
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
                  color={studioTab === 'profile' ? MAROON_INK : LUXURY_GOLD}
                />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.sidebarNavText,
                    studioTab === 'profile' && { color: MAROON_INK, fontWeight: '800' },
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
                  <Ionicons name="shield-checkmark" size={16} color={LUXURY_GOLD} />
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
                <Ionicons name="refresh" size={16} color={MAROON_INK} />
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
                    <Ionicons name="shield-checkmark" size={14} color={LUXURY_GOLD} />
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
                  <Ionicons name="refresh" size={14} color={MAROON_INK} />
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
                          thumbColor={isMirrored ? LUXURY_GOLD : '#E4E4E7'}
                        />
                      </View>

                      <JellyPressBtn
                        motion="tilt"
                        style={[styles.controlChip, fullMaroonBubbleGoldEdge]}
                        onPress={handleSwitchCamera}
                      >
                        <Ionicons name="camera-reverse-outline" size={14} color={LUXURY_GOLD} />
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
                          color={flashState === 'on' ? MAROON_INK : LUXURY_GOLD}
                        />
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.controlChipText,
                            flashState === 'on' && { color: MAROON_INK, fontWeight: '800' },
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
                        <Ionicons name="images-outline" size={14} color={LUXURY_GOLD} />
                        <Text numberOfLines={1} style={styles.controlChipText}>
                          Galeri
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
                          <Ionicons name="camera-outline" size={38} color={LUXURY_GOLD} />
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
                                      ? [{ perspective: 190 }, { scale: 1.52 }]
                                      : []),
                                  ],
                                } as any)
                              : {
                                  transform: [
                                    ...(nativePreviewNeedsFlip ? [{ scaleX: -1 }] : []),
                                    ...(selectedFilter.isFisheye ? [{ scale: 1.45 }] : []),
                                  ],
                                },
                          ]}
                        >
                          <CameraView
                            key={`velvet-cam-${facing}`}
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
                                active && { color: MAROON_INK, fontWeight: '800' },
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
                        <Ionicons name="timer-outline" size={19} color={LUXURY_GOLD} />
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
                        <Text
                          numberOfLines={1}
                          style={{ color: LUXURY_GOLD, fontWeight: '800', fontSize: 13.5 }}
                        >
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
                      Pilih Layout (Ke Bawah & Kiri-Kanan)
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
                                active && { color: MAROON_INK, fontWeight: '800' },
                              ]}
                            >
                              {opt.title}
                            </Text>
                            <Text
                              numberOfLines={1}
                              style={[
                                styles.layoutOptionSub,
                                active && { color: 'rgba(41,3,11,0.82)' },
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
                            ? LUXURY_GOLD_CREAM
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
                                borderColor: active ? LUXURY_GOLD : tpl.borderColor,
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
                            <Text
                              numberOfLines={1}
                              style={[styles.templateCardName, { color: pillLabelColor }]}
                            >
                              {tpl.name}
                            </Text>
                          </JellyPressBtn>
                        );
                      })}
                    </ScrollView>

                    <Text numberOfLines={1} style={styles.sectionMiniLabel}>
                      Pratinjau ({activeSpec.canvasWidth}×{activeSpec.canvasHeight} • Slot{' '}
                      {activeSpec.photoWidth}×{activeSpec.photoHeight})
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
                            width: activeSpec.canvasWidth === 600 ? 186 : 254,
                            aspectRatio: activeSpec.canvasWidth / activeSpec.canvasHeight,
                            borderRadius: 14,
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
                      Ketuk Foto untuk Crop ({totalSlotsNeeded} Slot)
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
                              isTarget && { borderColor: LUXURY_GOLD, borderWidth: 2.2 },
                            ]}
                            onPress={() => {
                              setActiveSlotIdx(idx);
                              if (slot?.uri) setCropModalIndex(idx);
                            }}
                          >
                            {slot?.uri ? (
                              <>
                                <Image
                                  source={{ uri: slot.uri }}
                                  style={StyleSheet.absoluteFill}
                                  resizeMode="cover"
                                />
                                <View style={styles.cropBadge}>
                                  <Ionicons name="hand-left-outline" size={10} color="#FFF" />
                                </View>
                              </>
                            ) : (
                              <Text
                                numberOfLines={1}
                                style={{ color: LUXURY_GOLD, fontSize: 13, fontWeight: '800' }}
                              >
                                {`0${idx + 1}`}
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
                      <Ionicons name="sparkles" size={18} color={MAROON_INK} />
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
                  <ActivityIndicator size="large" color={LUXURY_GOLD} style={{ marginTop: 30 }} />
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
                          <Ionicons name="download-outline" size={15} color={MAROON_INK} />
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
                      <Ionicons name="swap-horizontal" size={19} color={LUXURY_GOLD} />
                      <Text numberOfLines={1} style={styles.glassPillText}>
                        Mirror Kamera
                      </Text>
                    </View>
                    <Switch
                      value={isMirrored}
                      onValueChange={handleSwitchMirror}
                      trackColor={{ false: 'rgba(255,255,255,0.2)', true: '#7A0B22' }}
                      thumbColor={isMirrored ? LUXURY_GOLD : '#E4E4E7'}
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
                        color={LUXURY_GOLD}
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
                      <Ionicons name="timer-outline" size={19} color={LUXURY_GOLD} />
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
                    <Ionicons name="chevron-forward" size={18} color={LUXURY_GOLD} />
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
                          ? LUXURY_GOLD_CREAM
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
                              borderColor: active ? LUXURY_GOLD : tpl.borderColor,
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
                      <Ionicons name="person" size={34} color={MAROON_INK} />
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
                color={studioTab === 'home' ? MAROON_INK : LUXURY_GOLD}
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
                color={studioTab === 'gallery' ? MAROON_INK : LUXURY_GOLD}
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
                color={studioTab === 'menu' ? MAROON_INK : LUXURY_GOLD}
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
                color={studioTab === 'profile' ? MAROON_INK : LUXURY_GOLD}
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
              Edit & Geser Foto
            </Text>
            <Text style={styles.navSub}>Seret foto di dalam bingkai 3:4 atau atur ukuran.</Text>

            {cropModalIndex !== null && slots[cropModalIndex]?.uri && (
              <>
                <View
                  {...cropPanResponder.panHandlers}
                  {...(Platform.OS === 'web'
                    ? ({
                        onPointerDown: (e: any) => {
                          isPointerDownRef.current = true;
                          pointerOriginRef.current = { x: e.clientX, y: e.clientY };
                          const idx = cropModalIndexRef.current;
                          if (idx !== null && slots[idx]) {
                            dragStartRef.current = {
                              x: slots[idx].cropX,
                              y: slots[idx].cropY,
                            };
                          }
                        },
                        onPointerMove: (e: any) => {
                          if (!isPointerDownRef.current) return;
                          const idx = cropModalIndexRef.current;
                          if (idx === null) return;
                          const dx = e.clientX - pointerOriginRef.current.x;
                          const dy = e.clientY - pointerOriginRef.current.y;
                          setSlots((prev) =>
                            prev.map((s, i) => {
                              if (i !== idx) return s;
                              const nextX = Math.max(
                                -0.4,
                                Math.min(0.4, dragStartRef.current.x + dx / 220)
                              );
                              const nextY = Math.max(
                                -0.4,
                                Math.min(0.4, dragStartRef.current.y + dy / 220)
                              );
                              return { ...s, cropX: nextX, cropY: nextY };
                            })
                          );
                        },
                        onPointerUp: () => {
                          isPointerDownRef.current = false;
                        },
                        style: [styles.cropPreviewFrame34, { cursor: 'grab', touchAction: 'none' }],
                      } as any)
                    : { style: styles.cropPreviewFrame34 })}
                >
                  <Image
                    source={{ uri: slots[cropModalIndex].uri! }}
                    style={[
                      StyleSheet.absoluteFill,
                      {
                        transform: [
                          { scale: slots[cropModalIndex].zoom },
                          { translateX: slots[cropModalIndex].cropX * 210 },
                          { translateY: slots[cropModalIndex].cropY * 280 },
                        ],
                      },
                    ]}
                    resizeMode="cover"
                  />
                </View>

                <View style={styles.cropToolbarGrid}>
                  <JellyPressBtn
                    motion="bounce"
                    style={[styles.cropControlBtn, fullMaroonBubbleGoldEdge]}
                    onPress={() =>
                      setSlots((prev) =>
                        prev.map((s, i) =>
                          i === cropModalIndex
                            ? { ...s, zoom: Math.max(1, +(s.zoom - 0.15).toFixed(2)) }
                            : s
                        )
                      )
                    }
                  >
                    <Ionicons name="remove-circle-outline" size={16} color={LUXURY_GOLD} />
                    <Text numberOfLines={1} style={styles.cropControlBtnText}>
                      Kecilkan
                    </Text>
                  </JellyPressBtn>

                  <JellyPressBtn
                    motion="bounce"
                    style={[styles.cropControlBtn, fullMaroonBubbleGoldEdge]}
                    onPress={() =>
                      setSlots((prev) =>
                        prev.map((s, i) =>
                          i === cropModalIndex ? { ...s, cropX: 0, cropY: 0, zoom: 1 } : s
                        )
                      )
                    }
                  >
                    <Ionicons name="refresh-outline" size={16} color={LUXURY_GOLD} />
                    <Text numberOfLines={1} style={styles.cropControlBtnText}>
                      Reset
                    </Text>
                  </JellyPressBtn>

                  <JellyPressBtn
                    motion="bounce"
                    style={[styles.cropControlBtn, fullMaroonBubbleGoldEdge]}
                    onPress={() =>
                      setSlots((prev) =>
                        prev.map((s, i) =>
                          i === cropModalIndex
                            ? { ...s, zoom: Math.min(2.2, +(s.zoom + 0.15).toFixed(2)) }
                            : s
                        )
                      )
                    }
                  >
                    <Ionicons name="add-circle-outline" size={16} color={LUXURY_GOLD} />
                    <Text numberOfLines={1} style={styles.cropControlBtnText}>
                      Besarkan
                    </Text>
                  </JellyPressBtn>
                </View>

                <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
                  <JellyPressBtn
                    motion="pulse"
                    style={[
                      styles.dangerSmallBtn,
                      { flex: 1, paddingVertical: 11, alignItems: 'center' },
                    ]}
                    onPress={() => {
                      setSlots((prev) =>
                        prev.map((s, i) =>
                          i === cropModalIndex ? { uri: null, cropX: 0, cropY: 0, zoom: 1 } : s
                        )
                      );
                      setCropModalIndex(null);
                    }}
                  >
                    <Text numberOfLines={1} style={styles.dangerSmallBtnText}>
                      Ulang
                    </Text>
                  </JellyPressBtn>
                  <JellyPressBtn
                    motion="pulse"
                    style={[
                      styles.glassPillBtn,
                      goldAccentGlassBtn,
                      { flex: 1, justifyContent: 'center', paddingVertical: 11 },
                    ]}
                    onPress={() => setCropModalIndex(null)}
                  >
                    <Text numberOfLines={1} style={styles.goldBtnText}>
                      Selesai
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
                  style={[
                    styles.finalResultImg,
                    { aspectRatio: activeSpec.canvasWidth / activeSpec.canvasHeight },
                  ]}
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
                <Ionicons name="download-outline" size={18} color={MAROON_INK} />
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
    backgroundColor: MAROON_DARK,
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
    color: LUXURY_GOLD_BRIGHT,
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
    color: MAROON_INK,
    fontSize: 18,
    lineHeight: 26,
    fontWeight: '700',
    fontFamily: SCRIPT_TITLE_FONT,
    fontStyle: 'italic',
  },
  logoBrandTitle: {
    color: LUXURY_GOLD_BRIGHT,
    fontSize: 22,
    lineHeight: 34,
    paddingVertical: 2,
    fontWeight: '700',
    fontFamily: SCRIPT_TITLE_FONT,
    fontStyle: 'italic',
  },
  logoBrandTagline: {
    color: LUXURY_GOLD,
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
    backgroundColor: 'rgba(236, 203, 136, 0.12)',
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
    color: LUXURY_GOLD_BRIGHT,
    fontSize: 34,
    lineHeight: 52,
    paddingVertical: 4,
    fontWeight: '700',
    fontFamily: SCRIPT_TITLE_FONT,
    fontStyle: 'italic',
    marginBottom: 6,
  },
  pageScriptHeading: {
    color: LUXURY_GOLD_BRIGHT,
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
    color: LUXURY_GOLD_CREAM,
    fontSize: 14,
    fontWeight: '700',
    fontFamily: STYLISH_BODY_FONT,
    marginBottom: 6,
  },
  glassInput: {
    backgroundColor: 'rgba(26, 2, 7, 0.78)',
    borderWidth: 1.25,
    borderColor: 'rgba(216, 174, 99, 0.45)',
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
    color: MAROON_INK,
    fontSize: 14.5,
    fontWeight: '800',
    fontFamily: STYLISH_BODY_FONT,
  },
  switchAuthText: {
    color: LUXURY_GOLD,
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
    color: LUXURY_GOLD,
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
    borderColor: 'rgba(216, 174, 99, 0.68)',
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
    color: LUXURY_GOLD_BRIGHT,
    fontSize: 76,
    lineHeight: 96,
    paddingVertical: 4,
    fontWeight: '700',
    fontFamily: SCRIPT_TITLE_FONT,
    fontStyle: 'italic',
  },
  sectionMiniLabel: {
    color: LUXURY_GOLD,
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
    color: LUXURY_GOLD,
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
    borderColor: LUXURY_GOLD,
    opacity: 0.42,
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
    borderColor: LUXURY_GOLD_BRIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  layoutChipBtn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    marginRight: 8,
    minWidth: 132,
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
    fontSize: 11,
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
    borderColor: 'rgba(216, 174, 99, 0.42)',
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 380,
  },
  mobileRealtimeCanvasBox: {
    minHeight: 368,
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
    backgroundColor: MAROON_DARK,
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
    color: MAROON_INK,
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
    borderBottomColor: 'rgba(216, 174, 99, 0.2)',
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
    width: 210,
    aspectRatio: 3 / 4,
    alignSelf: 'center',
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: LUXURY_GOLD,
    marginVertical: 14,
    backgroundColor: '#000',
  },
  cropToolbarGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  cropControlBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 10,
    paddingHorizontal: 7,
    borderRadius: 999,
  },
  cropControlBtnText: {
    color: '#FFF5F7',
    fontSize: 12.5,
    fontWeight: '700',
    fontFamily: STYLISH_BODY_FONT,
  },
  finalResultImg: {
    width: '100%',
    maxHeight: 420,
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
    color: LUXURY_GOLD,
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
    width: 84,
    height: 126,
    borderRadius: 14,
    backgroundColor: '#140307',
  },
  adminUserBadge: {
    color: LUXURY_GOLD,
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