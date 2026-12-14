import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import QRCode from 'qrcode';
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
  View,
} from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { supabase } from './lib/supabase';
import {
  CAMERA_FILTERS,
  FilterPreset,
  LayoutMode,
  PhotoSlot,
  processCapturedPhoto,
  renderFinalStripCanvas,
  STRIP_TEMPLATES,
  StripTemplate,
} from './utils/boothEngine';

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

const liquidGlassPanel: any = Platform.select({
  web: {
    background:
      'linear-gradient(150deg, rgba(68, 6, 19, 0.72) 0%, rgba(34, 2, 9, 0.65) 100%)',
    backgroundColor: 'rgba(54, 4, 15, 0.68)',
    backdropFilter: 'blur(26px) saturate(195%)',
    WebkitBackdropFilter: 'blur(26px) saturate(195%)',
    borderWidth: 1,
    borderTopColor: 'rgba(229, 193, 133, 0.45)',
    borderLeftColor: 'rgba(255, 205, 215, 0.28)',
    borderRightColor: 'rgba(229, 193, 133, 0.16)',
    borderBottomColor: 'rgba(229, 193, 133, 0.14)',
    boxShadow:
      '0 14px 36px rgba(10, 1, 3, 0.65), inset 0 1px 1.5px rgba(255, 225, 230, 0.28)',
  },
  default: {
    backgroundColor: 'rgba(56, 5, 16, 0.82)',
    borderWidth: 1,
    borderTopColor: 'rgba(229, 193, 133, 0.45)',
    borderBottomColor: 'rgba(229, 193, 133, 0.16)',
  },
});

const liquidGlassBtn: any = Platform.select({
  web: {
    background:
      'linear-gradient(160deg, rgba(88, 8, 25, 0.78) 0%, rgba(44, 3, 12, 0.72) 100%)',
    backgroundColor: 'rgba(72, 6, 20, 0.75)',
    backdropFilter: 'blur(20px) saturate(210%)',
    WebkitBackdropFilter: 'blur(20px) saturate(210%)',
    borderWidth: 1,
    borderTopColor: 'rgba(255, 228, 234, 0.52)',
    borderLeftColor: 'rgba(255, 200, 210, 0.34)',
    borderRightColor: 'rgba(229, 193, 133, 0.22)',
    borderBottomColor: 'rgba(229, 193, 133, 0.18)',
    boxShadow:
      '0 6px 18px rgba(10, 1, 3, 0.52), inset 0 1px 1.5px rgba(255, 235, 240, 0.35)',
  },
  default: {
    backgroundColor: 'rgba(72, 6, 20, 0.85)',
    borderWidth: 1,
    borderTopColor: 'rgba(255, 228, 234, 0.48)',
    borderBottomColor: 'rgba(229, 193, 133, 0.2)',
  },
});

const liquidIndicatorStyle: any = Platform.select({
  web: {
    background:
      'linear-gradient(145deg, rgba(175, 20, 52, 0.78) 0%, rgba(92, 8, 26, 0.66) 100%)',
    backdropFilter: 'blur(20px) saturate(250%)',
    WebkitBackdropFilter: 'blur(20px) saturate(250%)',
    borderWidth: 1,
    borderTopColor: 'rgba(255, 242, 246, 0.85)',
    borderLeftColor: 'rgba(255, 225, 232, 0.55)',
    borderRightColor: 'rgba(229, 193, 133, 0.35)',
    borderBottomColor: 'rgba(229, 193, 133, 0.28)',
    boxShadow:
      '0 8px 22px rgba(0, 0, 0, 0.5), inset 0 1.5px 3.5px rgba(255, 248, 250, 0.65)',
  },
  default: {
    backgroundColor: 'rgba(165, 18, 48, 0.88)',
    borderWidth: 1,
    borderColor: 'rgba(255, 235, 240, 0.65)',
  },
});

function AnimatedScaleBtn({
  children,
  onPress,
  disabled,
  style,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  style?: any;
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.91,
      friction: 6,
      tension: 170,
      useNativeDriver: false,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 4,
      tension: 130,
      useNativeDriver: false,
    }).start();
  };

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      disabled={disabled}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
    >
      <Animated.View style={[style, { transform: [{ scale: scaleAnim }] }]}>
        {children}
      </Animated.View>
    </TouchableOpacity>
  );
}

