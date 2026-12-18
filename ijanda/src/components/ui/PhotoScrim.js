import React, { useState } from 'react';
import { PixelRatio, Platform, StyleSheet, View } from 'react-native';

// Color base del velo: el tono "ink" de la paleta (#23261E).
const INK_RGB = '35, 38, 30';

// Alto aproximado de cada franja. Con franjas finas el escalonado no se aprecia.
const STRIPE_HEIGHT = 3;

/**
 * Velo degradado para escribir sobre fotografías con buen contraste.
 * Se construye con franjas de opacidad progresiva, sin dependencias nativas
 * (no requiere expo-linear-gradient).
 *
 * Las franjas se colocan en píxeles físicos exactos a partir del alto medido:
 * si sus bordes cayeran en fracciones de píxel, entre franjas aparecerían
 * líneas claras visibles sobre la foto.
 *
 * En web se usa un único degradado CSS (linear-gradient) con los mismos puntos:
 * con escalas de pantalla no enteras (125 %, 150 %, zoom del navegador) los bordes
 * de las franjas no coinciden con píxeles físicos y se ven líneas horizontales.
 *
 * <PhotoScrim stops={[[0, 0.4], [0.4, 0.05], [1, 0.85]]} />
 *
 * @param {Array<[number, number]>} stops  Pares [posición 0–1, opacidad 0–1], ordenados.
 */
export default function PhotoScrim(props) {
    return Platform.OS === 'web' ? <WebScrim {...props} /> : <StripedScrim {...props} />;
}

function WebScrim({ stops = [[0, 0], [1, 0.8]], style }) {
    const gradient = stops
        .map(([position, alpha]) => `rgba(${INK_RGB}, ${alpha}) ${(position * 100).toFixed(2)}%`)
        .join(', ');
    return (
        <View
            pointerEvents="none"
            aria-hidden
            style={[StyleSheet.absoluteFill, { backgroundImage: `linear-gradient(to bottom, ${gradient})` }, style]}
        />
    );
}

function StripedScrim({ stops = [[0, 0], [1, 0.8]], style }) {
    const [height, setHeight] = useState(0);

    const alphaAt = (t) => {
        for (let i = 0; i < stops.length - 1; i++) {
            const [p0, a0] = stops[i];
            const [p1, a1] = stops[i + 1];
            if (t >= p0 && t <= p1) {
                return a0 + ((t - p0) / (p1 - p0 || 1)) * (a1 - a0);
            }
        }
        return t < stops[0][0] ? stops[0][1] : stops[stops.length - 1][1];
    };

    const steps = Math.max(1, Math.ceil(height / STRIPE_HEIGHT));
    const edge = (i) => PixelRatio.roundToNearestPixel((i * height) / steps);

    return (
        <View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, style]}
            aria-hidden
            onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
        >
            {height > 0 &&
                Array.from({ length: steps }, (_, i) => {
                    const top = edge(i);
                    return (
                        <View
                            key={i}
                            style={{
                                position: 'absolute',
                                left: 0,
                                right: 0,
                                top,
                                height: edge(i + 1) - top,
                                backgroundColor: `rgba(${INK_RGB}, ${alphaAt((i + 0.5) / steps).toFixed(3)})`,
                            }}
                        />
                    );
                })}
        </View>
    );
}
