// Offline syntax and isolated unit tests. This is NOT the Vite build/typecheck.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const ts = require(process.env.TYPESCRIPT_PATH || 'typescript');
const output = fs.mkdtempSync(path.join(os.tmpdir(), 'ludicamente-tests-'));
const walk = dir => fs.readdirSync(dir,{withFileTypes:true}).flatMap(e => e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);
try {
  let count=0;
  for(const f of [...walk('src').filter(f=>/\.tsx?$/.test(f)), 'vite.config.ts']) {
    const r=ts.transpileModule(fs.readFileSync(f,'utf8'),{fileName:f,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}});
    const errors=(r.diagnostics||[]).filter(d=>d.category===ts.DiagnosticCategory.Error);
    if(errors.length)throw Error(`${f}: ${errors.map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')).join('\n')}`);
    const dest=path.join(output,f.replace(/\.tsx?$/,'.js'));fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,r.outputText);count++;
  }
  fs.writeFileSync(path.join(output,'package.json'),'{"type":"commonjs"}');
  console.log(`TypeScript ${ts.version}: ${count} arquivos transpilados; zero erros sintáticos.`);
  const tests=walk(path.join(output,'src','utils')).filter(f=>f.endsWith('.test.js'));
  const r=spawnSync(process.execPath,['--test',...tests],{stdio:'inherit'});
  process.exitCode=r.status??1;
} finally {fs.rmSync(output,{recursive:true,force:true});}
