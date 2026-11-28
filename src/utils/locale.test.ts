import { test } from 'node:test';
import assert from 'node:assert/strict';
import { messages, parseLocale } from './locale';
test('locale accepts only supported languages and defaults to Brazilian Portuguese', () => {
  for (const l of ['pt-BR', 'en', 'es'] as const) assert.equal(parseLocale(l), l);
  for (const bad of [null, undefined, '', 'fr', 'pt', {}, 3]) assert.equal(parseLocale(bad), 'pt-BR');
});
test('shell messages have complete keys and explicit untranslated content notice', () => {
  for (const l of ['en','es'] as const) {
    assert.deepEqual(Object.keys(messages[l]).sort(), Object.keys(messages['pt-BR']).sort());
    assert.ok(Object.values(messages[l]).every(x => x.trim().length));
    assert.ok(messages[l].translationNotice.includes(l === 'en' ? 'Portuguese' : 'portugués'));
  }
});
