import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

import Home from './src/screens/Home';
import AuthScreen from './src/screens/AuthScreen';
import Welcome from './src/screens/Welcome';
import PlaceListScreen from './src/screens/app/PlaceListScreen';
import PlaceScreen from './src/screens/app/PlaceScreen';
import FavoritesScreen from './src/screens/app/FavoritesScreen';
import EventsScreen from './src/screens/app/EventsScreen';
import ProfileScreen from './src/screens/app/ProfileScreen';
import { FavoritesProvider } from './src/context/FavoriteContext';
import { Screen } from './src/components/ui';
import { navigationTheme, headerOptions, getTabBarOptions } from './src/theme/navigation';


const Stack = createNativeStackNavigator();
const ExploreStack = createNativeStackNavigator();
const FavoritesStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// ---------------------------------------------------------------------------
// Flujo sin sesión (sin cambios)
// ---------------------------------------------------------------------------
function AuthStack({ setIsLoggedIn }) {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="Home"
                component={Home}
                options={{ headerShown: true, title: 'Inicio' }}
            />
            <Stack.Screen
                name="Auth"
                options={{ headerShown: true, title: 'Autenticación' }}
            >
                {props => <AuthScreen {...props} setIsLoggedIn={setIsLoggedIn} />}
            </Stack.Screen>
        </Stack.Navigator>
    );
}

// ---------------------------------------------------------------------------
// Flujo con sesión: pestañas inferiores
// ---------------------------------------------------------------------------

// Pestaña Explorar: Welcome (categorías) → lista de lugares → detalle.
function ExploreNavigator({ setIsLoggedIn }) {
    return (
        <ExploreStack.Navigator screenOptions={headerOptions}>
            <ExploreStack.Screen name="Welcome" options={{ headerShown: false }}>
                {props => (
                    // Welcome no tiene cabecera de navegación: se respeta la zona segura superior.
                    // El fondo coincide con la cabecera actual de Layout hasta el rediseño de Explorar.
                    <Screen padded={false} edges={['top']} background="#f2f2f2">
                        <Welcome {...props} setIsLoggedIn={setIsLoggedIn} />
                    </Screen>
                )}
            </ExploreStack.Screen>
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
                    tabBarIcon: tabIcon('account', 'account-outline'),
                }}
            >
                {props => <ProfileScreen {...props} setIsLoggedIn={setIsLoggedIn} />}
            </Tab.Screen>
        </Tab.Navigator>
    );
}

// ---------------------------------------------------------------------------
// Raíz: la sesión guardada decide qué flujo se muestra (sin cambios)
// ---------------------------------------------------------------------------
export default function AppNavigator() {
    const [isLoggedIn, setIsLoggedIn] = useState(null);

    useEffect(() => {
        AsyncStorage.getItem('user').then(user => {
            setIsLoggedIn(!!user);
        });
    }, []);

    if (isLoggedIn === null) return null;

    return (
        <NavigationContainer theme={navigationTheme}>
            {isLoggedIn ? (
                <FavoritesProvider>
                    <MainTabs setIsLoggedIn={setIsLoggedIn} />
                </FavoritesProvider>
            ) : (
                <AuthStack setIsLoggedIn={setIsLoggedIn} />
            )}
        </NavigationContainer>
    );
}
