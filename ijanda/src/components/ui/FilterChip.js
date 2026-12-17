import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AppText from './AppText';
import { colors, radius, spacing, touchTarget } from '../../theme';

/**
 * Chip de filtro de selección única. Se usa dentro de un grupo con
 * role="radiogroup": cada chip es una opción (role="radio" + aria-checked).
 *
 * <FilterChip label="Playas" selected={id === 2} onPress={() => setId(2)} />
 */
export default function FilterChip({ label, selected = false, onPress, style }) {
    return (
        <Pressable
            onPress={onPress}
            role="radio"
            aria-checked={selected}
            aria-label={label}
            style={({ pressed }) => [
                styles.chip,
                selected ? styles.selected : styles.unselected,
                pressed && !selected && styles.pressed,
                style,
            ]}
        >
            {selected ? (
                <MaterialCommunityIcons name="check" size={16} color={colors.onPrimary} style={styles.icon} aria-hidden />
            ) : null}
            <AppText variant="label" color={selected ? 'onPrimary' : 'text'} numberOfLines={1}>
                {label}
            </AppText>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: touchTarget - 4,
        paddingHorizontal: spacing.md,
        borderRadius: radius.pill,
        borderWidth: 1,
    },
    unselected: {
        backgroundColor: colors.surface,
        borderColor: colors.borderStrong,
    },
    selected: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    pressed: {
        backgroundColor: colors.primarySoft,
    },
    icon: {
        marginRight: spacing.xxs,
    },
});
