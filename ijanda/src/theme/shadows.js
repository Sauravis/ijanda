import { palette } from './colors';

// Sombras suaves y cálidas (tono oliva en lugar de negro puro).
export const shadows = {
    none: {
        shadowColor: 'transparent',
        shadowOpacity: 0,
        shadowRadius: 0,
        shadowOffset: { width: 0, height: 0 },
        elevation: 0,
    },
    card: {
        shadowColor: palette.olive700,
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 4 },
        elevation: 2,
    },
    raised: {
        shadowColor: palette.olive900,
        shadowOpacity: 0.14,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 6 },
        elevation: 4,
    },
};

export default shadows;
