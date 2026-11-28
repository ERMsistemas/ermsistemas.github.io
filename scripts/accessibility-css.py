"""Isolated CSS/browser fixture. Does not test the built React portal or certify WCAG."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil
css=Path('src/index.css').read_text().replace('@import "tailwindcss";','')
card='''<article class="card guidance-card" style="background:var(--lav-l)"><span class="ico">🧭</span><h2>Comunicação e linguagem</h2><p>Apoio à expressão e à comunicação alternativa.</p><div class="btns"><button class="btn ghost sm">Prancha de comunicação →</button><button class="btn ghost sm">Ver orientações →</button></div></article>'''
nav=''.join(f'<a href="#" class="tab"><span class="e">🧭</span><span class="n-longo">{s}</span><span class="n-curto">{s}</span></a>' for s in ['Início','Orientações','Aprender','Criança','Família'])
html=f'''<html lang="pt-BR"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>{css}</style></head><body><header class="top"><div class="wrap"><button class="brand"><span class="brand-tx"><b>Ludicamente</b><small class="l1">Orientação Parental</small></span></button><div class="fsbtns"><button>Buscar</button><button aria-label="Quem sou">?</button></div></div><div class="wrap"><details class="portal-settings" open><summary>Acessibilidade e preferências</summary><div class="settings-grid"><div><label for="theme">Aparência</label><select id="theme"><option>Sistema</option></select></div><div><label for="lang">Idioma</label><select id="lang"><option>Português (Brasil)</option></select></div><div class="settings-toggles"><label><input type="checkbox">Reduzir movimentos</label></div></div></details></div></header><nav class="tabs"><div class="wrap">{nav}</div></nav><main class="wrap"><div class="banner" style="background:var(--lav-l)"><span class="big">🧭</span><div><h1>O que vamos entender hoje?</h1><p>Encontre orientações para cada etapa do desenvolvimento.</p></div></div><div class="guidance-grid">{card*8}</div></main></body></html>'''
with sync_playwright() as p:
    binary=shutil.which('chromium')
    browser=p.chromium.launch(executable_path=binary) if binary else p.chromium.launch()
    for theme in ('light','dark'):
        for contrast in ('normal','high'):
            for width,font in [(1280,16),(390,16),(320,16),(390,32),(320,32)]:
                page=browser.new_page(viewport={'width':width,'height':900})
                page.set_content(html)
                page.evaluate('''([theme,contrast,font])=>{document.documentElement.dataset.theme=theme;document.documentElement.dataset.contrast=contrast;document.documentElement.style.setProperty('--fs',font+'px');}''',[theme,contrast,font])
                result=page.evaluate('''()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth,minTarget:Math.min(...Array.from(document.querySelectorAll('.tab, .guidance-card button, summary, select')).map(el=>el.getBoundingClientRect().height)),overflow:[...document.querySelectorAll('main *,header *,nav *')].filter(el=>el.getBoundingClientRect().right>innerWidth+2).map(e=>[e.tagName,e.className,e.textContent.slice(0,30),e.getBoundingClientRect().right]).slice(0,5)})''')
                assert result['scroll']<=width+2,(theme,contrast,width,font,result)
                assert result['minTarget']>=44,(theme,contrast,width,font,result)
                print('CSS fixture OK',theme,contrast,width,font,result)
                page.close()
    browser.close()
