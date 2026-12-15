import type { SavedLocation } from '../types';

interface SavedLocationsProps {
  items: SavedLocation[];
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
}

export function SavedLocations({ items, onRemove, onRefetch }: SavedLocationsProps) {
  if (items.length === 0) {
    return <p>Пока ничего не сохранено.</p>;
  }

  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          {item.name}
          {item.weather ? ` — ${item.weather.tempC} ${item.units === 'metric' ? '°C' : '°F'}` : ''}
          {item.status === 'loading' && ' — обновляем…'}
          {item.status === 'error' && ` — ${item.error ?? 'ошибка'}`}
          <button
            type="button"
            aria-label={`Обновить ${item.name}`}
            onClick={() => onRefetch(item.id)}
          >
            Обновить
          </button>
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
