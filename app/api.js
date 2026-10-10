/**
 * Fetches establishments from the API endpoint
 * @param {{ west: number, south: number, east: number, north: number }} bounds
 * @param {string} baseUrl - The base URL of the API (defaults to http://localhost:8000)
 * @param {AbortSignal} [signal]
 * @returns {Promise<Array>} A promise that resolves to an array of establishment objects
 */
export async function getEstablishments(bounds, baseUrl = 'http://localhost:8000', signal) {
    const params = new URLSearchParams({
        west: String(bounds.west),
        south: String(bounds.south),
        east: String(bounds.east),
        north: String(bounds.north),
    });

    try {
        const response = await fetch(`${baseUrl}/establishments?${params}`, { signal });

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
