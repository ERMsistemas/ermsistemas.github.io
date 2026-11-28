import test from 'node:test';
import assert from 'node:assert/strict';
import { PRANCHA } from '../data/portalData';
import { boardCategories, boardText, voicesForLocale } from './boardLocale';
import { buildKnowledgeCatalog, searchPortalContent } from './knowledgeSearch';

test('all communication board categories and 28 cards have translations and preserve canonical audio keys',()=>{
 let count=0;for(const category of PRANCHA){assert.ok(boardCategories[category.id]);for(const [,label,key] of category.itens){count++;assert.equal(boardText(key,'pt-BR').phrase,key);assert.equal(boardText(key,'pt-BR').label,label);for(const locale of ['en','es'] as const){assert.ok(boardText(key,locale).label);assert.ok(boardText(key,locale).phrase);}}}assert.equal(count,28);assert.equal(boardText('Quero água','en').phrase,'I want water');assert.equal(boardText('Quero água','es').phrase,'Quiero agua');
});
test('device voice selection respects selected language',()=>{const voices=[{lang:'pt-BR',voiceURI:'pt',name:'A'},{lang:'en-US',voiceURI:'en',name:'B'},{lang:'es-ES',voiceURI:'es',name:'C'}];assert.deepEqual(voicesForLocale(voices,'es').map(v=>v.voiceURI),['es']);assert.deepEqual(voicesForLocale(voices,'en').map(v=>v.voiceURI),['en']);});
test('translated search finds autism and ADHD in the Portuguese catalog',()=>{const catalog=buildKnowledgeCatalog();assert.ok(searchPortalContent('autism',catalog,'todos',14,'en').some(x=>x.route==='pagina:autismo'));assert.ok(searchPortalContent('TDAH',catalog,'todos',14,'es').some(x=>x.route==='pagina:tdah'));});
