import test from 'node:test';
import assert from 'node:assert/strict';
import {parseTheme, resolveTheme} from './theme';
test('theme preference is safely parsed', () => {
  for (const v of [null, undefined, 'unknown', '__proto__', {}, 1]) assert.equal(parseTheme(v),'system');
  assert.equal(parseTheme('light'),'light'); assert.equal(parseTheme('dark'),'dark'); assert.equal(parseTheme('system'),'system');
});
test('manual preferences override system and system follows media', () => {
  assert.equal(resolveTheme('light',true),'light'); assert.equal(resolveTheme('dark',false),'dark');
  assert.equal(resolveTheme('system',false),'light'); assert.equal(resolveTheme('system',true),'dark');
});
