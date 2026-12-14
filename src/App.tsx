import { useEffect, useState } from 'react';
import { fetchForecast, type Forecast } from './api/weather';
import './App.css';
import { SearchBar } from './components/SearchBar';
import { DangerButton } from './components/DangerButton';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SavedLocations } from './components/SavedLocations';
import { useWeather } from './hooks/useWeather';
import type { SavedLocation, Units } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';

function toSavedLocation(
  place: { name: string; latitude: number; longitude: number },
  temperature: number,
  code: number,
  units: Units,
): SavedLocation {
  return {
    id: crypto.randomUUID(),
    name: place.name,
    latitude: place.latitude,
    longitude: place.longitude,
    units,
    status: 'success',
    weather: { tempC: temperature, code, fetchedAt: Date.now() },
  };
}

function toWeather(forecast: Forecast): NonNullable<SavedLocation['weather']> {
  return { tempC: forecast.temperature, code: forecast.code, fetchedAt: Date.now() };
}

export function App() {
  const [units, setUnits] = useState<Units>('metric');
  const [city, setCity] = useState('');
  const [query, setQuery] = useState('');
  const [saved, setSaved] = useLocalStorage<SavedLocation[]>('weather:saved', []);

  const { temperature, isLoading, error, place, code } = useWeather(query, units);

  const handleSearch = () => {
    const trimmed = city.trim();
    if (!trimmed) return;
    setQuery(trimmed);
  };

  const handleSave = () => {
    if (!place || temperature === null || code === null) return;
    setSaved((prev) => [...prev, toSavedLocation(place, temperature, code, units)]);
  };

  const handleRemove = (id: string) => {
    setSaved((prev) => prev.filter((item) => item.id !== id));
  };

  const handleRefetch = (id: string) => {
    setSaved((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'loading', error: undefined } : item,
      ),
    );
  };

  useEffect(() => {
    const pending = saved.filter((item) => item.status === 'loading');
    if (pending.length === 0) return;

    const controller = new AbortController();

    const load = async () => {
      const results = await Promise.allSettled(
        pending.map((item) =>
          fetchForecast(item.latitude, item.longitude, item.units, controller.signal),
        ),
      );

      if (controller.signal.aborted) return;

      setSaved((prev) =>
        prev.map((item) => {
          const index = pending.findIndex((entry) => entry.id === item.id);
          if (index === -1) return item;

          const result = results[index];
          return result.status === 'fulfilled'
            ? { ...item, status: 'success', error: undefined, weather: toWeather(result.value) }
            : { ...item, status: 'error', error: 'Не удалось обновить погоду' };
        }),
      );
    };

    void load();

    return () => controller.abort();
  }, [saved, setSaved]);

  return (
    <main className="app">
      <h1>Weather Dashboard</h1>
      <ErrorBoundary>
        <section className="panel" aria-labelledby="search-heading">
          <h2 id="search-heading">Поиск города</h2>
          <SearchBar
            city={city}
            onCityChange={setCity}
            onSearch={handleSearch}
            units={units}
            onUnitsChange={setUnits}
          />
          {isLoading && <p>Загружаем погоду…</p>}
          {error && <p role="alert">{error}</p>}
          {temperature !== null && place && (
            <div>
              <p>
                {place.name}: {temperature} {units === 'metric' ? '°C' : '°F'}
              </p>
              <button type="button" onClick={handleSave}>
                Сохранить
              </button>
            </div>
          )}
        </section>

        <section className="panel" aria-labelledby="saved-heading">
          <h2 id="saved-heading">Сохранённые локации</h2>
          <SavedLocations items={saved} onRemove={handleRemove} onRefetch={handleRefetch} />
        </section>

        <DangerButton />
      </ErrorBoundary>
    </main>
  );
}
