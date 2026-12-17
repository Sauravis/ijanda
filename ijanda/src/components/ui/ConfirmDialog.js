import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import AppText from './AppText';
import Button from './Button';
import { colors, radius, shadows, spacing } from '../../theme';

/**
 * Diálogo de confirmación propio. Sustituye a Alert.alert, que en web no muestra nada.
 * Se cierra con «Cancelar», tocando fuera, con el botón atrás de Android o con Escape en web.
 *
 * <ConfirmDialog
 *   visible={open}
 *   title="¿Cerrar sesión?"
 *   message="…"
 *   confirmLabel="Cerrar sesión"
 *   onConfirm={...}
 *   onCancel={() => setOpen(false)}
 * />
 */
export default function ConfirmDialog({
    visible,
    title,
    message,
    confirmLabel = 'Aceptar',
    cancelLabel = 'Cancelar',
    confirmIcon,
    onConfirm,
    onCancel,
    loading = false,
    error = null,
}) {
    const cancel = () => {
        if (!loading) onCancel?.();
    };

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={cancel}>
            <View style={styles.backdrop}>
                {/* Tocar fuera del diálogo equivale a cancelar. */}
                <Pressable style={StyleSheet.absoluteFill} onPress={cancel} aria-hidden />
                <View style={styles.dialog} role="alertdialog" aria-modal aria-label={title}>
                    <AppText variant="h2" style={styles.title}>
                        {title}
                    </AppText>
                    {message ? (
                        <AppText variant="body" color="textMuted" style={styles.message}>
                            {message}
                        </AppText>
                    ) : null}
                    {error ? (
                        <AppText variant="bodySm" color="error" role="alert" style={styles.error}>
                            {error}
                        </AppText>
                    ) : null}
                    <View style={styles.actions}>
                        <Button
                            title={cancelLabel}
                            variant="secondary"
                            onPress={cancel}
                            disabled={loading}
                            fullWidth={false}
                            style={styles.action}
                        />
                        <Button
                            title={confirmLabel}
                            icon={confirmIcon}
                            onPress={onConfirm}
                            loading={loading}
                            fullWidth={false}
                            style={styles.action}
                        />
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing.lg,
        backgroundColor: colors.overlay,
    },
    dialog: {
        width: '100%',
        maxWidth: 420,
        padding: spacing.xl,
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
        ...shadows.raised,
    },
    title: {
        marginBottom: spacing.xs,
    },
    message: {
        marginBottom: spacing.lg,
    },
    error: {
        marginTop: -spacing.sm,
        marginBottom: spacing.md,
    },
    actions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'flex-end',
        gap: spacing.sm,
    },
    action: {
        flexGrow: 1,
    },
});
