import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DangerButton } from './DangerButton';
import { ErrorBoundary } from './ErrorBoundary';

describe('DangerButton', () => {
  it('renders a button that asks to break the app', () => {
    render(<DangerButton />);

    expect(screen.getByRole('button', { name: /сломать приложение/i })).toBeInTheDocument();
  });

  it('throws during render once clicked, and the boundary catches it', async () => {
    const user = userEvent.setup();
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <DangerButton />
      </ErrorBoundary>,
    );

    await user.click(screen.getByRole('button', { name: /сломать приложение/i }));

    expect(screen.getByRole('alert')).toBeInTheDocument();

    consoleSpy.mockRestore();
  });
});
