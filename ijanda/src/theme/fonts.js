// Se importa cada peso desde su subruta: el índice del paquete incluiría los 18 pesos
// de cada familia en el bundle (~7,6 MB). Así solo se empaquetan los 5 que se usan (~1,2 MB).
import { Fraunces_500Medium } from '@expo-google-fonts/fraunces/500Medium';
import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces/600SemiBold';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';

// Nombres de familia que se registran al cargar las fuentes (ver App.js).
// Con fuentes personalizadas no se usa `fontWeight`: cada peso es una familia distinta
// (en Android, combinar fontFamily + fontWeight puede provocar que se use la fuente del sistema).
export const fontFamily = {
    display: 'Fraunces_600SemiBold',
    displayMedium: 'Fraunces_500Medium',
    regular: 'Inter_400Regular',
    medium: 'Inter_500Medium',
    semibold: 'Inter_600SemiBold',
};

// Mapa que se pasa a useFonts(): solo se cargan los 5 pesos que usa el diseño.
export const fontAssets = {
    Fraunces_500Medium,
    Fraunces_600SemiBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
};
