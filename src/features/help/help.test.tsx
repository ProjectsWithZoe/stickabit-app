import { render, screen } from '@testing-library/react';
import { HelpScreen } from './HelpScreen';

test('urgent help comes first, then debt advice, then gambling', () => {
  render(<HelpScreen />);
  expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['If it feels too much', 'Free debt advice', 'If gambling is part of it']);
  const calls = screen.getAllByRole('link').map((a) => a.getAttribute('href')).filter((h) => h?.startsWith('tel:'));
  expect(calls).toEqual(['tel:999', 'tel:116123', 'tel:08001381111', 'tel:08088084000', 'tel:08088020133']);
});
