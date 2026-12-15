import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchForecast, searchPlace } from './weather';

function jsonResponse(data: unknown): Response {
  return { ok: true, status: 200, json: async () => data } as Response;
}

describe('searchPlace', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the first match', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          jsonResponse({ results: [{ name: 'Москва', latitude: 55.75, longitude: 37.61 }] }),
        ),
    );

    const place = await searchPlace('Москва', new AbortController().signal);

    expect(place).toEqual({ name: 'Москва', latitude: 55.75, longitude: 37.61 });
  });

  it('throws when the city is not found', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({})));

    await expect(searchPlace('asdkjh', new AbortController().signal)).rejects.toThrow(
      'city not found',
    );
  });
});

describe('fetchForecast', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('maps the response into temperature and code', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(jsonResponse({ current: { temperature_2m: -3.3, weather_code: 3 } })),
    );

    const forecast = await fetchForecast(55.75, 37.61, 'metric', new AbortController().signal);

    expect(forecast).toEqual({ temperature: -3.3, code: 3 });
  });

  it('throws on a bad status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 } as Response));

    await expect(
      fetchForecast(55.75, 37.61, 'metric', new AbortController().signal),
    ).rejects.toThrow('forecast failed');
  });
});
