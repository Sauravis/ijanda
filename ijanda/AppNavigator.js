import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Home from './src/screens/Home';
import AuthScreen from './src/screens/AuthScreen';
import Welcome from './src/screens/Welcome';
import PlaceListScreen from './src/screens/app/PlaceListScreen';
import SearchScreen from './src/screens/app/SearchScreen';
import MapScreen from './src/screens/app/MapScreen';
import PlaceScreen from './src/screens/app/PlaceScreen';
import FavoritesScreen from './src/screens/app/FavoritesScreen';
import EventsScreen from './src/screens/app/EventsScreen';
import ProfileScreen from './src/screens/app/ProfileScreen';
import PhotoCreditsScreen from './src/screens/app/PhotoCreditsScreen';
import { FavoritesProvider } from './src/context/FavoriteContext';
import { navigationTheme, headerOptions, getTabBarOptions } from './src/theme/navigation';
import { clearSession, getSession, onSessionExpired } from './src/services/session';
import { apiRequest } from './src/services/api';


const Stack = createNativeStackNavigator();
const ExploreStack = createNativeStackNavigator();
const FavoritesStack = createNativeStackNavigator();
const ProfileStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// ---------------------------------------------------------------------------
// Flujo sin sesión: portada → iniciar sesión / crear cuenta, o créditos de las fotografías.
// Las dos pantallas dibujan su propia cabecera sobre la foto (y su botón de volver).
// ---------------------------------------------------------------------------
function AuthStack({ setIsLoggedIn, sessionExpired }) {
    // Si la sesión acaba de caducar, se abre directamente «Iniciar sesión» con un aviso.
    return (
        <Stack.Navigator
            initialRouteName={sessionExpired ? 'Auth' : 'Home'}
            screenOptions={{ ...headerOptions, headerShown: false }}
        >
            <Stack.Screen
                name="Home"
                component={Home}
                options={{ title: 'iJanda' }}
            />
            <Stack.Screen
                name="Auth"
                // El título (pestaña del navegador) lo actualiza AuthScreen según el modo.
                options={{ title: 'Iniciar sesión' }}
                initialParams={sessionExpired ? { mode: 'login', sessionExpired: true } : undefined}
            >
                {props => <AuthScreen {...props} setIsLoggedIn={setIsLoggedIn} />}
            </Stack.Screen>
            {/* Créditos de las fotos de la portada, consultables sin iniciar sesión. */}
            <Stack.Screen
                name="PhotoCreditsScreen"
                component={PhotoCreditsScreen}
                options={{ headerShown: true, title: 'Créditos de las fotografías' }}
            />
        </Stack.Navigator>
    );
}

// ---------------------------------------------------------------------------
// Flujo con sesión: pestañas inferiores
// ---------------------------------------------------------------------------

// Pestaña Explorar: Welcome (categorías) → lista de lugares → detalle.
// Desde Buscar se abre el mapa, que también lleva al detalle.
function ExploreNavigator({ setIsLoggedIn }) {
    return (
        <ExploreStack.Navigator screenOptions={headerOptions}>
            <ExploreStack.Screen name="Welcome" options={{ headerShown: false }}>
                {/* Welcome gestiona su propia zona segura: la foto llega bajo la barra de estado. */}
                {props => <Welcome {...props} setIsLoggedIn={setIsLoggedIn} />}
            </ExploreStack.Screen>
            <ExploreStack.Screen
                name="SearchScreen"
                options={{ title: 'Buscar' }}
                component={SearchScreen}
            />
            <ExploreStack.Screen
                name="MapScreen"
                options={{ title: 'Mapa' }}
                component={MapScreen}
            />
            <ExploreStack.Screen
                name="PlaceListScreen"
                options={{ title: 'Lugares' }}
                component={PlaceListScreen}
            />
            <ExploreStack.Screen
                name="PlaceScreen"
                options={{ title: '' }}
                component={PlaceScreen}
            />
        </ExploreStack.Navigator>
    );
}

// Pestaña Favoritos: lista de favoritos → detalle.
function FavoritesNavigator() {
    return (
        <FavoritesStack.Navigator screenOptions={headerOptions}>
            <FavoritesStack.Screen
                name="FavoritesScreen"
                options={{ title: 'Favoritos' }}
                component={FavoritesScreen}
            />
            <FavoritesStack.Screen
                name="PlaceScreen"
                options={{ title: '' }}
                component={PlaceScreen}
            />
        </FavoritesStack.Navigator>
    );
}

