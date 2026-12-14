import { type FormEvent } from 'react';

export type Units = 'metric' | 'imperial';

interface SearchBarProps {
  city: string;
  onCityChange: (city: string) => void;
  onSearch: () => void;
  units: Units;
  onUnitsChange: (units: Units) => void;
}

export function SearchBar({ city, onCityChange, onSearch, units, onUnitsChange }: SearchBarProps) {
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSearch();
  };

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="city-input">Город</label>
      <input id="city-input" value={city} onChange={(e) => onCityChange(e.target.value)} />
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
