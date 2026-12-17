// Paleta "La Janda": olivares y alcornocales (oliva), arena de El Palmar y Bolonia,
// cal de los pueblos blancos (crema) y tejas de Vejer (terracota).
//
// Contrastes comprobados (WCAG):
//   warmWhite sobre olive700 ........ 9.25:1  (botón primario)
//   ink sobre cream ................ 13.64:1  (texto principal)
//   inkMuted sobre warmWhite ........ 6.72:1  (texto secundario)
//   terracotta sobre warmWhite ...... 5.65:1
//   olive700 sobre olive100 ......... 7.34:1  (chips)
//   inkSubtle sobre warmWhite ....... 3.64:1  -> solo iconos, placeholders o texto grande

export const palette = {
    olive900: '#2B3420',
    olive700: '#3E4A2B',
    olive500: '#6B7A4F',
    olive100: '#E7E3D0',

    sand300: '#DCCBA6',
    sand100: '#EFE6D4',

    cream: '#F6F1E7',
    warmWhite: '#FFFCF7',

    ink: '#23261E',
    inkMuted: '#5E5A4F',
    inkSubtle: '#8A8475',

    border: '#E5DCCB',

    terracotta: '#A9472F',
    error: '#9C3B2E',

    overlay: 'rgba(35, 38, 30, 0.55)',
    transparent: 'transparent',
};

// Nombres semánticos: los componentes deben usar estos, no la paleta directamente.
export const colors = {
    ...palette,

    primary: palette.olive700,
    primaryPressed: palette.olive900,
    primarySoft: palette.olive100,
    onPrimary: palette.warmWhite,

    accent: palette.terracotta,

    background: palette.cream,
    surface: palette.warmWhite,
    surfaceAlt: palette.sand100,

    text: palette.ink,
    textMuted: palette.inkMuted,
    textSubtle: palette.inkSubtle,
    textOnDark: palette.warmWhite,

    borderStrong: palette.sand300,
    focus: palette.olive500,
    disabled: palette.sand300,
};

export default colors;
