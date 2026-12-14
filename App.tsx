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
import { supabase } from './lib/supabase';
import {
  CAMERA_FILTERS,
  FilterPreset,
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

// Efek iOS Liquid Glass Warna Maroon Gelap Pekat & Berkilau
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
    backgroundColor: 'rgba(56, 5, 16, 0.72)',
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
    transition: 'all 0.2s ease',
  },
  default: {
    backgroundColor: 'rgba(72, 6, 20, 0.78)',
    borderWidth: 1,
    borderTopColor: 'rgba(255, 228, 234, 0.48)',
    borderBottomColor: 'rgba(229, 193, 133, 0.2)',
  },
});

// Kapsul Liquid Glass Bergerak Mulus Mengikuti Tab Aktif
const liquidIndicatorStyle: any = Platform.select({
  web: {
    background:
      'linear-gradient(145deg, rgba(165, 18, 48, 0.72) 0%, rgba(92, 8, 26, 0.62) 100%)',
    backdropFilter: 'blur(18px) saturate(240%)',
    WebkitBackdropFilter: 'blur(18px) saturate(240%)',
    borderWidth: 1,
    borderTopColor: 'rgba(255, 240, 245, 0.75)',
    borderLeftColor: 'rgba(255, 220, 228, 0.5)',
    borderRightColor: 'rgba(229, 193, 133, 0.3)',
    borderBottomColor: 'rgba(229, 193, 133, 0.25)',
    boxShadow:
      '0 6px 18px rgba(0, 0, 0, 0.45), inset 0 1.5px 3px rgba(255, 245, 248, 0.55)',
  },
  default: {
    backgroundColor: 'rgba(155, 16, 45, 0.75)',
    borderWidth: 1,
    borderColor: 'rgba(255, 235, 240, 0.6)',
  },
});

// Logo Aesthetic Monogram "VP" (Velvet Photobooth) Deep Maroon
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

const TAB_KEYS: ('home' | 'gallery' | 'menu' | 'profile')[] = [
  'home',
  'gallery',
  'menu',
  'profile',
];

