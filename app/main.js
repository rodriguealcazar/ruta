import { Establishments } from './establishments.js';

const MADRID = [40.4168, -3.7038];
const establishmentsApi = new Establishments();
const markers = L.layerGroup();
let inFlight;

const map = L.map('map').setView(MADRID, 13);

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

function parseWktPoint(wkt) {
    const match = /POINT\s*\(\s*([+-]?\d+(?:\.\d+)?)\s+([+-]?\d+(?:\.\d+)?)\s*\)/i.exec(wkt ?? '');
    if (!match) {
        return null;
    }
    return { lng: Number(match[1]), lat: Number(match[2]) };
}

function popupContent(establishment) {
    const name = establishment.tags?.name;
    const amenity = establishment.tags?.amenity;
    if (name && amenity) {
        return `${name} (${amenity})`;
    }
    return name || amenity || `Establishment ${establishment.id}`;
}

function renderEstablishments(establishments) {
    markers.clearLayers();
    for (const establishment of establishments) {
        const point = parseWktPoint(establishment.place);
        if (!point) {
            continue;
        }
        L.marker([point.lat, point.lng])
            .bindPopup(popupContent(establishment))
            .addTo(markers);
    }
}

async function loadVisibleEstablishments() {
    inFlight?.abort();
    inFlight = new AbortController();
    const signal = inFlight.signal;

    try {
        const establishments = await establishmentsApi.getEstablishments(visibleBounds(map), signal);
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
