import './style.css';
import L from 'leaflet';
import './lib/leaflet-icons.js';
import { Establishments } from './lib/establishments.js';
import { parseWktPoint, popupContent } from './lib/map-helpers.js';

const MADRID = [40.4168, -3.7038];
const DEFAULT_ZOOM = 14;
const MIN_FETCH_ZOOM = 14;
const establishmentsApi = new Establishments();
const markers = L.layerGroup();
let inFlight;

const map = L.map('map').setView(MADRID, DEFAULT_ZOOM);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
}).addTo(map);

markers.addTo(map);

function visibleBounds(mapInstance) {
    const bounds = mapInstance.getBounds();
    return {
        west: bounds.getWest(),
        south: bounds.getSouth(),
        east: bounds.getEast(),
        north: bounds.getNorth(),
    };
}

function createPopup(establishment) {
    const element = document.createElement('div');
    element.textContent = popupContent(establishment);
    return element;
}

function renderEstablishments(establishments) {
    markers.clearLayers();
    for (const establishment of establishments) {
        const point = parseWktPoint(establishment.place);
        if (!point) {
            continue;
        }
        L.marker([point.lat, point.lng])
            .bindPopup(createPopup(establishment))
            .addTo(markers);
    }
}

async function loadVisibleEstablishments() {
    if (map.getZoom() < MIN_FETCH_ZOOM) {
        return;
    }

    inFlight?.abort();
    inFlight = new AbortController();
    const signal = inFlight.signal;

    try {
        const establishments = await establishmentsApi.getEstablishments(visibleBounds(map), signal);
        if (signal.aborted) {
            return;
        }
        renderEstablishments(establishments);
    } catch (error) {
        if (error.name === 'AbortError') {
            return;
        }
        console.error('Failed to load establishments:', error);
    }
}

map.on('moveend', loadVisibleEstablishments);
loadVisibleEstablishments();
