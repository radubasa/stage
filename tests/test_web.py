"""End-to-end checks for the built site (docs/) in headless Chromium.

Run:  npm run build && python3 tests/test_web.py
Needs: pip install playwright && playwright install chromium   (or set CHROME=/path/to/chrome)

All outside services (Wikipedia, Photon, Nominatim, Commons, map tiles) are mocked in mocks.py,
so the run is offline and repeatable. Screenshots land in tests/out/ for a visual check.
"""
import asyncio, base64, os, subprocess, sys, time
from pathlib import Path
from playwright.async_api import async_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))
from mocks import route  # noqa: E402

OUT = HERE / 'out'; OUT.mkdir(exist_ok=True)
PORT = int(os.environ.get('PORT', '8765'))
URL = f'http://localhost:{PORT}/'
ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
failures = []


def check(ok, what):
    print(('PASS ' if ok else 'FAIL ') + what)
    if not ok:
        failures.append(what)


async def main():
    async with async_playwright() as p:
        launch = {'args': ARGS}
        if os.environ.get('CHROME'):
            launch['executable_path'] = os.environ['CHROME']
        b = await p.chromium.launch(**launch)
        ctx = await b.new_context(viewport={'width': 1600, 'height': 900})
        await ctx.route('**/*', route)
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(f'PAGEERROR {e} | {str(e.stack)[:400]}'))
        await pg.goto(URL); await pg.wait_for_timeout(3000)
        check(await pg.evaluate('Stage.App.topics.length') == 4, 'four sample topics load')

        # every scene of every topic
        n = await pg.evaluate('Stage.App.topics.length')
        for t in range(n):
            await pg.evaluate(f'Stage.Topics.open(Stage.App.topics[{t}].id)'); await pg.wait_for_timeout(1500)
            for s in range(await pg.evaluate(f'Stage.App.topics[{t}].scenes.length')):
                if s:
                    await pg.keyboard.press('ArrowRight'); await pg.wait_for_timeout(1600)
                await pg.mouse.move(800, 420 + s); await pg.wait_for_timeout(150)
                await pg.screenshot(path=str(OUT / f'scene_{t}_{s}.png'))

        # layouts animate, then settle
        for k in '12345':
            await pg.keyboard.press(k); await pg.wait_for_timeout(200)
        await pg.wait_for_timeout(900)
        check(not await pg.evaluate("document.querySelector('#stage').classList.contains('animating')"), 'layout animation settles')

        # web search from the search box with Shift+Enter
        await pg.keyboard.press('3'); await pg.wait_for_timeout(700)
        await pg.keyboard.press('/'); await pg.keyboard.type('Ottoman Empire'); await pg.keyboard.press('Shift+Enter'); await pg.wait_for_timeout(1800)
        kinds = await pg.evaluate('Stage.App.panes.map(p => p.kind())')
        check('search' in kinds, 'Shift+Enter opens a web search pane')
        await pg.screenshot(path=str(OUT / 'search.png'))

        # whiteboard tools
        await pg.keyboard.press('1'); await pg.wait_for_timeout(700)
        await pg.evaluate("Stage.App.panes[0].set({type:'board',bg:'white',strokes:[]})"); await pg.wait_for_timeout(400)

        async def tool(k):
            await pg.mouse.move(700, 450); await pg.keyboard.press(k)

        async def drag(a, z, steps=8):
            await pg.mouse.move(*a); await pg.mouse.down(); await pg.mouse.move(*z, steps=steps); await pg.mouse.up()
        await tool('r'); await drag((150, 150), (450, 330))
        await tool('x'); await drag((550, 150), (800, 330))
        await tool('a'); await drag((150, 450), (500, 420))
        await tool('n'); await pg.mouse.click(900, 200); await pg.keyboard.type('Sticky note'); await pg.mouse.click(1300, 800)
        await tool('t'); await pg.mouse.click(600, 520); await pg.keyboard.type('Big idea'); await pg.keyboard.press('Enter')
        await tool('p'); await drag((150, 600), (500, 700), 12)
        png = base64.b64encode((ROOT / 'assets/icons/icon-192.png').read_bytes()).decode()
        await pg.evaluate(f"""(async()=>{{const b=await (await fetch('data:image/png;base64,{png}')).blob();
            await Stage.App.panes[0].view.addImage(new File([b],'icon.png',{{type:'image/png'}}),[1250,650]);}})()""")
        await pg.wait_for_timeout(800)
        items = await pg.evaluate('Stage.App.panes[0].get().strokes.map(s => s.t)')
        check(items == ['rect', 'ellipse', 'sarrow', 'note', 'text', 'pen', 'img'], f'whiteboard items {items}')
        await tool('v'); await drag((300, 240), (320, 300))
        await pg.keyboard.press('Delete')
        check(await pg.evaluate('Stage.App.panes[0].get().strokes.length') == 6, 'select + Delete removes an item')
        await pg.keyboard.press('Control+z')
        check(await pg.evaluate('Stage.App.panes[0].get().strokes.length') == 7, 'undo restores it')
        await pg.screenshot(path=str(OUT / 'board.png'))

        # map: draw an area
        await pg.evaluate("Stage.App.panes[0].set({type:'map',style:'atlas',proj:'globe',cam:{center:[20,45],zoom:3.2,bearing:0,pitch:0}})"); await pg.wait_for_timeout(1500)
        await pg.evaluate("Stage.App.panes[0].view.setTool('poly')")
        for pt in [(600, 350), (800, 330), (850, 500), (650, 550)]:
            await pg.mouse.click(*pt); await pg.wait_for_timeout(80)
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300)
        check(len(await pg.evaluate('Stage.App.panes[0].get().areas')) == 1, 'map area tool adds an area')

        # installable: service worker and manifest
        await pg.reload(); await pg.wait_for_timeout(2500)
        check(await pg.evaluate('!!navigator.serviceWorker.controller'), 'service worker controls the page')
        check(await pg.evaluate("fetch('manifest.webmanifest').then(r=>r.json()).then(j=>j.name)") == 'Stage', 'manifest is served')

        # phone
        ph = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        await ph.route('**/*', route); pp = await ph.new_page()
        pp.on('pageerror', lambda e: errs.append(f'PHONE {e}'))
        await pp.goto(URL); await pp.wait_for_timeout(3000); await pp.screenshot(path=str(OUT / 'phone.png'))

        check(not errs, 'no page errors' + ('' if not errs else ':\n  ' + '\n  '.join(dict.fromkeys(errs))))
        await b.close()

srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--directory', str(ROOT / 'docs')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    asyncio.run(main())
finally:
    srv.terminate()
print(f'\n{len(failures)} failure(s)')
sys.exit(1 if failures else 0)
