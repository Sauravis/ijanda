import { DefaultTheme } from '@react-navigation/native';
import { colors } from './colors';
import { fontFamily } from './fonts';

// Tema de React Navigation con la paleta La Janda.
// Con fuentes personalizadas se usa fontWeight 'normal': el peso lo define cada familia.
export const navigationTheme = {
    ...DefaultTheme,
    colors: {
        ...DefaultTheme.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
        notification: colors.accent,
    },
    fonts: {
        regular: { fontFamily: fontFamily.regular, fontWeight: 'normal' },
        medium: { fontFamily: fontFamily.medium, fontWeight: 'normal' },
        bold: { fontFamily: fontFamily.semibold, fontWeight: 'normal' },
        heavy: { fontFamily: fontFamily.display, fontWeight: 'normal' },
    },
};

// Cabeceras de las pilas (y de las pestañas que muestran cabecera propia).
export const headerOptions = {
    headerStyle: { backgroundColor: colors.surface },
    headerTintColor: colors.primary,
    headerTitleStyle: {
        fontFamily: fontFamily.display,
        fontSize: 20,
        color: colors.text,
    },
    headerShadowVisible: false,
    headerBackButtonDisplayMode: 'minimal',
};

// Altura de la barra de pestañas sin contar la zona segura inferior.
// La altura por defecto (49) solo deja ~11 px para la etiqueta y recorta Inter a 12 px.
export const TAB_BAR_HEIGHT = 58;

// Barra de pestañas inferior. Recibe los insets de la zona segura para sumar el inferior
// (indicador de inicio en iPhone, barra de gestos en Android): al fijar una altura
// propia, React Navigation ya no lo suma por su cuenta.
// Inactivo en textMuted (6.7:1) y no en textSubtle (3.6:1), porque las etiquetas son texto pequeño.
export const getTabBarOptions = (insets) => ({
    tabBarActiveTintColor: colors.primary,
    tabBarInactiveTintColor: colors.textMuted,
    tabBarStyle: {
        backgroundColor: colors.surface,
        borderTopColor: colors.border,
        borderTopWidth: 1,
        height: TAB_BAR_HEIGHT + (insets?.bottom ?? 0),
    },
    tabBarLabelStyle: {
        fontFamily: fontFamily.semibold,
        fontSize: 12,
        lineHeight: 16,
    },
});
