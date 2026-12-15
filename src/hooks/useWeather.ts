import { useState, useEffect } from 'react';
import { fetchForecast, searchPlace, type Place } from '../api/weather';
import type { Units } from '../types';

interface WeatherState {
  place: Place | null;
  temperature: number | null;
  code: number | null;
  isLoading: boolean;
  error: string;
}

export function useWeather(query: string, units: Units): WeatherState {
  const [temperature, setTemperature] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [place, setPlace] = useState<Place | null>(null);
  const [code, setCode] = useState<number | null>(null);

  useEffect(() => {
    if (!query) return;

    const controller = new AbortController();

    const load = async () => {
      setIsLoading(true);
      setError('');
      setTemperature(null);
      setPlace(null);
      setCode(null);

      try {
        const found = await searchPlace(query, controller.signal);
        setPlace(found);

        const forecast = await fetchForecast(
          found.latitude,
          found.longitude,
          units,
          controller.signal,
        );
        setTemperature(forecast.temperature);
        setCode(forecast.code);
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

  return { temperature, isLoading, error, place, code };
}