function VelvetBrandLogo({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const isSmall = size === 'sm';
  return (
    <View style={styles.logoRow}>
      <View
        style={[
          styles.logoEmblemBox,
          liquidGlassBtn,
          isSmall && { width: 34, height: 34, borderRadius: 11 },
        ]}
      >
        <Text style={[styles.logoMonogramText, isSmall && { fontSize: 13 }]}>VP</Text>
      </View>
      <View>
        <Text style={[styles.logoBrandTitle, isSmall && { fontSize: 13 }]}>
          VELVET PHOTOBOOTH
        </Text>
        {!isSmall && (
          <Text style={styles.logoBrandTagline}>DARK MAROON STUDIO</Text>
        )}
      </View>
    </View>
  );
}

/**
 * Komponen Komposisi Strip Native untuk APK Android (Sama Persis dengan Web Canvas)
 */
function NativeStripComposer({
  slots,
  layoutMode,
  template,
}: {
  slots: PhotoSlot[];
  layoutMode: LayoutMode;
  template: StripTemplate;
}) {
  const isSingleCol = layoutMode === '2_foto' || layoutMode === '3_foto' || layoutMode === '4_foto';
  const cols = isSingleCol ? 1 : 2;
  const rows =
    layoutMode === '2_foto'
      ? 2
      : layoutMode === '3_foto' || layoutMode === '6_foto'
      ? 3
      : 4;

  const slotSize = isSingleCol ? 156 : 112;
  const isDarkText =
    template.frameStyle === 'film_90s_iso400' ||
    template.frameStyle === 'vintage_cassette_cam' ||
    template.frameStyle === 'photolookup_retro' ||
    template.frameStyle === 'movie_theatre_stamp' ||
    template.frameStyle === 'airmail_postcard' ||
    template.frameStyle === 'ticket_anywhere_tape' ||
    template.frameStyle === 'about_you_mono';

  const renderSlotItem = (idx: number) => {
    const slot = slots[idx];
    const appliedFlt = CAMERA_FILTERS.find((f) => f.id === slot?.filterId);

    return (
      <View
        key={idx}
        style={{
          alignItems: 'center',
          backgroundColor: template.frameStyle === 'film_90s_iso400' ? '#EAE8E1' : 'transparent',
          padding: template.frameStyle === 'film_90s_iso400' ? 4 : 0,
        }}
      >
        <View
          style={{
            width: slotSize,
            height: slotSize,
            backgroundColor: '#140307',
            overflow: 'hidden',
            justifyContent: 'center',
            alignItems: 'center',
            borderRadius:
              template.frameStyle === 'capturing_moments_oval'
                ? slotSize / 2
                : template.frameStyle === 'denim_1989'
                ? 18
                : 0,
          }}
        >
          {slot?.uri ? (
            <>
              <Image
                source={{ uri: slot.uri }}
                style={[
                  StyleSheet.absoluteFill,
                  {
                    transform: [
                      { scale: (slot.zoom || 1) * (appliedFlt?.isFisheye ? 1.24 : 1) },
                      { translateX: (slot.cropX || 0) * slotSize },
                      { translateY: (slot.cropY || 0) * slotSize },
                    ],
                  },
                ]}
                resizeMode="cover"
              />
              {appliedFlt?.overlayColor && (
                <View
                  pointerEvents="none"
                  style={[
                    StyleSheet.absoluteFill,
                    { backgroundColor: appliedFlt.overlayColor },
                  ]}
                />
              )}
            </>
          ) : (
            <Text style={{ color: 'rgba(255,255,255,0.45)', fontWeight: '800', fontSize: 13 }}>
              0{idx + 1}
            </Text>
          )}
        </View>
        {template.frameStyle === 'film_90s_iso400' && (
          <Text style={{ color: '#141414', fontSize: 7.5, fontWeight: '800', marginTop: 2 }}>
            FRAME 0{idx + 1} • 1997
          </Text>
        )}
      </View>
    );
  };

  return (
    <View
      style={{
        backgroundColor: template.bgColor,
        paddingHorizontal: template.frameStyle === 'film_90s_iso400' ? 24 : 18,
        paddingTop: 16,
        paddingBottom: 18,
        borderRadius: template.frameStyle === 'capturing_moments_oval' || template.frameStyle === 'theater_ticket_maroon' ? 16 : 6,
        borderWidth: 2,
        borderColor: template.borderColor,
        borderStyle:
          template.frameStyle === 'movie_theatre_stamp' || template.frameStyle === 'airmail_postcard'
            ? 'dashed'
            : 'solid',
        alignItems: 'center',
        minWidth: isSingleCol ? 210 : 280,
      }}
    >
      {/* Header per Frame */}
      {template.frameStyle === 'film_90s_iso400' && (
        <Text style={{ color: '#141414', fontSize: 8.5, fontWeight: '900', marginBottom: 8 }}>
          PHOTO TEMPLATE • 90s • ISO 400
        </Text>
      )}
      {template.frameStyle === 'vintage_cassette_cam' && (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: 6 }}>
          <Text style={{ backgroundColor: '#1E1E1E', color: '#EDE6D6', fontSize: 7.5, fontWeight: '900', paddingHorizontal: 5, paddingVertical: 2 }}>
            2 PLAYLIST • BLACKWOOD
          </Text>
          <Text style={{ color: '#1F1812', fontSize: 8, fontWeight: '900' }}>11A ► 12</Text>
        </View>
      )}
      {template.frameStyle === 'capturing_moments_oval' && (
        <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '900', fontStyle: 'italic', marginBottom: 8 }}>
          Capturing Moments
        </Text>
      )}
      {template.frameStyle === 'movie_theatre_stamp' && (
        <View style={{ borderWidth: 1, borderColor: '#3B2F2F', paddingHorizontal: 12, paddingVertical: 4, marginBottom: 8 }}>
          <Text style={{ color: '#292020', fontSize: 11, fontWeight: '900', textAlign: 'center' }}>Movie Theatre</Text>
          <Text style={{ color: '#292020', fontSize: 7.5, fontWeight: '800', textAlign: 'center' }}>15¢ | ADMIT ONE</Text>
        </View>
      )}
      {template.frameStyle === 'ourbox_film' && (
        <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '900', alignSelf: 'flex-start', marginBottom: 6 }}>
          ourbox
        </Text>
      )}
      {template.frameStyle === 'ticket_anywhere_tape' && (
        <View style={{ width: 64, height: 12, backgroundColor: 'rgba(226, 217, 198, 0.92)', marginBottom: 6 }} />
      )}

      {/* Grid Foto 1:1 */}
      <View
        style={{
          backgroundColor:
            template.frameStyle === 'film_90s_iso400'
              ? '#141414'
              : template.frameStyle === 'capturing_moments_oval'
              ? '#FAF5EE'
              : template.frameStyle === 'theater_ticket_maroon'
              ? '#F7E7B4'
              : 'transparent',
          padding:
            template.frameStyle === 'film_90s_iso400' ||
            template.frameStyle === 'capturing_moments_oval' ||
            template.frameStyle === 'theater_ticket_maroon'
              ? 10
              : 0,
          borderRadius: template.frameStyle === 'capturing_moments_oval' ? 14 : 4,
          flexDirection: 'row',
          gap: 10,
        }}
      >
        <View style={{ gap: 10 }}>
          {Array.from({ length: rows }).map((_, r) => renderSlotItem(r))}
        </View>
        {cols === 2 && (
          <View style={{ gap: 10 }}>
            {Array.from({ length: rows }).map((_, r) => renderSlotItem(rows + r))}
          </View>
        )}
      </View>

      {/* Footer per Frame */}
      {template.frameStyle === 'film_90s_iso400' && (
        <Text style={{ color: '#141414', fontSize: 6.5, fontWeight: '800', marginTop: 8 }}>
          DEVELOP • CONTACT SHEET • LOAD YOUR PHOTOS HERE
        </Text>
      )}
      {template.frameStyle === 'vintage_cassette_cam' && (
        <Text style={{ color: '#1F1812', fontSize: 8.5, fontWeight: '900', marginTop: 8 }}>
          📷 ANALOG ARCHIVE • 12
        </Text>
      )}
      {template.frameStyle === 'capturing_moments_oval' && (
        <Text style={{ color: '#FAF5EE', fontSize: 10, fontWeight: '900', letterSpacing: 2, marginTop: 8 }}>
          |||| ||| || |||| |||
        </Text>
      )}
      {template.frameStyle === 'theater_ticket_maroon' && (
        <View style={{ marginTop: 8, alignItems: 'center' }}>
          <Text style={{ color: '#F7E7B4', fontSize: 12, fontWeight: '900' }}>THEATER TICKET</Text>
          <Text style={{ color: '#F7E7B4', fontSize: 8 }}>Seat no. 12 Row 3</Text>
        </View>
      )}
      {template.frameStyle === 'photolookup_retro' && (
        <View style={{ marginTop: 8, alignItems: 'center' }}>
          <Text style={{ color: '#991B1B', fontSize: 12, fontWeight: '900' }}>PHOTOLOOKUP 2026</Text>
          <Text style={{ color: '#13313D', fontSize: 8 }}>★ ★ ★ ★ ★ ★ ★</Text>
        </View>
      )}
      {template.frameStyle === 'movie_theatre_stamp' && (
        <Text style={{ color: '#881337', fontSize: 8, fontWeight: '900', marginTop: 8 }}>
          TICKET MOVIE • LESUNPIPI.STUDIO
        </Text>
      )}
      {template.frameStyle === 'denim_1989' && (
        <View style={{ marginTop: 8, alignItems: 'center' }}>
          <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '900' }}>1989</Text>
          <Text style={{ color: '#DBEAFE', fontSize: 8.5, fontWeight: '800' }}>TAYLOR'S VERSION</Text>
        </View>
      )}
      {template.frameStyle === 'underground_ug' && (
        <View style={{ marginTop: 8, alignItems: 'center' }}>
          <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '900' }}>UNDERGROUND LEVEL (UG)</Text>
          <Text style={{ color: '#FFFFFF', fontSize: 7.5 }}>HDTV • 8.5 • PHOTOSTRIP</Text>
        </View>
      )}
      {template.frameStyle === 'airmail_postcard' && (
        <View style={{ marginTop: 8, alignItems: 'center' }}>
          <Text style={{ color: '#1E3A8A', fontSize: 11, fontWeight: '900' }}>KATE & JACKSON</Text>
          <Text style={{ color: '#991B1B', fontSize: 8, fontStyle: 'italic' }}>got hitched! 1.10.14</Text>
        </View>
      )}
      {(template.frameStyle === 'ticket_anywhere_tape' || template.frameStyle === 'about_you_mono') && (
        <Text style={{ color: isDarkText ? '#1C1917' : '#FFFFFF', fontSize: 8, fontWeight: '700', marginTop: 8 }}>
          VELVET PHOTOBOOTH
        </Text>
      )}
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
  { id: '2_foto', title: '2 Foto', sub: '1 Kolom (2)', count: 2 },
  { id: '3_foto', title: '3 Foto', sub: '1 Kolom (3)', count: 3 },
  { id: '4_foto', title: '4 Foto', sub: '1 Kolom (4)', count: 4 },
  { id: '6_foto', title: '6 Foto', sub: '3 Kiri • 3 Kanan', count: 6 },
  { id: '8_foto', title: '8 Foto', sub: '4 Kiri • 4 Kanan', count: 8 },
];

