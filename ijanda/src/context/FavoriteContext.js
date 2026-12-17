import React, { createContext, useState, useEffect, useContext, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { favoritePlaces, addFavorites, removeFavorite } from '../services/placeService';

export const FavoritesContext = createContext();

export const FavoritesProvider = ({ children }) => {
    const [favoriteIds, setFavoriteIds] = useState([]);
    const [userId, setUserId] = useState(null);
    const [loading, setLoading] = useState(true);

    // Copia sincronizada de los ids y peticiones en curso por lugar: evitan enviar
    // dos veces la misma petición (doble pulsación, o el mismo lugar en dos pantallas).
    const favoriteIdsRef = useRef([]);
    const pendingRef = useRef(new Map());

    const updateFavoriteIds = (updater) => {
        setFavoriteIds(prev => {
            const next = updater(prev);
            favoriteIdsRef.current = next;
            return next;
        });
    };

    useEffect(() => {
        const loadUserAndFavorites = async () => {
            try {
                setLoading(true);
                const userData = await AsyncStorage.getItem('user');
                if (!userData) return;
                const user = JSON.parse(userData);
                setUserId(user.id);

                const favData = await favoritePlaces(user.id);
                updateFavoriteIds(() => favData.map(p => p.id));
            } catch (error) {
                console.error('Error cargando favoritos:', error);
            } finally {
                setLoading(false);
            }
        };
        loadUserAndFavorites();
    }, []);

    const isFavorite = (placeId) => favoriteIds.includes(placeId);

    // Ejecuta una única petición por lugar a la vez; las llamadas repetidas
    // reciben la misma promesa en lugar de lanzar otra petición.
    const runOnce = (placeId, task) => {
        const pending = pendingRef.current.get(placeId);
        if (pending) return pending;
        const promise = task().finally(() => pendingRef.current.delete(placeId));
        pendingRef.current.set(placeId, promise);
        return promise;
    };

    const addFavorite = (placeId) => {
        if (!userId) return Promise.resolve(false);
        return runOnce(placeId, async () => {
            // Ya guardado: no se envía otro POST (la tabla no impide duplicados).
            if (favoriteIdsRef.current.includes(placeId)) return true;
            const resp = await addFavorites(userId, placeId);
            if (resp.success) {
                updateFavoriteIds(prev => (prev.includes(placeId) ? prev : [...prev, placeId]));
                return true;
            }
            return false;
        });
    };

    const removeFavoriteById = (placeId) => {
        if (!userId) return Promise.resolve(false);
        return runOnce(placeId, async () => {
            if (!favoriteIdsRef.current.includes(placeId)) return true;
            const resp = await removeFavorite(userId, placeId);
            if (resp.success) {
                updateFavoriteIds(prev => prev.filter(id => id !== placeId));
                return true;
            }
            return false;
        });
    };

    return (
        <FavoritesContext.Provider value={{ favoriteIds, loading, isFavorite, addFavorite, removeFavoriteById }}>
            {children}
        </FavoritesContext.Provider>
    );
};

export function useFavorites() {
    const context = useContext(FavoritesContext);
    if (!context) {
        throw new Error('useFavorites debe usarse dentro de un FavoritesProvider');
    }
    return context;
}
