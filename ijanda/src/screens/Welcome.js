import React, { useState, useEffect } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CategoryGrid from '../components/CategoryGrid';
import { AppText, PhotoScrim } from '../components/ui';
import { colors, fontFamily, radius, spacing } from '../theme';
import { HERO_IMAGE } from '../constants/categories';

const CONTENT_MAX_WIDTH = 720; // en tablet/web el contenido no se estira de lado a lado

// Calcula tamaño y desplazamiento para que la imagen cubra el contenedor ("cover")
// manteniendo visible su punto de interés (focalX/focalY), en vez de recortar por el centro.
function coverWithFocalPoint(containerW, containerH, { aspectRatio, focalX = 0.5, focalY = 0.5 }) {
  let width = containerW;
  let height = containerW / aspectRatio;
  if (height < containerH) {
    height = containerH;
    width = containerH * aspectRatio;
  }
  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
  return {
    width,
    height,
    left: clamp(containerW / 2 - focalX * width, containerW - width, 0),
    top: clamp(containerH / 2 - focalY * height, containerH - height, 0),
  };
}

export default function Welcome({ setIsLoggedIn, navigation }) {
  const [user, setUser] = useState(null);
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();

  useEffect(() => {
    const loadUser = async () => {
      try {
        const jsonValue = await AsyncStorage.getItem('user');
        setUser(jsonValue != null ? JSON.parse(jsonValue) : null);
      } catch (e) {
        console.error('Error loading user:', e);
      }
    };
    loadUser();
  }, []);

  // Al poner isLoggedIn a false, AppNavigator muestra el flujo de acceso (Home).
  // No hace falta navigation.reset: 'Home' no existe dentro de las pestañas y solo generaba un aviso.
  const handleLogout = async () => {
    await AsyncStorage.removeItem('user');
    setIsLoggedIn(false);
  };

  const handleCategorySelect = (categoryName) => {
    navigation.navigate('PlaceListScreen', { category: categoryName });
  };

  // Cabecera fotográfica: ~46 % del alto de pantalla, con límites para móviles pequeños y tablets.
  const heroHeight = Math.round(Math.min(Math.max(windowHeight * 0.46, 320), 440)) + insets.top;
  const heroImageFrame = coverWithFocalPoint(windowWidth, heroHeight, HERO_IMAGE);
  const greetingName = user?.username?.trim();

  return (
    <View style={styles.root}>
      {/* Iconos claros sobre la foto; oscuros cuando otra pantalla está delante. */}
      <StatusBar style={isFocused ? 'light' : 'dark'} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ---------- Cabecera con fotografía ---------- */}
        <View style={[styles.hero, { height: heroHeight }]}>
          <Image
            source={HERO_IMAGE.source}
            style={[styles.heroImage, heroImageFrame]}
            resizeMode="cover"
            role="img"
            aria-label={HERO_IMAGE.label}
          />
          {/* Velo: oscurece arriba (barra de estado y marca) y sobre todo abajo (titular sobre arena clara). */}
          <PhotoScrim stops={[[0, 0.55], [0.22, 0.12], [0.42, 0.18], [0.6, 0.62], [0.8, 0.8], [1, 0.88]]} />

          <View style={[styles.heroTop, { paddingTop: insets.top + spacing.sm }]}>
            <View style={styles.brand}>
              <View style={styles.brandMark}>
                <MaterialCommunityIcons name="map-marker" size={16} color={colors.primary} />
              </View>
              <AppText style={styles.brandText}>iJanda</AppText>
            </View>

            <Pressable
              onPress={handleLogout}
              role="button"
              aria-label="Cerrar sesión"
              hitSlop={8}
              style={({ pressed }) => [styles.iconButton, pressed && styles.iconButtonPressed]}
            >
              <MaterialCommunityIcons name="logout" size={20} color={colors.warmWhite} />
            </Pressable>
          </View>

          <View style={styles.heroBottom}>
            <AppText variant="caption" color="warmWhite" style={styles.heroKicker}>
              La Janda · Cádiz
            </AppText>
            <AppText variant="display" color="warmWhite">
              Vive La Janda.
            </AppText>
            <AppText variant="body" color="warmWhite" style={styles.heroTagline}>
              Explora. Descubre. Disfruta.
            </AppText>
          </View>
        </View>

        {/* ---------- Contenido ---------- */}
        <View style={styles.sheet}>
          <View style={styles.sheetInner}>
            <AppText variant="h2">
              {greetingName ? `Hola, ${greetingName}` : 'Hola'}
            </AppText>
            <AppText variant="body" color="textMuted" style={styles.subtitle}>
              ¿Qué te apetece descubrir hoy?
            </AppText>

            <AppText variant="h3" style={styles.sectionTitle}>
              Elige una categoría
            </AppText>
            <CategoryGrid onSelectCategory={handleCategorySelect} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },

  // Cabecera
  hero: {
    width: '100%',
    justifyContent: 'space-between',
    overflow: 'hidden',
    backgroundColor: colors.olive700, // visible mientras carga la foto
  },
  heroImage: {
    position: 'absolute',
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandMark: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    backgroundColor: colors.warmWhite,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
  },
  brandText: {
    fontFamily: fontFamily.display,
    fontSize: 24,
    lineHeight: 30,
    color: colors.warmWhite,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 252, 247, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 252, 247, 0.35)',
  },
  iconButtonPressed: {
    backgroundColor: 'rgba(255, 252, 247, 0.3)',
  },
  heroBottom: {
    paddingHorizontal: spacing.lg,
    // deja sitio para que la hoja de contenido se superponga sin tapar el texto
    paddingBottom: spacing.xl + radius.lg,
  },
  heroKicker: {
    marginBottom: spacing.xxs,
  },
  heroTagline: {
    marginTop: spacing.xxs,
  },

  // Hoja de contenido superpuesta a la foto
  sheet: {
    marginTop: -radius.lg,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    backgroundColor: colors.background,
    paddingTop: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  sheetInner: {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
  },
  subtitle: {
    marginTop: spacing.xxs,
  },
  sectionTitle: {
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
});
