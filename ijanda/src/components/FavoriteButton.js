import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFavorites } from '../context/FavoriteContext';
import { colors, radius } from '../theme';

const SIZE = 44; // área táctil mínima (Apple HIG)

/**
 * Botón de favorito (corazón) para tarjetas y detalle.
 * Usa el contexto de favoritos: una sola petición por pulsación y estado compartido
 * entre pantallas. El error se notifica con onError para que la pantalla lo muestre.
 *
 * @param {number} placeId
 * @param {string} placeName  Para la etiqueta accesible.
 * @param {(message: string) => void} onError
 */
export default function FavoriteButton({ placeId, placeName, onError, style }) {
    const { isFavorite, addFavorite, removeFavoriteById } = useFavorites();
    const [busy, setBusy] = useState(false);
    const fav = isFavorite(placeId);

    const toggle = async () => {
        if (busy) return;
        setBusy(true);
        try {
            const ok = fav ? await removeFavoriteById(placeId) : await addFavorite(placeId);
            if (!ok) throw new Error('respuesta sin éxito');
        } catch (error) {
            console.error('Error actualizando favoritos:', error);
            onError?.(
                fav
                    ? 'No se pudo quitar de favoritos. Inténtalo de nuevo.'
                    : 'No se pudo guardar en favoritos. Inténtalo de nuevo.'
            );
        } finally {
            setBusy(false);
        }
    };

    const label = fav ? `Quitar ${placeName} de favoritos` : `Guardar ${placeName} en favoritos`;

    return (
        <Pressable
            onPress={toggle}
            disabled={busy}
            role="button"
            aria-label={label}
            aria-busy={busy}
            aria-disabled={busy}
            hitSlop={4}
            style={({ pressed }) => [styles.button, pressed && styles.pressed, style]}
        >
            {busy ? (
                <ActivityIndicator size="small" color={colors.primary} />
            ) : (
                <MaterialCommunityIcons
                    name={fav ? 'heart' : 'heart-outline'}
                    size={22}
                    color={fav ? colors.accent : colors.primary}
                />
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        width: SIZE,
        height: SIZE,
        borderRadius: radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255, 252, 247, 0.94)', // warmWhite translúcido sobre la foto
    },
    pressed: {
        transform: [{ scale: 0.92 }],
    },
});
