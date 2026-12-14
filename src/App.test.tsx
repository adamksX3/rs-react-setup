import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

function jsonResponse(data: unknown): Response {
  return { ok: true, status: 200, json: async () => data } as Response;
}

const geocodingAnswer = {
  results: [{ name: 'Москва', latitude: 55.75, longitude: 37.61 }],
};

function stubWeatherFetch(temperatures: number[]) {
  let forecastCall = 0;

  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);

    if (url.includes('geocoding-api')) {
      return jsonResponse(geocodingAnswer);
    }

    const temperature = temperatures[Math.min(forecastCall, temperatures.length - 1)];
    forecastCall += 1;

    return jsonResponse({ current: { temperature_2m: temperature, weather_code: 3 } });
  });

  vi.stubGlobal('fetch', fetchMock);

  return fetchMock;
}

async function searchFor(user: ReturnType<typeof userEvent.setup>, city: string) {
  await user.type(screen.getByRole('textbox', { name: /город/i }), city);
  await user.click(screen.getByRole('button', { name: /поиск/i }));
}

describe('App', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('renders the heading', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });

  it('searches for a city and shows its temperature', async () => {
    const user = userEvent.setup();
    stubWeatherFetch([-3.3]);
    render(<App />);

    await searchFor(user, 'Москва');

    expect(await screen.findByText('Москва: -3.3 °C')).toBeInTheDocument();
  });

  it('shows a human readable error when the request fails', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));
    render(<App />);

    await searchFor(user, 'Москва');

    expect(await screen.findByRole('alert')).toHaveTextContent(/не удалось получить погоду/i);
  });

  it('saves a result and removes it', async () => {
    const user = userEvent.setup();
    stubWeatherFetch([-3.3]);
    render(<App />);

    await searchFor(user, 'Москва');
    await user.click(await screen.findByRole('button', { name: /сохранить/i }));

    const item = await screen.findByRole('listitem');
    expect(item).toHaveTextContent('Москва — -3.3 °C');

    await user.click(screen.getByRole('button', { name: /удалить москва/i }));

    expect(await screen.findByText(/ничего не сохранено/i)).toBeInTheDocument();
  });

  it('refetches a saved location and shows the new temperature', async () => {
    const user = userEvent.setup();
    stubWeatherFetch([-3.3, -5.5]);
    render(<App />);

    await searchFor(user, 'Москва');
    await user.click(await screen.findByRole('button', { name: /сохранить/i }));
    await user.click(await screen.findByRole('button', { name: /обновить москва/i }));

    await waitFor(() => {
      expect(screen.getByRole('listitem')).toHaveTextContent('-5.5 °C');
    });
  });
});
