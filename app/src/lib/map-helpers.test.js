import { describe, expect, it } from 'vitest';
import { parseWktPoint, popupContent } from './map-helpers.js';

describe('parseWktPoint', () => {
    it('parses longitude then latitude', () => {
        expect(parseWktPoint('POINT(-3.7038 40.4168)')).toEqual({ lng: -3.7038, lat: 40.4168 });
    });

    it('tolerates whitespace and lowercase', () => {
        expect(parseWktPoint('point ( 2 -41.5 )')).toEqual({ lng: 2, lat: -41.5 });
    });

    it('returns null for invalid input', () => {
        expect(parseWktPoint('LINESTRING(0 0, 1 1)')).toBeNull();
        expect(parseWktPoint('POINT(abc def)')).toBeNull();
    });

    it('returns null for null and undefined', () => {
        expect(parseWktPoint(null)).toBeNull();
        expect(parseWktPoint(undefined)).toBeNull();
    });
});

describe('popupContent', () => {
    it('shows name and amenity', () => {
        expect(popupContent({ id: 1, tags: { name: 'Bar Pepe', amenity: 'bar' } })).toBe('Bar Pepe (bar)');
    });

    it('shows the name alone', () => {
        expect(popupContent({ id: 1, tags: { name: 'Bar Pepe' } })).toBe('Bar Pepe');
    });

    it('shows the amenity alone', () => {
        expect(popupContent({ id: 1, tags: { amenity: 'cafe' } })).toBe('cafe');
    });

    it('falls back to the id', () => {
        expect(popupContent({ id: 42, tags: {} })).toBe('Establishment 42');
        expect(popupContent({ id: 42 })).toBe('Establishment 42');
    });
});
