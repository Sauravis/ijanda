import { fontFamily } from './fonts';

// Escala tipográfica: Fraunces para títulos, Inter para texto e interfaz.
export const typography = {
    display: {
        fontFamily: fontFamily.display,
        fontSize: 34,
        lineHeight: 40,
    },
    h1: {
        fontFamily: fontFamily.display,
        fontSize: 28,
        lineHeight: 34,
    },
    h2: {
        fontFamily: fontFamily.displayMedium,
        fontSize: 22,
        lineHeight: 28,
    },
    h3: {
        fontFamily: fontFamily.semibold,
        fontSize: 17,
        lineHeight: 22,
    },
    body: {
        fontFamily: fontFamily.regular,
        fontSize: 16,
        lineHeight: 24,
    },
    bodySm: {
        fontFamily: fontFamily.regular,
        fontSize: 14,
        lineHeight: 20,
    },
    label: {
        fontFamily: fontFamily.semibold,
        fontSize: 15,
        lineHeight: 20,
    },
    caption: {
        fontFamily: fontFamily.medium,
        fontSize: 12,
        lineHeight: 16,
        letterSpacing: 0.4,
        textTransform: 'uppercase',
    },
};

export default typography;
