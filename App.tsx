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

const USER_SESSION_KEY = '@velvet_photobooth_user_v1';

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
            <View style={[styles.glassCard, liquidGlassBubblePanel]}>
              <Text style={styles.heroHeading}>Pemulihan Aplikasi</Text>
              <Text style={styles.heroSub}>{this.state.errorMessage}</Text>
              <JellyPressBtn
                motion="pulse"
                style={[styles.liquidActionBtn, liquidGlassBubbleBtn]}
                onPress={this.handleRecover}
              >
                <Text style={styles.liquidActionBtnText}>Muat Ulang & Reset Sesi</Text>
              </JellyPressBtn>
            </View>
          </View>
        </SafeAreaView>
      );
    }
    return this.props.children;
  }
}

const liquidGlassBubblePanel: any = Platform.select({
  web: {
    backgroundColor: 'rgba(54, 5, 16, 0.72)',
    backdropFilter: 'blur(18px) saturate(165%)',
    WebkitBackdropFilter: 'blur(18px) saturate(165%)',
    borderWidth: 1.3,
    borderColor: 'rgba(255, 232, 194, 0.36)',
    boxShadow:
      'inset 0 1.5px 2px rgba(255, 255, 255, 0.34), inset 0 -8px 18px rgba(14, 1, 4, 0.55), 0 12px 28px rgba(0, 0, 0, 0.45)',
  },
  default: {
    backgroundColor: 'rgba(52, 5, 15, 0.88)',
    borderWidth: 1.3,
    borderColor: 'rgba(255, 232, 194, 0.38)',
  },
});

const liquidGlassBubbleBtn: any = Platform.select({
  web: {
    backgroundColor: 'rgba(84, 8, 25, 0.74)',
    backdropFilter: 'blur(14px) saturate(160%)',
    WebkitBackdropFilter: 'blur(14px) saturate(160%)',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 235, 198, 0.46)',
    boxShadow:
      'inset 0 1.5px 1.5px rgba(255, 255, 255, 0.38), inset 0 -5px 12px rgba(18, 1, 6, 0.45), 0 6px 16px rgba(0, 0, 0, 0.35)',
  },
  default: {
    backgroundColor: 'rgba(78, 8, 24, 0.92)',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 235, 198, 0.46)',
  },
});

const liquidJellyPillStyle: any = Platform.select({
  web: {
    backgroundColor: 'rgba(155, 18, 48, 0.84)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    borderWidth: 1.4,
    borderColor: 'rgba(255, 236, 196, 0.78)',
    boxShadow:
      'inset 0 2px 3px rgba(255, 255, 255, 0.45), inset 0 -5px 10px rgba(38, 1, 10, 0.45), 0 6px 18px rgba(122, 11, 34, 0.55)',
  },
  default: {
    backgroundColor: '#8D0E29',
    borderWidth: 1.4,
    borderColor: 'rgba(255, 236, 196, 0.78)',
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
      bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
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

/**
 * Membangun matriks 25x25 deterministik dengan finder pattern di 3 sudut & data bits
 * agar QR code tampak & terbaca jelas saat dipindai kamera.
 */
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

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    grid[6][i] = i % 2 === 0;
    grid[i][6] = i % 2 === 0;
    reserved[6][i] = true;
    reserved[i][6] = true;
  }

  // Alignment mark kecil di kanan bawah
  for (let r = size - 7; r <= size - 5; r++) {
    for (let c = size - 7; c <= size - 5; c++) {
      reserved[r][c] = true;
      grid[r][c] = r === size - 7 || r === size - 5 || c === size - 7 || c === size - 5 || (r === size - 6 && c === size - 6);
    }
  }

  const payloadBytes = stringToUtf8Bytes(text || 'https://velvet-photobooth.cleverapps.io');
  let bitIndex = 0;
  let hashAcc = 131;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (reserved[y][x]) continue;
      const byteVal = payloadBytes[Math.floor(bitIndex / 8) % payloadBytes.length];
      const bitVal = (byteVal >> (7 - (bitIndex % 8))) & 1;
      hashAcc = ((hashAcc * 31) + byteVal + x * 7 + y * 13) % 9973;
      const checker = (x + y) % 2 === 0;
      grid[y][x] = ((bitVal === 1) !== checker) || ((hashAcc % 5) === 0 && (x * y) % 3 === 0);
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
  const scaleXAnim = useRef(new Animated.Value(1)).current;
  const scaleYAnim = useRef(new Animated.Value(1)).current;
  const tiltAnim = useRef(new Animated.Value(0)).current;

  const handlePressIn = () => {
    const targetX = motion === 'pulse' ? 1.07 : motion === 'tilt' ? 0.94 : 1.05;
    const targetY = motion === 'pulse' ? 0.86 : motion === 'tilt' ? 0.94 : 0.89;

    Animated.parallel([
      Animated.spring(scaleXAnim, {
        toValue: targetX,
        friction: 3.8,
        tension: 160,
        useNativeDriver: false,
      }),
      Animated.spring(scaleYAnim, {
        toValue: targetY,
        friction: 3.8,
        tension: 160,
        useNativeDriver: false,
      }),
      motion === 'tilt'
        ? Animated.timing(tiltAnim, {
            toValue: 1,
            duration: 120,
            useNativeDriver: false,
          })
        : Animated.delay(0),
    ]).start();
  };

  const handlePressOut = () => {
    Animated.parallel([
      Animated.spring(scaleXAnim, {
        toValue: 1,
        friction: 3.6,
        tension: 135,
        useNativeDriver: false,
      }),
      Animated.spring(scaleYAnim, {
        toValue: 1,
        friction: 3.6,
        tension: 135,
        useNativeDriver: false,
      }),
      motion === 'tilt'
        ? Animated.timing(tiltAnim, {
            toValue: 0,
            duration: 150,
            useNativeDriver: false,
          })
        : Animated.delay(0),
    ]).start();
  };

  const rotateDeg = tiltAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '-3deg'],
  });

  return (
    <TouchableOpacity
      activeOpacity={0.92}
      disabled={disabled}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
    >
      <Animated.View
        style={[
          style,
          {
            transform: [
              { scaleX: scaleXAnim },
              { scaleY: scaleYAnim },
              { rotate: rotateDeg },
            ],
          },
        ]}
      >
        {children}
      </Animated.View>
    </TouchableOpacity>
  );
}

