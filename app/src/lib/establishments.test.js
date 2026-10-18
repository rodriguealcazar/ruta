import { afterEach, describe, expect, it, vi } from 'vitest';
import { Establishments } from './establishments.js';

const bounds = { west: -3.8, south: 40.3, east: -3.6, north: 40.5 };

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe('Establishments.getEstablishments', () => {
    it('requests the bounds and returns the parsed list', async () => {
        const list = [{ id: 1, place: 'POINT(-3.7 40.4)', tags: {} }];
        const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => list });
        vi.stubGlobal('fetch', fetchMock);
        const signal = new AbortController().signal;

        const result = await new Establishments('http://api.test').getEstablishments(bounds, signal);

        expect(result).toEqual(list);
        const [url, options] = fetchMock.mock.calls[0];
        expect(new URL(url).origin).toBe('http://api.test');
        expect(new URL(url).pathname).toBe('/establishments');
        expect(Object.fromEntries(new URL(url).searchParams)).toEqual({
            west: '-3.8',
            south: '40.3',
            east: '-3.6',
            north: '40.5',
        });
        expect(options.signal).toBe(signal);
    });

    it('rejects and logs on an HTTP error', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

        await expect(new Establishments('http://api.test').getEstablishments(bounds))
            .rejects.toThrow('HTTP error! status: 500');
        expect(consoleError).toHaveBeenCalled();
    });

    it('rethrows an abort without logging', async () => {
        const abortError = new DOMException('aborted', 'AbortError');
        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(abortError));
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

        await expect(new Establishments('http://api.test').getEstablishments(bounds))
            .rejects.toMatchObject({ name: 'AbortError' });
        expect(consoleError).not.toHaveBeenCalled();
    });
});
