import React, { useState, useEffect, useRef } from 'react';
import {
    Image,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    View,
    useWindowDimensions,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Button, PhotoScrim, TextField } from '../components/ui';
import { colors, fontFamily, radius, spacing, touchTarget } from '../theme';
import { HERO_IMAGE } from '../constants/categories';
import { coverWithFocalPoint } from '../utils/imageLayout';
import { login, register, getAuthErrorMessage, AuthError } from '../services/authService';
import { saveSession } from '../services/session';

// Límites alineados con la tabla users (username VARCHAR(50), email VARCHAR(255)).
const USERNAME_MIN = 3;
const USERNAME_MAX = 50;
const EMAIL_MAX = 255;
const PASSWORD_MIN = 8; // el mismo mínimo que exige la API
// bcrypt (PASSWORD_DEFAULT en PHP) solo tiene en cuenta los primeros 72 bytes
// en UTF-8: una letra con tilde o la ñ ocupan 2 bytes y un emoji, 4.
const PASSWORD_MAX_BYTES = 72;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Diseño: en pantallas anchas, foto a la izquierda y formulario a la derecha.
const WIDE_LAYOUT = 900;
const FORM_MAX_WIDTH = 440;
const PHOTO_BAND_HEIGHT = 168;

const COPY = {
    login: {
        title: 'Hola de nuevo',
        subtitle: 'Inicia sesión para explorar La Janda y guardar tus lugares favoritos.',
        submit: 'Iniciar sesión',
        submitting: 'Iniciando sesión…',
        icon: 'login',
    },
    register: {
        title: 'Crea tu cuenta',
        subtitle: 'Regístrate para guardar tus lugares favoritos de La Janda.',
        submit: 'Crear cuenta',
        submitting: 'Creando cuenta…',
        icon: 'account-plus-outline',
    },
};

const REGISTER_SUCCESS = 'Cuenta creada correctamente. Ya puedes iniciar sesión.';
const SESSION_EXPIRED = 'Tu sesión ha caducado o se ha cerrado. Vuelve a iniciar sesión.';

// Longitud en bytes UTF-8, sin depender de TextEncoder (no está en todos los motores).
function utf8ByteLength(text) {
    let bytes = 0;
    for (const char of text) {
        const code = char.codePointAt(0);
        if (code < 0x80) bytes += 1;
        else if (code < 0x800) bytes += 2;
        else if (code < 0x10000) bytes += 3;
        else bytes += 4;
    }
    return bytes;
}

