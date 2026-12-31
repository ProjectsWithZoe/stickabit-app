import { parsePounds, showPounds } from './money';

test.each([['1,200.50', 120050], ['£50', 5000], [' 12.5 ', 1250], ['0', 0], ['£1,000', 100000]])('%s is read as pounds', (text, pence) => {
  expect(parsePounds(text)).toEqual({ ok: true, pence });
});
test.each(['50p', '1.234', 'abc', '1,20', '1e5', '99999999999'])('%s is not an amount', (text) => {
  expect(parsePounds(text)).toEqual({ ok: false, reason: 'format' });
});
test('a minus sign is explained separately', () => expect(parsePounds('-5')).toEqual({ ok: false, reason: 'negative' }));
test('nothing typed is explained separately', () => expect(parsePounds('  ')).toEqual({ ok: false, reason: 'empty' }));

test('whole pounds hide the pence', () => expect(showPounds(270000)).toBe('£2,700'));
test('pence show when there are some', () => expect(showPounds(1250)).toBe('£12.50'));
test('amounts below zero keep the sign in front', () => expect(showPounds(-5000)).toBe('-£50'));
