import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { SavedLocation } from '../types';
import { SavedLocations } from './SavedLocations';

function makeLocation(overrides: Partial<SavedLocation> = {}): SavedLocation {
  return {
    id: '1',
    name: 'Москва',
    latitude: 55.75,
    longitude: 37.61,
    units: 'metric',
    status: 'success',
    weather: { tempC: -3.3, code: 3, fetchedAt: 1 },
    ...overrides,
  };
}

describe('SavedLocations', () => {
  it('shows an empty state', () => {
    render(<SavedLocations items={[]} onRemove={vi.fn()} onRefetch={vi.fn()} />);

    expect(screen.getByText(/ничего не сохранено/i)).toBeInTheDocument();
  });

  it('shows a saved location with its temperature and units', () => {
    render(<SavedLocations items={[makeLocation()]} onRemove={vi.fn()} onRefetch={vi.fn()} />);

    const item = screen.getByRole('listitem');
    expect(item).toHaveTextContent('Москва');
    expect(item).toHaveTextContent('-3.3 °C');
  });

  it('asks to remove the right item', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(<SavedLocations items={[makeLocation()]} onRemove={onRemove} onRefetch={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: /удалить москва/i }));

    expect(onRemove).toHaveBeenCalledWith('1');
  });

  it('asks to refetch the right item', async () => {
    const user = userEvent.setup();
    const onRefetch = vi.fn();
    render(<SavedLocations items={[makeLocation()]} onRemove={vi.fn()} onRefetch={onRefetch} />);

    await user.click(screen.getByRole('button', { name: /обновить москва/i }));

    expect(onRefetch).toHaveBeenCalledWith('1');
  });

  it('shows the loading and error states', () => {
    render(
      <SavedLocations
        items={[
          makeLocation({ id: '1', status: 'loading' }),
          makeLocation({
            id: '2',
            name: 'Казань',
            status: 'error',
            error: 'Не удалось обновить погоду',
          }),
        ]}
        onRemove={vi.fn()}
        onRefetch={vi.fn()}
      />,
    );

    expect(screen.getByText(/обновляем/i)).toBeInTheDocument();
    expect(screen.getByText(/не удалось обновить погоду/i)).toBeInTheDocument();
  });
});
