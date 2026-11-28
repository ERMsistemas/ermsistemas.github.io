import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
function walk(dir) { return readdirSync(dir, {withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(dir,e.name)):[join(dir,e.name)]); }
for (const f of walk('src').filter(f=>/\.tsx?$/.test(f))) {
  const s=readFileSync(f,'utf8');
  assert.doesNotMatch(s,/from\s*['"]firebase(?:\/|['"])|\/api\/ai\/|initializeApp\s*\(/,f);
}
for (const f of ['server.ts','firebase-applet-config.json','firestore.rules','.aistudio','public/assets/aistudio']) assert.equal(existsSync(f),false,f);
assert.ok(!existsSync('public/cartilhas'), 'PDFs originais ficam no cofre privado nesta prévia');
if(process.argv.includes('--dist')) {
 assert.ok(existsSync('dist/index.html'));
 assert.ok(existsSync('dist/.nojekyll'));
 assert.ok(!existsSync('dist/assets/aistudio'));
 assert.ok(!existsSync('dist/cartilhas'), 'PDFs originais não devem integrar a prévia');
 const html=readFileSync('dist/index.html','utf8');
 assert.doesNotMatch(html,/(?:src|href)=["']\/(?!\/)/);
 assert.match(html,/noindex/);
}
console.log('Prévia: isolamento de código e arquivos verificado.');