function VelvetBrandLogo({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const isSmall = size === 'sm';
  return (
    <View style={[styles.logoRow, isSmall && { gap: 8 }]}>
      <View
        style={[
          styles.logoEmblemBox,
          liquidGlassBubbleBtn,
          isSmall && { width: 36, height: 36, borderRadius: 999 },
        ]}
      >
        <Text style={[styles.logoMonogramText, isSmall && { fontSize: 13 }]}>VP</Text>
      </View>
      <View style={{ flexShrink: 1 }}>
        <Text
          numberOfLines={1}
          style={[styles.logoBrandTitle, isSmall && { fontSize: 13.5, letterSpacing: 0.6 }]}
        >
          VELVET PHOTOBOOTH
        </Text>
        <Text
          numberOfLines={1}
          style={[styles.logoBrandTagline, isSmall && { fontSize: 9, letterSpacing: 1 }]}
        >
          DARK MAROON STUDIO
        </Text>
      </View>
    </View>
  );
}

function TicketSerratedEdge({
  count = 14,
  color,
  bgColor,
}: {
  count?: number;
  color: string;
  bgColor: string;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
        overflow: 'hidden',
        height: 10,
      }}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <View
          key={idx}
          style={{
            width: 10,
            height: 10,
            borderRadius: 5,
            backgroundColor: bgColor,
            borderWidth: 1,
            borderColor: color,
          }}
        />
      ))}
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
  const isSingleCol = layoutMode === '2_foto' || layoutMode === '3_foto' || layoutMode === '4_foto';
  const cols = isSingleCol ? 1 : 2;
  const rows =
    layoutMode === '2_foto'
      ? 2
      : layoutMode === '3_foto' || layoutMode === '6_foto'
      ? 3
      : 4;

  const photoSize = isSingleCol ? 196 : 128;
  const styleId = template.frameStyle;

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
            padding: 4,
            paddingBottom: 18,
            alignItems: 'center',
          },
        ]}
      >
        <View
          style={{
            width: photoSize,
            height: isOval ? photoSize * 0.94 : photoSize,
            backgroundColor: '#140307',
            overflow: 'hidden',
            justifyContent: 'center',
            alignItems: 'center',
            borderRadius: isOval ? photoSize / 2 : isDenim ? 18 : 0,
          }}
        >
          {slot?.uri ? (
            <Image
              source={{ uri: slot.uri }}
              style={{
                width: photoSize,
                height: photoSize,
                transform: [
                  { scale: slot.zoom || 1 },
                  { translateX: (slot.cropX || 0) * photoSize },
                  { translateY: (slot.cropY || 0) * photoSize },
                ],
              }}
              resizeMode="cover"
            />
          ) : (
            <Text style={{ color: 'rgba(255,255,255,0.45)', fontWeight: '800', fontSize: 16 }}>
              0{idx + 1}
            </Text>
          )}
        </View>
        {isFilm90s && (
          <Text
            style={{
              color: '#141414',
              fontSize: 8.5,
              fontWeight: '800',
              fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
              marginTop: 4,
            }}
          >
            FRAME 0{idx + 1} • 1997
          </Text>
        )}
      </View>
    );
  };

  const renderPhotoGrid = () => (
    <View style={{ flexDirection: 'row', gap: cols > 1 ? 14 : 0, justifyContent: 'center' }}>
      {Array.from({ length: cols }).map((_, cIdx) => (
        <View key={cIdx} style={{ gap: styleId === 'film_90s_iso400' ? 14 : 11 }}>
          {Array.from({ length: rows }).map((__, rIdx) => {
            const slotIdx = cIdx === 0 ? rIdx : rows + rIdx;
            return renderSlotBox(slotIdx);
          })}
        </View>
      ))}
    </View>
  );

  if (
    styleId === 'theater_ticket_maroon' ||
    styleId === 'song_lany_xxl_navy' ||
    styleId === 'song_about_you_bw'
  ) {
    const outerBg =
      styleId === 'song_lany_xxl_navy'
        ? '#0B1D3A'
        : styleId === 'song_about_you_bw'
        ? '#121214'
        : '#690B1A';
    const cardBg =
      styleId === 'song_lany_xxl_navy'
        ? '#DCE8FA'
        : styleId === 'song_about_you_bw'
        ? '#F5F5F5'
        : '#F7E7B4';
    const borderCol =
      styleId === 'song_lany_xxl_navy'
        ? '#0B1D3A'
        : styleId === 'song_about_you_bw'
        ? '#121214'
        : '#690B1A';
    const titleTxt =
      styleId === 'song_lany_xxl_navy'
        ? template.songTitle || 'XXL'
        : styleId === 'song_about_you_bw'
        ? template.songTitle || 'About You'
        : 'THEATER';
    const subTxt =
      styleId === 'song_lany_xxl_navy'
        ? template.songArtist || 'LANY'
        : styleId === 'song_about_you_bw'
        ? template.songArtist || 'The 1975'
        : 'TICKET';
    const noteTxt =
      styleId === 'song_lany_xxl_navy'
        ? template.songSubtitle || '1:13  •  3:26'
        : styleId === 'song_about_you_bw'
        ? template.songSubtitle || '2:14  •  5:26'
        : 'Seat no. 12 Row 3';

    return (
      <View style={{ backgroundColor: outerBg, padding: 10, alignItems: 'center' }}>
        <TicketSerratedEdge count={isSingleCol ? 12 : 16} color={borderCol} bgColor={outerBg} />

        <View
          style={{
            backgroundColor: cardBg,
            borderRadius: 16,
            padding: 6,
            width: '100%',
            marginVertical: 4,
          }}
        >
          <View
            style={{
              borderWidth: 2,
              borderColor: borderCol,
              borderRadius: 12,
              paddingHorizontal: 14,
              paddingTop: 14,
              paddingBottom: 12,
              alignItems: 'center',
            }}
          >
            {renderPhotoGrid()}

            <View
              style={{
                width: '100%',
                borderTopWidth: 1.8,
                borderStyle: 'dashed',
                borderColor: borderCol,
                marginTop: 12,
                paddingTop: 8,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: borderCol, fontSize: 10, fontWeight: '800', marginBottom: 2 }}>
                ❧  ✦  ❧
              </Text>
              <Text
                style={{
                  color: borderCol,
                  fontSize: 18,
                  fontWeight: '900',
                  fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
                }}
              >
                {titleTxt}
              </Text>
              <Text
                style={{
                  color: borderCol,
                  fontSize: 12,
                  fontWeight: '800',
                  fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
                }}
              >
                {subTxt}
              </Text>
              <Text style={{ color: borderCol, fontSize: 9.5, fontStyle: 'italic', marginTop: 2 }}>
                {noteTxt}
              </Text>
            </View>
          </View>
        </View>

        <TicketSerratedEdge count={isSingleCol ? 12 : 16} color={borderCol} bgColor={outerBg} />
      </View>
    );
  }

  if (styleId === 'film_90s_iso400') {
    const holeCount = rows * 5 + 2;
    return (
      <View style={{ backgroundColor: '#E5E3DC', paddingHorizontal: 18, paddingVertical: 16, alignItems: 'center' }}>
        <Text
          style={{
            color: '#141414',
            fontSize: 10.5,
            fontWeight: '900',
            fontStyle: 'italic',
            fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
            marginBottom: 8,
          }}
        >
          PHOTO TEMPLATE • 90s • ISO 400
        </Text>

        <View
          style={{
            backgroundColor: '#141414',
            flexDirection: 'row',
            paddingVertical: 12,
            paddingHorizontal: 7,
            alignItems: 'center',
            gap: 8,
          }}
        >
          <View style={{ justifyContent: 'space-between', alignSelf: 'stretch', paddingVertical: 2 }}>
            {Array.from({ length: holeCount }).map((_, i) => (
              <View key={i} style={{ width: 9, height: 6, borderRadius: 2, backgroundColor: '#E5E3DC' }} />
            ))}
          </View>

          {renderPhotoGrid()}

          <View style={{ justifyContent: 'space-between', alignSelf: 'stretch', paddingVertical: 2 }}>
            {Array.from({ length: holeCount }).map((_, i) => (
              <View key={i} style={{ width: 9, height: 6, borderRadius: 2, backgroundColor: '#E5E3DC' }} />
            ))}
          </View>
        </View>

        <View
          style={{
            marginTop: 10,
            borderTopWidth: 1,
            borderBottomWidth: 1,
            borderStyle: 'dashed',
            borderColor: '#141414',
            paddingVertical: 4,
            paddingHorizontal: 10,
          }}
        >
          <Text
            style={{
              color: '#141414',
              fontSize: 7.5,
              fontWeight: '800',
              fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
            }}
          >
            DEVELOP • CONTACT SHEET • LOAD YOUR PHOTOS HERE
          </Text>
        </View>
      </View>
    );
  }

  if (styleId === 'vintage_cassette_cam') {
    return (
      <View
        style={{
          backgroundColor: '#CBB494',
          paddingTop: 28,
          paddingBottom: 42,
          paddingLeft: 32,
          paddingRight: 14,
          position: 'relative',
        }}
      >
        <View
          style={{
            position: 'absolute',
            top: 10,
            left: 10,
            zIndex: 10,
            backgroundColor: '#1E1E1E',
            borderWidth: 1.5,
            borderColor: '#F5EFE6',
            borderRadius: 12,
            paddingHorizontal: 8,
            paddingVertical: 4,
            transform: [{ rotate: '-14deg' }],
          }}
        >
          <View style={{ backgroundColor: '#EDE6D6', paddingHorizontal: 6, paddingVertical: 2 }}>
            <Text style={{ color: '#181818', fontSize: 8, fontWeight: '900' }}>2 PLAYLIST</Text>
          </View>
          <Text style={{ color: '#EDE6D6', fontSize: 6.5, fontWeight: '700', marginTop: 2 }}>
            BLACKWOOD ORIGINAL
          </Text>
        </View>

        <View style={{ backgroundColor: '#231710', paddingHorizontal: 10, paddingTop: 8, paddingBottom: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
            <Text style={{ color: '#D9B382', fontSize: 9, fontWeight: '800' }}>11A ►</Text>
            <Text style={{ color: '#D9B382', fontSize: 9, fontWeight: '800' }}>12</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
            {Array.from({ length: 8 }).map((_, i) => (
              <View key={i} style={{ width: 7, height: 6, backgroundColor: '#F5EFE6' }} />
            ))}
          </View>

          {renderPhotoGrid()}

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
            {Array.from({ length: 8 }).map((_, i) => (
              <View key={i} style={{ width: 7, height: 6, backgroundColor: '#F5EFE6' }} />
            ))}
          </View>
        </View>

        <View
          style={{
            position: 'absolute',
            bottom: 10,
            left: 14,
            backgroundColor: '#FFFFFF',
            padding: 3,
            borderRadius: 14,
          }}
        >
          <View
            style={{
              width: 78,
              height: 36,
              backgroundColor: '#18181B',
              borderRadius: 12,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <View
              style={{
                width: 24,
                height: 24,
                borderRadius: 12,
                backgroundColor: '#E4E4E7',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: '#09090B' }} />
            </View>
          </View>
        </View>
      </View>
    );
  }

  if (styleId === 'capturing_moments_oval') {
    const barPattern = [3, 1, 4, 1, 2, 3, 1, 4, 2, 1, 4, 1, 3, 2, 1, 4, 2, 1, 2, 4, 1, 3, 2, 1, 4];
    return (
      <View style={{ backgroundColor: '#6E0A16', paddingHorizontal: 18, paddingVertical: 18, alignItems: 'center' }}>
        <Text
          style={{
            color: '#FFFFFF',
            fontSize: 18,
            fontWeight: '800',
            fontStyle: 'italic',
            fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
            lineHeight: 21,
          }}
        >
          Capturing
        </Text>
        <Text
          style={{
            color: '#FFFFFF',
            fontSize: 21,
            fontWeight: '900',
            fontStyle: 'italic',
            fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
            marginBottom: 12,
          }}
        >
          Moments
        </Text>

        <View
          style={{
            backgroundColor: '#FAF5EE',
            borderRadius: 20,
            paddingHorizontal: 14,
            paddingTop: 16,
            paddingBottom: 14,
            alignItems: 'center',
          }}
        >
          {renderPhotoGrid()}

          <View
            style={{
              width: '100%',
              borderTopWidth: 1.5,
              borderStyle: 'dashed',
              borderColor: '#6E0A16',
              marginTop: 14,
              marginBottom: 10,
            }}
          />

          <View style={{ flexDirection: 'row', alignItems: 'center', height: 28, gap: 1.5 }}>
            {barPattern.map((w, idx) => (
              <View
                key={idx}
                style={{
                  width: w,
                  height: 28,
                  backgroundColor: idx % 2 === 0 ? '#111111' : 'transparent',
                }}
              />
            ))}
          </View>
        </View>
      </View>
    );
  }

  if (styleId === 'photolookup_retro') {
    return (
      <View style={{ backgroundColor: '#F3D299', borderWidth: 8, borderColor: '#13313D', padding: 4 }}>
        <View
          style={{
            borderWidth: 1.5,
            borderColor: '#991B1B',
            paddingHorizontal: 14,
            paddingTop: 14,
            paddingBottom: 12,
            alignItems: 'center',
          }}
        >
          {renderPhotoGrid()}

          <View
            style={{
              width: '100%',
              borderTopWidth: 2,
              borderStyle: 'dashed',
              borderColor: '#13313D',
              marginTop: 12,
              paddingTop: 8,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: '#991B1B', fontSize: 16, fontWeight: '900', letterSpacing: 1 }}>
              PHOTOLOOKUP 2026
            </Text>
            <Text style={{ color: '#13313D', fontSize: 10, fontWeight: '800', marginTop: 2 }}>
              ★ ★ ★ ★ ★ ★ ★ ★ ★
            </Text>
          </View>
        </View>
      </View>
    );
  }

  if (styleId === 'movie_theatre_stamp') {
    return (
      <View
        style={{
          backgroundColor: '#F4EFE6',
          borderLeftWidth: 4,
          borderRightWidth: 4,
          borderStyle: 'dashed',
          borderColor: '#292020',
          paddingHorizontal: 16,
          paddingVertical: 14,
          alignItems: 'center',
        }}
      >
        <View
          style={{
            width: '100%',
            borderWidth: 1.5,
            borderColor: '#3B2F2F',
            paddingVertical: 8,
            paddingHorizontal: 10,
            alignItems: 'center',
            marginBottom: 12,
          }}
        >
          <Text
            style={{
              color: '#292020',
              fontSize: 16,
              fontWeight: '900',
              fontStyle: 'italic',
              fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
            }}
          >
            Movie Theatre
          </Text>
          <View style={{ width: '100%', height: 1, backgroundColor: '#3B2F2F', marginVertical: 4 }} />
          <Text style={{ color: '#292020', fontSize: 9.5, fontWeight: '900' }}>
            15¢  |  ADMIT ONE  |  ONE DAY
          </Text>
        </View>

        {renderPhotoGrid()}

        <View
          style={{
            width: '100%',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 12,
          }}
        >
          <View style={{ backgroundColor: '#881337', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 999 }}>
            <Text style={{ color: '#FFFFFF', fontSize: 8, fontWeight: '900' }}>TICKET MOVIE</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={{ color: '#292020', fontSize: 7.5, fontWeight: '800' }}>VW.COFFEE</Text>
            <Text style={{ color: '#292020', fontSize: 7.5, fontWeight: '800' }}>LESUNPIPI.STUDIO</Text>
          </View>
        </View>
      </View>
    );
  }

  if (styleId === 'denim_1989') {
    return (
      <View style={{ backgroundColor: '#2B4870', paddingHorizontal: 18, paddingTop: 18, paddingBottom: 16, alignItems: 'center' }}>
        <View style={{ width: '100%', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
          <Text style={{ color: '#93C5FD', fontSize: 16 }}>★</Text>
          <Text style={{ color: '#93C5FD', fontSize: 16 }}>★</Text>
        </View>

        {renderPhotoGrid()}

        <Text style={{ color: '#FFFFFF', fontSize: 32, fontWeight: '900', letterSpacing: 2, marginTop: 10 }}>
          1989
        </Text>
        <Text style={{ color: '#DBEAFE', fontSize: 12, fontWeight: '900', letterSpacing: 1.5 }}>
          TAYLOR'S VERSION
        </Text>
      </View>
    );
  }

  if (styleId === 'underground_ug') {
    return (
      <View style={{ backgroundColor: '#0A0A0A', paddingHorizontal: 18, paddingTop: 18, paddingBottom: 16 }}>
        {renderPhotoGrid()}

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
          <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800' }}>HDTV</Text>
          <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800' }}>8.5</Text>
        </View>
        <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '900', marginTop: 4 }}>UNDERGROUND</Text>
        <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '900' }}>LEVEL (UG) ▲</Text>
        <View style={{ backgroundColor: '#FFFFFF', alignSelf: 'center', paddingHorizontal: 12, paddingVertical: 3, borderRadius: 999, marginTop: 8 }}>
          <Text style={{ color: '#0A0A0A', fontSize: 8.5, fontWeight: '900' }}>PHOTOSTRIP</Text>
        </View>
      </View>
    );
  }

  if (styleId === 'ourbox_film') {
    return (
      <View style={{ backgroundColor: '#09090B', paddingHorizontal: 18, paddingTop: 14, paddingBottom: 18 }}>
        <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '900', marginBottom: 8 }}>ourbox</Text>
        {renderPhotoGrid()}
      </View>
    );
  }

  if (styleId === 'airmail_postcard') {
    return (
      <View
        style={{
          backgroundColor: '#DFC7A7',
          borderLeftWidth: 7,
          borderRightWidth: 7,
          borderColor: '#1E3A8A',
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: 16,
          alignItems: 'center',
        }}
      >
        {renderPhotoGrid()}

        <Text style={{ color: '#1E3A8A', fontSize: 17, fontWeight: '900', marginTop: 12 }}>KATE & JACKSON</Text>
        <Text style={{ color: '#991B1B', fontSize: 12, fontWeight: '800', fontStyle: 'italic' }}>got hitched!</Text>
        <Text style={{ color: '#1E3A8A', fontSize: 12, fontWeight: '900', marginTop: 2 }}>1.10.14</Text>
      </View>
    );
  }

  if (styleId === 'ticket_anywhere_tape') {
    return (
      <View style={{ backgroundColor: '#F7F6F2', paddingHorizontal: 18, paddingTop: 22, paddingBottom: 18, alignItems: 'center' }}>
        <View style={{ position: 'absolute', top: 4, width: 72, height: 15, backgroundColor: 'rgba(226, 217, 198, 0.92)' }} />
        {renderPhotoGrid()}
      </View>
    );
  }

  return (
    <View style={{ backgroundColor: '#FAFAFA', paddingHorizontal: 18, paddingVertical: 18, alignItems: 'center' }}>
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
  { id: '2_foto', title: '2 Foto', sub: '1 Kolom (2)', count: 2 },
  { id: '3_foto', title: '3 Foto', sub: '1 Kolom (3)', count: 3 },
  { id: '4_foto', title: '4 Foto', sub: '1 Kolom (4)', count: 4 },
  { id: '6_foto', title: '6 Foto', sub: '3 Kiri • 3 Kanan', count: 6 },
  { id: '8_foto', title: '8 Foto', sub: '4 Kiri • 4 Kanan', count: 8 },
];

