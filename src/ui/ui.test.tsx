import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Dialog } from './Dialog';
import { Progress } from './Progress';
import { ScreenHeader } from './ScreenHeader';
import { Sticker } from './Sticker';

test('a sticker with a label is announced', () => {
  render(<Sticker kind="hard" size={42} label="Day 5, just a hard day" />);
  expect(screen.getByRole('img', { name: 'Day 5, just a hard day' })).toBeVisible();
});

test('a sticker without a label is left out of the reading order', () => {
  render(<Sticker kind="hard" size={42} />);
  expect(screen.queryByRole('img')).toBeNull();
});

test('progress says its values', () => {
  render(<Progress value={270000} max={300000} label="£2,700 of £3,000 cleared" />);
  expect(screen.getByRole('progressbar', { name: '£2,700 of £3,000 cleared' })).toHaveAttribute('aria-valuenow', '270000');
});

test('progress never draws outside its track', () => {
  render(<Progress value={-50} max={100} label="Below the start" />);
  expect(screen.getByRole('progressbar').firstElementChild).toHaveStyle({ width: '0%' });
});

test('every screen header offers help', () => {
  render(<ScreenHeader title="Your month" />);
  expect(screen.getByRole('link', { name: 'Help' })).toHaveAttribute('href', '/help');
});

test('an open dialog can be closed', async () => {
  const onClose = vi.fn();
  render(<Dialog open title="Add a debt" onClose={onClose}><p>Form</p></Dialog>);
  await userEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(onClose).toHaveBeenCalledOnce();
});
