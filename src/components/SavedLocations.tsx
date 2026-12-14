import type { SavedLocation } from '../types';

interface SavedLocationsProps {
  items: SavedLocation[];
  onRemove: (id: string) => void;
}

export function SavedLocations({ items, onRemove }: SavedLocationsProps) {
  if (items.length === 0) {
    return <p>Пока ничего не сохранено.</p>;
  }

  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          {item.name}
          {item.weather ? ` — ${item.weather.tempC} ${item.units === 'metric' ? '°C' : '°F'}` : ''}
          <button
            type="button"
            aria-label={`Удалить ${item.name}`}
            onClick={() => onRemove(item.id)}
          >
            Удалить
          </button>
        </li>
      ))}
    </ul>
  );
}
