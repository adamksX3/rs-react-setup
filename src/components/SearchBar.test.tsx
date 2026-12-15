import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Units } from '../types';
import { SearchBar } from './SearchBar';

function renderSearchBar(overrides: { city?: string; units?: Units } = {}) {
  const props = {
    city: overrides.city ?? '',
    onCityChange: vi.fn(),
    onSearch: vi.fn(),
    units: overrides.units ?? 'metric',
    onUnitsChange: vi.fn(),
  };

  render(<SearchBar {...props} />);

  return props;
}

describe('SearchBar', () => {
  it('shows the city passed from above', () => {
    renderSearchBar({ city: 'Москва' });

    expect(screen.getByRole('textbox', { name: /город/i })).toHaveValue('Москва');
  });

  it('reports typing upwards instead of keeping it', async () => {
    const user = userEvent.setup();
    const props = renderSearchBar();

    await user.type(screen.getByRole('textbox', { name: /город/i }), 'м');

    expect(props.onCityChange).toHaveBeenCalled();
  });

  it('submits the form', async () => {
    const user = userEvent.setup();
    const props = renderSearchBar({ city: 'Москва' });

    await user.click(screen.getByRole('button', { name: /поиск/i }));

    expect(props.onSearch).toHaveBeenCalledTimes(1);
  });

  it('reports a units change', async () => {
    const user = userEvent.setup();
    const props = renderSearchBar();

    await user.selectOptions(screen.getByRole('combobox', { name: /единицы/i }), 'imperial');

    expect(props.onUnitsChange).toHaveBeenCalledWith('imperial');
  });
});