export default function App() {
  // WAJIB LOGIN / REGISTER TERLEBIH DAHULU SEBELUM MASUK KE BERANDA
  const [screen, setScreen] = useState<'auth' | 'studio' | 'admin'>('auth');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [currentUser, setCurrentUser] = useState<BoothUser | null>(null);

  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const authFadeAnim = useRef(new Animated.Value(0)).current;
  const authSlideAnim = useRef(new Animated.Value(28)).current;
  const shutterRingScale = useRef(new Animated.Value(1)).current;
  const shutterRingOpacity = useRef(new Animated.Value(0.65)).current;
  const shutterBtnPressScale = useRef(new Animated.Value(1)).current;
  const shutterIconRotate = useRef(new Animated.Value(0)).current;
  const shutterFlashAnim = useRef(new Animated.Value(0)).current;

  const nativeStripRef = useRef<View | null>(null);

  useEffect(() => {
    if (screen === 'auth') {
      authFadeAnim.setValue(0);
      authSlideAnim.setValue(28);
      Animated.parallel([
        Animated.timing(authFadeAnim, {
          toValue: 1,
          duration: 380,
          useNativeDriver: false,
        }),
        Animated.spring(authSlideAnim, {
          toValue: 0,
          friction: 7,
          tension: 90,
          useNativeDriver: false,
        }),
      ]).start();
    }
  }, [screen, authMode]);

  useEffect(() => {
    const sonarLoop = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(shutterRingScale, {
            toValue: 1.24,
            duration: 1200,
            useNativeDriver: false,
          }),
          Animated.timing(shutterRingScale, {
            toValue: 1,
            duration: 0,
            useNativeDriver: false,
          }),
        ]),
        Animated.sequence([
          Animated.timing(shutterRingOpacity, {
            toValue: 0,
            duration: 1200,
            useNativeDriver: false,
          }),
          Animated.timing(shutterRingOpacity, {
            toValue: 0.7,
            duration: 0,
            useNativeDriver: false,
          }),
        ]),
      ])
    );
    sonarLoop.start();
    return () => sonarLoop.stop();
  }, []);

  const [studioTab, setStudioTab] = useState<'home' | 'gallery' | 'menu' | 'profile'>('home');
  const [barWidth, setBarWidth] = useState<number>(320);
  const barWidthRef = useRef<number>(320);
  const tabAnimX = useRef(new Animated.Value(0)).current;
  const tabScale = useRef(new Animated.Value(1)).current;
  const currentTabIdxRef = useRef<number>(0);

  const itemWidth = Math.max(60, (barWidth - 16) / 4);

  useEffect(() => {
    barWidthRef.current = barWidth;
    const w = Math.max(60, (barWidth - 16) / 4);
    tabAnimX.setValue(currentTabIdxRef.current * w);
  }, [barWidth]);

  const switchStudioTabSmooth = (nextTab: 'home' | 'gallery' | 'menu' | 'profile') => {
    const idx = TAB_KEYS.indexOf(nextTab);
    currentTabIdxRef.current = idx;
    setStudioTab(nextTab);
    if (nextTab === 'gallery' && currentUser) {
      loadUserPrints(currentUser.id);
    }

    const w = Math.max(60, (barWidthRef.current - 16) / 4);
    Animated.parallel([
      Animated.spring(tabScale, {
        toValue: 1,
        friction: 5,
        tension: 120,
        useNativeDriver: false,
      }),
      Animated.spring(tabAnimX, {
        toValue: idx * w,
        friction: 6,
        tension: 100,
        useNativeDriver: false,
      }),
    ]).start();
  };

  const bottomBarPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 4,
      onPanResponderGrant: () => {
        Animated.spring(tabScale, {
          toValue: 1.12,
          friction: 6,
          tension: 150,
          useNativeDriver: false,
        }).start();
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
        const w = Math.max(60, (barWidthRef.current - 16) / 4);
        const maxOffset = w * 3;
        const baseOffset = currentTabIdxRef.current * w;
        const finalX = Math.max(0, Math.min(maxOffset, baseOffset + gesture.dx));
        const targetIdx = Math.round(finalX / w);
        const targetTab = TAB_KEYS[targetIdx] || 'home';
        switchStudioTabSmooth(targetTab);
      },
    })
  ).current;

  const [myPrints, setMyPrints] = useState<BoothPrint[]>([]);
  const [loadingMyPrints, setLoadingMyPrints] = useState(false);

  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);
  const [facing, setFacing] = useState<'front' | 'back'>('front');
  const [isMirrored, setIsMirrored] = useState<boolean>(false);
  const mirrorRef = useRef<boolean>(false);

  const [selectedFilter, setSelectedFilter] = useState<FilterPreset>(CAMERA_FILTERS[0]);
  const filterRef = useRef<FilterPreset>(CAMERA_FILTERS[0]);

  const [countdown, setCountdown] = useState<number | null>(null);
  const [capturing, setCapturing] = useState<boolean>(false);

  const [layoutMode, setLayoutMode] = useState<LayoutMode>('3_foto');
  const [selectedTemplate, setSelectedTemplate] = useState<StripTemplate>(STRIP_TEMPLATES[0]);
  const [slots, setSlots] = useState<PhotoSlot[]>(
    Array.from({ length: 8 }, () => ({ uri: null, cropX: 0, cropY: 0, zoom: 1, filterId: 'normal' }))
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
  const [printing, setPrinting] = useState<boolean>(false);
  const [resultModalVisible, setResultModalVisible] = useState<boolean>(false);

  const [adminTab, setAdminTab] = useState<'gallery' | 'users'>('gallery');
  const [adminPrints, setAdminPrints] = useState<BoothPrint[]>([]);
  const [adminUsers, setAdminUsers] = useState<BoothUser[]>([]);
  const [adminLoading, setAdminLoading] = useState<boolean>(false);

  const isSingleCol = layoutMode === '2_foto' || layoutMode === '3_foto' || layoutMode === '4_foto';
  const rowsCount =
    layoutMode === '2_foto'
      ? 2
      : layoutMode === '3_foto' || layoutMode === '6_foto'
      ? 3
      : 4;
  const totalSlotsNeeded = isSingleCol ? rowsCount : rowsCount * 2;
  const filledCount = slots.slice(0, totalSlotsNeeded).filter((s) => s.uri !== null).length;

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
        setCurrentUser(newUser);
        setMyPrints([]);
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
        setCurrentUser(typedUser);
        if (typedUser.role === 'admin') {
          setScreen('admin');
          loadAdminData();
        } else {
          switchStudioTabSmooth('home');
          setScreen('studio');
          loadUserPrints(typedUser.id);
        }
      }
    } catch (err: any) {
      setAuthError('Gagal terhubung ke server: ' + (err.message || 'Coba beberapa saat lagi.'));
    } finally {
      setAuthLoading(false);
    }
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

  const handleSwitchCamera = () => {
    setFacing((prev) => (prev === 'front' ? 'back' : 'front'));
  };

  const playShutterAnimations = () => {
    shutterFlashAnim.setValue(0.92);
    Animated.timing(shutterFlashAnim, {
      toValue: 0,
      duration: 340,
      useNativeDriver: false,
    }).start();

    shutterIconRotate.setValue(0);
    Animated.sequence([
      Animated.spring(shutterBtnPressScale, {
        toValue: 0.82,
        friction: 5,
        tension: 200,
        useNativeDriver: false,
      }),
      Animated.spring(shutterBtnPressScale, {
        toValue: 1,
        friction: 4,
        tension: 140,
        useNativeDriver: false,
      }),
    ]).start();

    Animated.timing(shutterIconRotate, {
      toValue: 1,
      duration: 420,
      useNativeDriver: false,
    }).start();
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

  const captureNow = async () => {
    if (!cameraRef.current) return;
    setCapturing(true);
    playShutterAnimations();
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.9,
        skipProcessing: true,
      });

      if (photo?.uri) {
        const shouldMirrorOutput = !mirrorRef.current;
        const currentFilter = filterRef.current;
        const targetSlot = activeSlotRef.current;

        const processedUri = await processCapturedPhoto(
          photo.uri,
          currentFilter,
          shouldMirrorOutput
        );

        setSlots((prev) => {
          const updated = [...prev];
          updated[targetSlot] = {
            uri: processedUri,
            cropX: 0,
            cropY: 0,
            zoom: 1,
            filterId: currentFilter.id,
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
      setCapturing(false);
    }
  };

  const pickFromGalleryToSlot = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.9,
    });
    if (!res.canceled && res.assets.length > 0) {
      const processedUri = await processCapturedPhoto(
        res.assets[0].uri,
        selectedFilter,
        !isMirrored
      );
      setSlots((prev) => {
        const updated = [...prev];
        updated[activeSlotIdx] = {
          uri: processedUri,
          cropX: 0,
          cropY: 0,
          zoom: 1,
          filterId: selectedFilter.id,
        };
        return updated;
      });
    }
  };

  const resetAllPhotos = () => {
    setSlots(Array.from({ length: 8 }, () => ({ uri: null, cropX: 0, cropY: 0, zoom: 1, filterId: 'normal' })));
    setActiveSlotIdx(0);
    setFinalStripUrl(null);
    setQrCodeDataUrl(null);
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
      let dataUrl = '';
      if (Platform.OS === 'web') {
        dataUrl = await renderFinalStripCanvas(slots, layoutMode, selectedTemplate, 1);
      } else if (nativeStripRef.current) {
        dataUrl = await captureRef(nativeStripRef, {
          format: 'png',
          quality: 1,
          result: 'tmpfile',
        });
      }

      setFinalStripUrl(dataUrl);

      const fileName = `strip_${currentUser?.id || 'user'}_${Date.now()}.png`;
      const response = await fetch(dataUrl);
      const blob = await response.blob();

      const { error: uploadError } = await supabase.storage
        .from('strips')
        .upload(fileName, blob, { contentType: 'image/png', upsert: true });

      let targetQrLink =
        typeof window !== 'undefined'
          ? window.location.href
          : 'https://velvet-photobooth-ecru.vercel.app';
      if (!uploadError) {
        const { data: urlData } = supabase.storage.from('strips').getPublicUrl(fileName);
        if (urlData?.publicUrl) {
          targetQrLink = urlData.publicUrl;
        }
      }

      const qrPng = await QRCode.toDataURL(targetQrLink, {
        width: 220,
        margin: 2,
        color: {
          dark: '#2B030B',
          light: '#FFFFFF',
        },
      });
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
      Alert.alert('Gagal Mencetak', err.message || 'Terjadi kendala saat memproses strip.');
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
        Alert.alert('Izin Ditolak', 'Izinkan akses galeri pada pengaturan HP untuk menyimpan foto.');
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

  // ================= TAMPILAN WAJIB LOGIN / REGISTER (TANPA TOMBOL BERANDA) =================
  if (screen === 'auth' || !currentUser) {
    return (
      <SafeAreaView style={styles.maroonBg}>
        <ScrollView contentContainerStyle={styles.authCenter}>
          <Animated.View
            style={[
              styles.glassCard,
              liquidGlassPanel,
              {
                opacity: authFadeAnim,
                transform: [{ translateY: authSlideAnim }],
              },
            ]}
          >
            <View style={{ marginBottom: 18 }}>
              <VelvetBrandLogo size="md" />
            </View>

            <Text style={styles.heroHeading}>
              {authMode === 'login' ? 'Masuk ke Akun' : 'Buat Akun Baru'}
            </Text>
            <Text style={styles.heroSub}>
              Silakan masuk atau daftar terlebih dahulu untuk membuka studio photobooth.
            </Text>

            {authMode === 'register' && (
              <>
                <Text style={styles.inputLabel}>Nama Lengkap</Text>
                <TextInput
                  style={styles.glassInput}
                  placeholder="Nama lengkap..."
                  placeholderTextColor="#B87A86"
                  value={nameInput}
                  onChangeText={(val) => {
                    setNameInput(val);
                    if (authError) setAuthError(null);
                  }}
                />
              </>
            )}

            <Text style={styles.inputLabel}>Email</Text>
            <TextInput
              style={styles.glassInput}
              placeholder="nama@email.com"
              placeholderTextColor="#B87A86"
              autoCapitalize="none"
              value={emailInput}
              onChangeText={(val) => {
                setEmailInput(val);
                if (authError) setAuthError(null);
              }}
            />

            <Text style={styles.inputLabel}>Kata Sandi</Text>
            <TextInput
              style={styles.glassInput}
              placeholder="Masukkan kata sandi..."
              placeholderTextColor="#B87A86"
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

            <AnimatedScaleBtn
              style={[styles.liquidActionBtn, liquidGlassBtn]}
              disabled={authLoading}
              onPress={handleAuthSubmit}
            >
              <Text style={styles.liquidActionBtnText}>
                {authLoading
                  ? 'Memproses...'
                  : authMode === 'login'
                  ? 'Masuk ke Beranda'
                  : 'Daftar & Masuk Studio'}
              </Text>
            </AnimatedScaleBtn>

            <TouchableOpacity
              style={{ marginTop: 16 }}
              onPress={() => {
                setAuthError(null);
                setAuthMode(authMode === 'login' ? 'register' : 'login');
              }}
            >
              <Text style={styles.switchAuthText}>
                {authMode === 'login'
                  ? 'Belum punya akun? Daftar di sini'
                  : 'Sudah punya akun? Masuk di sini'}
              </Text>
            </TouchableOpacity>
          </Animated.View>

          <Text style={styles.creditFooterText}>By : Muhammad Naufal</Text>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ================= TAMPILAN DASHBOARD SPESIAL ADMIN =================
  if (screen === 'admin' && currentUser?.role === 'admin') {
    return (
      <SafeAreaView style={styles.maroonBg}>
        <View style={[styles.topNavGlass, liquidGlassPanel]}>
          <View>
            <VelvetBrandLogo size="sm" />
            <Text style={styles.navSub}>Control Center • {currentUser.name}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <AnimatedScaleBtn
              style={[styles.glassPillBtn, liquidGlassBtn]}
              onPress={() => setScreen('studio')}
            >
              <Ionicons name="camera" size={16} color="#E5C185" />
              <Text style={styles.glassPillText}>Beranda</Text>
            </AnimatedScaleBtn>
            <AnimatedScaleBtn
              style={[styles.glassPillBtn, liquidGlassBtn, { borderColor: '#F87171' }]}
              onPress={() => {
                setCurrentUser(null);
                setMyPrints([]);
                setScreen('auth');
              }}
            >
              <Ionicons name="log-out-outline" size={16} color="#FCA5A5" />
            </AnimatedScaleBtn>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statGlassBox, liquidGlassPanel]}>
            <Text style={styles.statNum}>{adminPrints.length}</Text>
            <Text style={styles.statLbl}>Total Strip User</Text>
          </View>
          <View style={[styles.statGlassBox, liquidGlassPanel]}>
            <Text style={styles.statNum}>{adminUsers.length}</Text>
            <Text style={styles.statLbl}>Akun Terdaftar</Text>
          </View>
        </View>

        <View style={styles.adminTabRow}>
          <AnimatedScaleBtn
            style={[styles.adminTab, liquidGlassBtn, adminTab === 'gallery' && styles.adminTabActive]}
            onPress={() => setAdminTab('gallery')}
          >
            <Text style={styles.adminTabText}>Galeri Cetak User ({adminPrints.length})</Text>
          </AnimatedScaleBtn>
          <AnimatedScaleBtn
            style={[styles.adminTab, liquidGlassBtn, adminTab === 'users' && styles.adminTabActive]}
            onPress={() => setAdminTab('users')}
          >
            <Text style={styles.adminTabText}>Kelola Akun ({adminUsers.length})</Text>
          </AnimatedScaleBtn>
        </View>

        {adminLoading ? (
          <ActivityIndicator size="large" color="#E5C185" style={{ marginTop: 40 }} />
        ) : adminTab === 'gallery' ? (
          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
            {adminPrints.map((item) => (
              <View key={item.id} style={[styles.adminPrintCard, liquidGlassPanel]}>
                <Image
                  source={{ uri: item.image_url }}
                  style={styles.adminStripThumb}
                  resizeMode="contain"
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.adminUserBadge}>👤 {item.user_name}</Text>
                  <Text style={styles.adminStripTitle}>{item.strip_theme}</Text>
                  <Text style={styles.adminMeta}>Layout: {item.layout_mode}</Text>
                  <Text style={styles.adminMeta}>Filter: {item.filter_name}</Text>
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                    <AnimatedScaleBtn
                      style={[styles.glassPillBtn, liquidGlassBtn]}
                      onPress={() => Linking.openURL(item.image_url)}
                    >
                      <Text style={styles.glassPillText}>Unduh HD</Text>
                    </AnimatedScaleBtn>
                    <AnimatedScaleBtn
                      style={styles.dangerSmallBtn}
                      onPress={() => deleteAdminPrint(item.id)}
                    >
                      <Text style={styles.dangerSmallBtnText}>Hapus</Text>
                    </AnimatedScaleBtn>
                  </View>
                </View>
              </View>
            ))}
            <Text style={styles.creditFooterText}>By : Muhammad Naufal</Text>
          </ScrollView>
        ) : (
          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
            {adminUsers.map((u) => (
              <View key={u.id} style={[styles.adminUserRow, liquidGlassPanel]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.adminStripTitle}>
                    {u.name} {u.role === 'admin' ? '👑' : ''}
                  </Text>
                  <Text style={styles.adminMeta}>{u.email}</Text>
                </View>
                {u.role !== 'admin' && (
                  <AnimatedScaleBtn
                    style={[styles.glassPillBtn, liquidGlassBtn]}
                    onPress={() => toggleUserStatus(u)}
                  >
                    <Text style={styles.glassPillText}>
                      {u.is_active ? 'Blokir' : 'Aktifkan'}
                    </Text>
                  </AnimatedScaleBtn>
                )}
              </View>
            ))}
            <Text style={styles.creditFooterText}>By : Muhammad Naufal</Text>
          </ScrollView>
        )}
      </SafeAreaView>
    );
  }

  // ================= TAMPILAN BERANDA UTAMA (SETELAH LOGIN) =================
  return (
    <SafeAreaView style={styles.maroonBg}>
      <View style={[styles.topNavGlass, liquidGlassPanel]}>
        <View>
          <VelvetBrandLogo size="sm" />
          <Text style={styles.navSub}>
            {currentUser.name} • Rasio 1:1 • Slot {filledCount}/{totalSlotsNeeded}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {currentUser.role === 'admin' && (
            <AnimatedScaleBtn
              style={[styles.glassPillBtn, liquidGlassBtn]}
              onPress={() => setScreen('admin')}
            >
              <Ionicons name="shield-checkmark" size={15} color="#E5C185" />
              <Text style={styles.glassPillText}>Admin</Text>
            </AnimatedScaleBtn>
          )}
          <AnimatedScaleBtn
            style={[styles.glassPillBtn, liquidGlassBtn]}
            onPress={resetAllPhotos}
          >
            <Ionicons name="refresh" size={15} color="#FCE8C5" />
            <Text style={styles.glassPillText}>Reset</Text>
          </AnimatedScaleBtn>
        </View>
      </View>

      {studioTab === 'home' && (
        <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 115 }}>
          <View style={[styles.glassPanel, liquidGlassPanel]}>
            <View style={styles.cameraControlsTop}>
              <View style={[styles.switchPillBox, liquidGlassBtn]}>
                <Text style={styles.controlChipText}>
                  Mirror {isMirrored ? 'ON' : 'OFF'}
                </Text>
                <Switch
                  value={isMirrored}
                  onValueChange={handleSwitchMirror}
                  trackColor={{ false: 'rgba(255,255,255,0.18)', true: '#7A0B22' }}
                  thumbColor={isMirrored ? '#E5C185' : '#E4E4E7'}
                />
              </View>

              <AnimatedScaleBtn
                style={[styles.controlChip, liquidGlassBtn]}
                onPress={handleSwitchCamera}
              >
                <Ionicons name="camera-reverse-outline" size={15} color="#FCE8C5" />
                <Text style={styles.controlChipText}>
                  {facing === 'front' ? 'Depan' : 'Belakang'}
                </Text>
              </AnimatedScaleBtn>

              <AnimatedScaleBtn
                style={[styles.controlChip, liquidGlassBtn]}
                onPress={pickFromGalleryToSlot}
              >
                <Ionicons name="images-outline" size={15} color="#FCE8C5" />
                <Text style={styles.controlChipText}>Unggah</Text>
              </AnimatedScaleBtn>
            </View>

            {/* VIEWFINDER KAMERA RASIO 1:1 FULL */}
            <View style={styles.cameraFrame11}>
              {!permission?.granted ? (
                <View style={styles.permissionCenter}>
                  <Ionicons name="camera-outline" size={38} color="#E5C185" />
                  <Text style={styles.heroSub}>Izinkan akses kamera untuk memulai sesi foto 1:1</Text>
                  <AnimatedScaleBtn
                    style={[styles.glassPillBtn, liquidGlassBtn]}
                    onPress={requestPermission}
                  >
                    <Text style={styles.glassPillText}>Aktifkan Kamera</Text>
                  </AnimatedScaleBtn>
                </View>
              ) : (
                <View
                  style={[
                    StyleSheet.absoluteFill,
                    Platform.OS === 'web'
                      ? ({
                          filter: selectedFilter.cssFilter,
                          transform: [
                            { scaleX: isMirrored ? -1 : 1 },
                            ...(selectedFilter.isFisheye
                              ? [{ perspective: 210 }, { scale: 1.48 }]
                              : []),
                          ],
                        } as any)
                      : {
                          transform: [
                            { scaleX: isMirrored ? -1 : 1 },
                            ...(selectedFilter.isFisheye ? [{ scale: 1.28 }] : []),
                          ],
                        },
                  ]}
                >
                  <CameraView
                    ref={cameraRef}
                    style={StyleSheet.absoluteFill}
                    facing={facing}
                    mirror={false}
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
                            'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.14) 24%, rgba(255,255,255,0.03) 56%, rgba(0,0,0,0.42) 100%)',
                          boxShadow:
                            'inset 0 0 36px 8px rgba(0,0,0,0.65), inset 0 2px 18px rgba(255,255,255,0.22)',
                        } as any)
                      : {
                          borderWidth: 16,
                          borderColor: 'rgba(0,0,0,0.28)',
                          borderRadius: 24,
                        },
                  ]}
                />
              )}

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

              <View style={[styles.filterTagOverlay, liquidGlassBtn]}>
                <Text style={styles.filterTagText}>
                  ✨ 1:1 • {selectedFilter.name} • Mirror {isMirrored ? 'ON' : 'OFF'}
                </Text>
              </View>

              {countdown !== null && (
                <View style={styles.countdownOverlay}>
                  <Text style={styles.countdownText}>{countdown}</Text>
                </View>
              )}
            </View>

            <Text style={styles.sectionMiniLabel}>PILIH FILTER STUDIO</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
              {CAMERA_FILTERS.map((flt) => {
                const active = selectedFilter.id === flt.id;
                return (
                  <AnimatedScaleBtn
                    key={flt.id}
                    style={[styles.filterPill, liquidGlassBtn, active && styles.filterPillActive]}
                    onPress={() => setSelectedFilter(flt)}
                  >
                    <Text style={[styles.filterPillText, active && styles.filterPillTextActive]}>
                      {flt.name}
                    </Text>
                  </AnimatedScaleBtn>
                );
              })}
            </ScrollView>

            <View style={styles.shutterRow}>
              <AnimatedScaleBtn
                style={[styles.timerBtn, liquidGlassBtn]}
                disabled={capturing || countdown !== null}
                onPress={triggerCaptureWithTimer}
              >
                <Ionicons name="timer-outline" size={20} color="#E5C185" />
                <Text style={styles.timerBtnText}>7s</Text>
              </AnimatedScaleBtn>

              <View style={styles.shutterWrapper}>
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.shutterSonarRing,
                    {
                      opacity: shutterRingOpacity,
                      transform: [{ scale: shutterRingScale }],
                    },
                  ]}
                />
                <TouchableOpacity
                  activeOpacity={0.9}
                  disabled={capturing || countdown !== null}
                  onPressIn={() => {
                    Animated.spring(shutterBtnPressScale, {
                      toValue: 0.86,
                      friction: 5,
                      tension: 180,
                      useNativeDriver: false,
                    }).start();
                  }}
                  onPressOut={() => {
                    Animated.spring(shutterBtnPressScale, {
                      toValue: 1,
                      friction: 4,
                      tension: 130,
                      useNativeDriver: false,
                    }).start();
                  }}
                  onPress={captureNow}
                >
                  <Animated.View
                    style={[
                      styles.shutterOuter,
                      liquidGlassBtn,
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

              <View style={[styles.timerBtn, liquidGlassBtn]}>
                <Text style={{ color: '#E5C185', fontWeight: '800', fontSize: 13 }}>
                  #{activeSlotIdx + 1}
                </Text>
                <Text style={{ color: '#E2B6BF', fontSize: 10 }}>Slot</Text>
              </View>
            </View>
          </View>

          <View style={[styles.glassPanel, liquidGlassPanel, { marginTop: 14 }]}>
            <Text style={styles.sectionMiniLabel}>JUMLAH FOTO DI STRIP (2, 3, 4, 6, 8)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 4 }}>
              {LAYOUT_OPTIONS.map((opt) => {
                const active = layoutMode === opt.id;
                return (
                  <AnimatedScaleBtn
                    key={opt.id}
                    style={[
                      styles.layoutChipBtn,
                      liquidGlassBtn,
                      active && styles.layoutOptionActive,
                    ]}
                    onPress={() => {
                      setLayoutMode(opt.id);
                      if (activeSlotIdx >= opt.count) setActiveSlotIdx(0);
                    }}
                  >
                    <Text style={styles.layoutOptionTitle}>{opt.title}</Text>
                    <Text style={styles.layoutOptionSub}>{opt.sub}</Text>
                  </AnimatedScaleBtn>
                );
              })}
            </ScrollView>

            <Text style={[styles.sectionMiniLabel, { marginTop: 14 }]}>
              PILIH TEMPLATE FRAME ({STRIP_TEMPLATES.length} DESAIN REFERENSI)
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
              {STRIP_TEMPLATES.map((tpl) => {
                const active = selectedTemplate.id === tpl.id;
                return (
                  <AnimatedScaleBtn
                    key={tpl.id}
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
                    onPress={() => setSelectedTemplate(tpl)}
                  >
                    <Text
                      style={[
                        styles.templateCardName,
                        {
                          color:
                            tpl.frameStyle === 'theater_ticket_maroon'
                              ? '#F7E7B4'
                              : tpl.textColor,
                        },
                      ]}
                    >
                      {tpl.name}
                    </Text>
                  </AnimatedScaleBtn>
                );
              })}
            </ScrollView>

            <Text style={styles.sectionMiniLabel}>
              PRATINJAU REAL-TIME (100% SAMA DENGAN HASIL CETAK)
            </Text>

            <View style={styles.realtimeCanvasBox}>
              {Platform.OS === 'web' ? (
                livePreviewDataUrl ? (
                  <Image
                    source={{ uri: livePreviewDataUrl }}
                    style={{
                      width: '100%',
                      height: isSingleCol ? 380 : 410,
                      borderRadius: 12,
                    }}
                    resizeMode="contain"
                  />
                ) : (
                  <ActivityIndicator size="small" color="#E5C185" />
                )
              ) : (
                <View ref={nativeStripRef} collapsable={false}>
                  <NativeStripComposer
                    slots={slots}
                    layoutMode={layoutMode}
                    template={selectedTemplate}
                  />
                </View>
              )}
            </View>

            <Text style={[styles.sectionMiniLabel, { marginTop: 12 }]}>
              PILIH SLOT AKTIF / KETUK FOTO UNTUK GESER CROP 1:1
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 4 }}>
              {Array.from({ length: totalSlotsNeeded }).map((_, idx) => {
                const slot = slots[idx];
                const isTarget = activeSlotIdx === idx;
                return (
                  <AnimatedScaleBtn
                    key={idx}
                    style={[
                      styles.slotMiniThumb,
                      liquidGlassBtn,
                      isTarget && { borderColor: '#E5C185', borderWidth: 2 },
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
                      <Text style={{ color: '#E5C185', fontSize: 12, fontWeight: '800' }}>
                        0{idx + 1}
                      </Text>
                    )}
                  </AnimatedScaleBtn>
                );
              })}
            </ScrollView>

            <AnimatedScaleBtn
              style={[styles.liquidActionBtn, liquidGlassBtn, { marginTop: 16 }]}
              disabled={printing}
              onPress={handlePrintAndSync}
            >
              <Ionicons name="sparkles" size={18} color="#E5C185" />
              <Text style={styles.liquidActionBtnText}>
                {printing
                  ? 'Memproses Strip & QR Code...'
                  : `Cetak Strip & Buat QR (${filledCount}/${totalSlotsNeeded})`}
              </Text>
            </AnimatedScaleBtn>
          </View>

          <Text style={styles.creditFooterText}>By : Muhammad Naufal</Text>
        </ScrollView>
      )}

      {/* ================= TAB 2: GALERI PRIBADI ================= */}
      {studioTab === 'gallery' && (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 115 }}>
          <Text style={styles.navGoldTitle}>GALERI SAYA</Text>
          <Text style={[styles.navSub, { marginBottom: 14 }]}>
            Koleksi eksklusif photostrip milik akun {currentUser.name}.
          </Text>

          {loadingMyPrints ? (
            <ActivityIndicator size="large" color="#E5C185" style={{ marginTop: 30 }} />
          ) : myPrints.length === 0 ? (
            <View style={[styles.glassCard, liquidGlassPanel]}>
              <Text style={styles.heroSub}>Galeri pribadimu masih kosong. Mulai sesi fotomu di menu Home!</Text>
            </View>
          ) : (
            myPrints.map((item) => (
              <View key={item.id} style={[styles.adminPrintCard, liquidGlassPanel]}>
                <Image
                  source={{ uri: item.image_url }}
                  style={styles.adminStripThumb}
                  resizeMode="contain"
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.adminStripTitle}>{item.strip_theme}</Text>
                  <Text style={styles.adminMeta}>
                    {item.layout_mode} • {item.filter_name}
                  </Text>
                  <Text style={styles.adminMeta}>
                    {new Date(item.created_at).toLocaleString('id-ID')}
                  </Text>

                  <AnimatedScaleBtn
                    style={[styles.glassPillBtn, liquidGlassBtn, { marginTop: 12, alignSelf: 'flex-start' }]}
                    onPress={() => handleDownloadToDevice(item.image_url)}
                  >
                    <Ionicons name="download-outline" size={15} color="#E5C185" />
                    <Text style={styles.glassPillText}>Unduh Strip</Text>
                  </AnimatedScaleBtn>
                </View>
              </View>
            ))
          )}

          <Text style={styles.creditFooterText}>By : Muhammad Naufal</Text>
        </ScrollView>
      )}

      {/* ================= TAB 3: MENU STUDIO ================= */}
      {studioTab === 'menu' && (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 115 }}>
          <Text style={styles.navGoldTitle}>MENU KONTROL STUDIO</Text>
          <Text style={[styles.navSub, { marginBottom: 14 }]}>
            Atur kamera, timer, dan pilihan frame favoritmu.
          </Text>

          <View style={[styles.glassPanel, liquidGlassPanel, { marginBottom: 14 }]}>
            <Text style={styles.sectionMiniLabel}>PENGATURAN CEPAT SESI</Text>

            <View style={[styles.menuRowBtn, liquidGlassBtn]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Ionicons name="swap-horizontal" size={20} color="#E5C185" />
                <Text style={styles.glassPillText}>Mode Cermin (Mirror Kamera)</Text>
              </View>
              <Switch
                value={isMirrored}
                onValueChange={handleSwitchMirror}
                trackColor={{ false: 'rgba(255,255,255,0.18)', true: '#7A0B22' }}
                thumbColor={isMirrored ? '#E5C185' : '#E4E4E7'}
              />
            </View>

            <AnimatedScaleBtn
              style={[styles.menuRowBtn, liquidGlassBtn]}
              onPress={() => {
                switchStudioTabSmooth('home');
                triggerCaptureWithTimer();
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Ionicons name="timer-outline" size={20} color="#E5C185" />
                <Text style={styles.glassPillText}>Mulai Jepret Timer Otomatis</Text>
              </View>
              <Text style={styles.navGoldTitle}>7 Detik</Text>
            </AnimatedScaleBtn>

            <AnimatedScaleBtn
              style={[styles.menuRowBtn, liquidGlassBtn]}
              onPress={() => {
                resetAllPhotos();
                switchStudioTabSmooth('home');
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Ionicons name="refresh-circle-outline" size={20} color="#FCA5A5" />
                <Text style={styles.glassPillText}>Bersihkan Semua Slot Foto</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#E2B6BF" />
            </AnimatedScaleBtn>
          </View>

          <View style={[styles.glassPanel, liquidGlassPanel]}>
            <Text style={styles.sectionMiniLabel}>KATALOG {STRIP_TEMPLATES.length} FRAME REFERENSI</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {STRIP_TEMPLATES.map((tpl) => {
                const active = selectedTemplate.id === tpl.id;
                return (
                  <AnimatedScaleBtn
                    key={tpl.id}
                    style={[
                      styles.menuTemplateBadge,
                      { backgroundColor: tpl.bgColor, borderColor: active ? '#E5C185' : tpl.borderColor },
                    ]}
                    onPress={() => {
                      setSelectedTemplate(tpl);
                      switchStudioTabSmooth('home');
                    }}
                  >
                    <Text
                      style={{
                        color: tpl.frameStyle === 'theater_ticket_maroon' ? '#F7E7B4' : tpl.textColor,
                        fontSize: 11.5,
                        fontWeight: '800',
                      }}
                    >
                      {tpl.name}
                    </Text>
                  </AnimatedScaleBtn>
                );
              })}
            </View>
          </View>

          <Text style={styles.creditFooterText}>By : Muhammad Naufal</Text>
        </ScrollView>
      )}

      {/* ================= TAB 4: PROFIL AKUN ================= */}
      {studioTab === 'profile' && (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 115 }}>
          <View style={[styles.glassCard, liquidGlassPanel]}>
            <View style={{ alignItems: 'center', marginBottom: 14 }}>
              <View style={[styles.profileAvatarCircle, liquidGlassBtn]}>
                <Ionicons name="person" size={34} color="#E5C185" />
              </View>
              <Text style={styles.heroHeading}>{currentUser.name}</Text>
              <Text style={styles.navSub}>{currentUser.email}</Text>
            </View>

            <View style={styles.profileInfoRow}>
              <Text style={styles.adminMeta}>Koleksi Galeri Pribadi</Text>
              <Text style={styles.navGoldTitle}>{myPrints.length} Strip</Text>
            </View>
            <View style={styles.profileInfoRow}>
              <Text style={styles.adminMeta}>Status Akun</Text>
              <Text style={styles.navGoldTitle}>
                {currentUser.role === 'admin' ? 'Administrator' : 'Member Aktif'}
              </Text>
            </View>

            <AnimatedScaleBtn
              style={[styles.liquidActionBtn, liquidGlassBtn, { marginTop: 18, borderColor: '#F87171' }]}
              onPress={() => {
                setCurrentUser(null);
                setMyPrints([]);
                setScreen('auth');
              }}
            >
              <Ionicons name="log-out-outline" size={18} color="#FCA5A5" />
              <Text style={[styles.liquidActionBtnText, { color: '#FECACA' }]}>Keluar Akun</Text>
            </AnimatedScaleBtn>
          </View>

          <Text style={styles.creditFooterText}>By : Muhammad Naufal</Text>
        </ScrollView>
      )}

      {/* ================= BOTTOM NAVIGATION BAR LIQUID GLASS DRAGGABLE ================= */}
      <View
        {...bottomBarPanResponder.panHandlers}
        onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
        style={[
          styles.bottomGlassBar,
          liquidGlassPanel,
          Platform.OS === 'web' ? ({ touchAction: 'none', userSelect: 'none' } as any) : {},
        ]}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            styles.slidingLiquidPill,
            liquidIndicatorStyle,
            {
              width: itemWidth,
              transform: [{ translateX: tabAnimX }, { scale: tabScale }],
            },
          ]}
        />

        <TouchableOpacity
          style={styles.bottomBarItem}
          activeOpacity={0.85}
          onPress={() => switchStudioTabSmooth('home')}
        >
          <Ionicons
            name={studioTab === 'home' ? 'home' : 'home-outline'}
            size={20}
            color={studioTab === 'home' ? '#E5C185' : '#E2B6BF'}
          />
          <Text style={[styles.bottomBarText, studioTab === 'home' && styles.bottomBarTextActive]}>
            Home
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.bottomBarItem}
          activeOpacity={0.85}
          onPress={() => switchStudioTabSmooth('gallery')}
        >
          <Ionicons
            name={studioTab === 'gallery' ? 'images' : 'images-outline'}
            size={20}
            color={studioTab === 'gallery' ? '#E5C185' : '#E2B6BF'}
          />
          <Text style={[styles.bottomBarText, studioTab === 'gallery' && styles.bottomBarTextActive]}>
            Galeri
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.bottomBarItem}
          activeOpacity={0.85}
          onPress={() => switchStudioTabSmooth('menu')}
        >
          <Ionicons
            name={studioTab === 'menu' ? 'grid' : 'grid-outline'}
            size={20}
            color={studioTab === 'menu' ? '#E5C185' : '#E2B6BF'}
          />
          <Text style={[styles.bottomBarText, studioTab === 'menu' && styles.bottomBarTextActive]}>
            Menu
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.bottomBarItem}
          activeOpacity={0.85}
          onPress={() => switchStudioTabSmooth('profile')}
        >
          <Ionicons
            name={studioTab === 'profile' ? 'person' : 'person-outline'}
            size={20}
            color={studioTab === 'profile' ? '#E5C185' : '#E2B6BF'}
          />
          <Text style={[styles.bottomBarText, studioTab === 'profile' && styles.bottomBarTextActive]}>
            Profil
          </Text>
        </TouchableOpacity>
      </View>

      {/* ================= MODAL CROP SENTUH / DRAG LANGSUNG PAKAI JARI (RASIO 1:1) ================= */}
      <Modal visible={cropModalIndex !== null} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.glassModalCard, liquidGlassPanel]}>
            <Text style={styles.navGoldTitle}>Geser Foto 1:1 Langsung Pakai Jari</Text>
            <Text style={styles.navSub}>
              Sentuh & seret gambar di dalam bingkai persegi untuk mengatur posisi crop.
            </Text>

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
                              const nextX = Math.max(-0.4, Math.min(0.4, dragStartRef.current.x + dx / 220));
                              const nextY = Math.max(-0.4, Math.min(0.4, dragStartRef.current.y + dy / 220));
                              return { ...s, cropX: nextX, cropY: nextY };
                            })
                          );
                        },
                        onPointerUp: () => {
                          isPointerDownRef.current = false;
                        },
                        style: [styles.cropPreviewFrame11, { cursor: 'grab', touchAction: 'none' }],
                      } as any)
                    : { style: styles.cropPreviewFrame11 })}
                >
                  <Image
                    source={{ uri: slots[cropModalIndex].uri! }}
                    style={[
                      StyleSheet.absoluteFill,
                      {
                        transform: [
                          { scale: slots[cropModalIndex].zoom },
                          { translateX: slots[cropModalIndex].cropX * 230 },
                          { translateY: slots[cropModalIndex].cropY * 230 },
                        ],
                      },
                    ]}
                    resizeMode="cover"
                  />
                </View>

                <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10 }}>
                  <AnimatedScaleBtn
                    style={[styles.glassPillBtn, liquidGlassBtn]}
                    onPress={() =>
                      setSlots((prev) =>
                        prev.map((s, i) =>
                          i === cropModalIndex ? { ...s, zoom: Math.max(1, +(s.zoom - 0.15).toFixed(2)) } : s
                        )
                      )
                    }
                  >
                    <Ionicons name="remove-circle-outline" size={16} color="#E5C185" />
                    <Text style={styles.glassPillText}>Perkecil</Text>
                  </AnimatedScaleBtn>

                  <AnimatedScaleBtn
                    style={[styles.glassPillBtn, liquidGlassBtn]}
                    onPress={() =>
                      setSlots((prev) =>
                        prev.map((s, i) =>
                          i === cropModalIndex ? { ...s, cropX: 0, cropY: 0, zoom: 1 } : s
                        )
                      )
                    }
                  >
                    <Text style={styles.glassPillText}>Reset Posisi</Text>
                  </AnimatedScaleBtn>

                  <AnimatedScaleBtn
                    style={[styles.glassPillBtn, liquidGlassBtn]}
                    onPress={() =>
                      setSlots((prev) =>
                        prev.map((s, i) =>
                          i === cropModalIndex ? { ...s, zoom: Math.min(2.2, +(s.zoom + 0.15).toFixed(2)) } : s
                        )
                      )
                    }
                  >
                    <Ionicons name="add-circle-outline" size={16} color="#E5C185" />
                    <Text style={styles.glassPillText}>Perbesar</Text>
                  </AnimatedScaleBtn>
                </View>

                <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
                  <AnimatedScaleBtn
                    style={[styles.dangerSmallBtn, { flex: 1, paddingVertical: 10, alignItems: 'center' }]}
                    onPress={() => {
                      setSlots((prev) =>
                        prev.map((s, i) =>
                          i === cropModalIndex ? { uri: null, cropX: 0, cropY: 0, zoom: 1, filterId: 'normal' } : s
                        )
                      );
                      setCropModalIndex(null);
                    }}
                  >
                    <Text style={styles.dangerSmallBtnText}>Foto Ulang</Text>
                  </AnimatedScaleBtn>
                  <AnimatedScaleBtn
                    style={[styles.glassPillBtn, liquidGlassBtn, { flex: 1, justifyContent: 'center', paddingVertical: 10 }]}
                    onPress={() => setCropModalIndex(null)}
                  >
                    <Text style={styles.glassPillText}>Selesai</Text>
                  </AnimatedScaleBtn>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* ================= MODAL HASIL CETAK + DOWNLOAD GALERI + QR CODE ================= */}
      <Modal visible={resultModalVisible} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 16 }}>
            <View style={[styles.glassModalCard, liquidGlassPanel]}>
              <Text style={styles.navGoldTitle}>Photostrip Siap Diunduh!</Text>
              <Text style={styles.navSub}>
                Simpan ke galeri perangkatmu atau pindai QR Code di bawah ini.
              </Text>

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
                    style={{ width: 150, height: 150 }}
                    resizeMode="contain"
                  />
                  <Text style={styles.qrCaption}>
                    Scan QR Code ini dengan kamera HP untuk langsung mengunduh fotomu
                  </Text>
                </View>
              )}

              <AnimatedScaleBtn
                style={[styles.liquidActionBtn, liquidGlassBtn, { marginTop: 14 }]}
                onPress={() => handleDownloadToDevice()}
              >
                <Ionicons name="download-outline" size={18} color="#E5C185" />
                <Text style={styles.liquidActionBtnText}>Download ke Galeri Perangkat</Text>
              </AnimatedScaleBtn>

              <AnimatedScaleBtn
                style={[styles.glassPillBtn, liquidGlassBtn, { marginTop: 10, justifyContent: 'center', paddingVertical: 11 }]}
                onPress={() => setResultModalVisible(false)}
              >
                <Text style={styles.glassPillText}>Tutup & Kembali ke Studio</Text>
              </AnimatedScaleBtn>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles: any = StyleSheet.create({
  maroonBg: {
    flex: 1,
    backgroundColor: '#1F0208',
    ...(Platform.OS === 'web'
      ? {
          backgroundImage:
            'radial-gradient(circle at 20% 10%, #4E0616 0%, #2B030B 48%, #120104 100%)',
        }
      : {}),
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoEmblemBox: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: '#3B0410',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.3,
    borderColor: '#E5C185',
  },
  logoMonogramText: {
    color: '#E5C185',
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 1.2,
    fontFamily: Platform.OS === 'web' ? 'Georgia, serif' : undefined,
  },
  logoBrandTitle: {
    color: '#FFF5F7',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  logoBrandTagline: {
    color: '#E5C185',
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginTop: 1,
  },
  authCenter: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  glassCard: {
    borderRadius: 30,
    padding: 24,
  },
  glassPanel: {
    borderRadius: 28,
    padding: 15,
  },
  heroHeading: {
    color: '#FFF5F7',
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 6,
  },
  heroSub: {
    color: '#E2B6BF',
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 16,
  },
  inputLabel: {
    color: '#FCE8C5',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  glassInput: {
    backgroundColor: 'rgba(22, 2, 6, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(229, 193, 133, 0.32)',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#FFFFFF',
    fontSize: 14,
    marginBottom: 13,
  },
  errorAlertBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.25)',
    borderWidth: 1,
    borderColor: '#F87171',
    padding: 11,
    borderRadius: 12,
    marginBottom: 12,
  },
  errorAlertText: {
    color: '#FECACA',
    fontSize: 12.5,
    fontWeight: '700',
    textAlign: 'center',
  },
  liquidActionBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    borderRadius: 18,
    paddingVertical: 14,
  },
  liquidActionBtnText: {
    color: '#FFF5F7',
    fontSize: 14.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  switchAuthText: {
    color: '#E5C185',
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '600',
  },
  creditFooterText: {
    color: '#E2B6BF',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 22,
    marginBottom: 10,
    letterSpacing: 0.6,
  },
  topNavGlass: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 0,
    borderTopWidth: 0,
    borderLeftWidth: 0,
    borderRightWidth: 0,
  },
  navGoldTitle: {
    color: '#E5C185',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  navSub: {
    color: '#E2B6BF',
    fontSize: 11.5,
    marginTop: 3,
  },
  glassPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 15,
  },
  glassPillText: {
    color: '#FFF5F7',
    fontSize: 12,
    fontWeight: '700',
  },
  cameraControlsTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  switchPillBox: {
    flex: 1.35,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 15,
  },
  controlChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    borderRadius: 15,
  },
  controlChipText: {
    color: '#FFF5F7',
    fontSize: 11.5,
    fontWeight: '700',
  },
  cameraFrame11: {
    width: '100%',
    maxWidth: 340,
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#120104',
    borderWidth: 1.5,
    borderColor: 'rgba(229, 193, 133, 0.55)',
    marginBottom: 12,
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
    paddingHorizontal: 13,
    paddingVertical: 5,
    borderRadius: 16,
  },
  filterTagText: {
    color: '#FFF5F7',
    fontSize: 11,
    fontWeight: '700',
  },
  countdownOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(31, 2, 8, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  countdownText: {
    color: '#E5C185',
    fontSize: 76,
    fontWeight: '900',
  },
  sectionMiniLabel: {
    color: '#E5C185',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
    marginBottom: 8,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
  },
  filterPillActive: {
    backgroundColor: 'rgba(110, 10, 32, 0.9)',
    borderColor: '#E5C185',
  },
  filterPillText: {
    color: '#E2B6BF',
    fontSize: 12,
    fontWeight: '600',
  },
  filterPillTextActive: {
    color: '#FFF5F7',
    fontWeight: '800',
  },
  shutterRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: 6,
  },
  timerBtn: {
    width: 54,
    height: 54,
    borderRadius: 27,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerBtnText: {
    color: '#E5C185',
    fontSize: 11,
    fontWeight: '800',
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
    borderRadius: 40,
    borderWidth: 2,
    borderColor: '#E5C185',
  },
  shutterOuter: {
    width: 78,
    height: 78,
    borderRadius: 39,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 5,
  },
  shutterInner: {
    width: '100%',
    height: '100%',
    borderRadius: 34,
    backgroundColor: 'rgba(115, 10, 34, 0.88)',
    borderWidth: 1.8,
    borderColor: 'rgba(229, 193, 133, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  layoutChipBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    marginRight: 8,
    minWidth: 104,
  },
  layoutOptionActive: {
    backgroundColor: 'rgba(110, 10, 32, 0.88)',
    borderColor: '#E5C185',
  },
  layoutOptionTitle: {
    color: '#FFF5F7',
    fontSize: 12.5,
    fontWeight: '800',
  },
  layoutOptionSub: {
    color: '#E2B6BF',
    fontSize: 10,
    marginTop: 2,
  },
  templateCardBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1.5,
    marginRight: 9,
    minWidth: 145,
    alignItems: 'center',
  },
  templateCardName: {
    fontSize: 12,
    fontWeight: '800',
  },
  realtimeCanvasBox: {
    backgroundColor: 'rgba(16, 2, 5, 0.55)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(229, 193, 133, 0.35)',
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 280,
  },
  slotMiniThumb: {
    width: 58,
    height: 58,
    borderRadius: 14,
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
    borderRadius: 6,
  },
  menuRowBtn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    marginBottom: 10,
  },
  menuTemplateBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1.2,
  },
  bottomGlassBar: {
    position: 'absolute',
    bottom: 14,
    left: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 8,
    borderRadius: 30,
  },
  slidingLiquidPill: {
    position: 'absolute',
    left: 8,
    top: 6,
    bottom: 6,
    borderRadius: 24,
  },
  bottomBarItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: 22,
    gap: 3,
    zIndex: 2,
  },
  bottomBarText: {
    color: '#E2B6BF',
    fontSize: 10.5,
    fontWeight: '700',
  },
  bottomBarTextActive: {
    color: '#FFF5F7',
    fontWeight: '900',
  },
  profileAvatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  profileInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.14)',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(14, 1, 4, 0.86)',
    justifyContent: 'center',
    padding: 16,
  },
  glassModalCard: {
    backgroundColor: 'rgba(43, 3, 11, 0.95)',
    borderRadius: 28,
    padding: 18,
  },
  cropPreviewFrame11: {
    width: 240,
    aspectRatio: 1,
    alignSelf: 'center',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#E5C185',
    marginVertical: 14,
    backgroundColor: '#000',
  },
  finalResultImg: {
    width: '100%',
    height: 320,
    borderRadius: 14,
    marginVertical: 12,
    backgroundColor: '#120104',
  },
  qrBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    alignItems: 'center',
  },
  qrCaption: {
    color: '#2B030B',
    fontSize: 11.5,
    fontWeight: '700',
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
    borderRadius: 18,
    padding: 14,
    alignItems: 'center',
  },
  statNum: {
    color: '#E5C185',
    fontSize: 24,
    fontWeight: '900',
  },
  statLbl: {
    color: '#E2B6BF',
    fontSize: 11.5,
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
    borderRadius: 14,
    alignItems: 'center',
  },
  adminTabActive: {
    backgroundColor: 'rgba(110, 10, 32, 0.88)',
  },
  adminTabText: {
    color: '#FFF5F7',
    fontSize: 12,
    fontWeight: '700',
  },
  adminPrintCard: {
    flexDirection: 'row',
    gap: 12,
    borderRadius: 20,
    padding: 12,
    marginBottom: 12,
  },
  adminStripThumb: {
    width: 90,
    height: 150,
    borderRadius: 10,
    backgroundColor: '#140307',
  },
  adminUserBadge: {
    color: '#E5C185',
    fontSize: 11.5,
    fontWeight: '800',
    marginBottom: 2,
  },
  adminStripTitle: {
    color: '#FFF5F7',
    fontSize: 14,
    fontWeight: '800',
  },
  adminMeta: {
    color: '#E2B6BF',
    fontSize: 11.5,
    marginTop: 2,
  },
  adminUserRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
  },
  dangerSmallBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.25)',
    borderWidth: 1,
    borderColor: '#F87171',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
  },
  dangerSmallBtnText: {
    color: '#FCA5A5',
    fontSize: 11.5,
    fontWeight: '700',
  },
});