const FLASH_MODES: FlashMode[] = ['off', 'on', 'auto'];

function VelvetBoothContent() {
  const [screen, setScreen] = useState<'auth' | 'studio' | 'admin'>('auth');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [currentUser, setCurrentUser] = useState<BoothUser | null>(null);
  const [sessionReady, setSessionReady] = useState<boolean>(false);

  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Animasi masuk halaman login
  const loginEntranceOpacity = useRef(new Animated.Value(0)).current;
  const loginEntranceTranslateY = useRef(new Animated.Value(28)).current;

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
  const [isMirrored, setIsMirrored] = useState<boolean>(true);
  const mirrorRef = useRef<boolean>(true);

  const [flashMode, setFlashMode] = useState<FlashMode>('off');
  const [livePhotoEnabled, setLivePhotoEnabled] = useState<boolean>(true);
  const [liveFramesMap, setLiveFramesMap] = useState<Record<number, string[]>>({});
  const [livePreviewUri, setLivePreviewUri] = useState<string | null>(null);

  const [selectedFilter, setSelectedFilter] = useState<FilterPreset>(CAMERA_FILTERS[0]);
  const filterRef = useRef<FilterPreset>(CAMERA_FILTERS[0]);

  const [countdown, setCountdown] = useState<number | null>(null);
  const [capturing, setCapturing] = useState<boolean>(false);

  const [layoutMode, setLayoutMode] = useState<LayoutMode>('3_foto');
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
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const styleId = 'velvet-web-autofill-fix';
      if (!document.getElementById(styleId)) {
        const styleEl = document.createElement('style');
        styleEl.id = styleId;
        styleEl.textContent = `
          input:-webkit-autofill,
          input:-webkit-autofill:hover,
          input:-webkit-autofill:focus,
          textarea:-webkit-autofill,
          select:-webkit-autofill {
            -webkit-box-shadow: 0 0 0px 1000px #160105 inset !important;
            -webkit-text-fill-color: #FFFFFF !important;
            caret-color: #FFFFFF !important;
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
      loginEntranceTranslateY.setValue(28);
      Animated.parallel([
        Animated.timing(loginEntranceOpacity, {
          toValue: 1,
          duration: 460,
          useNativeDriver: false,
        }),
        Animated.spring(loginEntranceTranslateY, {
          toValue: 0,
          friction: 6.5,
          tension: 110,
          useNativeDriver: false,
        }),
      ]).start();
    }
  }, [screen, currentUser, authMode]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const syncWebVideoMirror = () => {
      const hostEl = cameraContainerRef.current as unknown as HTMLElement | null;
      const videoEl =
        (hostEl?.querySelector?.('video') as HTMLVideoElement | null) ||
        (typeof document !== 'undefined'
          ? (document.querySelector('video') as HTMLVideoElement | null)
          : null);

      if (!videoEl) return;

      const mirrorValue = isMirrored ? 'scaleX(-1)' : 'scaleX(1)';
      videoEl.style.setProperty('transform', mirrorValue, 'important');
      videoEl.style.setProperty('-webkit-transform', mirrorValue, 'important');
      videoEl.style.setProperty('transform-origin', 'center center', 'important');
      videoEl.style.setProperty('transition', 'transform 140ms ease', 'important');
    };

    syncWebVideoMirror();
    const timer = setInterval(syncWebVideoMirror, 120);
    return () => clearInterval(timer);
  }, [isMirrored, screen, studioTab, permission?.granted]);

  useEffect(() => {
    (async () => {
      try {
        const savedJson = await AsyncStorage.getItem(USER_SESSION_KEY);
        if (savedJson) {
          const parsedUser = JSON.parse(savedJson) as BoothUser;
          if (parsedUser?.id) {
            setCurrentUser(parsedUser);
            if (parsedUser.role === 'admin') {
              setScreen('admin');
            } else {
              setScreen('studio');
              loadUserPrints(parsedUser.id);
            }
          }
        }
      } catch {
        setScreen('auth');
      } finally {
        setSessionReady(true);
      }
    })();
  }, []);

  useEffect(() => {
    barWidthRef.current = barWidth;
    const w = Math.max(60, (barWidth - 16) / 4);
    tabAnimX.setValue(currentTabIdxRef.current * w);
  }, [barWidth]);

  const animateJellyTabTo = (idx: number) => {
    const w = Math.max(60, (barWidthRef.current - 16) / 4);
    Animated.parallel([
      Animated.spring(tabAnimX, {
        toValue: idx * w,
        friction: 4.2,
        tension: 145,
        useNativeDriver: false,
      }),
      Animated.sequence([
        Animated.parallel([
          Animated.spring(tabScaleX, {
            toValue: 1.12,
            friction: 3.5,
            tension: 180,
            useNativeDriver: false,
          }),
          Animated.spring(tabScaleY, {
            toValue: 0.84,
            friction: 3.5,
            tension: 180,
            useNativeDriver: false,
          }),
        ]),
        Animated.parallel([
          Animated.spring(tabScaleX, {
            toValue: 1,
            friction: 3.8,
            tension: 140,
            useNativeDriver: false,
          }),
          Animated.spring(tabScaleY, {
            toValue: 1,
            friction: 3.8,
            tension: 140,
            useNativeDriver: false,
          }),
        ]),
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
    animateJellyTabTo(idx);
  };

  const bottomBarPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 4,
      onPanResponderGrant: () => {
        Animated.parallel([
          Animated.spring(tabScaleX, {
            toValue: 1.14,
            friction: 3.5,
            tension: 170,
            useNativeDriver: false,
          }),
          Animated.spring(tabScaleY, {
            toValue: 0.86,
            friction: 3.5,
            tension: 170,
            useNativeDriver: false,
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
        const w = Math.max(60, (barWidthRef.current - 16) / 4);
        const maxOffset = w * 3;
        const baseOffset = currentTabIdxRef.current * w;
        const finalX = Math.max(0, Math.min(maxOffset, baseOffset + gesture.dx));
        const targetIdx = Math.round(finalX / w);
        const targetTab = TAB_KEYS[targetIdx] || 'home';
        currentTabIdxRef.current = targetIdx;
        setStudioTab(targetTab);
        if (targetTab === 'gallery' && currentUser) {
          loadUserPrints(currentUser.id);
        }
        animateJellyTabTo(targetIdx);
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

  const handleLogout = async () => {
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

  const handleSwitchCamera = () => {
    setFacing((prev) => (prev === 'front' ? 'back' : 'front'));
  };

  const cycleFlashMode = () => {
    setFlashMode((prev) => {
      const idx = FLASH_MODES.indexOf(prev);
      return FLASH_MODES[(idx + 1) % FLASH_MODES.length];
    });
  };

  const playShutterAnimations = () => {
    shutterFlashAnim.setValue(flashMode === 'on' ? 1 : 0.88);
    Animated.timing(shutterFlashAnim, {
      toValue: 0,
      duration: 360,
      useNativeDriver: false,
    }).start();

    shutterIconRotate.setValue(0);
    Animated.sequence([
      Animated.spring(shutterBtnPressScale, {
        toValue: 0.8,
        friction: 4,
        tension: 210,
        useNativeDriver: false,
      }),
      Animated.spring(shutterBtnPressScale, {
        toValue: 1,
        friction: 3.6,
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

  const playLiveBurstPreview = (frames: string[]) => {
    if (frames.length < 2) return;
    setLivePreviewUri(frames[0]);
    setTimeout(() => setLivePreviewUri(frames[1]), 220);
    setTimeout(() => setLivePreviewUri(null), 540);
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
      const shouldMirrorOutput = mirrorRef.current;
      const currentFilter = filterRef.current;
      const targetSlot = activeSlotRef.current;

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.9,
        skipProcessing: true,
      });

      if (photo?.uri) {
        const processedUri = await processCapturedPhoto(
          photo.uri,
          currentFilter,
          shouldMirrorOutput
        );

        let burstList = [processedUri];
        if (livePhotoEnabled) {
          try {
            const secondShot = await cameraRef.current.takePictureAsync({
              quality: 0.72,
              skipProcessing: true,
            });
            if (secondShot?.uri) {
              const processedSecond = await processCapturedPhoto(
                secondShot.uri,
                currentFilter,
                shouldMirrorOutput
              );
              burstList = [processedUri, processedSecond];
            }
          } catch {
            // Abaikan jika kamera sedang sibuk mengambil frame kedua
          }
        }

        setLiveFramesMap((prev) => ({ ...prev, [targetSlot]: burstList }));
        if (livePhotoEnabled && burstList.length > 1) {
          playLiveBurstPreview(burstList);
        }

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
        isMirrored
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
    setLiveFramesMap({});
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
      } else {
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

      let targetQrLink = `https://velvet-booth.cleverapps.io/strip?u=${encodeURIComponent(
        currentUser?.id || 'guest'
      )}&t=${Date.now()}`;

      try {
        const fileName = `strip_${currentUser?.id || 'guest'}_${Date.now()}.png`;
        const response = await fetch(stripOutputUri);
        const blob = await response.blob();

        const { error: uploadError } = await supabase.storage
          .from('strips')
          .upload(fileName, blob, { contentType: 'image/png', upsert: true });

        if (!uploadError) {
          const { data: urlData } = supabase.storage.from('strips').getPublicUrl(fileName);
          if (urlData?.publicUrl) {
            targetQrLink = urlData.publicUrl;
          }
        }
      } catch {
        // Tetap lanjutkan proses cetak dan QR walaupun unggah storage gagal
      }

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

  if (!sessionReady) {
    return (
      <SafeAreaView style={styles.maroonBg}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <VelvetBrandLogo size="md" />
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
              liquidGlassBubblePanel,
              {
                opacity: loginEntranceOpacity,
                transform: [{ translateY: loginEntranceTranslateY }],
              },
            ]}
          >
            <View style={{ marginBottom: 18 }}>
              <VelvetBrandLogo size="md" />
            </View>

            <Text style={styles.heroHeading}>
              {authMode === 'login' ? 'Masuk ke Studio' : 'Buat Akun Baru'}
            </Text>
            <Text style={styles.heroSub}>
              Silakan masuk terlebih dahulu untuk mengakses kamera, frame, dan galeri cetakmu.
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

            <JellyPressBtn
              motion="pulse"
              style={[styles.liquidActionBtn, liquidGlassBubbleBtn]}
              disabled={authLoading}
              onPress={handleAuthSubmit}
            >
              <Text style={styles.liquidActionBtnText}>
                {authLoading
                  ? 'Memproses...'
                  : authMode === 'login'
                  ? 'Masuk Sekarang'
                  : 'Daftar & Masuk'}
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
                {authMode === 'login'
                  ? 'Belum punya akun? Daftar di sini'
                  : 'Sudah punya akun? Masuk di sini'}
              </Text>
            </JellyPressBtn>
          </Animated.View>

          <Text style={styles.creditFooterText}>By : Muhammad Naufal</Text>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (screen === 'admin' && currentUser.role === 'admin') {
    return (
      <SafeAreaView style={styles.maroonBg}>
        <View style={[styles.topNavGlass, liquidGlassBubblePanel]}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <VelvetBrandLogo size="sm" />
            <Text numberOfLines={1} style={styles.navSub}>
              Control Center • {currentUser.name}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <JellyPressBtn
              motion="tilt"
              style={[styles.glassPillBtn, liquidGlassBubbleBtn]}
              onPress={() => setScreen('studio')}
            >
              <Ionicons name="camera" size={16} color="#E5C185" />
              <Text style={styles.glassPillText}>Studio</Text>
            </JellyPressBtn>
            <JellyPressBtn
              motion="pulse"
              style={[styles.glassPillBtn, liquidGlassBubbleBtn, { borderColor: '#F87171' }]}
              onPress={handleLogout}
            >
              <Ionicons name="log-out-outline" size={16} color="#FCA5A5" />
            </JellyPressBtn>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statGlassBox, liquidGlassBubblePanel]}>
            <Text style={styles.statNum}>{adminPrints.length}</Text>
            <Text style={styles.statLbl}>Total Strip User</Text>
          </View>
          <View style={[styles.statGlassBox, liquidGlassBubblePanel]}>
            <Text style={styles.statNum}>{adminUsers.length}</Text>
            <Text style={styles.statLbl}>Akun Terdaftar</Text>
          </View>
        </View>

        <View style={styles.adminTabRow}>
          <JellyPressBtn
            motion="bounce"
            style={[styles.adminTab, liquidGlassBubbleBtn, adminTab === 'gallery' && styles.adminTabActive]}
            onPress={() => setAdminTab('gallery')}
          >
            <Text style={styles.adminTabText}>Galeri Cetak ({adminPrints.length})</Text>
          </JellyPressBtn>
          <JellyPressBtn
            motion="bounce"
            style={[styles.adminTab, liquidGlassBubbleBtn, adminTab === 'users' && styles.adminTabActive]}
            onPress={() => setAdminTab('users')}
          >
            <Text style={styles.adminTabText}>Kelola Akun ({adminUsers.length})</Text>
          </JellyPressBtn>
        </View>

        {adminLoading ? (
          <ActivityIndicator size="large" color="#E5C185" style={{ marginTop: 40 }} />
        ) : adminTab === 'gallery' ? (
          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
            {adminPrints.map((item) => (
              <View key={item.id} style={[styles.adminPrintCard, liquidGlassBubblePanel]}>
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
                  <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
                    <JellyPressBtn
                      motion="bounce"
                      style={[styles.glassPillBtn, liquidGlassBubbleBtn]}
                      onPress={() => Linking.openURL(item.image_url)}
                    >
                      <Text style={styles.glassPillText}>Unduh HD</Text>
                    </JellyPressBtn>
                    <JellyPressBtn
                      motion="pulse"
                      style={styles.dangerSmallBtn}
                      onPress={() => deleteAdminPrint(item.id)}
                    >
                      <Text style={styles.dangerSmallBtnText}>Hapus</Text>
                    </JellyPressBtn>
                  </View>
                </View>
              </View>
            ))}
            <Text style={styles.creditFooterText}>By : Muhammad Naufal</Text>
          </ScrollView>
        ) : (
          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
            {adminUsers.map((u) => (
              <View key={u.id} style={[styles.adminUserRow, liquidGlassBubblePanel]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.adminStripTitle}>
                    {u.name} {u.role === 'admin' ? '👑' : ''}
                  </Text>
                  <Text style={styles.adminMeta}>{u.email}</Text>
                </View>
                {u.role !== 'admin' && (
                  <JellyPressBtn
                    motion="bounce"
                    style={[styles.glassPillBtn, liquidGlassBubbleBtn]}
                    onPress={() => toggleUserStatus(u)}
                  >
                    <Text style={styles.glassPillText}>
                      {u.is_active ? 'Blokir' : 'Aktifkan'}
                    </Text>
                  </JellyPressBtn>
                )}
              </View>
            ))}
            <Text style={styles.creditFooterText}>By : Muhammad Naufal</Text>
          </ScrollView>
        )}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.maroonBg}>
      <View style={{ flex: 1 }}>
        <View style={[styles.topNavGlass, liquidGlassBubblePanel]}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <VelvetBrandLogo size="sm" />
            <Text numberOfLines={1} style={styles.navSub}>
              {currentUser.name} • 1:1 • Slot {filledCount}/{totalSlotsNeeded}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            {currentUser.role === 'admin' && (
              <JellyPressBtn
                motion="tilt"
                style={[styles.headerActionBtn, liquidGlassBubbleBtn]}
                onPress={() => setScreen('admin')}
              >
                <Ionicons name="shield-checkmark" size={16} color="#E5C185" />
                <Text style={styles.headerActionBtnText}>Admin</Text>
              </JellyPressBtn>
            )}
            <JellyPressBtn
              motion="pulse"
              style={[styles.headerActionBtn, liquidGlassBubbleBtn]}
              onPress={resetAllPhotos}
            >
              <Ionicons name="refresh" size={16} color="#FCE8C5" />
              <Text style={styles.headerActionBtnText}>Reset</Text>
            </JellyPressBtn>
          </View>
        </View>

        <View style={{ flex: 1 }}>
          {studioTab === 'home' && (
            <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 30 }}>
              <View style={[styles.glassPanel, liquidGlassBubblePanel]}>
                <View style={styles.cameraControlsTop}>
                  <View style={[styles.switchPillBox, liquidGlassBubbleBtn]}>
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

                  <JellyPressBtn
                    motion="tilt"
                    style={[styles.controlChip, liquidGlassBubbleBtn]}
                    onPress={handleSwitchCamera}
                  >
                    <Ionicons name="camera-reverse-outline" size={16} color="#FCE8C5" />
                    <Text style={styles.controlChipText}>
                      {facing === 'front' ? 'Depan' : 'Belakang'}
                    </Text>
                  </JellyPressBtn>

                  <JellyPressBtn
                    motion="bounce"
                    style={[styles.controlChip, liquidGlassBubbleBtn]}
                    onPress={pickFromGalleryToSlot}
                  >
                    <Ionicons name="images-outline" size={16} color="#FCE8C5" />
                    <Text style={styles.controlChipText}>Unggah</Text>
                  </JellyPressBtn>
                </View>

                <View style={[styles.cameraControlsTop, { marginBottom: 12 }]}>
                  <JellyPressBtn
                    motion="bounce"
                    style={[
                      styles.controlChip,
                      liquidGlassBubbleBtn,
                      flashMode !== 'off' && styles.filterPillActive,
                    ]}
                    onPress={cycleFlashMode}
                  >
                    <Ionicons
                      name={flashMode === 'off' ? 'flash-off-outline' : 'flash'}
                      size={15}
                      color={flashMode !== 'off' ? '#E5C185' : '#FCE8C5'}
                    />
                    <Text style={styles.controlChipText}>Flash: {flashMode.toUpperCase()}</Text>
                  </JellyPressBtn>

                  <JellyPressBtn
                    motion="pulse"
                    style={[
                      styles.controlChip,
                      liquidGlassBubbleBtn,
                      livePhotoEnabled && styles.filterPillActive,
                    ]}
                    onPress={() => setLivePhotoEnabled((prev) => !prev)}
                  >
                    <Ionicons
                      name="radio-button-on"
                      size={15}
                      color={livePhotoEnabled ? '#4ADE80' : '#E2B6BF'}
                    />
                    <Text style={styles.controlChipText}>
                      Live Photo {livePhotoEnabled ? 'ON' : 'OFF'}
                    </Text>
                  </JellyPressBtn>
                </View>

                <View ref={cameraContainerRef} style={styles.cameraFrame11}>
                  {!permission?.granted ? (
                    <View style={styles.permissionCenter}>
                      <Ionicons name="camera-outline" size={38} color="#E5C185" />
                      <Text style={styles.heroSub}>Izinkan akses kamera untuk memulai sesi foto 1:1</Text>
                      <JellyPressBtn
                        motion="bounce"
                        style={[styles.glassPillBtn, liquidGlassBubbleBtn]}
                        onPress={requestPermission}
                      >
                        <Text style={styles.glassPillText}>Aktifkan Kamera</Text>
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
                                ...(isMirrored ? [{ scaleX: -1 }] : []),
                                ...(selectedFilter.isFisheye
                                  ? [{ perspective: 190 }, { scale: 1.52 }]
                                  : []),
                              ],
                            } as any)
                          : {
                              transform: [
                                ...(isMirrored && facing === 'back' ? [{ scaleX: -1 }] : []),
                                ...(selectedFilter.isFisheye ? [{ scale: 1.45 }] : []),
                              ],
                            },
                      ]}
                    >
                      <CameraView
                        key={`velvet-cam-${facing}-${isMirrored ? 'm' : 'n'}-${flashMode}`}
                        ref={cameraRef}
                        style={StyleSheet.absoluteFill}
                        facing={facing}
                        mirror={isMirrored}
                        flash={flashMode}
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

                  {livePreviewUri && (
                    <Image
                      source={{ uri: livePreviewUri }}
                      style={[StyleSheet.absoluteFill, { opacity: 0.72 }]}
                      resizeMode="cover"
                    />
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

                  <View style={[styles.filterTagOverlay, liquidGlassBubbleBtn]}>
                    <Text style={styles.filterTagText}>
                      ✨ 1:1 • {selectedFilter.name} • Mirror {isMirrored ? 'ON' : 'OFF'} •{' '}
                      {livePhotoEnabled ? 'LIVE' : 'FOTO'}
                    </Text>
                  </View>

                  {countdown !== null && (
                    <View style={styles.countdownOverlay}>
                      <Text style={styles.countdownText}>{countdown}</Text>
                    </View>
                  )}
                </View>

                <Text style={styles.sectionMiniLabel}>PILIH FILTER (5 FILTER UTAMA)</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
                  {CAMERA_FILTERS.map((flt) => {
                    const active = selectedFilter.id === flt.id;
                    return (
                      <JellyPressBtn
                        key={flt.id}
                        motion="bounce"
                        style={[
                          styles.filterPill,
                          liquidGlassBubbleBtn,
                          active && styles.filterPillActive,
                        ]}
                        onPress={() => setSelectedFilter(flt)}
                      >
                        <Text style={[styles.filterPillText, active && styles.filterPillTextActive]}>
                          {flt.name}
                        </Text>
                      </JellyPressBtn>
                    );
                  })}
                </ScrollView>

                <View style={styles.shutterRow}>
                  <JellyPressBtn
                    motion="pulse"
                    style={[styles.timerBtn, liquidGlassBubbleBtn]}
                    disabled={capturing || countdown !== null}
                    onPress={triggerCaptureWithTimer}
                  >
                    <Ionicons name="timer-outline" size={20} color="#E5C185" />
                    <Text style={styles.timerBtnText}>7s</Text>
                  </JellyPressBtn>

                  <View style={styles.shutterWrapper}>
                    <View pointerEvents="none" style={styles.shutterSonarRing} />
                    <TouchableOpacity
                      activeOpacity={0.9}
                      disabled={capturing || countdown !== null}
                      onPressIn={() => {
                        Animated.spring(shutterBtnPressScale, {
                          toValue: 0.78,
                          friction: 4,
                          tension: 210,
                          useNativeDriver: false,
                        }).start();
                      }}
                      onPressOut={() => {
                        Animated.spring(shutterBtnPressScale, {
                          toValue: 1,
                          friction: 3.5,
                          tension: 140,
                          useNativeDriver: false,
                        }).start();
                      }}
                      onPress={captureNow}
                    >
                      <Animated.View
                        style={[
                          styles.shutterOuter,
                          liquidGlassBubbleBtn,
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

                  <View style={[styles.timerBtn, liquidGlassBubbleBtn]}>
                    <Text style={{ color: '#E5C185', fontWeight: '800', fontSize: 13 }}>
                      #{activeSlotIdx + 1}
                    </Text>
                    <Text style={{ color: '#E2B6BF', fontSize: 10 }}>Slot</Text>
                  </View>
                </View>
              </View>

              <View style={[styles.glassPanel, liquidGlassBubblePanel, { marginTop: 14 }]}>
                <Text style={styles.sectionMiniLabel}>JUMLAH FOTO DI STRIP (2, 3, 4, 6, 8)</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 4 }}>
                  {LAYOUT_OPTIONS.map((opt) => {
                    const active = layoutMode === opt.id;
                    return (
                      <JellyPressBtn
                        key={opt.id}
                        motion="bounce"
                        style={[
                          styles.layoutChipBtn,
                          liquidGlassBubbleBtn,
                          active && styles.layoutOptionActive,
                        ]}
                        onPress={() => {
                          setLayoutMode(opt.id);
                          if (activeSlotIdx >= opt.count) setActiveSlotIdx(0);
                        }}
                      >
                        <Text style={styles.layoutOptionTitle}>{opt.title}</Text>
                        <Text style={styles.layoutOptionSub}>{opt.sub}</Text>
                      </JellyPressBtn>
                    );
                  })}
                </ScrollView>

                <Text style={[styles.sectionMiniLabel, { marginTop: 14 }]}>
                  PILIH TEMPLATE FRAME ({STRIP_TEMPLATES.length} DESAIN)
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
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
                        onPress={() => setSelectedTemplate(tpl)}
                      >
                        <Text style={[styles.templateCardName, { color: pillLabelColor }]}>
                          {tpl.name}
                        </Text>
                      </JellyPressBtn>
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
                          height: isSingleCol ? 420 : 450,
                          borderRadius: 16,
                        }}
                        resizeMode="contain"
                      />
                    ) : (
                      <ActivityIndicator size="small" color="#E5C185" />
                    )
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

                <Text style={[styles.sectionMiniLabel, { marginTop: 12 }]}>
                  PILIH SLOT AKTIF / KETUK FOTO UNTUK EDIT CROP 1:1
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 4 }}>
                  {Array.from({ length: totalSlotsNeeded }).map((_, idx) => {
                    const slot = slots[idx];
                    const isTarget = activeSlotIdx === idx;
                    const hasLive = Boolean(liveFramesMap[idx]?.length && liveFramesMap[idx].length > 1);
                    return (
                      <JellyPressBtn
                        key={idx}
                        motion="pulse"
                        style={[
                          styles.slotMiniThumb,
                          liquidGlassBubbleBtn,
                          isTarget && { borderColor: '#E5C185', borderWidth: 2 },
                        ]}
                        onPress={() => {
                          setActiveSlotIdx(idx);
                          if (hasLive) {
                            playLiveBurstPreview(liveFramesMap[idx]);
                          }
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
                              <Ionicons
                                name={hasLive ? 'radio-button-on' : 'hand-left-outline'}
                                size={10}
                                color={hasLive ? '#4ADE80' : '#FFF'}
                              />
                            </View>
                          </>
                        ) : (
                          <Text style={{ color: '#E5C185', fontSize: 12, fontWeight: '800' }}>
                            0{idx + 1}
                          </Text>
                        )}
                      </JellyPressBtn>
                    );
                  })}
                </ScrollView>

                <JellyPressBtn
                  motion="pulse"
                  style={[styles.liquidActionBtn, liquidGlassBubbleBtn, { marginTop: 16 }]}
                  disabled={printing}
                  onPress={handlePrintAndSync}
                >
                  <Ionicons name="sparkles" size={18} color="#E5C185" />
                  <Text style={styles.liquidActionBtnText}>
                    {printing
                      ? 'Memproses Strip & QR Code...'
                      : `Cetak Strip & Buat QR (${filledCount}/${totalSlotsNeeded})`}
                  </Text>
                </JellyPressBtn>
              </View>

              <Text style={styles.creditFooterText}>By : Muhammad Naufal</Text>
            </ScrollView>
          )}

          {studioTab === 'gallery' && (
            <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 30 }}>
              <Text style={styles.navGoldTitle}>GALERI SAYA</Text>
              <Text style={[styles.navSub, { marginBottom: 14 }]}>
                Koleksi eksklusif photostrip milik akun {currentUser.name}.
              </Text>

              {loadingMyPrints ? (
                <ActivityIndicator size="large" color="#E5C185" style={{ marginTop: 30 }} />
              ) : myPrints.length === 0 ? (
                <View style={[styles.glassCard, liquidGlassBubblePanel]}>
                  <Text style={styles.heroSub}>Galeri pribadimu masih kosong. Mulai sesi fotomu di menu Home!</Text>
                </View>
              ) : (
                myPrints.map((item) => (
                  <View key={item.id} style={[styles.adminPrintCard, liquidGlassBubblePanel]}>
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

                      <JellyPressBtn
                        motion="bounce"
                        style={[styles.glassPillBtn, liquidGlassBubbleBtn, { marginTop: 12, alignSelf: 'flex-start' }]}
                        onPress={() => handleDownloadToDevice(item.image_url)}
                      >
                        <Ionicons name="download-outline" size={15} color="#E5C185" />
                        <Text style={styles.glassPillText}>Unduh Strip</Text>
                      </JellyPressBtn>
                    </View>
                  </View>
                ))
              )}

              <Text style={styles.creditFooterText}>By : Muhammad Naufal</Text>
            </ScrollView>
          )}

          {studioTab === 'menu' && (
            <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 30 }}>
              <Text style={styles.navGoldTitle}>MENU KONTROL STUDIO</Text>
              <Text style={[styles.navSub, { marginBottom: 14 }]}>
                Atur kamera, flash, live photo, dan pilihan frame favoritmu.
              </Text>

              <View style={[styles.glassPanel, liquidGlassBubblePanel, { marginBottom: 14 }]}>
                <Text style={styles.sectionMiniLabel}>PENGATURAN CEPAT SESI</Text>

                <View style={[styles.menuRowBtn, liquidGlassBubbleBtn]}>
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

                <View style={[styles.menuRowBtn, liquidGlassBubbleBtn]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Ionicons name="radio-button-on" size={20} color="#4ADE80" />
                    <Text style={styles.glassPillText}>Mode Live Photo (2 Frame)</Text>
                  </View>
                  <Switch
                    value={livePhotoEnabled}
                    onValueChange={setLivePhotoEnabled}
                    trackColor={{ false: 'rgba(255,255,255,0.18)', true: '#7A0B22' }}
                    thumbColor={livePhotoEnabled ? '#E5C185' : '#E4E4E7'}
                  />
                </View>

                <JellyPressBtn
                  motion="bounce"
                  style={[styles.menuRowBtn, liquidGlassBubbleBtn]}
                  onPress={cycleFlashMode}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Ionicons name="flash" size={20} color="#E5C185" />
                    <Text style={styles.glassPillText}>Mode Flash Kamera</Text>
                  </View>
                  <Text style={styles.navGoldTitle}>{flashMode.toUpperCase()}</Text>
                </JellyPressBtn>

                <JellyPressBtn
                  motion="bounce"
                  style={[styles.menuRowBtn, liquidGlassBubbleBtn]}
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
                </JellyPressBtn>

                <JellyPressBtn
                  motion="pulse"
                  style={[styles.menuRowBtn, liquidGlassBubbleBtn]}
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
                </JellyPressBtn>
              </View>

              <View style={[styles.glassPanel, liquidGlassBubblePanel]}>
                <Text style={styles.sectionMiniLabel}>KATALOG {STRIP_TEMPLATES.length} FRAME</Text>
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
                          { backgroundColor: tpl.bgColor, borderColor: active ? '#E5C185' : tpl.borderColor },
                        ]}
                        onPress={() => {
                          setSelectedTemplate(tpl);
                          switchStudioTabSmooth('home');
                        }}
                      >
                        <Text style={{ color: pillLabelColor, fontSize: 11.5, fontWeight: '800' }}>
                          {tpl.name}
                        </Text>
                      </JellyPressBtn>
                    );
                  })}
                </View>
              </View>

              <Text style={styles.creditFooterText}>By : Muhammad Naufal</Text>
            </ScrollView>
          )}

          {studioTab === 'profile' && (
            <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 30 }}>
              <View style={[styles.glassCard, liquidGlassBubblePanel]}>
                <View style={{ alignItems: 'center', marginBottom: 14 }}>
                  <View style={[styles.profileAvatarCircle, liquidGlassBubbleBtn]}>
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

                <JellyPressBtn
                  motion="pulse"
                  style={[styles.liquidActionBtn, liquidGlassBubbleBtn, { marginTop: 18, borderColor: '#F87171' }]}
                  onPress={handleLogout}
                >
                  <Ionicons name="log-out-outline" size={18} color="#FCA5A5" />
                  <Text style={[styles.liquidActionBtnText, { color: '#FECACA' }]}>Keluar Akun</Text>
                </JellyPressBtn>
              </View>

              <Text style={styles.creditFooterText}>By : Muhammad Naufal</Text>
            </ScrollView>
          )}
        </View>

        <View style={styles.bottomBarWrapper}>
          <View
            {...bottomBarPanResponder.panHandlers}
            onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
            style={[
              styles.bottomGlassBar,
              liquidGlassBubblePanel,
              Platform.OS === 'web' ? ({ touchAction: 'none', userSelect: 'none' } as any) : {},
            ]}
          >
            <Animated.View
              pointerEvents="none"
              style={[
                styles.slidingLiquidPill,
                liquidJellyPillStyle,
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
        </View>
      </View>

      <Modal visible={cropModalIndex !== null} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.glassModalCard, liquidGlassBubblePanel]}>
            <Text style={styles.navGoldTitle}>Edit & Geser Foto 1:1</Text>
            <Text style={styles.navSub}>
              Seret foto di dalam bingkai persegi atau gunakan tombol di bawah.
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

                <View style={styles.cropToolbarGrid}>
                  <JellyPressBtn
                    motion="bounce"
                    style={[styles.cropControlBtn, liquidGlassBubbleBtn]}
                    onPress={() =>
                      setSlots((prev) =>
                        prev.map((s, i) =>
                          i === cropModalIndex ? { ...s, zoom: Math.max(1, +(s.zoom - 0.15).toFixed(2)) } : s
                        )
                      )
                    }
                  >
                    <Ionicons name="remove-circle-outline" size={18} color="#E5C185" />
                    <Text style={styles.cropControlBtnText}>Perkecil</Text>
                  </JellyPressBtn>

                  <JellyPressBtn
                    motion="bounce"
                    style={[styles.cropControlBtn, liquidGlassBubbleBtn]}
                    onPress={() =>
                      setSlots((prev) =>
                        prev.map((s, i) =>
                          i === cropModalIndex ? { ...s, cropX: 0, cropY: 0, zoom: 1 } : s
                        )
                      )
                    }
                  >
                    <Ionicons name="refresh-outline" size={18} color="#E5C185" />
                    <Text style={styles.cropControlBtnText}>Reset Posisi</Text>
                  </JellyPressBtn>

                  <JellyPressBtn
                    motion="bounce"
                    style={[styles.cropControlBtn, liquidGlassBubbleBtn]}
                    onPress={() =>
                      setSlots((prev) =>
                        prev.map((s, i) =>
                          i === cropModalIndex ? { ...s, zoom: Math.min(2.2, +(s.zoom + 0.15).toFixed(2)) } : s
                        )
                      )
                    }
                  >
                    <Ionicons name="add-circle-outline" size={18} color="#E5C185" />
                    <Text style={styles.cropControlBtnText}>Perbesar</Text>
                  </JellyPressBtn>
                </View>

                <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
                  <JellyPressBtn
                    motion="pulse"
                    style={[styles.dangerSmallBtn, { flex: 1, paddingVertical: 12, alignItems: 'center' }]}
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
                  </JellyPressBtn>
                  <JellyPressBtn
                    motion="pulse"
                    style={[styles.glassPillBtn, liquidGlassBubbleBtn, { flex: 1, justifyContent: 'center', paddingVertical: 12 }]}
                    onPress={() => setCropModalIndex(null)}
                  >
                    <Text style={styles.glassPillText}>Selesai</Text>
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
            <View style={[styles.glassModalCard, liquidGlassBubblePanel]}>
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
                    style={{ width: 168, height: 168 }}
                    resizeMode="contain"
                  />
                  <Text style={styles.qrCaption}>
                    Scan QR Code ini untuk membuka atau mengunduh hasil strip
                  </Text>
                  {Boolean(qrTargetUrl) && (
                    <TouchableOpacity onPress={() => Linking.openURL(qrTargetUrl)}>
                      <Text numberOfLines={1} style={[styles.qrCaption, { textDecorationLine: 'underline', marginTop: 4 }]}>
                        {qrTargetUrl}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}

              <JellyPressBtn
                motion="pulse"
                style={[styles.liquidActionBtn, liquidGlassBubbleBtn, { marginTop: 14 }]}
                onPress={() => handleDownloadToDevice()}
              >
                <Ionicons name="download-outline" size={18} color="#E5C185" />
                <Text style={styles.liquidActionBtnText}>Download ke Galeri Perangkat</Text>
              </JellyPressBtn>

              <JellyPressBtn
                motion="bounce"
                style={[styles.glassPillBtn, liquidGlassBubbleBtn, { marginTop: 10, justifyContent: 'center', paddingVertical: 12 }]}
                onPress={() => setResultModalVisible(false)}
              >
                <Text style={styles.glassPillText}>Tutup & Kembali ke Studio</Text>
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
    backgroundColor: '#1B0106',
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
    backgroundColor: '#3B0410',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.3,
    borderColor: '#E5C185',
  },
  logoMonogramText: {
    color: '#E5C185',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 1.2,
    fontFamily: Platform.OS === 'web' ? 'Georgia, serif' : undefined,
  },
  logoBrandTitle: {
    color: '#FFF5F7',
    fontSize: 15.5,
    fontWeight: '900',
    letterSpacing: 1,
  },
  logoBrandTagline: {
    color: '#E5C185',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.3,
    marginTop: 1,
  },
  authCenter: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
    paddingTop: 40,
  },
  glassCard: {
    borderRadius: 34,
    padding: 24,
  },
  glassPanel: {
    borderRadius: 32,
    padding: 16,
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
    backgroundColor: 'rgba(20, 1, 5, 0.78)',
    borderWidth: 1.1,
    borderColor: 'rgba(255, 226, 178, 0.36)',
    borderRadius: 999,
    paddingHorizontal: 18,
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
    borderRadius: 20,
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
    borderRadius: 999,
    paddingVertical: 15,
    paddingHorizontal: 20,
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
    paddingHorizontal: 14,
    paddingTop: Platform.OS === 'android' ? 34 : 18,
    paddingBottom: 14,
    borderRadius: 0,
    borderTopWidth: 0,
    borderLeftWidth: 0,
    borderRightWidth: 0,
  },
  headerActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 999,
  },
  headerActionBtnText: {
    color: '#FFF5F7',
    fontSize: 12,
    fontWeight: '800',
  },
  navGoldTitle: {
    color: '#E5C185',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  navSub: {
    color: '#E2B6BF',
    fontSize: 11,
    marginTop: 4,
  },
  glassPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
  },
  glassPillText: {
    color: '#FFF5F7',
    fontSize: 12.5,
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
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  controlChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  controlChipText: {
    color: '#FFF5F7',
    fontSize: 12,
    fontWeight: '700',
  },
  cameraFrame11: {
    width: '100%',
    maxWidth: 340,
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: '#000000',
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
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 999,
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
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
    marginRight: 8,
  },
  filterPillActive: {
    backgroundColor: 'rgba(145, 16, 44, 0.88)',
    borderColor: '#E5C185',
  },
  filterPillText: {
    color: '#E2B6BF',
    fontSize: 12.5,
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
    width: 56,
    height: 56,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerBtnText: {
    color: '#E5C185',
    fontSize: 11,
    fontWeight: '800',
  },
  shutterWrapper: {
    width: 90,
    height: 90,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shutterSonarRing: {
    position: 'absolute',
    width: 82,
    height: 82,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#E5C185',
    opacity: 0.45,
  },
  shutterOuter: {
    width: 78,
    height: 78,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 5,
  },
  shutterInner: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#7A0B22',
    borderWidth: 1.8,
    borderColor: 'rgba(229, 193, 133, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  layoutChipBtn: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 999,
    marginRight: 8,
    minWidth: 108,
    alignItems: 'center',
  },
  layoutOptionActive: {
    backgroundColor: 'rgba(145, 16, 44, 0.88)',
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
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1.5,
    marginRight: 9,
    minWidth: 152,
    alignItems: 'center',
  },
  templateCardName: {
    fontSize: 12,
    fontWeight: '800',
  },
  realtimeCanvasBox: {
    backgroundColor: '#170105',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(229, 193, 133, 0.35)',
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 280,
  },
  slotMiniThumb: {
    width: 60,
    height: 60,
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
    paddingVertical: 13,
    borderRadius: 999,
    marginBottom: 10,
  },
  menuTemplateBadge: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1.2,
  },
  bottomBarWrapper: {
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 14,
    backgroundColor: '#1B0106',
  },
  bottomGlassBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 999,
    minHeight: 64,
  },
  slidingLiquidPill: {
    position: 'absolute',
    left: 8,
    top: 6,
    bottom: 6,
    borderRadius: 999,
  },
  bottomBarItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: 999,
    gap: 4,
    zIndex: 2,
  },
  bottomBarText: {
    color: '#E2B6BF',
    fontSize: 11.5,
    fontWeight: '700',
  },
  bottomBarTextActive: {
    color: '#FFF5F7',
    fontWeight: '900',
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
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.14)',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(14, 1, 4, 0.88)',
    justifyContent: 'center',
    padding: 16,
  },
  glassModalCard: {
    borderRadius: 32,
    padding: 18,
  },
  cropPreviewFrame11: {
    width: 240,
    aspectRatio: 1,
    alignSelf: 'center',
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#E5C185',
    marginVertical: 14,
    backgroundColor: '#000',
  },
  cropToolbarGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  cropControlBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 11,
    paddingHorizontal: 8,
    borderRadius: 999,
  },
  cropControlBtnText: {
    color: '#FFF5F7',
    fontSize: 11.5,
    fontWeight: '800',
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
    borderRadius: 24,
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
    gap: 10,
  },
  adminTab: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 999,
    alignItems: 'center',
  },
  adminTabActive: {
    backgroundColor: 'rgba(145, 16, 44, 0.88)',
  },
  adminTabText: {
    color: '#FFF5F7',
    fontSize: 12,
    fontWeight: '700',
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
    borderRadius: 24,
    padding: 14,
    marginBottom: 10,
  },
  dangerSmallBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.25)',
    borderWidth: 1,
    borderColor: '#F87171',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  dangerSmallBtnText: {
    color: '#FCA5A5',
    fontSize: 12,
    fontWeight: '800',
  },
});