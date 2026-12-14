import { useState } from 'react';
import { SearchBar } from './components/SearchBar';
import { SavedLocations } from './components/SavedLocations';
import { useWeather } from './hooks/useWeather';
import type { SavedLocation, Units } from './types';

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

export function App() {
  const [units, setUnits] = useState<Units>('metric');
  const [city, setCity] = useState('');
  const [query, setQuery] = useState('');
  const [saved, setSaved] = useState<SavedLocation[]>([]);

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

  return (
    <main>
      <h1>Weather Dashboard — start here</h1>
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

      <SavedLocations items={saved} onRemove={handleRemove} />
    </main>
  );
}
