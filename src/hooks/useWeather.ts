import { useState, useEffect } from 'react';
import type { Units } from '../types';

interface Place {
  name: string;
  latitude: number;
  longitude: number;
}

interface WeatherState {
  place: Place | null;
  temperature: number | null;
  isLoading: boolean;
  error: string;
}

export function useWeather(query: string, units: Units): WeatherState {
  const [temperature, setTemperature] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [place, setPlace] = useState<Place | null>(null);

  useEffect(() => {
    if (!query) return;

    const controller = new AbortController();

    const load = async () => {
      setIsLoading(true);
      setError('');
      setTemperature(null);
      setPlace(null);

      try {
        const geoResponse = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=ru&format=json`,
          { signal: controller.signal },
        );
        if (!geoResponse.ok) throw new Error('geocoding failed');

        const geo = (await geoResponse.json()) as {
          results?: { name: string; latitude: number; longitude: number }[];
        };
        const found = geo.results?.[0];
        if (!found) throw new Error('city not found');

        setPlace({ name: found.name, latitude: found.latitude, longitude: found.longitude });

        const weatherResponse = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${found.latitude}&longitude=${found.longitude}&current=temperature_2m&temperature_unit=${units === 'metric' ? 'celsius' : 'fahrenheit'}`,
          { signal: controller.signal },
        );
        if (!weatherResponse.ok) throw new Error('forecast failed');

        const forecast = (await weatherResponse.json()) as {
          current: { temperature_2m: number };
        };
        setTemperature(forecast.current.temperature_2m);
      } catch {
        if (controller.signal.aborted) return;
        setError('Не удалось получить погоду для этого города');
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    void load();

    return () => controller.abort();
  }, [query, units]);

  return { temperature, isLoading, error, place };
}
