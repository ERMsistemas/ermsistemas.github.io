"""Regression matrix for the actual Vite build. AX-tree inspection is not screen-reader certification."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import json, threading, shutil, tempfile
from playwright.sync_api import sync_playwright, expect

ROUTES = ['inicio','paginas','aprender','crianca','familia','sobre','admin'] + [
    'paginas/'+x for x in 'desenvolvimento-infantil autismo tdah saude-emocional parentalidade inclusao ambiente-escolar biblioteca-digital formacao-familiar atividades-praticas rede-de-apoio perguntas-frequentes area-das-familias area-administrativa indicadores'.split()
] + ['crianca/'+x for x in 'prancha timer historias rotina emocoes respirar sons jogos mitos brincadeiras imprimir'.split()] + [
    'familia/'+x for x in 'jornada trilhas direitos agenda checklist duvidas glossario quiz mensagem contato'.split()
] + ['conteudo/artigo/crise','busca']
SCENARIOS = [(320,32,'light','pt-BR'),(390,16,'dark','en'),(1280,16,'light','es')]
assert Path('dist/index.html').is_file(), 'Build Vite necessário.'
class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args): pass
with tempfile.TemporaryDirectory() as temp:
    shutil.copytree('dist', Path(temp)/'ludicamente')
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(QuietHandler,directory=temp));thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
    base=f'http://127.0.0.1:{server.server_port}/ludicamente/'
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(headless=True)
            count=0
            for width,font,theme,locale in SCENARIOS:
                context=browser.new_context(viewport={'width':width,'height':900})
                context.add_init_script('''(() => { const prefs = %s; for(const [key,value] of Object.entries(prefs)) localStorage.setItem(key,value); })()''' % json.dumps({'ludicamente.fs':str(font),'ludicamente.theme':theme,'ludicamente.locale':locale}))
                context.route('**/*',lambda route: route.continue_() if route.request.url.startswith(base) and route.request.method in ('GET','HEAD') else route.abort())
                page=context.new_page();errors=[];bad=[]
                page.on('pageerror',lambda e:errors.append(str(e)));page.on('response',lambda r:bad.append((r.status,r.url)) if r.url.startswith(base) and r.status>=400 else None)
                cdp=context.new_cdp_session(page)
                for route in ROUTES:
                    page.goto(base+'#'+route);expect(page.locator('main')).to_be_visible();page.wait_for_timeout(100);expect(page.locator('[data-loading=page]')).to_have_count(0);expect(page.get_by_text('Ops! Algo saiu do previsto')).to_have_count(0)
                    expect(page.locator('html')).to_have_attribute('lang',locale)
                    expect(page.locator('html')).to_have_attribute('data-theme',theme)
                    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2'), (width,font,theme,locale,route,'horizontal overflow')
                    ax=cdp.send('Accessibility.getFullAXTree')['nodes']
                    unnamed=[n['role']['value'] for n in ax if not n.get('ignored') and n.get('role',{}).get('value') in ['button','textbox','searchbox','combobox','slider','checkbox','link'] and not n.get('name',{}).get('value')]
                    assert not unnamed,(route,locale,unnamed)
                    if route=='inicio':
                        header=page.locator('header.top');expect(header.locator('details')).to_have_count(0)
                        for selector in ('#portal-theme','#portal-language','#portal-voice','.header-font-value'):
                            expect(header.locator(selector)).to_be_visible()
                        if font==16:assert header.locator('.fsbtns button').evaluate_all('(els)=>els.filter(e=>e.getClientRects().length).every(e=>e.getBoundingClientRect().height>=44)')
                    count+=1
                assert not errors,errors;assert not bad,bad
                print('Route/AX/reflow matrix OK:',width,font,theme,locale,len(ROUTES));context.close()
            browser.close();print('Total checks:',count)
    finally: server.shutdown();server.server_close();thread.join()
