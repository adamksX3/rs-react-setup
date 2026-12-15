import type { Units } from '../types';

export interface Place {
  name: string;
  latitude: number;
  longitude: number;
}

export interface Forecast {
  temperature: number;
  code: number;
}

export async function searchPlace(query: string, signal: AbortSignal): Promise<Place> {
  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=ru&format=json`,
    { signal },
  );
  if (!response.ok) throw new Error('geocoding failed');

  const data = (await response.json()) as {
    results?: { name: string; latitude: number; longitude: number }[];
  };
  const found = data.results?.[0];
  if (!found) throw new Error('city not found');

  return { name: found.name, latitude: found.latitude, longitude: found.longitude };
}

export async function fetchForecast(
  latitude: number,
  longitude: number,
  units: Units,
  signal: AbortSignal,
): Promise<Forecast> {
  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&temperature_unit=${units === 'metric' ? 'celsius' : 'fahrenheit'}`,
    { signal },
  );
  if (!response.ok) throw new Error('forecast failed');

  const data = (await response.json()) as {
    current: { temperature_2m: number; weather_code: number };
  };

  return { temperature: data.current.temperature_2m, code: data.current.weather_code };
}
