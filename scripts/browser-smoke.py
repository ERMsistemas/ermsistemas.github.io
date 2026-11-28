"""Run only against the real, locally built dist. No external backend calls or publication."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import shutil, tempfile, threading
from playwright.sync_api import sync_playwright, expect

pages = 'desenvolvimento-infantil autismo tdah saude-emocional parentalidade inclusao ambiente-escolar biblioteca-digital formacao-familiar atividades-praticas rede-de-apoio perguntas-frequentes area-das-familias area-administrativa indicadores'.split()
tools = 'prancha timer historias rotina emocoes respirar sons jogos mitos brincadeiras imprimir'.split()
family = 'jornada trilhas direitos agenda checklist duvidas glossario quiz mensagem contato'.split()
blocked_family = {'agenda','checklist','mensagem','contato'}
blocked_pages = {'area-das-familias','area-administrativa','indicadores'}
assert Path('dist/index.html').is_file(), 'Execute o build Vite antes do teste de navegador.'
with tempfile.TemporaryDirectory() as temp:
    shutil.copytree('dist', Path(temp)/'ludicamente')
    server = ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=temp))
    thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
    base=f'http://127.0.0.1:{server.server_port}/ludicamente/'
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(headless=True)
            for viewport in [{'width':1280,'height':800},{'width':390,'height':844}]:
                context=browser.new_context(viewport=viewport)
                errors=[]; forbidden=[]; bad_status=[]
                page=context.new_page()
                def intercept(route):
                    req=route.request
                    if req.url.startswith(base) and req.method in ('GET','HEAD') and '/api/' not in req.url:
                        route.continue_()
                    else:
                        if req.resource_type in ('fetch','xhr') or req.method not in ('GET','HEAD'): forbidden.append(req.url)
                        route.abort()
                context.route('**/*',intercept)
                page.on('pageerror',lambda err:errors.append(str(err)))
                page.on('response',lambda r: bad_status.append((r.status,r.url)) if r.url.startswith(base) and r.status>=400 else None)
                def go(hash):
                    page.goto(base+hash);expect(page.locator('main')).to_be_visible();expect(page.get_by_text('Ops! Algo saiu do previsto')).to_have_count(0)
                    assert page.locator('main section, main h1, main h2').count()>0, hash
                for h in ['#inicio','#paginas','#aprender','#crianca','#familia','#sobre','#admin','#inexistente']:
                    go(h)
                for item in pages:
                    go('#paginas/'+item)
                    if item in blocked_pages: expect(page.get_by_role('heading',name='Em preparação',exact=True)).to_be_visible()
                for item in tools: go('#crianca/'+item)
                for item in family:
                    go('#familia/'+item)
                    if item in blocked_family: expect(page.get_by_role('heading',name='Recurso em preparação',exact=True)).to_be_visible()
                go('#inicio');expect(page.get_by_role('heading',name='✨ Novidades')).to_be_visible()
                go('#crianca/prancha');expect(page.get_by_role('button',name='👩 Feminina')).to_be_visible();expect(page.get_by_role('button',name='👨 Masculina')).to_be_visible()
                page.get_by_role('button',name='👨 Masculina').click();expect(page.get_by_role('button',name='👨 Masculina')).to_have_attribute('aria-pressed','true')
                page.reload();expect(page.get_by_role('button',name='👨 Masculina')).to_have_attribute('aria-pressed','true')
                expect(page.get_by_label('Outras vozes em português')).to_be_visible()
                # Actual playback uses the user's audio device; inspect both clips in unit tests.
                go('#inicio');page.get_by_role('tab',name='Páginas').click();expect(page).to_have_url(base+'#paginas')
                page.go_back();expect(page).to_have_url(base+'#inicio');page.go_forward();expect(page).to_have_url(base+'#paginas')
                page.get_by_role('button',name='Buscar no portal',exact=True).click();expect(page.get_by_role('dialog')).to_be_visible()
                page.get_by_role('searchbox').fill('zzzz-sem-resultado-ludicamente');expect(page.get_by_text('Nenhum resultado encontrado',exact=False)).to_be_visible()
                page.get_by_role('button',name='Fechar busca',exact=True).click();expect(page).to_have_url(base+'#paginas');expect(page.get_by_role('dialog')).to_have_count(0)
                go('#conteudo/artigo/crise');expect(page.get_by_role('dialog')).to_be_visible();page.reload();expect(page.get_by_role('dialog')).to_be_visible()
                # Valid JSON of the wrong shape must not crash the application.
                page.evaluate("localStorage.setItem('ludicamente.lidos','null');localStorage.setItem('ludicamente.metas','{}');localStorage.setItem('ludicamente.rotina','[null]')")
                go('#familia/jornada');go('#crianca/rotina')
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2'), 'horizontal overflow'
                assert not errors, errors
                assert not bad_status, bad_status
                assert not forbidden, forbidden
                print('Smoke test OK:',viewport)
                context.close()
            browser.close()
    finally: server.shutdown();server.server_close();thread.join()
