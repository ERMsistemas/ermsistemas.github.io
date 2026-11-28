import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ARTIGOS, CARTILHAS, ESTUDOS_BASE } from '../data/portalData';
import { type ReadingMaterial, printableReadingHtml, readingText, resolveReading, readingTargetFromRoute } from './readingMaterial';

test('todos os materiais locais resolvem para o mesmo conteúdo de leitura', () => {
  for (const [kind, items] of [['artigo', ARTIGOS], ['cartilha', CARTILHAS], ['estudo', ESTUDOS_BASE]] as const) {
    for (const item of items) {
      const material = resolveReading({kind, id: item.id});
      assert.ok(material); assert.equal(material.title, item.titulo);
      assert.ok(material.paragraphs.length); assert.ok(readingText(material).includes(item.titulo));
      assert.ok(printableReadingHtml(material).includes('<article>'));
    }
  }
});
test('impressão usa A4, preserva listas e escapa texto HTML', () => {
  const material = {title: '<script>x</script>', subtitle: 'a & b', emoji: '', areaCor: 'sky', markReadId: null, paragraphs: [['h','Cabeçalho'], ['ul',['<img onerror=x>','Lista']], ['dica','Cuidado']] as ReadingMaterial['paragraphs']};
  const html = printableReadingHtml(material);
  assert.ok(html.includes('size: A4')); assert.ok(html.includes('&lt;script&gt;')); assert.ok(html.includes('&lt;img onerror=x&gt;')); assert.ok(!html.includes('<script>')); assert.ok(!html.includes('<img')); assert.ok(html.includes('<li>Lista</li>')); assert.ok(html.includes('@media print'));
});
test('rotas de leitura inválidas e materiais ausentes não são impressos', () => {
  assert.equal(readingTargetFromRoute('video:x'), null); assert.equal(readingTargetFromRoute('artigo:x:extra'),null); assert.equal(resolveReading({kind:'cartilha',id:'inexistente'}),null); assert.deepEqual(readingTargetFromRoute('cartilha:c-crise'), {kind:'cartilha',id:'c-crise'});
});