// Pestaña Perfil: perfil → créditos de las fotografías.
function ProfileNavigator({ setIsLoggedIn }) {
    return (
        <ProfileStack.Navigator screenOptions={headerOptions}>
            <ProfileStack.Screen name="ProfileScreen" options={{ title: 'Perfil' }}>
                {props => <ProfileScreen {...props} setIsLoggedIn={setIsLoggedIn} />}
            </ProfileStack.Screen>
            <ProfileStack.Screen
                name="PhotoCreditsScreen"
                options={{ title: 'Créditos de las fotografías' }}
                component={PhotoCreditsScreen}
            />
        </ProfileStack.Navigator>
    );
}

// Icono de pestaña: relleno si está activa, contorno si no.
const tabIcon = (activeName, inactiveName) => ({ focused, color, size }) => (
    <MaterialCommunityIcons name={focused ? activeName : inactiveName} size={size} color={color} />
);

function MainTabs({ setIsLoggedIn }) {
    const insets = useSafeAreaInsets();

    return (
        <Tab.Navigator screenOptions={{ ...headerOptions, ...getTabBarOptions(insets) }}>
            <Tab.Screen
                name="ExploreTab"
                options={{
                    title: 'Explorar',
                    headerShown: false,
                    tabBarIcon: tabIcon('compass', 'compass-outline'),
                }}
            >
                {() => <ExploreNavigator setIsLoggedIn={setIsLoggedIn} />}
            </Tab.Screen>
            <Tab.Screen
                name="EventsTab"
                component={EventsScreen}
                options={{
                    title: 'Eventos',
                    tabBarIcon: tabIcon('calendar-month', 'calendar-month-outline'),
                }}
            />
            <Tab.Screen
                name="FavoritesTab"
                component={FavoritesNavigator}
                options={{
                    title: 'Favoritos',
                    headerShown: false,
                    tabBarIcon: tabIcon('heart', 'heart-outline'),
                }}
            />
            <Tab.Screen
                name="ProfileTab"
                options={{
                    title: 'Perfil',
                    headerShown: false,
                    tabBarIcon: tabIcon('account', 'account-outline'),
                }}
            >
                {() => <ProfileNavigator setIsLoggedIn={setIsLoggedIn} />}
            </Tab.Screen>
        </Tab.Navigator>
    );
}

// ---------------------------------------------------------------------------
// Raíz: la sesión guardada (usuario + token vigente) decide qué flujo se muestra
// ---------------------------------------------------------------------------
export default function AppNavigator() {
    const [isLoggedIn, setIsLoggedIn] = useState(null);
    const [sessionExpired, setSessionExpired] = useState(false);

    useEffect(() => {
        getSession()
            .then(async session => {
                if (!session) {
                    // Sin token o caducada (incluidas las sesiones guardadas antes de
                    // que la API usara tokens): se borra y se pide iniciar sesión.
                    await clearSession().catch(() => {});
                    setIsLoggedIn(false);
                    return;
                }
                setIsLoggedIn(true);
                // Comprueba la sesión con el servidor. Si responde 401, api.js la
                // borra y avisa (ver onSessionExpired); sin conexión, se mantiene.
                apiRequest('/me', { auth: true }).catch(() => {});
            })
            .catch(() => {
                // Si no se puede leer el almacenamiento, se muestra el inicio en vez
                // de dejar la app en blanco.
                setIsLoggedIn(false);
            });
    }, []);

    // Sesión caducada, cerrada en otro sitio o rechazada por la API (401).
    useEffect(() => onSessionExpired(() => {
        setSessionExpired(true);
        setIsLoggedIn(false);
    }), []);

    const handleSetIsLoggedIn = (value) => {
        if (value) setSessionExpired(false);
        setIsLoggedIn(value);
    };

    if (isLoggedIn === null) return null;

    return (
        <NavigationContainer theme={navigationTheme}>
            {isLoggedIn ? (
                <FavoritesProvider>
                    <MainTabs setIsLoggedIn={handleSetIsLoggedIn} />
                </FavoritesProvider>
            ) : (
                <AuthStack setIsLoggedIn={handleSetIsLoggedIn} sessionExpired={sessionExpired} />
            )}
        </NavigationContainer>
    );
}
