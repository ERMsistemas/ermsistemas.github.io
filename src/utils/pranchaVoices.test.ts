import test from 'node:test';
import assert from 'node:assert/strict';
import { PRANCHA } from '../data/portalData';
import { availablePortugueseVoices, boardClip, parseBoardVoice } from './pranchaVoices';
import { localNews } from '../data/novidades';
test('every communication card has two distinct embedded pt-BR audio clips', () => {
  for (const cat of PRANCHA) for (const [, , phrase] of cat.itens) {
    const f = boardClip('feminina', phrase), m = boardClip('masculina', phrase);
    assert.ok(f?.startsWith('data:audio/mpeg;base64,'), phrase); assert.ok(m?.startsWith('data:audio/mpeg;base64,'), phrase); assert.notEqual(f, m);
  }
  assert.equal(boardClip('feminina', '__proto__'), undefined);
});
test('device voices are Portuguese only, deduplicated, Brazilian first', () => {
  const list = [{lang:'en-US',name:'English',voiceURI:'en'},{lang:'pt-PT',name:'Portugal',voiceURI:'pt'},{lang:'pt-BR',name:'Brasil',voiceURI:'br'},{lang:'pt-BR',name:'Brasil',voiceURI:'br'}];
  assert.deepEqual(availablePortugueseVoices(list).map(v=>v.voiceURI), ['br','pt']);
  assert.equal(parseBoardVoice(null),'feminina'); assert.equal(parseBoardVoice('oops'),'feminina'); assert.equal(parseBoardVoice('masculina'),'masculina'); assert.equal(parseBoardVoice('device:br'),'device:br');
});
test('initial news includes valid texts, studies and cartilhas without invented dates',()=> {
  const items=localNews(); assert.equal(items.length,6); assert.deepEqual(new Set(items.map(i=>i.kind)), new Set(['artigo','estudo','cartilha'])); assert.ok(items.every(i=>i.titulo && i.criadoEm === 0));
});