export default function App() {
  // 1. Langsung buka Beranda ('studio') saat awal masuk
  const [screen, setScreen] = useState<'auth' | 'studio' | 'admin'>('studio');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [currentUser, setCurrentUser] = useState<BoothUser | null>(null);

  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // 2. State Navigasi Bottom Bar 4 Menu + Animasi Liquid Glass Mengikuti Gerakan
  const [studioTab, setStudioTab] = useState<'home' | 'gallery' | 'menu' | 'profile'>('home');
  const [barWidth, setBarWidth] = useState<number>(320);
  const tabAnimX = useRef(new Animated.Value(0)).current;
  const tabScale = useRef(new Animated.Value(1)).current;

  const [myPrints, setMyPrints] = useState<BoothPrint[]>([]);
  const [loadingMyPrints, setLoadingMyPrints] = useState(false);

  // 3. State Kamera 3:4, Switch Mirror (Hasil Kebalikan dari Kamera), Timer 7 Detik & Filter Real-time
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);
  const [facing, setFacing] = useState<'front' | 'back'>('front');
  const [isMirrored, setIsMirrored] = useState<boolean>(true);
  const mirrorRef = useRef<boolean>(true);

  const [selectedFilter, setSelectedFilter] = useState<FilterPreset>(CAMERA_FILTERS[0]);
  const filterRef = useRef<FilterPreset>(CAMERA_FILTERS[0]);

  const [countdown, setCountdown] = useState<number | null>(null);
  const [capturing, setCapturing] = useState<boolean>(false);

  // 4. State Layout Strip (6 Foto vs 8 Foto), 20 Template & Crop Geser Jari/Mouse
  const [layoutMode, setLayoutMode] = useState<'6_foto' | '8_foto'>('6_foto');
  const [selectedTemplate, setSelectedTemplate] = useState<StripTemplate>(STRIP_TEMPLATES[0]);
  const [slots, setSlots] = useState<PhotoSlot[]>(
    Array.from({ length: 8 }, () => ({ uri: null, cropX: 0, cropY: 0, zoom: 1 }))
  );
  const [activeSlotIdx, setActiveSlotIdx] = useState<number>(0);
  const activeSlotRef = useRef<number>(0);

  const [cropModalIndex, setCropModalIndex] = useState<number | null>(null);
  const cropModalIndexRef = useRef<number | null>(null);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const isPointerDownRef = useRef<boolean>(false);
  const pointerOriginRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // 5. State Cetak Final, Download Galeri & QR Code DataURL Lokal
  const [finalStripUrl, setFinalStripUrl] = useState<string | null>(null);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null);
  const [printing, setPrinting] = useState<boolean>(false);
  const [resultModalVisible, setResultModalVisible] = useState<boolean>(false);

  // 6. State Khusus Dashboard Admin
  const [adminTab, setAdminTab] = useState<'gallery' | 'users'>('gallery');
  const [adminPrints, setAdminPrints] = useState<BoothPrint[]>([]);
  const [adminUsers, setAdminUsers] = useState<BoothUser[]>([]);
  const [adminLoading, setAdminLoading] = useState<boolean>(false);

  const totalSlotsNeeded = layoutMode === '6_foto' ? 6 : 8;
  const rowsCount = layoutMode === '6_foto' ? 3 : 4;
  const filledCount = slots.slice(0, totalSlotsNeeded).filter((s) => s.uri !== null).length;

  const itemWidth = Math.max(60, (barWidth - 16) / 4);

  const switchStudioTabSmooth = (nextTab: 'home' | 'gallery' | 'menu' | 'profile') => {
    const idx = TAB_KEYS.indexOf(nextTab);
    setStudioTab(nextTab);
    if (nextTab === 'gallery' && currentUser) {
      loadUserPrints(currentUser.id);
    }

    Animated.sequence([
      Animated.timing(tabScale, {
        toValue: 1.08,
        duration: 110,
        useNativeDriver: false,
      }),
      Animated.spring(tabScale, {
        toValue: 1,
        friction: 5,
        tension: 120,
        useNativeDriver: false,
      }),
    ]).start();

    Animated.spring(tabAnimX, {
      toValue: idx * itemWidth,
      friction: 6,
      tension: 95,
      useNativeDriver: false,
    }).start();
  };

  useEffect(() => {
    const idx = TAB_KEYS.indexOf(studioTab);
    tabAnimX.setValue(idx * itemWidth);
  }, [barWidth]);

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

  // PanResponder untuk menggeser posisi foto langsung pakai jari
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
            const nextX = Math.max(-0.4, Math.min(0.4, dragStartRef.current.x + gestureState.dx / 210));
            const nextY = Math.max(-0.4, Math.min(0.4, dragStartRef.current.y + gestureState.dy / 280));
            return { ...s, cropX: nextX, cropY: nextY };
          })
        );
      },
    })
  ).current;

  // ================= AUTENTIKASI PERMANEN SUPABASE =================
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

  // Isolasi ketat: hanya memuat foto milik user_id yang sedang login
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

  // ================= SWITCH MIRROR & KAMERA DEPAN/BELAKANG =================
  const handleSwitchMirror = (val: boolean) => {
    setIsMirrored(val);
    mirrorRef.current = val;
  };

  const handleSwitchCamera = () => {
    setFacing((prev) => {
      const next = prev === 'front' ? 'back' : 'front';
      const autoMirror = next === 'front';
      setIsMirrored(autoMirror);
      mirrorRef.current = autoMirror;
      return next;
    });
  };

  // ================= TIMER 7 DETIK & JEPRET =================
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
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.88,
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
    } catch (e) {
      Alert.alert('Kamera Error', 'Gagal mengambil gambar, coba lagi.');
    } finally {
      setCapturing(false);
    }
  };

  const pickFromGalleryToSlot = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.88,
    });
    if (!res.canceled && res.assets.length > 0) {
      const processedUri = await processCapturedPhoto(
        res.assets[0].uri,
        selectedFilter,
        !isMirrored
      );
      setSlots((prev) => {
        const updated = [...prev];
        updated[activeSlotIdx] = { uri: processedUri, cropX: 0, cropY: 0, zoom: 1 };
        return updated;
      });
    }
  };

  const resetAllPhotos = () => {
    setSlots(Array.from({ length: 8 }, () => ({ uri: null, cropX: 0, cropY: 0, zoom: 1 })));
    setActiveSlotIdx(0);
    setFinalStripUrl(null);
    setQrCodeDataUrl(null);
  };

  // ================= CETAK STRIP + QR CODE LOKAL + SINKRON CLOUD =================
  const handlePrintAndSync = async () => {
    if (filledCount < totalSlotsNeeded) {
      Alert.alert(
        'Foto Belum Lengkap',
        `Lengkapi ${totalSlotsNeeded} foto (${rowsCount} kiri, ${rowsCount} kanan) sebelum mencetak.`
      );
      return;
    }

    setPrinting(true);
    try {
      const dataUrl = await renderFinalStripCanvas(
        slots,
        layoutMode,
        selectedTemplate
      );
      setFinalStripUrl(dataUrl);

      const fileName = `strip_${currentUser?.id || 'guest'}_${Date.now()}.png`;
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

      // Simpan terikat pada user_id pemilik jika sudah login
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
      }
    }
  };

  // ================= FUNGSI KHUSUS ADMIN =================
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

  // ================= TAMPILAN LOGIN & REGISTER (OPSIONAL DARI TAB PROFIL) =================
  if (screen === 'auth') {
    return (
      <SafeAreaView style={styles.maroonBg}>
        <ScrollView contentContainerStyle={styles.authCenter}>
          <View style={[styles.glassCard, liquidGlassPanel]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <VelvetBrandLogo size="md" />
              <TouchableOpacity
                style={[styles.glassPillBtn, liquidGlassBtn]}
                onPress={() => setScreen('studio')}
              >
                <Ionicons name="arrow-back" size={15} color="#E5C185" />
                <Text style={styles.glassPillText}>Beranda</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.heroHeading}>
              {authMode === 'login' ? 'Masuk ke Akun' : 'Buat Akun Baru'}
            </Text>
            <Text style={styles.heroSub}>
              Simpan riwayat cetakan photostrip ke galeri pribadi akunmu.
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

            <TouchableOpacity
              style={[styles.liquidActionBtn, liquidGlassBtn]}
              disabled={authLoading}
              onPress={handleAuthSubmit}
            >
              <Text style={styles.liquidActionBtnText}>
                {authLoading
                  ? 'Memproses...'
                  : authMode === 'login'
                  ? 'Masuk Sekarang'
                  : 'Daftar & Simpan Akun'}
              </Text>
            </TouchableOpacity>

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
          </View>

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
            <TouchableOpacity
              style={[styles.glassPillBtn, liquidGlassBtn]}
              onPress={() => setScreen('studio')}
            >
              <Ionicons name="camera" size={16} color="#E5C185" />
              <Text style={styles.glassPillText}>Beranda</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.glassPillBtn, liquidGlassBtn, { borderColor: '#F87171' }]}
              onPress={() => {
                setCurrentUser(null);
                setMyPrints([]);
                setScreen('studio');
              }}
            >
              <Ionicons name="log-out-outline" size={16} color="#FCA5A5" />
            </TouchableOpacity>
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
          <TouchableOpacity
            style={[styles.adminTab, liquidGlassBtn, adminTab === 'gallery' && styles.adminTabActive]}
            onPress={() => setAdminTab('gallery')}
          >
            <Text style={styles.adminTabText}>Galeri Cetak User ({adminPrints.length})</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.adminTab, liquidGlassBtn, adminTab === 'users' && styles.adminTabActive]}
            onPress={() => setAdminTab('users')}
          >
            <Text style={styles.adminTabText}>Kelola Akun ({adminUsers.length})</Text>
          </TouchableOpacity>
        </View>

        {adminLoading ? (
          <ActivityIndicator size="large" color="#E5C185" style={{ marginTop: 40 }} />
        ) : adminTab === 'gallery' ? (
          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
            {adminPrints.length === 0 ? (
              <View style={[styles.glassCard, liquidGlassPanel]}>
                <Text style={styles.heroSub}>Belum ada photostrip yang dicetak oleh user.</Text>
              </View>
            ) : (
              adminPrints.map((item) => (
                <View key={item.id} style={[styles.adminPrintCard, liquidGlassPanel]}>
                  <Image
                    source={{ uri: item.image_url }}
                    style={styles.adminStripThumb}
                    resizeMode="contain"
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.adminUserBadge}>👤 {item.user_name}</Text>
                    <Text style={styles.adminStripTitle}>{item.strip_theme}</Text>
                    <Text style={styles.adminMeta}>
                      Layout: {item.layout_mode === '6_foto' ? '6 Foto (3x2)' : '8 Foto (4x2)'}
                    </Text>
                    <Text style={styles.adminMeta}>Filter: {item.filter_name}</Text>
                    <Text style={styles.adminMeta}>
                      {new Date(item.created_at).toLocaleString('id-ID')}
                    </Text>

                    <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                      <TouchableOpacity
                        style={[styles.glassPillBtn, liquidGlassBtn]}
                        onPress={() => Linking.openURL(item.image_url)}
                      >
                        <Text style={styles.glassPillText}>Unduh HD</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.dangerSmallBtn}
                        onPress={() => deleteAdminPrint(item.id)}
                      >
                        <Text style={styles.dangerSmallBtnText}>Hapus</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))
            )}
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
                  <Text style={[styles.adminMeta, { color: u.is_active ? '#6EE7B7' : '#FCA5A5' }]}>
                    Status: {u.is_active ? 'Aktif' : 'Nonaktif'}
                  </Text>
                </View>
                {u.role !== 'admin' && (
                  <TouchableOpacity
                    style={[styles.glassPillBtn, liquidGlassBtn]}
                    onPress={() => toggleUserStatus(u)}
                  >
                    <Text style={styles.glassPillText}>
                      {u.is_active ? 'Blokir' : 'Aktifkan'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
            <Text style={styles.creditFooterText}>By : Muhammad Naufal</Text>
          </ScrollView>
        )}
      </SafeAreaView>
    );
  }

  // ================= TAMPILAN BERANDA UTAMA (LANGSUNG TERBUKA) =================
  return (
    <SafeAreaView style={styles.maroonBg}>
      <View style={[styles.topNavGlass, liquidGlassPanel]}>
        <View>
          <VelvetBrandLogo size="sm" />
          <Text style={styles.navSub}>
            {currentUser ? currentUser.name : 'Studio Guest'} • Slot {filledCount}/{totalSlotsNeeded}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {currentUser?.role === 'admin' && (
            <TouchableOpacity
              style={[styles.glassPillBtn, liquidGlassBtn]}
              onPress={() => setScreen('admin')}
            >
              <Ionicons name="shield-checkmark" size={15} color="#E5C185" />
              <Text style={styles.glassPillText}>Admin</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.glassPillBtn, liquidGlassBtn]}
            onPress={resetAllPhotos}
          >
            <Ionicons name="refresh" size={15} color="#FCE8C5" />
            <Text style={styles.glassPillText}>Reset</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ================= TAB 1: HOME (BERANDA PHOTOBOOTH) ================= */}
      {studioTab === 'home' && (
        <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 115 }}>
          <View style={[styles.glassPanel, liquidGlassPanel]}>
            {/* Kontrol Atas Kamera: Button Switch Mirror, Balik Kamera, Unggah */}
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

              <TouchableOpacity
                style={[styles.controlChip, liquidGlassBtn]}
                onPress={handleSwitchCamera}
              >
                <Ionicons name="camera-reverse-outline" size={15} color="#FCE8C5" />
                <Text style={styles.controlChipText}>
                  {facing === 'front' ? 'Depan' : 'Belakang'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.controlChip, liquidGlassBtn]}
                onPress={pickFromGalleryToSlot}
              >
                <Ionicons name="images-outline" size={15} color="#FCE8C5" />
                <Text style={styles.controlChipText}>Unggah</Text>
              </TouchableOpacity>
            </View>

            {/* Viewfinder Kamera 3:4 dengan Fisheye Full 1 Layar & Mirror Real-time */}
            <View style={styles.cameraFrame34}>
              {!permission?.granted ? (
                <View style={styles.permissionCenter}>
                  <Ionicons name="camera-outline" size={38} color="#E5C185" />
                  <Text style={styles.heroSub}>Izinkan akses kamera untuk memulai sesi foto</Text>
                  <TouchableOpacity
                    style={[styles.glassPillBtn, liquidGlassBtn]}
                    onPress={requestPermission}
                  >
                    <Text style={styles.glassPillText}>Aktifkan Kamera</Text>
                  </TouchableOpacity>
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
                              ? [{ perspective: 420 }, { scale: 1.28 }]
                              : []),
                          ],
                        } as any)
                      : {
                          transform: [{ scaleX: isMirrored ? -1 : 1 }],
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
                            'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.06) 45%, rgba(0,0,0,0.48) 100%)',
                          boxShadow: 'inset 0 0 38px 10px rgba(0,0,0,0.65)',
                        } as any)
                      : {},
                  ]}
                />
              )}

              <View style={[styles.filterTagOverlay, liquidGlassBtn]}>
                <Text style={styles.filterTagText}>
                  ✨ {selectedFilter.name} • Hasil {isMirrored ? 'Normal' : 'Mirror'}
                </Text>
              </View>

              {countdown !== null && (
                <View style={styles.countdownOverlay}>
                  <Text style={styles.countdownText}>{countdown}</Text>
                </View>
              )}
            </View>

            {/* Pilihan Filter Real-time */}
            <Text style={styles.sectionMiniLabel}>FILTER & LENSA REAL-TIME</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
              {CAMERA_FILTERS.map((flt) => {
                const active = selectedFilter.id === flt.id;
                return (
                  <TouchableOpacity
                    key={flt.id}
                    style={[styles.filterPill, liquidGlassBtn, active && styles.filterPillActive]}
                    onPress={() => setSelectedFilter(flt)}
                  >
                    <Text style={[styles.filterPillText, active && styles.filterPillTextActive]}>
                      {flt.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Baris Tombol Shutter & Timer 7 Detik */}
            <View style={styles.shutterRow}>
              <TouchableOpacity
                style={[styles.timerBtn, liquidGlassBtn]}
                disabled={capturing || countdown !== null}
                onPress={triggerCaptureWithTimer}
              >
                <Ionicons name="timer-outline" size={20} color="#E5C185" />
                <Text style={styles.timerBtnText}>7s</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.shutterOuter, liquidGlassBtn]}
                disabled={capturing || countdown !== null}
                onPress={captureNow}
              >
                <View style={styles.shutterInner}>
                  <Ionicons name="camera" size={26} color="#FFF5F7" />
                </View>
              </TouchableOpacity>

              <View style={[styles.timerBtn, liquidGlassBtn]}>
                <Text style={{ color: '#E5C185', fontWeight: '800', fontSize: 13 }}>
                  #{activeSlotIdx + 1}
                </Text>
                <Text style={{ color: '#E2B6BF', fontSize: 10 }}>Slot</Text>
              </View>
            </View>
          </View>

          {/* Pilihan Layout & 20 Varian Strip + Live Strip Preview */}
          <View style={[styles.glassPanel, liquidGlassPanel, { marginTop: 14 }]}>
            <Text style={styles.sectionMiniLabel}>JUMLAH FOTO DI STRIP</Text>
            <View style={styles.layoutToggleRow}>
              <TouchableOpacity
                style={[
                  styles.layoutOptionBtn,
                  liquidGlassBtn,
                  layoutMode === '6_foto' && styles.layoutOptionActive,
                ]}
                onPress={() => {
                  setLayoutMode('6_foto');
                  if (activeSlotIdx >= 6) setActiveSlotIdx(0);
                }}
              >
                <Text style={styles.layoutOptionTitle}>6 Foto (3 Kiri • 3 Kanan)</Text>
                <Text style={styles.layoutOptionSub}>Double Strip Klasik</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.layoutOptionBtn,
                  liquidGlassBtn,
                  layoutMode === '8_foto' && styles.layoutOptionActive,
                ]}
                onPress={() => setLayoutMode('8_foto')}
              >
                <Text style={styles.layoutOptionTitle}>8 Foto (4 Kiri • 4 Kanan)</Text>
                <Text style={styles.layoutOptionSub}>Double Strip Panjang</Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.sectionMiniLabel, { marginTop: 14 }]}>
              20 CUSTOM FRAME PHOTOBOX (FILM REEL, TICKET, MUSIC PLAYER & STAMP)
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
              {STRIP_TEMPLATES.map((tpl) => {
                const active = selectedTemplate.id === tpl.id;
                return (
                  <TouchableOpacity
                    key={tpl.id}
                    style={[
                      styles.templateCardBtn,
                      {
                        backgroundColor: tpl.bgColor,
                        borderColor: active ? '#E5C185' : tpl.borderColor,
                        borderStyle:
                          tpl.frameStyle.includes('ticket') || tpl.frameStyle.includes('stamp')
                            ? 'dashed'
                            : 'solid',
                      },
                      active && { borderWidth: 2.5 },
                    ]}
                    onPress={() => setSelectedTemplate(tpl)}
                  >
                    <Text style={{ fontSize: 9, fontWeight: '800', color: tpl.accentColor, marginBottom: 2 }}>
                      {tpl.tag}
                    </Text>
                    <Text style={[styles.templateCardName, { color: tpl.textColor }]}>
                      {tpl.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <Text style={styles.sectionMiniLabel}>
              PRATINJAU STRIP REAL-TIME (KETUK FOTO UNTUK GESER / CROP)
            </Text>

            <View
              style={[
                styles.liveStripContainer,
                {
                  backgroundColor: selectedTemplate.bgColor,
                  borderColor: selectedTemplate.borderColor,
                  borderStyle:
                    selectedTemplate.frameStyle.includes('ticket') ||
                    selectedTemplate.frameStyle.includes('stamp')
                      ? 'dashed'
                      : 'solid',
                },
              ]}
            >
              <Text
                style={{
                  fontSize: 8.5,
                  color: selectedTemplate.accentColor,
                  fontWeight: '900',
                  textAlign: 'center',
                  letterSpacing: 1.2,
                }}
              >
                {selectedTemplate.subLabel}
              </Text>

              <Text style={[styles.liveStripHeader, { color: selectedTemplate.textColor }]}>
                {selectedTemplate.headerTitle}
              </Text>

              <View style={[styles.stripTwoCols, { marginTop: 8 }]}>
                {/* KOLOM KIRI */}
                <View style={styles.stripCol}>
                  {Array.from({ length: rowsCount }).map((_, r) => {
                    const slotIndex = r;
                    const slot = slots[slotIndex];
                    const isTarget = activeSlotIdx === slotIndex;
                    return (
                      <TouchableOpacity
                        key={slotIndex}
                        style={[
                          styles.stripPhotoSlot,
                          {
                            borderColor: isTarget ? '#E5C185' : selectedTemplate.borderColor,
                            borderStyle: selectedTemplate.frameStyle.includes('stamp') ? 'dashed' : 'solid',
                          },
                          isTarget && { borderWidth: 2.5 },
                        ]}
                        onPress={() => {
                          setActiveSlotIdx(slotIndex);
                          if (slot.uri) setCropModalIndex(slotIndex);
                        }}
                      >
                        {slot.uri ? (
                          <>
                            <Image
                              source={{ uri: slot.uri }}
                              style={[
                                StyleSheet.absoluteFill,
                                {
                                  transform: [
                                    { scale: slot.zoom },
                                    { translateX: slot.cropX * 100 },
                                    { translateY: slot.cropY * 100 },
                                  ],
                                },
                              ]}
                              resizeMode="cover"
                            />
                            <View style={styles.cropBadge}>
                              <Ionicons name="hand-left-outline" size={11} color="#FFF" />
                            </View>
                          </>
                        ) : (
                          <Text style={{ color: selectedTemplate.accentColor, fontSize: 10.5, fontWeight: '700' }}>
                            0{slotIndex + 1}A
                          </Text>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* KOLOM KANAN */}
                <View style={styles.stripCol}>
                  {Array.from({ length: rowsCount }).map((_, r) => {
                    const slotIndex = rowsCount + r;
                    const slot = slots[slotIndex];
                    const isTarget = activeSlotIdx === slotIndex;
                    return (
                      <TouchableOpacity
                        key={slotIndex}
                        style={[
                          styles.stripPhotoSlot,
                          {
                            borderColor: isTarget ? '#E5C185' : selectedTemplate.borderColor,
                            borderStyle: selectedTemplate.frameStyle.includes('stamp') ? 'dashed' : 'solid',
                          },
                          isTarget && { borderWidth: 2.5 },
                        ]}
                        onPress={() => {
                          setActiveSlotIdx(slotIndex);
                          if (slot.uri) setCropModalIndex(slotIndex);
                        }}
                      >
                        {slot.uri ? (
                          <>
                            <Image
                              source={{ uri: slot.uri }}
                              style={[
                                StyleSheet.absoluteFill,
                                {
                                  transform: [
                                    { scale: slot.zoom },
                                    { translateX: slot.cropX * 100 },
                                    { translateY: slot.cropY * 100 },
                                  ],
                                },
                              ]}
                              resizeMode="cover"
                            />
                            <View style={styles.cropBadge}>
                              <Ionicons name="hand-left-outline" size={11} color="#FFF" />
                            </View>
                          </>
                        ) : (
                          <Text style={{ color: selectedTemplate.accentColor, fontSize: 10.5, fontWeight: '700' }}>
                            0{slotIndex + 1}A
                          </Text>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Footer Pratinjau Sesuai Gaya Frame */}
              {selectedTemplate.frameStyle.includes('music_player') ? (
                <View style={{ marginTop: 10, alignItems: 'center' }}>
                  <View style={{ width: '85%', height: 2, backgroundColor: selectedTemplate.borderColor, marginBottom: 6 }} />
                  <Text style={{ color: selectedTemplate.textColor, fontSize: 11, fontWeight: '800', letterSpacing: 4 }}>
                    ⇄  ⏮  ⏸  ⏭  ↻
                  </Text>
                </View>
              ) : (
                <Text style={[styles.liveStripFooter, { color: selectedTemplate.accentColor }]}>
                  ★ VELVET BOOTH • 2026 ★
                </Text>
              )}
            </View>

            <TouchableOpacity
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
            </TouchableOpacity>
          </View>

          <Text style={styles.creditFooterText}>By : Muhammad Naufal</Text>
        </ScrollView>
      )}

      {/* ================= TAB 2: GALERI PRIBADI ================= */}
      {studioTab === 'gallery' && (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 115 }}>
          <Text style={styles.navGoldTitle}>GALERI SAYA</Text>
          <Text style={[styles.navSub, { marginBottom: 14 }]}>
            {currentUser
              ? `Koleksi eksklusif photostrip milik akun ${currentUser.name}.`
              : 'Masuk ke akun di menu Profil untuk menyimpan galeri secara permanen.'}
          </Text>

          {!currentUser ? (
            <View style={[styles.glassCard, liquidGlassPanel]}>
              <Text style={styles.heroSub}>Kamu sedang menggunakan mode Studio Guest.</Text>
              <TouchableOpacity
                style={[styles.liquidActionBtn, liquidGlassBtn]}
                onPress={() => setScreen('auth')}
              >
                <Text style={styles.liquidActionBtnText}>Masuk / Daftar Akun</Text>
              </TouchableOpacity>
            </View>
          ) : loadingMyPrints ? (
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
                    {item.layout_mode === '6_foto' ? '6 Foto (3x2)' : '8 Foto (4x2)'} • {item.filter_name}
                  </Text>
                  <Text style={styles.adminMeta}>
                    {new Date(item.created_at).toLocaleString('id-ID')}
                  </Text>

                  <TouchableOpacity
                    style={[styles.glassPillBtn, liquidGlassBtn, { marginTop: 12, alignSelf: 'flex-start' }]}
                    onPress={() => handleDownloadToDevice(item.image_url)}
                  >
                    <Ionicons name="download-outline" size={15} color="#E5C185" />
                    <Text style={styles.glassPillText}>Unduh Strip</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}

          <Text style={styles.creditFooterText}>By : Muhammad Naufal</Text>
        </ScrollView>
      )}

      {/* ================= TAB 3: MENU STUDIO & PRESET CEPAT ================= */}
      {studioTab === 'menu' && (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 115 }}>
          <Text style={styles.navGoldTitle}>MENU KONTROL STUDIO</Text>
          <Text style={[styles.navSub, { marginBottom: 14 }]}>
            Atur preferensi sesi photobooth dan pilih custom frame favorit.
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

            <TouchableOpacity
              style={[styles.menuRowBtn, liquidGlassBtn]}
              onPress={() => {
                setLayoutMode(layoutMode === '6_foto' ? '8_foto' : '6_foto');
                switchStudioTabSmooth('home');
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Ionicons name="grid-outline" size={20} color="#E5C185" />
                <Text style={styles.glassPillText}>Format Grid Strip</Text>
              </View>
              <Text style={styles.navGoldTitle}>
                {layoutMode === '6_foto' ? '6 Foto' : '8 Foto'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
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
            </TouchableOpacity>

            <TouchableOpacity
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
            </TouchableOpacity>
          </View>

          <View style={[styles.glassPanel, liquidGlassPanel]}>
            <Text style={styles.sectionMiniLabel}>KATALOG 20 CUSTOM FRAME</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {STRIP_TEMPLATES.map((tpl) => {
                const active = selectedTemplate.id === tpl.id;
                return (
                  <TouchableOpacity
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
                    <Text style={{ color: tpl.textColor, fontSize: 11.5, fontWeight: '800' }}>
                      {tpl.name}
                    </Text>
                  </TouchableOpacity>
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
              <Text style={styles.heroHeading}>
                {currentUser ? currentUser.name : 'Studio Guest'}
              </Text>
              <Text style={styles.navSub}>
                {currentUser ? currentUser.email : 'Akses langsung tanpa login'}
              </Text>
            </View>

            {currentUser ? (
              <>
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

                <TouchableOpacity
                  style={[styles.liquidActionBtn, liquidGlassBtn, { marginTop: 18, borderColor: '#F87171' }]}
                  onPress={() => {
                    setCurrentUser(null);
                    setMyPrints([]);
                    switchStudioTabSmooth('home');
                  }}
                >
                  <Ionicons name="log-out-outline" size={18} color="#FCA5A5" />
                  <Text style={[styles.liquidActionBtnText, { color: '#FECACA' }]}>Keluar Akun</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity
                style={[styles.liquidActionBtn, liquidGlassBtn, { marginTop: 10 }]}
                onPress={() => setScreen('auth')}
              >
                <Ionicons name="log-in-outline" size={18} color="#E5C185" />
                <Text style={styles.liquidActionBtnText}>Masuk / Daftar Akun</Text>
              </TouchableOpacity>
            )}
          </View>

          <Text style={styles.creditFooterText}>By : Muhammad Naufal</Text>
        </ScrollView>
      )}

      {/* ================= BOTTOM NAVIGATION BAR DENGAN SLIDING LIQUID GLASS SMOOTH ================= */}
      <View
        onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
        style={[styles.bottomGlassBar, liquidGlassPanel]}
      >
        {/* Kapsul Liquid Glass Bergerak Mulus Mengikuti Tab Aktif */}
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

      {/* ================= MODAL CROP SENTUH / DRAG LANGSUNG PAKAI JARI ================= */}
      <Modal visible={cropModalIndex !== null} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.glassModalCard, liquidGlassPanel]}>
            <Text style={styles.navGoldTitle}>Geser Foto Langsung Pakai Jari</Text>
            <Text style={styles.navSub}>
              Sentuh & seret gambar di dalam bingkai untuk mengatur posisi crop.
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
                              const nextX = Math.max(-0.4, Math.min(0.4, dragStartRef.current.x + dx / 210));
                              const nextY = Math.max(-0.4, Math.min(0.4, dragStartRef.current.y + dy / 280));
                              return { ...s, cropX: nextX, cropY: nextY };
                            })
                          );
                        },
                        onPointerUp: () => {
                          isPointerDownRef.current = false;
                        },
                        style: [styles.cropPreviewFrame, { cursor: 'grab', touchAction: 'none' }],
                      } as any)
                    : { style: styles.cropPreviewFrame })}
                >
                  <Image
                    source={{ uri: slots[cropModalIndex].uri! }}
                    style={[
                      StyleSheet.absoluteFill,
                      {
                        transform: [
                          { scale: slots[cropModalIndex].zoom },
                          { translateX: slots[cropModalIndex].cropX * 220 },
                          { translateY: slots[cropModalIndex].cropY * 290 },
                        ],
                      },
                    ]}
                    resizeMode="cover"
                  />
                </View>

                <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10 }}>
                  <TouchableOpacity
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
                  </TouchableOpacity>

                  <TouchableOpacity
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
                  </TouchableOpacity>

                  <TouchableOpacity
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
                  </TouchableOpacity>
                </View>

                <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
                  <TouchableOpacity
                    style={[styles.dangerSmallBtn, { flex: 1, paddingVertical: 10, alignItems: 'center' }]}
                    onPress={() => {
                      setSlots((prev) =>
                        prev.map((s, i) =>
                          i === cropModalIndex ? { uri: null, cropX: 0, cropY: 0, zoom: 1 } : s
                        )
                      );
                      setCropModalIndex(null);
                    }}
                  >
                    <Text style={styles.dangerSmallBtnText}>Foto Ulang</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.glassPillBtn, liquidGlassBtn, { flex: 1, justifyContent: 'center', paddingVertical: 10 }]}
                    onPress={() => setCropModalIndex(null)}
                  >
                    <Text style={styles.glassPillText}>Selesai</Text>
                  </TouchableOpacity>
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

              <TouchableOpacity
                style={[styles.liquidActionBtn, liquidGlassBtn, { marginTop: 14 }]}
                onPress={() => handleDownloadToDevice()}
              >
                <Ionicons name="download-outline" size={18} color="#E5C185" />
                <Text style={styles.liquidActionBtnText}>Download ke Galeri Perangkat</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.glassPillBtn, liquidGlassBtn, { marginTop: 10, justifyContent: 'center', paddingVertical: 11 }]}
                onPress={() => setResultModalVisible(false)}
              >
                <Text style={styles.glassPillText}>Tutup & Kembali ke Studio</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ================= STYLES: DEEP DARK MAROON & SLIDING LIQUID GLASS =================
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
  cameraFrame34: {
    width: '100%',
    maxWidth: 340,
    alignSelf: 'center',
    aspectRatio: 3 / 4,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#120104',
    borderWidth: 1.5,
    borderColor: 'rgba(229, 193, 133, 0.5)',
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
    marginTop: 4,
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
  shutterOuter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 5,
  },
  shutterInner: {
    width: '100%',
    height: '100%',
    borderRadius: 33,
    backgroundColor: 'rgba(115, 10, 34, 0.85)',
    borderWidth: 1.5,
    borderColor: 'rgba(229, 193, 133, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  layoutToggleRow: {
    flexDirection: 'row',
    gap: 10,
  },
  layoutOptionBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 17,
  },
  layoutOptionActive: {
    backgroundColor: 'rgba(110, 10, 32, 0.88)',
    borderColor: '#E5C185',
  },
  layoutOptionTitle: {
    color: '#FFF5F7',
    fontSize: 12,
    fontWeight: '800',
  },
  layoutOptionSub: {
    color: '#E2B6BF',
    fontSize: 10.5,
    marginTop: 2,
  },
  templateCardBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1.5,
    marginRight: 9,
    minWidth: 152,
  },
  templateCardName: {
    fontSize: 12,
    fontWeight: '800',
  },
  liveStripContainer: {
    borderRadius: 18,
    borderWidth: 2,
    padding: 12,
    alignSelf: 'center',
    width: '100%',
    maxWidth: 340,
  },
  liveStripHeader: {
    textAlign: 'center',
    fontSize: 13.5,
    fontWeight: '900',
    letterSpacing: 1.2,
    marginTop: 2,
  },
  stripTwoCols: {
    flexDirection: 'row',
    gap: 10,
  },
  stripCol: {
    flex: 1,
    gap: 8,
  },
  stripPhotoSlot: {
    width: '100%',
    aspectRatio: 3 / 4,
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderWidth: 1.5,
    borderRadius: 8,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cropBadge: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    backgroundColor: 'rgba(0,0,0,0.68)',
    padding: 4,
    borderRadius: 8,
  },
  liveStripFooter: {
    textAlign: 'center',
    fontSize: 10.5,
    fontWeight: '800',
    marginTop: 10,
    letterSpacing: 0.6,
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
  cropPreviewFrame: {
    width: 220,
    aspectRatio: 3 / 4,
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
    height: 310,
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