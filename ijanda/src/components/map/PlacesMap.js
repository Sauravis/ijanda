'use dom';

// Mapa de lugares con Leaflet y teselas de OpenStreetMap.
//
// Es un componente DOM de Expo: en web se dibuja directamente en la página y en
// Android/iOS Expo lo ejecuta dentro de una WebView (react-native-webview). Las
// funciones que recibe por props (onOpenPlace, onOpenUrl, onTilesError) se ejecutan
// en la app; desde aquí se llaman de forma asíncrona.
//
// Solo recibe datos planos (ver getMapPlaces en utils/geo.js): este archivo no
// pide nada a la API ni decide qué lugares tienen coordenadas válidas.

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './PlacesMap.css';
import { MAP_FIT_MAX_ZOOM, MAP_TILES } from '../../constants/map';

const PRECISION_TEXT = {
    exact: 'Ubicación exacta',
    approximate: 'Ubicación aproximada: el punto marca el centro de la zona',
};

// Icono del marcador: área táctil de 44 px con el punto visible en el centro.
// La forma (relleno o contorno discontinuo) distingue la precisión sin depender del color.
function markerIcon(precision) {
    return L.divIcon({
        className: `ij-marker ij-marker--${precision}`,
        html: '<span class="ij-marker__dot"></span>',
        iconSize: [44, 44],
        iconAnchor: [22, 22],
        popupAnchor: [0, -16],
    });
}

// Contenido de la ventana del marcador. Se crea con nodos y textContent (nunca con
// HTML a partir de los datos) para que un nombre no pueda inyectar código.
function popupContent(place, onOpenPlace) {
    const root = document.createElement('div');
    root.className = 'ij-popup';

    if (place.category) {
        const category = document.createElement('p');
        category.className = 'ij-popup__category';
        category.textContent = place.category;
        root.appendChild(category);
    }

    const title = document.createElement('h2');
    title.className = 'ij-popup__title';
    title.textContent = place.name;
    root.appendChild(title);

    const precision = document.createElement('p');
    precision.className = `ij-popup__precision ij-popup__precision--${place.precision}`;
    precision.textContent = PRECISION_TEXT[place.precision];
    root.appendChild(precision);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ij-popup__button';
    button.textContent = 'Ver ficha';
    button.setAttribute('aria-label', `Ver ficha de ${place.name}`);
    button.addEventListener('click', () => {
        if (onOpenPlace) onOpenPlace(place.id);
    });
    root.appendChild(button);

    return root;
}

/**
 * @param {Array}    places        Lugares con coordenadas válidas (getMapPlaces).
 * @param {Function} onOpenPlace   (id) => abre la ficha del lugar.
 * @param {Function} onOpenUrl     (url) => abre un enlace externo (atribución).
 * @param {Function} onTilesError  () => avisa de que el fondo del mapa no carga.
 */
export default function PlacesMap({ places, onOpenPlace, onOpenUrl, onTilesError }) {
    const containerRef = useRef(null);
    const mapRef = useRef(null);
    const layerRef = useRef(null);

    // Las funciones pueden cambiar de identidad entre renders: se leen desde una ref
    // para no tener que reconstruir el mapa.
    const callbacks = useRef({});
    callbacks.current = { onOpenPlace, onOpenUrl, onTilesError };

    // Encuadre: posiciones de los lugares y si se sigue ajustando automáticamente.
    const fitState = useRef({ bounds: [], auto: true, fitting: false });
    const fitToPlaces = () => {
        const map = mapRef.current;
        const { bounds } = fitState.current;
        if (!map || bounds.length === 0) return;
        fitState.current.fitting = true;
        try {
            map.fitBounds(bounds, { padding: [48, 48], maxZoom: MAP_FIT_MAX_ZOOM, animate: false });
        } finally {
            fitState.current.fitting = false;
        }
    };

    // Crear el mapa una sola vez.
    useEffect(() => {
        const map = L.map(containerRef.current, {
            zoomControl: true,
            attributionControl: false,
            // En móvil, un dedo desplaza el mapa y dos hacen zoom (comportamiento por defecto).
        });

        // Atribución obligatoria de OpenStreetMap, siempre visible (abajo a la derecha).
        // El enlace se abre fuera del mapa: en la WebView, seguirlo sustituiría al mapa.
        const attribution = L.control.attribution({ prefix: false, position: 'bottomright' });
        attribution.addAttribution(
            `<a href="${MAP_TILES.attributionUrl}" target="_blank" rel="noopener noreferrer" class="ij-attribution-link">${MAP_TILES.attributionText}</a>`
        );
        attribution.addTo(map);
        const attributionEl = attribution.getContainer();
        attributionEl.addEventListener('click', (event) => {
            const link = event.target.closest('a');
            if (!link) return;
            event.preventDefault();
            callbacks.current.onOpenUrl?.(link.href);
        });

        // Teselas: sin cabeceras ni políticas de referer propias. El navegador o la
        // WebView envían las suyas y aplican la caché HTTP del servidor.
        let tileErrorReported = false;
        L.tileLayer(MAP_TILES.url, { maxZoom: MAP_TILES.maxZoom })
            .on('tileerror', () => {
                if (tileErrorReported) return;
                tileErrorReported = true;
                callbacks.current.onTilesError?.();
            })
            .addTo(map);

        layerRef.current = L.layerGroup().addTo(map);
        mapRef.current = map;

        // Mientras la persona no mueva ni acerque el mapa, el encuadre se ajusta a los
        // lugares cada vez que cambia el tamaño (rotación, ventana, panel lateral).
        map.on('dragstart zoomstart', () => {
            if (!fitState.current.fitting) fitState.current.auto = false;
        });

        // El contenedor puede cambiar de tamaño sin que cambie la ventana: Leaflet
        // necesita saberlo para no dejar huecos.
        const observer = new ResizeObserver(() => {
            const el = containerRef.current;
            // Pantalla oculta (p. ej. con la ficha abierta encima): no hay nada que ajustar.
            if (!el || el.clientWidth === 0 || el.clientHeight === 0) return;
            map.invalidateSize();
            if (fitState.current.auto) fitToPlaces();
        });
        observer.observe(containerRef.current);

        return () => {
            observer.disconnect();
            map.remove();
            mapRef.current = null;
            layerRef.current = null;
        };
    }, []);

    // Marcadores: se rehacen cuando cambian los lugares.
    const placesKey = JSON.stringify(places ?? []);
    useEffect(() => {
        const map = mapRef.current;
        const layer = layerRef.current;
        if (!map || !layer) return;
        layer.clearLayers();

        const list = places ?? [];
        const bounds = [];
        for (const place of list) {
            const label =
                place.precision === 'exact'
                    ? `${place.name}, ubicación exacta`
                    : `${place.name}, ubicación aproximada`;
            const marker = L.marker([place.latitude, place.longitude], {
                icon: markerIcon(place.precision),
                title: label,
                keyboard: true,
                riseOnHover: true,
            });
            marker.bindPopup(() => popupContent(place, (id) => callbacks.current.onOpenPlace?.(id)), {
                closeButton: true,
                maxWidth: 260,
                minWidth: 200,
            });
            marker.on('add', () => marker.getElement()?.setAttribute('aria-label', label));
            marker.addTo(layer);
            bounds.push([place.latitude, place.longitude]);
        }

        fitState.current.bounds = bounds;
        fitState.current.auto = true;
        fitToPlaces();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [placesKey]);

    return <div ref={containerRef} className="ij-map" role="region" aria-label="Mapa de lugares de La Janda" />;
}
