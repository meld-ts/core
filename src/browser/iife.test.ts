import { expect, test } from 'bun:test';
import * as Core from './index';

await import('./iife');

test('iife entry assigns the public MeldTS global', () => {
  expect(globalThis.MeldTS).toBe(Core);
});
