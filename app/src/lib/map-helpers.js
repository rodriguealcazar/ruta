/**
 * Parses a WKT point such as `POINT(-3.70 40.41)` (longitude first)
 * @param {string | null | undefined} wkt
 * @returns {{ lng: number, lat: number } | null}
 */
export function parseWktPoint(wkt) {
    const match = /POINT\s*\(\s*([+-]?\d+(?:\.\d+)?)\s+([+-]?\d+(?:\.\d+)?)\s*\)/i.exec(wkt ?? '');
    if (!match) {
        return null;
    }
    return { lng: Number(match[1]), lat: Number(match[2]) };
}

/**
 * Builds the plain-text label shown in an establishment popup
 * @param {{ id: number | string, tags?: { name?: string, amenity?: string } }} establishment
 * @returns {string}
 */
export function popupContent(establishment) {
    const name = establishment.tags?.name;
    const amenity = establishment.tags?.amenity;
    if (name && amenity) {
        return `${name} (${amenity})`;
    }
    return name || amenity || `Establishment ${establishment.id}`;
}
