import { useState } from 'react';

export function DangerButton() {
  const [explode, setExplode] = useState(false);

  if (explode) {
    throw new Error('Тестовая ошибка для проверки Error Boundary');
  }

  return (
    <button type="button" onClick={() => setExplode(true)}>
      Сломать приложение (тест)
    </button>
  );
}
