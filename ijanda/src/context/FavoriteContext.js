import React, { createContext, useState, useEffect, useContext, useRef } from 'react';
import { favoritePlaces, addFavorites, removeFavorite } from '../services/placeService';
import { getSession } from '../services/session';

export const FavoritesContext = createContext();

export const FavoritesProvider = ({ children }) => {
    // Los favoritos son siempre los del usuario de la sesión: la API lo obtiene del token.
    const [favoriteIds, setFavoriteIds] = useState([]);
    const [hasSession, setHasSession] = useState(false);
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
                if (!(await getSession())) return;
                setHasSession(true);

                const favData = await favoritePlaces();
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
        if (!hasSession) return Promise.resolve(false);
        return runOnce(placeId, async () => {
            // Ya guardado: no se envía otro POST.
            if (favoriteIdsRef.current.includes(placeId)) return true;
            const resp = await addFavorites(placeId);
            if (resp.success) {
                updateFavoriteIds(prev => (prev.includes(placeId) ? prev : [...prev, placeId]));
                return true;
            }
            return false;
        });
    };

    const removeFavoriteById = (placeId) => {
        if (!hasSession) return Promise.resolve(false);
        return runOnce(placeId, async () => {
            if (!favoriteIdsRef.current.includes(placeId)) return true;
            const resp = await removeFavorite(placeId);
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
