import { SearchBar } from './components/SearchBar';
import { useState } from 'react';
import { useWeather } from './hooks/useWeather';
import type { Units } from './types';

export function App() {
  const [units, setUnits] = useState<Units>('metric');
  const [city, setCity] = useState('');
  const [query, setQuery] = useState('');

  const handleSearch = () => {
    const trimmed = city.trim();
    if (!trimmed) return;
    setQuery(trimmed);
  };

  const { temperature, isLoading, error, place } = useWeather(query, units);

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
      {isLoading && <p>Загружаем погоду...</p>}
      {error && <p role="alert">{error}</p>}
      {temperature !== null && place && (
        <p>
          {place.name}: {temperature} {units === 'metric' ? '°C' : '°F'}
        </p>
      )}
      <p>
        Open <code>TASK.md</code> for the requirements, then work through them with your AI
        assistant as a coach (see <code>CLAUDE.md</code>). Log every decision in{' '}
        <code>CHANGELOG.md</code>.
      </p>
    </main>
  );
}