export default function AuthScreen({ navigation, route, setIsLoggedIn }) {
    const [mode, setMode] = useState(route?.params?.mode === 'register' ? 'register' : 'login');
    const isLogin = mode === 'login';
    const copy = COPY[mode];

    const [username, setUserName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState(''); // 'success' o 'error'
    const [loading, setLoading] = useState(false);

    const insets = useSafeAreaInsets();
    const isFocused = useIsFocused();
    const { width: windowWidth, height: windowHeight } = useWindowDimensions();
    const wide = windowWidth >= WIDE_LAYOUT;

    const usernameRef = useRef(null);
    const emailRef = useRef(null);
    const passwordRef = useRef(null);

    // Bloquea un segundo envío antes incluso de que React vuelva a renderizar.
    const submittingRef = useRef(false);
    const mountedRef = useRef(true);
    useEffect(() => () => { mountedRef.current = false; }, []);

    // Tras crear la cuenta, el foco pasa a la contraseña. Se hace en un efecto para
    // que el campo ya esté desbloqueado (deja de estar en estado de carga).
    const [focusPasswordRequest, setFocusPasswordRequest] = useState(0);
    useEffect(() => {
        if (focusPasswordRequest) passwordRef.current?.focus?.();
    }, [focusPasswordRequest]);

    // Título de la pestaña del navegador (web) y de la pantalla para lectores.
    useEffect(() => {
        navigation.setOptions({ title: copy.submit });
    }, [navigation, copy.submit]);

    // Si se vuelve a abrir desde Home con otro modo, se respeta.
    useEffect(() => {
        const requested = route?.params?.mode;
        if (requested === 'login' || requested === 'register') switchMode(requested);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [route?.params?.mode]);

    // Al llegar aquí porque la sesión caducó, se explica el motivo.
    useEffect(() => {
        if (route?.params?.sessionExpired) {
            setMessage(SESSION_EXPIRED);
            setMessageType('error');
        }
    }, [route?.params?.sessionExpired]);

    // Cambia entre iniciar sesión y crear cuenta. Se conserva el correo (y el usuario);
    // la contraseña, los errores y los mensajes se limpian.
    function switchMode(next, { successMessage } = {}) {
        if (submittingRef.current) return;
        setMode(next);
        setPassword('');
        setShowPassword(false);
        setErrors({});
        setMessage(successMessage ?? '');
        setMessageType(successMessage ? 'success' : '');
    }

    const updateField = (setter, field) => (value) => {
        setter(value);
        if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    };

    const validate = () => {
        const newErrors = {};
        const cleanEmail = email.trim();
        const cleanUsername = username.trim();

        if (!cleanEmail) newErrors.email = 'El correo es obligatorio';
        else if (cleanEmail.length > EMAIL_MAX || !EMAIL_PATTERN.test(cleanEmail)) {
            newErrors.email = 'Introduce un correo válido, por ejemplo nombre@correo.com';
        }

        if (!password) newErrors.password = 'La contraseña es obligatoria';
        else if (!isLogin) {
            // Al iniciar sesión basta con que no esté vacía: las reglas son para cuentas nuevas.
            if (password.length < PASSWORD_MIN) {
                newErrors.password = `La contraseña debe tener al menos ${PASSWORD_MIN} caracteres`;
            } else if (utf8ByteLength(password) > PASSWORD_MAX_BYTES) {
                newErrors.password =
                    'La contraseña es demasiado larga. Admite hasta 72 letras o números sin tilde; ' +
                    'las tildes, la ñ y los emojis ocupan más espacio, así que con ellos el máximo es menor.';
            }
        }

        if (!isLogin) {
            if (!cleanUsername) newErrors.username = 'El nombre de usuario es obligatorio';
            else if (cleanUsername.length < USERNAME_MIN) {
                newErrors.username = `El nombre de usuario debe tener al menos ${USERNAME_MIN} caracteres`;
            } else if (cleanUsername.length > USERNAME_MAX) {
                newErrors.username = `El nombre de usuario no puede tener más de ${USERNAME_MAX} caracteres`;
            }
        }

        setErrors(newErrors);

        // Lleva el foco al primer campo con error.
        const firstInvalid = !isLogin && newErrors.username ? usernameRef
            : newErrors.email ? emailRef
            : newErrors.password ? passwordRef
            : null;
        firstInvalid?.current?.focus?.();

        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (submittingRef.current) return;

        // Cada envío empieza sin el mensaje del anterior (por ejemplo, el de
        // registro exitoso), también si después falla la validación.
        setMessage('');
        setMessageType('');
        if (!validate()) return;

        submittingRef.current = true;
        setLoading(true);

        let enteredApp = false;
        let registered = false;

        try {
            if (isLogin) {
                const userData = await login(email.trim(), password);
                // Primero se guarda la sesión (usuario y token) y después se entra en la
                // app: así las pantallas que la leen al montarse ya la encuentran.
                try {
                    await saveSession(userData);
                } catch {
                    throw new AuthError('storage');
                }
                enteredApp = true;
                // Al cambiar isLoggedIn, AppNavigator muestra las pestañas; no hace
                // falta navegar desde aquí.
                setIsLoggedIn(true);
            } else {
                await register(username.trim(), email.trim(), password);
                registered = true;
            }
        } catch (error) {
            if (mountedRef.current) {
                setMessage(getAuthErrorMessage(error, mode));
                setMessageType('error');
            }
        } finally {
            submittingRef.current = false;
            // Si se ha entrado en la app, esta pantalla se desmonta: no tocar su estado.
            if (!enteredApp && mountedRef.current) setLoading(false);
        }

        if (registered && mountedRef.current) {
            // Pasa a iniciar sesión con el correo ya escrito y deja el foco en la contraseña.
            setEmail(email.trim());
            switchMode('login', { successMessage: REGISTER_SUCCESS });
            setFocusPasswordRequest((n) => n + 1);
        }
    };

    const goHome = () => {
        if (navigation.canGoBack()) navigation.goBack();
        else navigation.navigate('Home');
    };

    // ---------- Piezas de la pantalla ----------

    const backButton = (onPhoto) => (
        <Pressable
            onPress={goHome}
            role="button"
            aria-label="Volver al inicio"
            hitSlop={4}
            style={({ pressed }) => [
                styles.backButton,
                onPhoto ? styles.backButtonOnPhoto : styles.backButtonPlain,
                pressed && { opacity: 0.8 },
            ]}
        >
            <MaterialCommunityIcons name="arrow-left" size={22} color={colors.primary} />
        </Pressable>
    );

    const brand = (light) => (
        <View style={styles.brand} aria-hidden>
            <View style={[styles.brandMark, !light && styles.brandMarkDark]}>
                <MaterialCommunityIcons
                    name="map-marker"
                    size={14}
                    color={light ? colors.primary : colors.warmWhite}
                />
            </View>
            <AppText style={[styles.brandText, { color: light ? colors.warmWhite : colors.text }]}>
                iJanda
            </AppText>
        </View>
    );

    const photo = (width, height) => (
        <>
            <Image
                source={HERO_IMAGE.source}
                style={[styles.photoImage, coverWithFocalPoint(width, height, HERO_IMAGE)]}
                resizeMode="cover"
                aria-hidden
            />
            <PhotoScrim
                stops={wide
                    ? [[0, 0.35], [0.3, 0.1], [0.6, 0.35], [1, 0.85]]
                    : [[0, 0.5], [0.5, 0.2], [1, 0.55]]}
            />
        </>
    );

    const modeSelector = (
        <View style={styles.tabs} role="tablist" aria-label="Elige una opción">
            {['login', 'register'].map((m) => {
                const selected = mode === m;
                return (
                    <Pressable
                        key={m}
                        onPress={() => switchMode(m)}
                        disabled={loading}
                        role="tab"
                        aria-selected={selected}
                        aria-disabled={loading}
                        style={({ pressed }) => [
                            styles.tab,
                            selected && styles.tabSelected,
                            pressed && !selected && styles.tabPressed,
                        ]}
                    >
                        <AppText variant="label" color={selected ? 'primary' : 'textMuted'} numberOfLines={1}>
                            {COPY[m].submit}
                        </AppText>
                    </Pressable>
                );
            })}
        </View>
    );

    const passwordToggle = (
        <Pressable
            onPress={() => setShowPassword((v) => !v)}
            disabled={loading}
            role="button"
            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            style={styles.eyeButton}
        >
            <MaterialCommunityIcons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={22}
                color={colors.textMuted}
            />
        </Pressable>
    );

    const form = (
        <View style={styles.form}>
            <AppText variant="h1">{copy.title}</AppText>
            <AppText variant="body" color="textMuted" style={styles.subtitle}>
                {copy.subtitle}
            </AppText>

            {modeSelector}

            {!isLogin && (
                <TextField
                    ref={usernameRef}
                    label="Nombre de usuario"
                    icon="account-outline"
                    placeholder="Tu nombre en iJanda"
                    value={username}
                    onChangeText={updateField(setUserName, 'username')}
                    error={errors.username}
                    aria-invalid={!!errors.username}
                    editable={!loading}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="username"
                    textContentType="username"
                    maxLength={USERNAME_MAX + 10}
                    returnKeyType="next"
                    submitBehavior="submit"
                    onSubmitEditing={() => emailRef.current?.focus?.()}
                />
            )}

            <TextField
                ref={emailRef}
                label="Correo electrónico"
                icon="email-outline"
                placeholder="nombre@correo.com"
                value={email}
                onChangeText={updateField(setEmail, 'email')}
                error={errors.email}
                aria-invalid={!!errors.email}
                editable={!loading}
                keyboardType="email-address"
                inputMode="email"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                submitBehavior="submit"
                onSubmitEditing={() => passwordRef.current?.focus?.()}
            />

            <TextField
                ref={passwordRef}
                label="Contraseña"
                icon="lock-outline"
                placeholder={isLogin ? 'Tu contraseña' : 'Crea una contraseña'}
                hint={isLogin ? undefined : `Usa al menos ${PASSWORD_MIN} caracteres.`}
                value={password}
                onChangeText={updateField(setPassword, 'password')}
                error={errors.password}
                aria-invalid={!!errors.password}
                editable={!loading}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                textContentType={isLogin ? 'password' : 'newPassword'}
                returnKeyType="go"
                onSubmitEditing={handleSubmit}
                trailing={passwordToggle}
            />

            {!!message && (
                <View
                    style={[styles.message, messageType === 'success' ? styles.messageSuccess : styles.messageError]}
                    role={messageType === 'success' ? 'status' : 'alert'}
                    aria-live={messageType === 'success' ? 'polite' : 'assertive'}
                >
                    <MaterialCommunityIcons
                        name={messageType === 'success' ? 'check-circle-outline' : 'alert-circle-outline'}
                        size={20}
                        color={messageType === 'success' ? colors.primary : colors.error}
                        style={styles.messageIcon}
                        aria-hidden
                    />
                    <AppText
                        variant="bodySm"
                        color={messageType === 'success' ? 'primary' : 'error'}
                        style={styles.messageText}
                    >
                        {message}
                    </AppText>
                </View>
            )}

            <Button
                title={copy.submit}
                icon={copy.icon}
                onPress={handleSubmit}
                loading={loading}
                accessibilityLabel={loading ? copy.submitting : copy.submit}
                style={styles.submit}
            />
        </View>
    );

    // ---------- Composición ----------

    if (wide) {
        return (
            <View style={styles.wideRoot}>
                <StatusBar style="dark" />
                <View style={styles.widePhoto}>
                    {photo(windowWidth / 2, windowHeight)}
                    <View style={[styles.widePhotoTop, { paddingTop: insets.top + spacing.xl }]}>
                        {brand(true)}
                    </View>
                    <View style={styles.widePhotoBottom} aria-hidden>
                        <AppText variant="caption" color="warmWhite">La Janda · Cádiz</AppText>
                        <AppText variant="display" color="warmWhite" style={styles.widePhotoTitle}>
                            Vive La Janda.
                        </AppText>
                        <AppText variant="body" color="warmWhite">Explora. Descubre. Disfruta.</AppText>
                    </View>
                </View>
                <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                    <ScrollView
                        contentContainerStyle={[styles.wideScroll, { paddingTop: insets.top + spacing.xl }]}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >
                        <View style={styles.formColumn}>
                            <View style={styles.wideBack}>{backButton(false)}</View>
                            {form}
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </View>
        );
    }

    const bandHeight = PHOTO_BAND_HEIGHT + insets.top;

    return (
        <KeyboardAvoidingView style={styles.narrowRoot} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <StatusBar style={isFocused ? 'light' : 'dark'} />
            <ScrollView
                contentContainerStyle={[styles.narrowScroll, { paddingBottom: insets.bottom + spacing.xxl }]}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={[styles.band, { height: bandHeight }]}>
                    {photo(windowWidth, bandHeight)}
                    <View
                        style={[
                            styles.bandTop,
                            { paddingTop: insets.top + spacing.sm, paddingLeft: insets.left + spacing.md },
                        ]}
                    >
                        {backButton(true)}
                        <View style={styles.bandBrand}>{brand(true)}</View>
                    </View>
                </View>

                <View style={[styles.sheet, { paddingLeft: insets.left + spacing.lg, paddingRight: insets.right + spacing.lg }]}>
                    <View style={styles.formColumn}>{form}</View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    flex: {
        flex: 1,
    },

    // Móvil: franja de foto + hoja crema superpuesta
    narrowRoot: {
        flex: 1,
        backgroundColor: colors.background,
    },
    narrowScroll: {
        flexGrow: 1,
    },
    band: {
        width: '100%',
        overflow: 'hidden',
        backgroundColor: colors.olive700, // visible mientras carga la foto
    },
    bandTop: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    bandBrand: {
        marginLeft: spacing.sm,
    },
    sheet: {
        flexGrow: 1,
        marginTop: -radius.lg,
        borderTopLeftRadius: radius.lg,
        borderTopRightRadius: radius.lg,
        backgroundColor: colors.background,
        paddingTop: spacing.xl,
    },

    // Pantalla ancha: foto a la izquierda, formulario a la derecha
    wideRoot: {
        flex: 1,
        flexDirection: 'row',
        backgroundColor: colors.background,
    },
    widePhoto: {
        width: '50%',
        overflow: 'hidden',
        justifyContent: 'space-between',
        backgroundColor: colors.olive700,
    },
    widePhotoTop: {
        paddingHorizontal: spacing.xxl,
    },
    widePhotoBottom: {
        paddingHorizontal: spacing.xxl,
        paddingBottom: spacing.xxxl,
    },
    widePhotoTitle: {
        marginTop: spacing.xxs,
        marginBottom: spacing.xxs,
    },
    wideScroll: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: spacing.xxl,
        paddingBottom: spacing.xxl,
    },
    wideBack: {
        marginBottom: spacing.lg,
    },

    photoImage: {
        position: 'absolute',
    },
    formColumn: {
        width: '100%',
        maxWidth: FORM_MAX_WIDTH,
        alignSelf: 'center',
    },

    // Marca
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
    brandMarkDark: {
        backgroundColor: colors.primary,
    },
    brandText: {
        fontFamily: fontFamily.display,
        fontSize: 24,
        lineHeight: 30,
    },

    // Botón volver
    backButton: {
        width: touchTarget - 4,
        height: touchTarget - 4,
        borderRadius: radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
    },
    backButtonOnPhoto: {
        backgroundColor: colors.warmWhite,
    },
    backButtonPlain: {
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
    },

    // Formulario
    form: {
        width: '100%',
    },
    subtitle: {
        marginTop: spacing.xs,
    },
    tabs: {
        flexDirection: 'row',
        marginTop: spacing.xl,
        marginBottom: spacing.xl,
        padding: spacing.xxs,
        borderRadius: radius.md,
        backgroundColor: colors.surfaceAlt,
    },
    tab: {
        flex: 1,
        minHeight: touchTarget - 4,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: spacing.xs,
        borderRadius: radius.md - 4,
    },
    tabSelected: {
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
    },
    tabPressed: {
        backgroundColor: colors.primarySoft,
    },
    eyeButton: {
        width: touchTarget - 4,
        height: touchTarget - 4,
        alignItems: 'center',
        justifyContent: 'center',
    },
    message: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        padding: spacing.sm,
        borderRadius: radius.md,
        borderWidth: 1,
        marginBottom: spacing.md,
    },
    messageError: {
        backgroundColor: colors.surface,
        borderColor: colors.error,
    },
    messageSuccess: {
        backgroundColor: colors.primarySoft,
        borderColor: colors.primarySoft,
    },
    messageIcon: {
        marginRight: spacing.xs,
        marginTop: 0,
    },
    messageText: {
        flex: 1,
    },
    submit: {
        marginTop: spacing.xs,
    },
});
