/**
 * Class for interacting with the establishments API endpoint
 */
export class Establishments {
    /**
     * @param {string} baseUrl - The base URL of the API (defaults to VITE_API_URL, then http://localhost:8000)
     */
    constructor(baseUrl = import.meta.env?.VITE_API_URL || 'http://localhost:8000') {
        this.baseUrl = baseUrl;
    }

    /**
     * Fetches establishments inside a map bounding box
     * @param {{ west: number, south: number, east: number, north: number }} bounds
     * @param {AbortSignal} [signal]
     * @returns {Promise<Array>} A promise that resolves to an array of establishment objects
     */
    async getEstablishments(bounds, signal) {
        const params = new URLSearchParams({
            west: String(bounds.west),
            south: String(bounds.south),
            east: String(bounds.east),
            north: String(bounds.north),
        });

        try {
            const response = await fetch(`${this.baseUrl}/establishments?${params}`, { signal });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            if (error.name === 'AbortError') {
                throw error;
            }
            console.error('Error fetching establishments:', error);
            throw error;
        }
    }
}
