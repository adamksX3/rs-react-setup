import { useState } from 'react';

export type Units = 'metric' | 'imperial';

interface SearchBarProps {
  units: Units;
  onUnitsChange: (units: Units) => void;
}

export function SearchBar({ units, onUnitsChange }: SearchBarProps) {
  const [city, setCity] = useState('');

  return (
    <form>
      <label htmlFor="city-input">Город</label>
      <input id="city-input" value={city} onChange={(e) => setCity(e.target.value)} />
      <label htmlFor="units-select">Единицы</label>
      <select
        id="units-select"
        value={units}
        onChange={(e) => {
          const next = e.target.value;
          if (next === 'metric' || next === 'imperial') {
            onUnitsChange(next);
          }
        }}
      >
        <option value="metric">Метрическая (°C)</option>
        <option value="imperial">Имперская (°F)</option>
      </select>
      <button type="submit">Поиск</button>
    </form>
  );
}
