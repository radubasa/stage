"""End-to-end checks for the built site (docs/) in headless Chromium.

Run:  npm run build && python3 tests/test_web.py
Needs: pip install playwright && playwright install chromium   (or set CHROME=/path/to/chrome)

All outside services (Wikipedia, Photon, Nominatim, Commons, map tiles) are mocked in mocks.py,
so the run is offline and repeatable. Screenshots land in tests/out/ for a visual check.
"""
import asyncio, base64, json, os, re, subprocess, sys, time
from pathlib import Path
from playwright.async_api import async_playwright

# Windows consoles and pipes default to cp1252; test names and page text are UTF-8
for _s in (sys.stdout, sys.stderr):
    try:
        _s.reconfigure(encoding='utf-8', errors='replace')
    except (AttributeError, ValueError):
        pass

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


# English UI text still showing: a text node or title/aria-label/placeholder that has a Romanian translation (outside text is skipped)
LEFT = r"""(sel) => { const out = []; const skip = n => { const e = n.nodeType === 1 ? n : n.parentElement; return !e || e.closest('[translate=no],[contenteditable=true],textarea'); };
  for (const root of document.querySelectorAll(sel)) { const w = document.createTreeWalker(root, 5);
    for (let n = root; n; n = w.nextNode()) { if (skip(n)) continue; const vals = n.nodeType === 3 ? [n.data.trim()] : ['title', 'aria-label', 'placeholder'].map(a => n.getAttribute(a)).filter(Boolean);
      for (const v of vals) { const r = v && Stage.I18n.look(v); if (r && r !== v) out.push(v); } } }
  return [...new Set(out)]; }"""


async def romanian(b):
    """Romanian interface: everything the app writes is translated, outside text is not, the setting sticks"""
    ctx = await b.new_context(viewport={'width': 1600, 'height': 900}); await ctx.route('**/*', route); ctx.set_default_timeout(120000)
    await ctx.add_init_script("if (!sessionStorage.ro) { sessionStorage.ro = 1; localStorage.setItem('stage.ui', JSON.stringify('ro')); }")
    pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(f'PAGEERROR {e}'))
    await pg.goto(URL); await pg.wait_for_timeout(3000)
    check(await pg.evaluate("document.documentElement.lang") == 'ro', 'ro: html lang is ro')
    left = await pg.evaluate(LEFT, '#dock, #help, #palette, #notes, #overview, #stage')
    check(not left, f'ro: dock, help, panes and dialogs have no English left {left[:8]}')
    dock = await pg.evaluate("[...document.querySelectorAll('#dock [title]')].map(b => b.title)")
    check('Bibliotecă (B)' in dock and any(t.startswith('Caută locuri') for t in dock), f'ro: dock titles are Romanian {dock[:3]}')
    check(await pg.evaluate("document.querySelector('#help h2 + p').textContent.startsWith('Totul e la o căutare')"), 'ro: help text is Romanian')
    await pg.evaluate('Stage.Topics.open(Stage.App.topics[0].id); Stage.Library.toggle(true)'); await pg.wait_for_timeout(1200)
    left = await pg.evaluate(LEFT, '#lib, #dock')
    check(not left, f'ro: library has no English left {left[:8]}')
    sel = await pg.evaluate("document.querySelector('#lib select[data-a=ui]').value")
    names = await pg.evaluate("[...document.querySelectorAll('#lib .scard b')].map(b => b.textContent)")
    topic = await pg.evaluate("Stage.App.topics[0].scenes.map(s => s.name)")
    check(sel == 'ro' and names == topic, 'ro: language select shows Romana; scene names stay as written')
    await pg.screenshot(path=str(OUT / 'ro_library.png'))
    check(await pg.evaluate("[Stage.txn(1, '1 scene', '{0} scenes'), Stage.txn(4, '1 scene', '{0} scenes'), Stage.txn(21, '1 scene', '{0} scenes'), Stage.tx('Moved “{0}” to position {1}', 'X', 2)]")
          == ['1 scenă', '4 scene', '21 de scene', 'Am mutat „X” pe poziția 2'], 'ro: tx fills values, Romanian plural uses "de" from 20')
    # a map, a whiteboard and a Wikipedia article: toolbars translated, the article itself untouched
    await pg.evaluate("Stage.Library.toggle(false); Stage.setLayout('three'); Stage.App.panes[1].set({type: 'board'}); Stage.App.panes[2].set({type: 'wiki', lang: 'en', title: 'Romania'})")
    await pg.wait_for_timeout(3000)
    left = await pg.evaluate(LEFT, '#stage')
    check(not left, f'ro: map, board and wiki toolbars have no English left {left[:8]}')
    art = await pg.evaluate("document.querySelector('.wk-body')?.textContent || ''")
    check('Capital' in art or len(art) > 20, 'ro: the Wikipedia article text is left as it is')
    # menus: map style and clear, board background and shapes; panel titles drawn on thumbnails
    menus = []
    for pi, a in ((0, 'style'), (0, 'clear'), (0, 'lyr'), (1, 'bg'), (1, 'color')):
        await pg.evaluate(f"Stage.App.panes[{pi}].el.querySelector('[data-a={a}]').click()"); await pg.wait_for_timeout(300)
        menus.append(await pg.evaluate("document.querySelectorAll('.menu .mi').length"))
        left = await pg.evaluate(LEFT, '.menu')
        check(not left, f'ro: {a} menu has no English left {left[:8]}')
        await pg.evaluate("document.querySelectorAll('.menu').forEach(m => m.remove())"); await pg.wait_for_timeout(150)
    check(min(menus) > 0, f'ro: the menus opened {menus}')
    check(await pg.evaluate("Stage.App.panes[1].view.title()") == 'Tablă', 'ro: fallback panel titles (thumbnail cards) are Romanian')
    await pg.keyboard.press('/'); await pg.keyboard.type('Ist'); await pg.wait_for_timeout(1500)
    left = await pg.evaluate(LEFT, '#palette')
    check(not left, f'ro: search palette has no English left {left[:8]}')
    await pg.screenshot(path=str(OUT / 'ro_stage.png')); await pg.keyboard.press('Escape')
    # presenter window: its own labels and the empty-notes hint are Romanian, the scene name is not touched
    await pg.evaluate('Stage.Topics.open(Stage.App.topics[0].id)'); await pg.wait_for_timeout(1500); await pg.mouse.move(800, 300)
    async with ctx.expect_page() as pop:
        await pg.keyboard.press('Shift+P')
    pv = await pop.value; pv.on('pageerror', lambda e: errs.append(f'PRESENTER {e}'))
    await pv.wait_for_load_state(); await pv.wait_for_timeout(1500)
    left = await pv.evaluate(LEFT, 'body')
    check(not left, f'ro: presenter window has no English left {left[:8]}')
    pvs = await pv.evaluate("['#pvCount', '#pvName', '#pvNotes'].map(s => document.querySelector(s).textContent)")
    sc0 = await pg.evaluate('Stage.App.topics[0].scenes[0]')
    check(pvs[0].startswith('Scena 1 din') and pvs[1] == sc0['name'] and (sc0.get('notes') or pvs[2].startswith('Nicio notiță')), f'ro: presenter shows Romanian labels {pvs}')
    await pv.screenshot(path=str(OUT / 'ro_presenter.png')); await pv.close()
    # switching back to English from the Library restarts in English and keeps the stage
    await pg.evaluate('Stage.Library.toggle(true)'); await pg.wait_for_timeout(600)
    lay = await pg.evaluate('Stage.App.layout')
    await pg.select_option('#lib select[data-a=ui]', 'en'); await pg.wait_for_timeout(3500)
    back = await pg.evaluate("[document.documentElement.lang, document.querySelector('#dock [data-act=library]').title, Stage.App.layout]")
    check(back == ['en', 'Library (B)', lay], f'ro: switching to English restarts in English with the same layout {back}')
    # phone
    ph = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True); await ph.route('**/*', route); ph.set_default_timeout(120000)
    await ph.add_init_script("localStorage.setItem('stage.ui', JSON.stringify('ro'))")
    pp = await ph.new_page(); await pp.goto(URL); await pp.wait_for_timeout(3000)
    await pp.screenshot(path=str(OUT / 'ro_phone.png'))
    await pp.evaluate('Stage.Library.toggle(true)'); await pp.wait_for_timeout(1200); await pp.screenshot(path=str(OUT / 'ro_phone_library.png'))
    over = await pp.evaluate("[...document.querySelectorAll('#lib, #lib .lib-b')].map(e => e.scrollWidth - e.clientWidth)")
    check(max(over) <= 1, f'ro: phone library does not overflow sideways {over}')
    check(not errs, 'ro: no page errors' + ('' if not errs else ': ' + '; '.join(errs[:3])))
    await ph.close(); await ctx.close()


IDLE = """(async () => { const v = Stage.App.panes.find(h => h.view && h.view.map).view, m = v.map;
  for (let i = 0; i < 80 && (m.isMoving() || !m.loaded() || !v.styleReady || document.querySelector('#stage.animating')); i++) await new Promise(r => setTimeout(r, 250));
  m.triggerRepaint(); await new Promise(r => m.once('idle', r)); })()"""


async def layers(b):
    """Map layers from GeoJSON, TopoJSON and KML files: added from the toolbar panel, recoloured, hidden, kept across style changes and reloads"""
    ctx = await b.new_context(viewport={'width': 1600, 'height': 900}); await ctx.route('**/*', route); ctx.set_default_timeout(120000)
    pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(f'PAGEERROR {e}'))
    await pg.goto(URL); await pg.wait_for_timeout(3000)
    mvw = "Stage.App.panes.find(h => h.view && h.view.map).view"
    await pg.evaluate("Stage.setLayout('one'); Stage.App.panes[0].set({type: 'map'}); Stage.App.panes[0].changed()"); await pg.wait_for_timeout(1500)
    # parsing: names become labels, KML MultiGeometry of lines becomes a MultiLineString, a Stage library is not a layer
    pk = await pg.evaluate("""(() => { const k = Stage.parseGeo(`<kml xmlns="http://www.opengis.net/kml/2.2"><Placemark><name>A</name><MultiGeometry><LineString><coordinates>1,2 3,4</coordinates></LineString><LineString><coordinates>5,6 7,8</coordinates></LineString></MultiGeometry></Placemark></kml>`);
        const t = Stage.parseGeo(JSON.stringify({ type: 'Polygon', coordinates: [[[0, 0], [1, 0], [1, 1], [0, 0]]] }));
        let bad = 'parsed'; try { Stage.parseGeo('{"topics": []}'); } catch (e) { bad = 'refused'; }
        return [k.features[0].geometry.type, k.features[0].properties._label, t.features.length, bad]; })()""")
    check(pk == ['MultiLineString', 'A', 1, 'refused'], f'layers: KML, bare geometries and non-geo JSON are parsed right {pk}')
    # the toolbar button opens the layer panel; "Add a layer file" takes all three formats (the TopoJSON one is a plain .json)
    await pg.evaluate(f"{mvw}.tb.querySelector('[data-a=lyr]').click()"); await pg.wait_for_selector('.lyrs'); await pg.wait_for_timeout(200)
    note = await pg.evaluate("document.querySelector('.lyrs .lyr-note')?.textContent || ''")
    check('GeoJSON' in note, 'layers: an empty map shows a hint in the layer panel')
    async with pg.expect_file_chooser() as fc:
        await pg.click('.lyrs .mi:last-child')
    await (await fc.value).set_files([str(HERE / 'data' / n) for n in ('balkans.geojson', 'aegean-topo.json', 'straits.kml')])
    await pg.wait_for_timeout(2500); await pg.evaluate(IDLE)
    st = await pg.evaluate(f"""(() => {{ const v = {mvw}, m = v.map; return [v.st.layers.length, v.st.layers.map(l => !!m.getSource('ov-L-' + l.fileId)).every(Boolean),
        Stage.App.topics.length, new Set(v.st.layers.map(l => l.c)).size]; }})()""")
    check(st[0] == 3 and st[1] and st[2] == 4 and st[3] == 3, f'layers: three files become three map layers with their own colours (and no topic import) {st}')
    await pg.evaluate(f"(() => {{ const m = {mvw}.map; m.jumpTo({{ center: [26.5, 43.5], zoom: 4.3 }}); }})()"); await pg.evaluate(IDLE)
    q = await pg.evaluate(f"""(() => {{ const v = {mvw}, m = v.map, ids = v.st.layers.map(l => 'ov-L-' + l.fileId), n = k => m.queryRenderedFeatures({{ layers: ids.map(i => i + '-' + k) }});
        return [n('fill').length, n('pt').length, n('line').length, [...new Set(n('lbl').map(f => f.properties._label))].sort().join('|')]; }})()""")
    check(q[0] >= 4 and q[1] >= 2 and q[2] >= 5 and 'Wallachia' in q[3] and 'Aegean' in q[3], f'layers: polygons, points, lines and name labels are drawn {q}')
    await pg.screenshot(path=str(OUT / 'map_layers.png'))
    # panel: recolour the second layer, hide the third
    await pg.evaluate(f"{mvw}.tb.querySelector('[data-a=lyr]').click()"); await pg.wait_for_selector('.lyrs'); await pg.wait_for_timeout(200)
    rows = await pg.evaluate("[...document.querySelectorAll('.lyrs .lyr .nm')].map(b => b.textContent)")
    check(rows == ['balkans.geojson', 'aegean-topo.json', 'straits.kml'], f'layers: the panel lists the layers by file name {rows}')
    await pg.screenshot(path=str(OUT / 'map_layers_panel.png'))
    await pg.click('.lyrs .lyr:nth-child(2) [data-a=col]'); await pg.wait_for_timeout(300)
    await pg.click('.menu .mi:nth-child(4)'); await pg.wait_for_timeout(400)
    await pg.click('.lyrs .lyr:nth-child(3) [data-a=vis]'); await pg.wait_for_timeout(400)
    ed = await pg.evaluate(f"""(() => {{ const v = {mvw}, m = v.map, [a, b] = v.st.layers, s = l => 'ov-L-' + l.fileId;
        return [a.c, m.getPaintProperty(s(a) + '-fill', 'fill-color'), !!b.hidden, m.getLayoutProperty(s(b) + '-fill', 'visibility'), !!document.querySelector('.lyrs .lyr.off')]; }})()""")
    check(ed[0] == '#30d158' and ed[1] == '#30d158' and ed[2] and ed[3] == 'none' and ed[4], f'layers: the panel recolours and hides layers {ed}')
    await pg.keyboard.press('Escape')
    # a style change keeps them, with their colours
    await pg.evaluate(f"{mvw}.setStyle('night')"); await pg.wait_for_timeout(1000); await pg.evaluate(IDLE)
    sw = await pg.evaluate(f"""(() => {{ const v = {mvw}, m = v.map, [a, b] = v.st.layers, s = l => 'ov-L-' + l.fileId;
        return [!!m.getLayer(s(a) + '-fill'), m.getPaintProperty(s(a) + '-fill', 'fill-color'), m.getLayoutProperty(s(b) + '-fill', 'visibility'), m.queryRenderedFeatures({{ layers: [s(a) + '-fill'] }}).length > 0]; }})()""")
    check(sw == [True, '#30d158', 'none', True], f'layers: survive a map style change {sw}')
    # scene save/restore: apply without layers removes them, the saved state brings them back
    rs = await pg.evaluate(f"""(async () => {{ const v = {mvw}, m = v.map, saved = v.serialize(), s = 'ov-L-' + saved.layers[0].fileId;
        v.apply({{ ...saved, layers: [] }}); const gone = !m.getSource(s); v.apply(saved); await new Promise(r => setTimeout(r, 600)); return [gone, !!m.getLayer(s + '-fill')]; }})()""")
    check(rs == [True, True], f'layers: scene changes remove and restore them {rs}')
    # a reload keeps them (live state + files in IndexedDB)
    await pg.evaluate("Stage.App.panes[0].changed()"); await pg.wait_for_timeout(800)
    await pg.reload(); await pg.wait_for_timeout(3000); await pg.evaluate(IDLE)
    rl = await pg.evaluate(f"""(() => {{ const v = {mvw}, m = v.map; return [v.st.layers.length, v.st.layers.filter(l => m.getLayer('ov-L-' + l.fileId + '-fill')).length]; }})()""")
    check(rl == [3, 3], f'layers: still there after a reload {rl}')
    # removing a layer from the panel; the file stays in the library and is offered again
    await pg.evaluate(f"{mvw}.tb.querySelector('[data-a=lyr]').click()"); await pg.wait_for_selector('.lyrs'); await pg.wait_for_timeout(200)
    await pg.click('.lyrs .lyr:nth-child(4) [data-a=del]'); await pg.wait_for_timeout(500)
    rm = await pg.evaluate(f"""(() => {{ const v = {mvw}; return [v.st.layers.length, [...document.querySelectorAll('.lyrs > .mi')].map(b => b.textContent)]; }})()""")
    check(rm[0] == 2 and 'straits.kml' in rm[1], f'layers: remove takes it off the map and offers it again {rm}')
    await pg.keyboard.press('Escape')
    # phone: the panel fits the screen
    ph = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True); await ph.route('**/*', route); ph.set_default_timeout(120000)
    pp = await ph.new_page(); await pp.goto(URL); await pp.wait_for_timeout(3000)
    await pp.evaluate("Stage.setLayout('one'); Stage.App.panes[0].set({type: 'map'})"); await pp.wait_for_timeout(1500)
    await pp.evaluate(f"{mvw}.tb.querySelector('[data-a=lyr]').click()"); await pp.wait_for_selector('.lyrs'); await pp.wait_for_timeout(300)
    r = await pp.evaluate("(() => { const r = document.querySelector('.lyrs').getBoundingClientRect(); return [r.left, r.right, innerWidth]; })()")
    check(r[0] >= 0 and r[1] <= r[2], f'layers: the panel fits a phone screen {r}')
    await pp.screenshot(path=str(OUT / 'phone_layers.png'))
    check(not errs, 'layers: no page errors' + ('' if not errs else ': ' + '; '.join(errs[:3])))
    await ph.close(); await ctx.close()


async def years(b):
    """Year slider on map layers: a series of year files shows the latest one at or before the year, dated features show while they exist"""
    ctx = await b.new_context(viewport={'width': 1600, 'height': 900}); await ctx.route('**/*', route); ctx.set_default_timeout(120000)
    pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(f'PAGEERROR {e}'))
    await pg.goto(URL); await pg.wait_for_timeout(3000)
    mvw = "Stage.App.panes.find(h => h.view && h.view.map).view"
    await pg.evaluate("Stage.setLayout('one'); Stage.App.panes[0].set({type: 'map'}); Stage.App.panes[0].changed()"); await pg.wait_for_timeout(1500)
    fy = await pg.evaluate("['world_1880.geojson', 'world_bc300.geojson', 'roads2.geojson', 'map 1500 BC.kml', 'Europe 1914.kml'].map(Stage.fileYear)")
    check(fy == [1880, -300, None, -1500, 1914], f'years: years are read from file names {fy}')
    txt = open(HERE / 'data' / 'dated.geojson', encoding='utf-8').read()
    dy = await pg.evaluate("t => Stage.parseGeo(t).features.map(f => [f.properties._y0 ?? null, f.properties._y1 ?? null])", txt)
    check(dy == [[1859, 1881], [1881, 1947], [-630, 700], [1459, None]], f'years: feature dates are read from start/end properties {dy}')
    await pg.evaluate(f"{mvw}.tb.querySelector('[data-a=lyr]').click()"); await pg.wait_for_selector('.lyrs'); await pg.wait_for_timeout(200)
    async with pg.expect_file_chooser() as fc:
        await pg.click('.lyrs .mi:last-child')
    await (await fc.value).set_files([str(HERE / 'data' / n) for n in ('world_1880.geojson', 'world_1920.geojson')])
    await pg.wait_for_timeout(2500)
    await pg.evaluate(f"{mvw}.map.jumpTo({{ center: [24.5, 46.2], zoom: 4.6 }})"); await pg.evaluate(IDLE)
    shown = f"""(() => {{ const v = {mvw}, m = v.map; return [v.st.year, document.querySelector('.ybar .yb-y')?.textContent || '',
        ...v.st.layers.map(l => m.queryRenderedFeatures({{ layers: ['ov-L-' + l.fileId + '-fill'] }}).length > 0)]; }})()"""
    a = await pg.evaluate(shown)
    check(a == [1920, '1920', False, True], f'years: adding year files moves to the last one and shows only that year {a}')
    await pg.mouse.click(800, 600); await pg.keyboard.press('['); await pg.wait_for_timeout(500); await pg.evaluate(IDLE)
    a = await pg.evaluate(shown)
    check(a == [1880, '1880', True, False], f'years: [ steps back to the earlier year file {a}')
    await pg.screenshot(path=str(OUT / 'map_years.png'))
    await pg.evaluate(f"{mvw}.setYear(1900)"); await pg.wait_for_timeout(400); await pg.evaluate(IDLE)
    a = await pg.evaluate(shown)
    check(a[2:] == [True, False], f'years: between two files the earlier one stays {a}')
    # a file with dated features joins the slider
    await pg.evaluate(f"{mvw}.tb.querySelector('[data-a=lyr]').click()"); await pg.wait_for_selector('.lyrs'); await pg.wait_for_timeout(200)
    async with pg.expect_file_chooser() as fc:
        await pg.click('.lyrs .mi:last-child')
    await (await fc.value).set_files([str(HERE / 'data' / 'dated.geojson')])
    await pg.wait_for_timeout(1500)
    lbl = f"""(() => {{ const v = {mvw}, m = v.map, l = v.st.layers[2], s = 'ov-L-' + l.fileId; return [...new Set(m.queryRenderedFeatures({{ layers: [s + '-lbl', s + '-pt'] }}).map(f => f.properties._label))].sort().join('|'); }})()"""
    await pg.evaluate(f"{mvw}.map.jumpTo({{ center: [26, 45.6], zoom: 5 }})"); await pg.evaluate(IDLE)
    for y, want in ((1900, 'Bucharest|Kingdom of Romania'), (1860, 'Bucharest|United Principalities'), (100, 'Histria')):
        await pg.evaluate(f"{mvw}.setYear({y})"); await pg.wait_for_timeout(400); await pg.evaluate(IDLE)
        got = await pg.evaluate(lbl)
        check(got == want, f'years: in {y} the dated layer shows {want} ({got})')
    bc = await pg.evaluate(f"(async () => {{ {mvw}.setYear(-100); await new Promise(r => setTimeout(r, 300)); return document.querySelector('.ybar .yb-y').textContent; }})()")
    check(bc == '100 BC', f'years: years before Christ read "BC" {bc}')
    # saved with the scene; a scene without dated layers has no year bar
    rs = await pg.evaluate(f"""(async () => {{ const v = {mvw}, saved = v.serialize(); v.apply({{ ...saved, layers: [], year: undefined }}); await new Promise(r => setTimeout(r, 400));
        const gone = !document.querySelector('.ybar'); v.apply({{ ...saved, year: 1880 }}); await new Promise(r => setTimeout(r, 600));
        return [saved.year, gone, document.querySelector('.ybar .yb-y')?.textContent]; }})()""")
    check(rs == [-100, True, '1880'], f'years: the year is saved with the scene and the bar leaves with the layers {rs}')
    # presenting: the year stays, the slider fades
    op = await pg.evaluate("""(async () => { const st = document.createElement('style'); st.id = 'notr'; st.textContent = '*{transition:none!important}'; document.head.append(st);
        // read in the same task: with transitions off getComputedStyle is final at once, and no Idle.poke() can clear the class in between
        document.body.classList.add('idle'); const c = s => getComputedStyle(document.querySelector(s)).opacity;
        return [c('.ybar .yb-y'), c('.ybar input'), c('.ybar .ib')]; })()""")
    check(op == ['1', '0', '0'], f'years: when idle the year stays and the slider hides {op}')
    await pg.evaluate("document.activeElement?.blur?.(); document.body.classList.add('idle')")
    await pg.screenshot(path=str(OUT / 'map_years_idle.png'))
    await pg.evaluate("document.body.classList.remove('idle'); document.getElementById('notr').remove()")
    # phone: the bar fits
    ph = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True); await ph.route('**/*', route); ph.set_default_timeout(120000)
    pp = await ph.new_page(); await pp.goto(URL); await pp.wait_for_timeout(3000)
    await pp.evaluate("Stage.setLayout('one'); Stage.App.panes[0].set({type: 'map'})"); await pp.wait_for_timeout(1500)
    await pp.evaluate(f"{mvw}.tb.querySelector('[data-a=lyr]').click()"); await pp.wait_for_selector('.lyrs'); await pp.wait_for_timeout(300)
    async with pp.expect_file_chooser() as fc:
        await pp.click('.lyrs .mi:last-child')
    await (await fc.value).set_files([str(HERE / 'data' / n) for n in ('world_1880.geojson', 'world_1920.geojson', 'dated.geojson')])
    await pp.wait_for_timeout(2500)
    r = await pp.evaluate("(() => { const b = document.querySelector('.ybar'); if (!b) return null; const r = b.getBoundingClientRect(); return [r.left, r.right, innerWidth]; })()")
    check(r and r[0] >= 0 and r[1] <= r[2], f'years: the year bar fits a phone screen {r}')
    await pp.screenshot(path=str(OUT / 'phone_years.png'))
    check(not errs, 'years: no page errors' + ('' if not errs else ': ' + '; '.join(errs[:3])))
    await ph.close(); await ctx.close()


async def flight(b):
    """Per-scene flight style: scene.fly slow / normal / cut, set from the Library scene card, used by maps when the scene opens"""
    ctx = await b.new_context(viewport={'width': 1600, 'height': 900}); await ctx.route('**/*', route); ctx.set_default_timeout(120000)
    pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(f'PAGEERROR {e}'))
    await pg.goto(URL); await pg.wait_for_timeout(3000)
    await pg.evaluate("""(() => { const S = Stage, cams = [[0, 20], [40, 45], [-70, -10]];
        const t = { id: 'tfly', name: 'Flights', scenes: cams.map((c, i) => ({ id: 'sfly' + i, name: 'Place ' + (i + 1), layout: 'one', ratios: {}, panes: [{ type: 'map', proj: 'flat', cam: { center: c, zoom: 3, bearing: 0, pitch: 0 } }, { type: 'empty' }, { type: 'empty' }] })) };
        S.App.topics.unshift(t); S.Topics.save(); S.Topics.open('tfly', 0); })()"""); await pg.wait_for_timeout(1500); await pg.evaluate(IDLE)
    spy = """(() => { const v = Stage.App.panes[0].view; v._flown = []; const f = v.flyCam.bind(v); v.flyCam = o => { v._flown.push(o.speed); f(o); }; })()"""
    await pg.evaluate(spy)
    got = await pg.evaluate("""(async () => { const v = Stage.App.panes[0].view, out = [];
        Stage.goScene(1); await new Promise(r => setTimeout(r, 150)); out.push([v._flown.slice(), v.map.isMoving()]); v.map.stop();
        Stage.setSceneFly(0, 'slow'); v._flown = []; Stage.goScene(0); await new Promise(r => setTimeout(r, 150)); out.push([v._flown.slice()]); v.map.stop();
        Stage.setSceneFly(2, 'cut'); v._flown = []; Stage.goScene(2); await new Promise(r => setTimeout(r, 150)); const c = v.map.getCenter(); out.push([v._flown.slice(), v.map.isMoving(), Math.abs(c.lng + 70) < .01 && Math.abs(c.lat + 10) < .01]);
        return out; })()""")
    check(got[0] == [[.7], True], f'flight: a scene without a style flies as before {got[0]}')
    check(got[1] == [[.3]], f'flight: a slow scene flies slower {got[1]}')
    check(got[2] == [[], False, True], f'flight: a cut scene jumps straight to its view {got[2]}')
    # the Library scene card sets it
    await pg.keyboard.press('b'); await pg.wait_for_timeout(500)
    await pg.hover('#lib .scard[data-s="1"]'); await pg.click('#lib .scard[data-s="1"] [data-a=fly]'); await pg.wait_for_timeout(300)
    mi = await pg.evaluate("[...document.querySelectorAll('.menu .mi span')].map(s => s.textContent)")
    check(mi == ['Slow flight', 'Normal flight', 'Cut (no flight)'], f'flight: the scene card offers slow, normal and cut {mi}')
    await pg.click('.menu .mi:has-text("Cut")'); await pg.wait_for_timeout(300)
    r = await pg.evaluate("""[Stage.App.topics[0].scenes[1].fly, JSON.parse(localStorage.getItem('stage.topics'))[0].scenes[1].fly, document.querySelector('#lib .scard[data-s="1"] [data-a=fly]').classList.contains('on'), document.querySelector('#lib .scard[data-s="1"] [data-a=fly]').title]""")
    check(r == ['cut', 'cut', True, 'Flight: cut'], f'flight: choosing Cut saves it and marks the button {r}')
    await pg.hover('#lib .scard[data-s="1"]'); await pg.screenshot(path=str(OUT / 'lib_flight.png'))
    # a small badge on the thumbnail shows the style without hovering
    bd = await pg.evaluate("""[...document.querySelectorAll('#lib .scard')].map(c => { const b = c.querySelector('.th .fb'); return b ? [b.dataset.fly, b.title, getComputedStyle(b).opacity] : null; })""")
    check(bd == [['slow', 'Flight: slow', '1'], ['cut', 'Flight: cut', '1'], ['cut', 'Flight: cut', '1']], f'flight: slow and cut scenes show a badge on their card {bd}')
    await pg.mouse.move(5, 5); await pg.wait_for_timeout(300); await pg.screenshot(path=str(OUT / 'lib_flight_badges.png'))
    await pg.hover('#lib .scard[data-s="0"]'); await pg.click('#lib .scard[data-s="0"] [data-a=fly]'); await pg.wait_for_timeout(300)
    await pg.click('.menu .mi:has-text("Normal flight")'); await pg.wait_for_timeout(300)
    check(await pg.evaluate("'fly' in Stage.App.topics[0].scenes[0]") is False, 'flight: Normal removes the setting')
    check(await pg.evaluate("!document.querySelector('#lib .scard[data-s=\"0\"] .th .fb') && !!document.querySelector('#lib .scard[data-s=\"1\"] .th .fb')"), 'flight: a normal scene has no badge')
    # updating a scene keeps its flight style
    await pg.evaluate("Stage.goScene(2, false)"); await pg.wait_for_timeout(300); await pg.click('#lib [data-a=update]'); await pg.wait_for_timeout(300)
    check(await pg.evaluate("Stage.App.topics[0].scenes[2].fly") == 'cut', 'flight: updating a scene keeps its flight style')
    check(not errs, 'flight: no page errors' + ('' if not errs else ': ' + '; '.join(errs[:3])))
    await ctx.close()


async def handout(b):
    """Export handout: Library button builds a print view, one page per scene (thumbnail or layout glyph, name, notes), then calls print"""
    ctx = await b.new_context(viewport={'width': 1600, 'height': 900}); await ctx.route('**/*', route); ctx.set_default_timeout(120000)
    pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(f'PAGEERROR {e}'))
    await pg.goto(URL); await pg.wait_for_timeout(3000)
    await pg.evaluate("""(async () => { const S = Stage;
        const t = { id: 'tho', name: 'Danube <trip>', scenes: [0, 1, 2].map(i => ({ id: 'sho' + i, name: 'Stop ' + (i + 1), layout: i ? 'two' : 'one', ratios: {}, panes: [{ type: 'note', text: 'x' }, { type: 'empty' }, { type: 'empty' }] })) };
        t.scenes[0].notes = 'Vienna first.\\nThen <b>Budapest</b>.'; t.scenes[2].notes = '  ';
        S.App.topics.unshift(t); S.Topics.save(); S.Topics.open('tho', 0);
        const cv = document.createElement('canvas'); cv.width = 320; cv.height = 180; const c = cv.getContext('2d'); c.fillStyle = '#0a84ff'; c.fillRect(0, 0, 320, 180);
        await S.Thumbs.put('sho0', await new Promise(r => cv.toBlob(r, 'image/jpeg', .8)));
        window._printed = 0; window.print = () => { window._printed++; }; })()""")
    await pg.wait_for_timeout(1200)
    await pg.keyboard.press('b'); await pg.wait_for_timeout(500)
    check(await pg.evaluate("!!document.querySelector('#lib [data-a=handout]')?.title"), 'handout: the Library scenes header has an Export handout button')
    await pg.click('#lib [data-a=handout]'); await pg.wait_for_timeout(400)
    mi = await pg.evaluate("[...document.querySelectorAll('.menu .lbl, .menu .mi span')].map(s => s.textContent)")
    check(mi == ['2 scenes have no picture yet', 'Make pictures first', 'Print without them'] and await pg.evaluate("window._printed === 0"), f'handout: scenes without a picture get a choice before printing {mi}')
    await pg.click('.menu .mi:nth-of-type(2)'); await pg.wait_for_timeout(600)
    r = await pg.evaluate("""(() => { const h = document.querySelector('#handout'), ps = [...h.querySelectorAll('.ho-p')];
        return { printed: window._printed, cls: document.body.classList.contains('printing'), n: ps.length,
          names: ps.map(p => p.querySelector('h2').textContent), heads: ps.map(p => p.querySelector('header').textContent),
          notes: ps.map(p => p.querySelector('.ho-n')?.textContent ?? null), imgs: ps.map(p => !!p.querySelector('img')), glyphs: ps.map(p => !!p.querySelector('.ph-g')),
          screen: getComputedStyle(h).display }; })()""")
    check(r['printed'] == 1 and r['cls'] and r['n'] == 3, f'handout: one page per scene and print is called {r["printed"]} {r["cls"]} {r["n"]}')
    check(r['names'] == ['Stop 1', 'Stop 2', 'Stop 3'] and r['heads'][1] == 'Danube <trip>Scene 2 of 3', f'handout: scene names and a header with topic and page {r["names"]} {r["heads"][1]}')
    check(r['notes'] == ['Vienna first.\nThen <b>Budapest</b>.', None, None], f'handout: notes as plain text, blank notes left out {r["notes"]}')
    check(r['imgs'] == [True, False, False] and r['glyphs'] == [False, True, True], f'handout: thumbnail when there is one, the layout glyph otherwise {r["imgs"]} {r["glyphs"]}')
    check(r['screen'] == 'none', 'handout: the print view stays hidden on screen')
    await pg.emulate_media(media='print'); await pg.screenshot(path=str(OUT / 'handout_print.png'), full_page=True)
    vis = await pg.evaluate("[getComputedStyle(document.querySelector('#handout')).display, getComputedStyle(document.querySelector('#stage')).display, getComputedStyle(document.querySelector('#dock')).display]")
    check(vis == ['block', 'none', 'none'], f'handout: in print only the handout shows {vis}')
    inside = await pg.evaluate("""[...document.querySelectorAll('#handout .ho-p')].map(p => { const a = p.querySelector('header').getBoundingClientRect(), b = p.querySelector('.ho-th').getBoundingClientRect(), c = p.querySelector('h2').getBoundingClientRect();
        return getComputedStyle(p.querySelector('.ho-th')).position === 'static' && b.top >= a.bottom - 1 && c.top >= b.bottom - 1 && b.width > 200; })""")
    check(inside == [True, True, True], f'handout: each picture sits in its own page between header and name {inside}')
    pdf = await pg.pdf(format='A4', print_background=True); (OUT / 'handout.pdf').write_bytes(pdf)
    pages = len(re.findall(rb'/Type\s*/Page[^s]', pdf))
    check(pages == 3, f'handout: the PDF has one page per scene ({pages})')
    await pg.emulate_media(media='screen')
    await pg.evaluate("dispatchEvent(new Event('afterprint'))"); await pg.wait_for_timeout(200)
    check(await pg.evaluate("!document.body.classList.contains('printing') && !document.querySelector('#handout').children.length"), 'handout: after printing the view is cleared')
    # Make pictures first: visits the scenes without one, comes back, then prints with every picture
    await pg.evaluate("Stage.goScene(1, false)"); await pg.wait_for_timeout(300)
    await pg.evaluate("Stage.Thumbs.del(['sho1', 'sho2'])"); await pg.wait_for_timeout(200)
    await pg.evaluate("Stage.Library.toggle(true)"); await pg.wait_for_timeout(400)
    await pg.click('#lib [data-a=handout]'); await pg.wait_for_timeout(400)
    await pg.click('.menu .mi:nth-of-type(1)')
    await pg.wait_for_function("window._printed === 2", timeout=30000)
    r = await pg.evaluate("({ imgs: [...document.querySelectorAll('#handout .ho-p')].map(p => !!p.querySelector('img')), idx: Stage.App.sceneIdx, lib: document.querySelector('#lib').classList.contains('open') })")
    check(r['imgs'] == [True, True, True] and r['idx'] == 1, f'handout: Make pictures first fills every picture and returns to the scene you were on {r}')
    await pg.evaluate("dispatchEvent(new Event('afterprint'))"); await pg.wait_for_timeout(200)
    # a topic without scenes says so instead of printing
    await pg.evaluate("Stage.App.topics.unshift({id: 'tho0', name: 'Empty', scenes: []}); Stage.Handout.print(Stage.App.topics[0])"); await pg.wait_for_timeout(300)
    check(await pg.evaluate("window._printed === 2 && document.querySelector('#toast').textContent.includes('no scenes')"), 'handout: an empty topic shows a note and does not print')
    check(not errs, 'handout: no page errors' + ('' if not errs else ': ' + '; '.join(errs[:3])))
    await ctx.close()


async def follow(b):
    """Follow on a route: right-click a route for its menu; the camera travels from start to end, turning with it; Esc or a drag stops it"""
    ctx = await b.new_context(viewport={'width': 1600, 'height': 900}); await ctx.route('**/*', route); ctx.set_default_timeout(120000)
    pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(f'PAGEERROR {e}'))
    await pg.goto(URL); await pg.wait_for_timeout(3000)
    mvw = "Stage.App.panes.find(h => h.view && h.view.map).view"
    # Port Said -> Suez -> Bab-el-Mandeb: heads south-east
    await pg.evaluate("""Stage.setLayout('one'); Stage.App.panes[0].set({type: 'map', proj: 'flat', routes: [{pts: [[32.3, 31.3], [32.55, 29.9], [43.4, 12.6]], c: '#ff9f0a'}],
        cam: {center: [37, 22], zoom: 4, bearing: 0, pitch: 0}}); Stage.App.panes[0].changed()"""); await pg.wait_for_timeout(1500); await pg.evaluate(IDLE)
    # a point on the leg Suez -> Bab-el-Mandeb, found on the drawn line itself
    xy = await pg.evaluate(f"""(() => {{ const v = {mvw}, m = v.map, r = m.getContainer().getBoundingClientRect(), co = Stage.densify(v.st.routes[0].pts), q = co[Math.floor(co.length * .6)], p = m.project(q); return [r.left + p.x, r.top + p.y]; }})()""")
    await pg.mouse.click(xy[0], xy[1], button='right'); await pg.wait_for_timeout(300)
    mi = await pg.evaluate("[...document.querySelectorAll('.menu .mi span:not(.k)')].map(s => s.textContent)")
    check(mi[:1] == ['Follow route'] and 'Delete route' in mi, f'follow: right-click on a route opens its menu {mi}')
    await pg.keyboard.press('Escape'); await pg.mouse.click(1500, 80); await pg.wait_for_timeout(200)
    await pg.mouse.click(400, 150, button='right'); await pg.wait_for_timeout(300)
    check(not await pg.evaluate("!!document.querySelector('.menu .mi')"), 'follow: right-click away from routes opens no menu')
    # follow: approach flight, then the camera walks the line; bearing turns towards the south-east
    await pg.evaluate(f"{mvw}.followRoute(0)")
    seen = await pg.evaluate(f"""(async () => {{ const v = {mvw}, m = v.map, out = [];
        for (let i = 0; i < 400 && v.trip; i++) {{ await new Promise(r => setTimeout(r, 100)); const c = m.getCenter(); out.push([c.lng, c.lat, m.getBearing(), m.getPitch()]); }}
        return out; }})()""")
    end = seen[-1] if seen else [0, 0, 0, 0]
    lats = [s[1] for s in seen]
    check(len(seen) > 30 and abs(end[0] - 43.4) < .3 and abs(end[1] - 12.6) < .3, f'follow: the camera ends at the end of the route {end} after {len(seen)} samples')
    check(all(lats[i + 1] <= lats[i] + .05 for i in range(len(lats) // 3, len(lats) - 1)), 'follow: the camera keeps moving forward along the route')
    check(110 < end[2] % 360 < 170 and end[3] > 40, f'follow: the map turns to face the way the route goes, tilted {end[2:]}')
    sv = await pg.evaluate(f"(async () => {{ await new Promise(r => setTimeout(r, 300)); const c = Stage.App.panes[0].view.serialize().cam; return c.center; }})()")
    check(abs(sv[0] - 43.4) < .3, f'follow: the end view is kept {sv}')
    # Esc stops it
    st = await pg.evaluate(f"""(async () => {{ const v = {mvw}; v.followRoute(0); await new Promise(r => setTimeout(r, 300));
        const on = !!v.trip; document.body.dispatchEvent(new KeyboardEvent('keydown', {{ key: 'Escape', bubbles: true }})); await new Promise(r => setTimeout(r, 200));
        const c = v.map.getCenter(); await new Promise(r => setTimeout(r, 600)); const d = v.map.getCenter(); return [on, !!v.trip, Math.hypot(c.lng - d.lng, c.lat - d.lat) < 1e-6]; }})()""")
    check(st == [True, False, True], f'follow: Esc stops the camera where it is {st}')
    # a drag stops it too
    await pg.evaluate(f"{mvw}.followRoute(0)"); await pg.wait_for_timeout(5500)
    on = await pg.evaluate(f"!!{mvw}.trip")
    await pg.screenshot(path=str(OUT / 'map_follow.png'))
    await pg.mouse.move(800, 450); await pg.mouse.down(); await pg.mouse.move(860, 470, steps=4); await pg.mouse.up(); await pg.wait_for_timeout(200)
    check(on and not await pg.evaluate(f"!!{mvw}.trip"), f'follow: dragging the map stops it (was on: {on})')
    # menu edits: dashed, delete (undoable)
    await pg.evaluate(f"(() => {{ const v = {mvw}; v.routeMenu(0, document.body); }})()")
    await pg.click('.menu .mi:has-text("Dashed")'); await pg.wait_for_timeout(200)
    d = await pg.evaluate(f"{mvw}.st.routes[0].dash")
    await pg.evaluate(f"(() => {{ const v = {mvw}; v.routeMenu(0, document.body); }})()")
    await pg.click('.menu .mi:has-text("Delete route")'); await pg.wait_for_timeout(200)
    dl = await pg.evaluate(f"(() => {{ const v = {mvw}, n = v.st.routes.length; v.undo(); return [n, v.st.routes.length]; }})()")
    check(d is True and dl == [0, 1], f'follow: the route menu makes it dashed and deletes it (undoable) {d} {dl}')
    # reduced motion: the whole route at once, no trip
    await pg.emulate_media(reduced_motion='reduce')
    rm = await pg.evaluate(f"""(async () => {{ const v = {mvw}, m = v.map; m.jumpTo({{ center: [0, 0], zoom: 2, bearing: 0, pitch: 0 }}); await v.followRoute(0);
        const b = m.getBounds(); return [!!v.trip, b.contains([32.3, 31.3]) && b.contains([43.4, 12.6])]; }})()""")
    check(rm == [False, True], f'follow: with reduced motion the route is framed at once {rm}')
    await pg.emulate_media(reduced_motion='no-preference')
    check(not errs, 'follow: no page errors' + ('' if not errs else ': ' + '; '.join(errs[:3])))
    await ctx.close()


async def satellite(b):
    """Satellite: Esri's missing deep-zoom tiles (404 without a CORS header, so a network error) must not switch the map to the coarse Sentinel-2 fallback"""
    import zlib, struct
    def png(w=256, h=256):
        ch = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
        raw = b''.join(bytes([0]) + bytes([40, 90, 60]) * w for _ in range(h))
        return bytes([137, 80, 78, 71, 13, 10, 26, 10]) + ch(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + ch(b'IDAT', zlib.compress(raw)) + ch(b'IEND', b'')
    TILE = png(); hits = {'ok': 0, 'missing': 0}
    async def sat_route(r):
        u = r.request.url
        if 'World_Imagery/MapServer/tile/' in u:
            z = int(u.split('/tile/')[1].split('/')[0])
            if z <= 12: hits['ok'] += 1; return await r.fulfill(body=TILE, content_type='image/png', headers={'access-control-allow-origin': '*'})
            hits['missing'] += 1; return await r.abort('failed')  # a real 404 without CORS reaches the page as a failed fetch (status 0)
        return await route(r)
    ctx = await b.new_context(viewport={'width': 1600, 'height': 900}); await ctx.route('**/*', sat_route); ctx.set_default_timeout(120000)
    pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(f'PAGEERROR {e}'))
    await pg.goto(URL); await pg.wait_for_timeout(3000)
    mvw = "Stage.App.panes.find(h => h.view && h.view.map).view"
    await pg.evaluate("""Stage.setLayout('one'); Stage.App.panes[0].set({type: 'map', style: 'satellite', proj: 'flat', cam: {center: [26.1, 44.43], zoom: 10, bearing: 0, pitch: 0}}); Stage.App.panes[0].changed()""")
    await pg.wait_for_timeout(3000)
    for z in (14, 16, 18):
        await pg.evaluate(f"{mvw}.map.jumpTo({{zoom: {z}, pitch: 60}})"); await pg.wait_for_timeout(1500)
    src = await pg.evaluate(f"{mvw}.map.getSource('sat').tiles[0]")
    check(hits['ok'] > 0 and hits['missing'] > 6 and 'arcgisonline' in src, f'satellite: missing deep-zoom tiles keep Esri imagery, no Sentinel-2 fallback {hits} {src[:40]}')
    check(await pg.evaluate(f"{mvw}.map.getSource('sat').maxzoom") == 20, 'satellite: Esri imagery goes to zoom 20')
    check(not errs, 'satellite: no page errors' + ('' if not errs else ': ' + '; '.join(errs)))
    await ctx.close()


async def main():
    async with async_playwright() as p:
        launch = {'args': ARGS}
        if os.environ.get('CHROME'):
            launch['executable_path'] = os.environ['CHROME']
        b = await p.chromium.launch(**launch)
        ctx = await b.new_context(viewport={'width': 1600, 'height': 900})
        await ctx.route('**/*', route); ctx.set_default_timeout(120000)
        if os.environ.get('ONLY') == 'ro':
            await romanian(b); await b.close(); return
        if os.environ.get('ONLY') == 'layers':
            await layers(b); await b.close(); return
        if os.environ.get('ONLY') == 'years':
            await years(b); await b.close(); return
        if os.environ.get('ONLY') == 'flight':
            await flight(b); await b.close(); return
        if os.environ.get('ONLY') == 'handout':
            await handout(b); await b.close(); return
        if os.environ.get('ONLY') == 'satellite':
            await satellite(b); await b.close(); return
        if os.environ.get('ONLY') == 'follow':
            await follow(b); await b.close(); return
        pg = await ctx.new_page()
        pg.set_default_timeout(120000)  # software WebGL (SwiftShader) can take over 30 s per screenshot on some machines
        errs = []
        pg.on('pageerror', lambda e: errs.append(f'PAGEERROR {e} | {str(e.stack)[:1500]}'))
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

        # world data is planar: no ring jumps across the date line (Russia's band round the Arctic), Antarctica closes along the South Pole
        geo = await pg.evaluate("""(() => { let jumps = 0, south = 90; for (const f of Stage.worldFC().features) { const g = f.geometry; if (!g) continue;
            for (const p of (g.type === 'Polygon' ? [g.coordinates] : g.coordinates)) for (const r of p) r.forEach((c, i) => { if (i && Math.abs(c[0] - r[i - 1][0]) > 180 && Math.abs(c[1]) < 90) jumps++; if (f.properties.name === 'Antarctica') south = Math.min(south, c[1]); }); }
            const bj = Stage.bordersFC().geometry.coordinates.reduce((n, l) => n + l.filter((c, i) => i && (Math.abs(c[0] - l[i - 1][0]) > 180 || Math.abs(c[1]) > 89.9)).length, 0);
            return { jumps, south, bj }; })()""")
        check(geo['jumps'] == 0 and geo['south'] == -90 and geo['bj'] == 0, f'world rings and borders are planar, Antarctica reaches the pole ({geo})')
        # map: a scene that changes style and layout while the camera flies keeps pins on the map (MapLibre swaps its camera on style load)
        await pg.evaluate('Stage.Topics.open(Stage.App.topics[0].id, 0)'); await pg.wait_for_timeout(2500)
        await pg.evaluate('Stage.goScene(2)'); await pg.wait_for_timeout(1000)
        mv = "Stage.App.panes.find(h => h.view && h.view.map).view.map"
        for _ in range(40):
            if not await pg.evaluate(f'{mv}.isMoving()'): break
            await pg.wait_for_timeout(250)
        size = await pg.evaluate(f"(() => {{ const m = {mv}, c = m.getContainer(); return [m.transform.width, c.clientWidth, m.transform.height, c.clientHeight]; }})()")
        check(abs(size[0] - size[1]) <= 1 and abs(size[2] - size[3]) <= 1, f'map camera size matches its panel after a style + layout change {size}')
        await pg.evaluate(f'{mv}.jumpTo({{zoom: 3}})'); await pg.wait_for_timeout(600)
        off = await pg.evaluate(f"""(() => {{ const m = {mv}, r = m.getContainer().getBoundingClientRect(), w = m.transform.width, cw = r.width;
            return Stage.App.panes.find(h => h.view && h.view.map).view.markers.map(mk => {{ const e = mk.getElement().getBoundingClientRect(), p = m.project(mk.getLngLat());
              return Math.round(Math.hypot(e.left + e.width / 2 - r.left - p.x * cw / w, e.top + e.height / 2 - r.top - p.y)); }}); }})()""")
        check(off and max(off) <= 2, f'pins stay on their places when zooming out {off}')

        # routes marked `anim` draw themselves once the flight has landed; reduced motion shows them complete at once
        mvw = "Stage.App.panes.find(h => h.view && h.view.map).view"
        lens = f"{mvw}.routesFC().features.reduce((n, f) => n + f.geometry.coordinates.length, 0)"
        await pg.evaluate('Stage.goScene(0)'); await pg.wait_for_timeout(100)
        started = await pg.evaluate(f'!!{mvw}.drawRun')
        seen = []
        for _ in range(80):
            seen.append(await pg.evaluate(lens))
            if 40 < seen[-1] and all(x <= 40 for x in seen[:-1]):
                await pg.screenshot(path=str(OUT / 'route_draw.png'))  # mid-draw, for a look
            if not await pg.evaluate(f'!!{mvw}.drawRun'): break
            await pg.wait_for_timeout(200)
        seen.append(await pg.evaluate(lens))
        full = seen[-1]
        grows = all(a <= b for a, b in zip(seen, seen[1:])) and any(0 < x < full for x in seen)
        check(started and grows and seen[0] < full, f'animated routes grow over time and end complete ({seen[0]} -> {full}, {len(seen)} samples)')
        th = await pg.evaluate(f"""(async () => {{ Stage.goScene(2); await new Promise(r => setTimeout(r, 300)); Stage.goScene(0);
            const ok = await Stage.Thumbs.capture(Stage.Topics.cur().scenes[0].id); return [ok, !!{mvw}.drawRun, {lens}]; }})()""")
        check(th[0] and not th[1] and th[2] == full, f'scene thumbnail waits for routes to finish drawing {th}')
        await pg.emulate_media(reduced_motion='reduce')
        await pg.evaluate('Stage.goScene(2)'); await pg.wait_for_timeout(300); await pg.evaluate('Stage.goScene(0)')
        rm = await pg.evaluate(f'[!!{mvw}.drawRun, {lens}]')
        check(not rm[0] and rm[1] == full, f'reduced motion shows animated routes complete at once {rm}')
        await pg.emulate_media(reduced_motion='no-preference')
        tg = await pg.evaluate(f"""(() => {{ const v = {mvw}; v.setTool('route'); const b = v.tb.querySelector('[data-a=anim]'), vis = !b.hidden, on = b.classList.contains('on');
            b.click(); const off = v.st.routes.every(r => !r.anim) && !v.drawRun; b.click(); const back = v.st.routes.every(r => r.anim) && !!v.drawRun;
            v.setTool('route'); return [vis, on, off, back]; }})()""")
        check(all(tg), f'"Draw on entry" toggle turns route animation off and on {tg}')
        await pg.wait_for_timeout(300)

        # map text: click with the Text tool, type, Enter; Escape on a new one drops it; drag moves it; undo takes it back
        await pg.evaluate(f"{mvw}.setTool('text')")
        n0 = await pg.evaluate(f'({mvw}.st.texts || []).length')
        box = await pg.evaluate(f"(() => {{ const r = {mvw}.el.getBoundingClientRect(); return [r.left + r.width * .3, r.top + r.height * .35]; }})()")
        await pg.mouse.click(box[0], box[1]); await pg.wait_for_timeout(300)
        await pg.keyboard.type('Arabian Sea'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(200)
        tx = await pg.evaluate(f"(() => {{ const v = {mvw}, t = v.st.texts; return [t.length, t[t.length - 1]?.t, v.texts.length, document.activeElement?.classList.contains('mtext') || false]; }})()")
        check(tx[0] == n0 + 1 and tx[1] == 'Arabian Sea' and tx[2] == tx[0] and not tx[3], f'Text tool writes a label on the map {tx}')
        await pg.mouse.click(box[0] + 160, box[1] + 120); await pg.wait_for_timeout(300); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        check(await pg.evaluate(f'{mvw}.st.texts.length') == n0 + 1, 'Escape on a new map text drops it')
        ll0 = await pg.evaluate(f'{mvw}.st.texts[{n0}].ll')
        eb = await pg.evaluate(f"(() => {{ const r = {mvw}.texts[{n0}].getElement().getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }})()")
        await pg.mouse.move(eb[0], eb[1]); await pg.mouse.down(); await pg.mouse.move(eb[0] + 40, eb[1] + 30, steps=6); await pg.mouse.move(eb[0] + 80, eb[1] + 60, steps=6); await pg.mouse.up(); await pg.wait_for_timeout(300)
        ll1 = await pg.evaluate(f'{mvw}.st.texts[{n0}].ll')
        check(ll1 != ll0 and await pg.evaluate("!document.activeElement?.classList.contains('mtext')"), f'dragging moves a map text {ll0} -> {ll1}')
        await pg.screenshot(path=str(OUT / 'map_text.png'))
        await pg.keyboard.press('Control+z'); await pg.wait_for_timeout(150)
        check(await pg.evaluate(f'{mvw}.st.texts[{n0}].ll') == ll0, 'undo puts a dragged map text back')
        await pg.keyboard.press('Control+z'); await pg.wait_for_timeout(150)
        check(await pg.evaluate(f'[{mvw}.st.texts.length, {mvw}.texts.length]') == [n0, n0], 'undo removes a new map text')
        await pg.evaluate(f"{mvw}.setTool('text')")

        # arrows on routes: the route tool's switch marks new routes; a line-placed symbol layer draws them in the route's colour
        ar = await pg.evaluate(f"""(() => {{ const v = {mvw}; v.setTool('route'); const b = v.tb.querySelector('[data-a=arrow]'), vis = !b.hidden; b.click();
            v.draft = [[50, 10], [60, 15]]; v.finishRoute(); const r = v.st.routes[v.st.routes.length - 1]; v.undo(); b.click(); v.setTool('route');
            return [vis, !!r.arrow, !!v.map.getLayer('ov-route-arrow')]; }})()""")
        check(all(ar), f'route tool can put arrows on new routes {ar}')
        await pg.evaluate('Stage.Topics.open(Stage.App.topics[1].id, 2)'); await pg.wait_for_timeout(1500)
        await pg.evaluate(f"(async () => {{ const m = {mvw}.map; for (let i = 0; i < 60 && (m.isMoving() || !m.loaded()); i++) await new Promise(r => setTimeout(r, 250)); m.triggerRepaint(); await new Promise(r => m.once('idle', r)); }})()")
        arr = await pg.evaluate(f"""(() => {{ const v = {mvw}, m = v.map; return [m.queryRenderedFeatures({{ layers: ['ov-route-arrow'] }}).length, m.hasImage('ov-arr-#ffd60a'), v.texts.length,
            v.texts.map(t => t.getElement().textContent).join('|')]; }})()""")
        check(arr[0] > 0 and arr[1] and arr[2] == 2, f'sample straits scene shows route arrows and two map texts {arr}')
        await pg.screenshot(path=str(OUT / 'map_arrows.png'))
        await pg.evaluate('Stage.Topics.open(Stage.App.topics[0].id, 0)'); await pg.wait_for_timeout(2000)

        # measure: Port Said -> Suez is about 146.3 km great-circle (haversine, mean radius); chip shows it live, nmi toggle, Keep, Escape
        await pg.evaluate(f"""(async () => {{ const v = {mvw}, m = v.map; for (let i = 0; i < 60 && (m.isMoving() || !m.loaded() || document.querySelector('#stage.animating')); i++) await new Promise(r => setTimeout(r, 250));
            m.jumpTo({{ center: [32.4, 30.6], zoom: 6.5, bearing: 0, pitch: 0 }}); v.setTool('measure'); }})()"""); await pg.wait_for_timeout(600)
        for ll in ([32.3019, 31.2653], [32.5498, 29.9668]):
            q = await pg.evaluate(f"(() => {{ const v = {mvw}, r = v.el.getBoundingClientRect(), p = v.map.project({ll}); return [r.left + p.x, r.top + p.y]; }})()")
            await pg.mouse.click(q[0], q[1]); await pg.wait_for_timeout(250)
        ms = await pg.evaluate(f"(() => {{ const v = {mvw}, e = v.mchip?.getElement(); return [v.draft.length, e?.querySelector('b').textContent || '']; }})()")
        km = float(ms[1].split()[0].replace(',', '')) if ms[1].endswith(' km') else 0
        check(ms[0] == 2 and abs(km - 146.3) / 146.3 < .01, f'measure Port Said to Suez within 1 % of 146.3 km {ms}')
        await pg.screenshot(path=str(OUT / 'map_measure.png'))
        nm = await pg.evaluate(f"(() => {{ const e = {mvw}.mchip.getElement(); e.querySelector('[data-u]').click(); const t = e.querySelector('b').textContent; e.querySelector('[data-u]').click(); return t; }})()")
        check(nm.endswith(' nmi') and abs(float(nm.split()[0]) - 146.3 / 1.852) < 1.5, f'measure switches to nautical miles {nm}')
        n = await pg.evaluate(f'[{mvw}.st.routes.length, ({mvw}.st.texts || []).length]')
        kp = await pg.evaluate(f"(() => {{ const v = {mvw}; v.mchip.getElement().querySelector('[data-k]').click(); return [v.st.routes.length, v.st.texts.length, v.st.texts[v.st.texts.length - 1].t, !!v.mchip, v.draft.length]; }})()")
        check(kp[0] == n[0] + 1 and kp[1] == n[1] + 1 and kp[2].endswith(' km') and not kp[3] and kp[4] == 0, f'Keep turns a measurement into a route with its distance {kp}')
        await pg.evaluate(f'{mvw}.undo()')
        await pg.mouse.click(q[0] - 120, q[1] - 60); await pg.wait_for_timeout(200); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(150)
        es = await pg.evaluate(f"(() => {{ const v = {mvw}; return [v.tool, v.draft.length, !!v.mchip, v.st.routes.length]; }})()")
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(150)
        check(es == ['measure', 0, False, n[0]] and await pg.evaluate(f'{mvw}.tool') is None, f'Escape clears a measurement, then leaves the tool {es}')

        # country fact card (Wikidata): plain click opens it, cached, Esc / click elsewhere closes, double-click and tools do not open it
        import mocks
        await pg.evaluate(f"{mvw}.map.jumpTo({{ center: [25, 46], zoom: 4, bearing: 0, pitch: 0 }})"); await pg.wait_for_timeout(700)
        ro = await pg.evaluate(f"(() => {{ const v = {mvw}, r = v.el.getBoundingClientRect(), p = v.map.project([25, 45.8]); return [r.left + p.x, r.top + p.y]; }})()")
        n0 = len(mocks.WIKIDATA_CALLS)
        await pg.mouse.click(*ro); await pg.wait_for_timeout(900)
        fc = await pg.evaluate("""(() => { const e = document.querySelector('.fact'); if (!e) return null; return [e.querySelector('b').textContent, [...e.querySelectorAll('dt')].map(x => x.textContent), [...e.querySelectorAll('dd')].map(x => x.textContent), !!e.querySelector('.fact-flag img')]; })()""")
        check(fc and fc[0] == 'Romania' and fc[1] == ['Capital', 'Population', 'Area', 'GDP', 'Head of state'] and fc[2][:4] == ['Bucharest', '19.3 million', '238,397 km²', '$351 billion'] and fc[3], f'clicking a country shows its fact card {fc}')
        await pg.screenshot(path=str(OUT / 'map_fact.png'))
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(150)
        check(await pg.evaluate("!document.querySelector('.fact')"), 'Escape closes the fact card')
        await pg.mouse.click(*ro); await pg.wait_for_timeout(600)
        check(len(mocks.WIKIDATA_CALLS) == n0 + 1 and await pg.evaluate("!!document.querySelector('.fact dd')"), f'fact card answers are cached ({len(mocks.WIKIDATA_CALLS) - n0} requests)')
        await pg.mouse.click(ro[0] + 40, ro[1] - 260); await pg.wait_for_timeout(100)
        check(await pg.evaluate("!document.querySelector('.fact')"), 'a click elsewhere closes the fact card')
        await pg.mouse.dblclick(*ro); await pg.wait_for_timeout(700)
        check(await pg.evaluate("!document.querySelector('.fact')"), 'a double-click zooms without opening the card')
        await pg.evaluate(f"{mvw}.map.jumpTo({{ center: [25, 46], zoom: 4 }}); {mvw}.setTool('paint')"); await pg.wait_for_timeout(300)
        await pg.mouse.click(*ro); await pg.wait_for_timeout(500)
        check(await pg.evaluate("!document.querySelector('.fact')"), 'no fact card while a map tool is active')
        await pg.evaluate(f"{mvw}.undo(); {mvw}.setTool('paint')")
        await pg.mouse.click(*ro); await pg.wait_for_timeout(600)
        await pg.click('.fact .fact-w'); await pg.wait_for_timeout(1200)
        wk = await pg.evaluate("Stage.App.panes.filter(h => h.visible && h.view?.type === 'wiki').map(h => h.view.st.title)")
        check('Romania' in wk and await pg.evaluate("!document.querySelector('.fact')"), f'"Open in Wikipedia" opens the article in a panel {wk}')
        # near the bottom-right corner the card stays inside the panel, clear of the attribution chip and the toolbar
        await pg.evaluate(f"(() => {{ const v = {mvw}, r = v.el.getBoundingClientRect(); v.openFact('642', 'Romania', v.map.unproject([r.width - 30, r.height - 18])); }})()"); await pg.wait_for_timeout(700)
        fo = await pg.evaluate(f"""(() => {{ const v = {mvw}, c = document.querySelector('.fact')?.getBoundingClientRect(), p = v.el.getBoundingClientRect(); if (!c) return null;
            const hit = o => {{ if (!o) return false; const r = o.getBoundingClientRect(); return r.width > 0 && c.left < r.right && c.right > r.left && c.top < r.bottom && c.bottom > r.top; }};
            return [hit(v.el.querySelector('.maplibregl-ctrl-bottom-right')), hit(v.tb), hit(document.getElementById('dock')), c.left >= p.left && c.right <= p.right && c.top >= p.top && c.bottom <= p.bottom]; }})()""")
        check(fo == [False, False, False, True], f'fact card near the bottom-right corner clears the attribution chip, toolbar and dock [chip, toolbar, dock, inside] {fo}')
        await pg.screenshot(path=str(OUT / 'map_fact_corner.png')); await pg.evaluate(f"{mvw}.closeFact()")

        # pin kinds: icons, large size, minZoom hides, right-click menu edits (one undo step), old plain pins unchanged
        await pg.evaluate('Stage.Topics.open(Stage.App.topics[0].id, 0)'); await pg.wait_for_timeout(2500)
        await pg.evaluate(f"""(async () => {{ const m = {mvw}.map; for (let i = 0; i < 60 && (m.isMoving() || document.querySelector('#stage.animating')); i++) await new Promise(r => setTimeout(r, 250)); }})()""")
        pk = await pg.evaluate(f"""(() => {{ const v = {mvw}; return v.st.pins.map((p, i) => {{ const e = v.markers[i].getElement(); return [p.label, p.kind || '', e.classList.contains('ico'), !!e.querySelector('svg'), e.classList.contains('big'), Math.round(e.getBoundingClientRect().width)]; }}); }})()""")
        byl = {x[0]: x for x in pk}
        check(byl['Rotterdam'][1:5] == ['port', True, True, False] and byl['Suez Canal'][1:5] == ['chokepoint', True, True, True] and byl['Suez Canal'][5] > byl['Rotterdam'][5], f'pins show their kind as an icon, large ones bigger {pk}')
        await pg.screenshot(path=str(OUT / 'map_pin_kinds.png'))
        await pg.evaluate('Stage.goScene(1)'); await pg.wait_for_timeout(1000)
        await pg.evaluate(f"""(async () => {{ const m = {mvw}.map; for (let i = 0; i < 60 && (m.isMoving() || !m.loaded() || !{mvw}.markers.length || document.querySelector('#stage.animating')); i++) await new Promise(r => setTimeout(r, 250)); }})()""")
        plain = await pg.evaluate(f"(() => {{ const e = {mvw}.markers[0].getElement(); return [e.className.split(' ').filter(c => !c.startsWith('maplibregl')).join(' '), !!e.querySelector('svg'), Math.round(e.getBoundingClientRect().width)]; }})()")
        check(plain == ['pin', False, 14], f'a pin without a kind looks as before {plain}')
        hz = []
        for z in (3, 8):
            await pg.evaluate(f'{mvw}.map.jumpTo({{zoom: {z}}})'); await pg.wait_for_timeout(300)
            hz.append(await pg.evaluate(f"{mvw}.markers.map(mk => mk.getElement().classList.contains('hid'))"))
        check(hz == [[True, True], [False, False]], f'pins with minZoom 6 hide at zoom 3 and show at zoom 8 {hz}')
        r = await pg.evaluate(f"(() => {{ const b = {mvw}.markers[0].getElement().getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }})()")
        await pg.mouse.click(r[0], r[1], button='right'); await pg.wait_for_timeout(250)
        items = await pg.evaluate("[...document.querySelectorAll('.menu .mi')].map(b => b.textContent)")
        check('City' in items and 'Large' in items and 'At every zoom' in items, f'right-click on a pin opens the pin menu {items}')
        await pg.evaluate("[...document.querySelectorAll('.menu .mi')].find(b => b.textContent === 'City').click()"); await pg.wait_for_timeout(150)
        await pg.mouse.click(r[0], r[1], button='right'); await pg.wait_for_timeout(250)
        await pg.evaluate("[...document.querySelectorAll('.menu .mi')].find(b => b.textContent === 'At every zoom').click()"); await pg.wait_for_timeout(150)
        ser = await pg.evaluate(f"(() => {{ const s = {mvw}.serialize().pins[0]; return [s.kind || '', s.minZoom || 0, Stage.App.topics[0].scenes[1].panes.find(p => p.type === 'map') ? 1 : 0, {mvw}.markers[0].getElement().classList.contains('k-city')]; }})()")
        check(ser == ['city', 0, 1, True], f'pin menu sets the kind and clears minZoom, and it serializes {ser}')
        await pg.evaluate(f'{mvw}.undo()'); await pg.wait_for_timeout(100)
        u = await pg.evaluate(f"(() => {{ const p = {mvw}.st.pins[0]; return [p.kind || '', p.minZoom || 0]; }})()")
        check(u == ['city', 6], f'undo takes back one pin menu change {u}')
        await pg.evaluate(f'{mvw}.undo()')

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

        # appearance: Library > Appearance switches Wikipedia, search, notes and the football pitch between light and dark (per device)
        await pg.evaluate("""(() => { const ps = Stage.App.panes, si = ps.findIndex(p => p.kind() === 'search'), o = [0, 1, 2].filter(i => i !== si);
            ps[o[0]].set({type:'wiki',lang:'en',title:'Ottoman Empire',scroll:0,z:1}); ps[o[1]].set({type:'board',bg:'pitch',strokes:[]}); Stage.setLayout('three'); })()"""); await pg.wait_for_timeout(1500)
        pitchPx = """(() => { const v = Stage.App.panes.find(p => p.kind() === 'pitch').view, c = v.cv; return [...c.getContext('2d').getImageData(Math.round(c.width / 2) + 40, Math.round(c.height / 2) + 60, 1, 1).data].slice(0, 3); })()"""
        bgOf = "(sel => getComputedStyle(document.querySelector(sel)).backgroundColor)"
        await pg.evaluate("Stage.Theme.set('light')"); await pg.wait_for_timeout(300)
        lt = await pg.evaluate(f"[document.documentElement.dataset.paper, {bgOf}('.wiki'), {bgOf}('.search'), {pitchPx}]")
        await pg.evaluate("Stage.Library.toggle(true)"); await pg.wait_for_timeout(700)
        await pg.select_option('#lib select[data-a=theme]', 'dark'); await pg.wait_for_timeout(400)
        dk = await pg.evaluate(f"[document.documentElement.dataset.paper, {bgOf}('.wiki'), {bgOf}('.search'), {pitchPx}, localStorage.getItem('stage.theme')]")
        await pg.evaluate("Stage.Library.toggle(false)"); await pg.wait_for_timeout(700)
        await pg.screenshot(path=str(OUT / 'dark_paper.png'))
        check(lt[0] == 'light' and dk[0] == 'dark' and lt[1] != dk[1] and lt[2] != dk[2] and dk[4] == '"dark"', f'Appearance switch turns Wikipedia and search dark and remembers it ({lt[:3]} -> {dk[:3]})')
        check(sum(dk[3]) < sum(lt[3]) - 60 and dk[3][1] > dk[3][0], f'football pitch repaints as a darker green ({lt[3]} -> {dk[3]})')
        await pg.evaluate("Stage.App.panes.find(p => p.kind() === 'pitch').set({type:'note',text:'# Light note\\n- one'})"); await pg.wait_for_timeout(400)
        nd = await pg.evaluate("getComputedStyle(document.querySelector('.note')).color")
        await pg.evaluate("Stage.Theme.set('light')"); await pg.wait_for_timeout(300)
        nl = await pg.evaluate("getComputedStyle(document.querySelector('.note')).color")
        await pg.screenshot(path=str(OUT / 'light_note.png'))
        check(nd != nl and nl.startswith('rgb(29'), f'note turns light with dark text in light mode ({nd} -> {nl})')
        sat = await pg.evaluate('Stage.ESRI_IMG')
        check('blankTile=false' in sat, 'Esri imagery asks for 404s instead of "Map data not yet available" tiles')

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

        # speaker notes: typed into the current scene, kept by Shift+S, survive export and import
        await pg.evaluate('Stage.Topics.open(Stage.App.topics[0].id, 0)'); await pg.wait_for_timeout(1500)
        check(await pg.evaluate("Stage.App.topics.every(t => t.scenes.every(s => s.notes === undefined))"), 'sample scenes have no notes and still load')
        await pg.mouse.move(800, 860); await pg.mouse.move(805, 865); await pg.wait_for_timeout(500)  # wake the dock
        await pg.click('[data-act=notes]'); await pg.wait_for_timeout(400)
        NOTE = 'Start with the Bab-el-Mandeb strait.\nThen the Suez Canal: 12% of world trade.'
        await pg.fill('#notesIn', NOTE); await pg.wait_for_timeout(600)
        check(await pg.evaluate('Stage.App.topics[0].scenes[0].notes') == NOTE, 'notes are saved into the scene')
        check(NOTE in await pg.evaluate("JSON.parse(localStorage.getItem('stage.topics'))[0].scenes[0].notes || ''"), 'notes are in localStorage')
        await pg.screenshot(path=str(OUT / 'notes.png'))
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        check(not await pg.evaluate("document.querySelector('#notes').classList.contains('open')"), 'Esc closes the notes panel')
        await pg.keyboard.press('Shift+S'); await pg.wait_for_timeout(300)
        check(await pg.evaluate('Stage.App.topics[0].scenes[0].notes') == NOTE, 'updating a scene (Shift+S) keeps its notes')
        await pg.evaluate("Stage.Library.toggle(true)"); await pg.wait_for_timeout(500)
        async with pg.expect_download() as dl:
            await pg.click('#lib [data-a=export]')
        exp = OUT / 'export.json'; await (await dl.value).save_as(str(exp))
        check(json.loads(exp.read_text(encoding='utf8'))['topics'][0]['scenes'][0].get('notes') == NOTE, 'export file holds the notes')
        before = await pg.evaluate('Stage.App.topics.length')
        async with pg.expect_file_chooser() as fc:
            await pg.click('#lib [data-a=import]')
        await (await fc.value).set_files(str(exp)); await pg.wait_for_timeout(600)
        check(await pg.evaluate('Stage.App.topics.length') == before * 2, 'import adds the exported topics')
        check(await pg.evaluate('Stage.App.topics[0].scenes[0].notes') == NOTE, 'imported scene keeps its notes')
        check(await pg.evaluate('Stage.App.topics[0].scenes[1].notes') is None, 'imported scene without notes has none')
        await pg.evaluate("Stage.App.topics.splice(0, %d); Stage.Topics.save(); Stage.Library.toggle(false)" % before)

        # presenter: a BroadcastChannel 'next' message moves the stage
        await pg.evaluate('Stage.Topics.open(Stage.App.topics[0].id, 0)'); await pg.wait_for_timeout(1200)
        await pg.evaluate("new BroadcastChannel('stage-presenter').postMessage({type:'next'})"); await pg.wait_for_timeout(1200)
        check(await pg.evaluate('Stage.App.sceneIdx') == 1, "BroadcastChannel 'next' advances the scene")
        await pg.evaluate("new BroadcastChannel('stage-presenter').postMessage({type:'prev'})"); await pg.wait_for_timeout(1200)
        check(await pg.evaluate('Stage.App.sceneIdx') == 0, "BroadcastChannel 'prev' goes back")

        # presenter window: Shift+P opens it; it shows the scene and notes, and its buttons and keys drive the stage
        await pg.mouse.move(800, 300)
        async with ctx.expect_page() as pop:
            await pg.keyboard.press('Shift+P')
        pv = await pop.value
        pv.on('pageerror', lambda e: errs.append(f'PRESENTER {e}'))
        await pv.wait_for_load_state(); await pv.wait_for_timeout(1500)
        t0 = await pg.evaluate('Stage.App.topics[0]')
        check(await pv.text_content('#pvName') == t0['scenes'][0]['name'], 'presenter shows the current scene name')
        check(await pv.text_content('#pvNotes') == NOTE, 'presenter shows the notes')
        check(await pv.text_content('#pvNextName') == t0['scenes'][1]['name'], 'presenter shows the next scene')
        check(await pv.text_content('#pvCount') == f"Scene 1 of {len(t0['scenes'])}", 'presenter shows scene x of y')
        await pv.screenshot(path=str(OUT / 'presenter.png'))
        await pv.click('#pvNext'); await pg.wait_for_timeout(1300)
        check(await pg.evaluate('Stage.App.sceneIdx') == 1, 'presenter Next button advances the stage')
        check(await pv.text_content('#pvCount') == f"Scene 2 of {len(t0['scenes'])}", 'presenter follows the stage')
        box = await pv.eval_on_selector('#pvName', "e => { const r = e.getBoundingClientRect(), m = document.querySelector('.pv-main').getBoundingClientRect(); return r.height > 20 && r.top >= m.top && r.bottom <= m.bottom; }")
        check(box and await pv.text_content('#pvName') == t0['scenes'][1]['name'], 'scene title stays visible on a scene without notes')
        await pv.keyboard.press('ArrowLeft'); await pg.wait_for_timeout(1300)
        check(await pg.evaluate('Stage.App.sceneIdx') == 0, 'arrow key in the presenter window moves the stage')
        await pg.keyboard.press('ArrowRight'); await pg.wait_for_timeout(1300)
        check(await pv.text_content('#pvCount') == f"Scene 2 of {len(t0['scenes'])}", 'arrow key on the stage updates the presenter')
        t1 = await pv.text_content('#pvTime'); await pv.click('#pvPause'); await pv.wait_for_timeout(1300)
        t2 = await pv.text_content('#pvTime'); await pv.wait_for_timeout(1300)
        check(t2 == await pv.text_content('#pvTime') and t1 != '', f'timer pauses ({t1} -> {t2})')
        await pv.click('#pvReset'); await pv.wait_for_timeout(300)
        check(await pv.text_content('#pvTime') == '0:00', 'timer resets')
        # presenter follow-ups: thumbnails of the current and next scene, target duration, notes edited in the presenter
        sids = await pg.evaluate('Stage.Topics.cur().scenes.map(s => s.id)')
        check(await pv.get_attribute('#pvNow', 'data-k') == f'{sids[1]}|' + (t0['scenes'][1]['layout'] or ''), 'presenter shows the current scene thumbnail slot')
        nxt = await pv.get_attribute('#pvNextTh', 'data-k')
        check(nxt.split('|')[0] == (sids[2] if len(sids) > 2 else ''), 'presenter next-scene thumbnail follows the next scene')
        await pg.evaluate("""(async () => { const c = document.createElement('canvas'); c.width = 32; c.height = 18; const x = c.getContext('2d'); x.fillStyle = '#f00'; x.fillRect(0, 0, 32, 18);
            const b = await new Promise(r => c.toBlob(r, 'image/jpeg')); await Stage.Thumbs.put(Stage.Topics.cur().scenes[1].id, b); })()""")
        await pv.wait_for_function("document.querySelector('#pvNow').classList.contains('has')", timeout=4000)
        bg1 = await pv.eval_on_selector('#pvNow', 'e => e.style.backgroundImage')
        check('blob:' in bg1, 'presenter shows the current scene thumbnail from FileDB')
        await pg.evaluate("""(async () => { const c = document.createElement('canvas'); c.width = 32; c.height = 18; c.getContext('2d').fillRect(0, 0, 32, 18);
            const b = await new Promise(r => c.toBlob(r, 'image/jpeg')); await Stage.Thumbs.put(Stage.Topics.cur().scenes[1].id, b); })()""")
        await pv.wait_for_function(f"(document.querySelector('#pvNow').style.backgroundImage || '') !== {json.dumps(bg1)} && document.querySelector('#pvNow').classList.contains('has')", timeout=4000)
        check(True, 'presenter reloads a thumbnail when the stage redraws it')
        check(await pv.is_visible('#pvGoal') and await pv.text_content('#pvGoal') == 'Target', 'presenter offers a target duration')
        await pv.click('#pvGoal'); await pv.fill('#pvGoalIn', '1'); await pv.press('#pvGoalIn', 'Enter'); await pg.wait_for_timeout(300)
        check(await pg.evaluate('Stage.Topics.cur().dur') == 1, 'target duration is saved on the topic by the stage')
        check(await pv.text_content('#pvGoal') == '/ 1 min', 'presenter shows the target duration')
        await pv.evaluate('Stage.PresenterWin.acc = 55000; Stage.PresenterWin.t0 = performance.now(); Stage.PresenterWin.tick()')
        check(await pv.eval_on_selector('#pvTime', "e => e.classList.contains('warn') && !e.classList.contains('over')"), 'timer turns amber in the last 10 % of the target')
        await pv.screenshot(path=str(OUT / 'presenter_warn.png'))
        await pv.evaluate('Stage.PresenterWin.acc = 61000; Stage.PresenterWin.tick()')
        check(await pv.eval_on_selector('#pvTime', "e => e.classList.contains('over') && getComputedStyle(e).color === 'rgb(255, 69, 58)'"), 'timer turns red past the target')
        await pv.keyboard.press('e'); await pv.wait_for_timeout(100)
        check(await pv.is_visible('#pvEditIn') and await pv.evaluate("document.activeElement.id") == 'pvEditIn', 'E edits the notes in the presenter window')
        await pv.keyboard.type('Say the strait is 26 km wide.'); await pv.keyboard.press('ArrowLeft'); await pg.wait_for_timeout(800)
        check(await pg.evaluate('Stage.App.sceneIdx') == 1, 'arrow keys type in the notes instead of moving the stage')
        check(await pg.evaluate('Stage.Topics.cur().scenes[1].notes') == 'Say the strait is 26 km wide.', 'notes typed in the presenter are saved on the scene')
        check(await pg.evaluate("JSON.parse(localStorage.getItem('stage.topics')).find(t => t.id === Stage.App.topicId).scenes[1].notes") == 'Say the strait is 26 km wide.', 'presenter notes reach storage')
        await pv.screenshot(path=str(OUT / 'presenter_edit.png'))
        await pv.keyboard.press('Escape'); await pv.wait_for_timeout(200)
        check(not await pv.is_visible('#pvEditIn') and await pv.text_content('#pvNotes') == 'Say the strait is 26 km wide.', 'Esc ends editing and shows the notes')
        await pg.evaluate('(() => { const s = Stage.Topics.cur().scenes[1]; delete s.notes; delete Stage.Topics.cur().dur; Stage.Topics.save(); Stage.Presenter.push(); })()'); await pv.wait_for_timeout(200)
        await pv.evaluate('Stage.PresenterWin.reset()')
        await pv.screenshot(path=str(OUT / 'presenter_next.png'))
        await pv.set_viewport_size({'width': 420, 'height': 760}); await pv.wait_for_timeout(300)
        await pv.screenshot(path=str(OUT / 'presenter_narrow.png'))
        await pv.close()
        await pg.wait_for_function('!Stage.Presenter.win || Stage.Presenter.win.closed'); await pg.mouse.move(800, 310)
        async with ctx.expect_page() as pop:
            await pg.keyboard.press('Shift+P')
        await (await pop.value).close()  # it opens again after being closed
        await pg.evaluate("Stage.App.topics[0].scenes.forEach(s => delete s.notes); Stage.Topics.save()")

        # scene thumbnails, Library grid, duplicate, reorder, overview, cleanup
        async def wait_for(js, ms=10000):
            for _ in range(ms // 250):
                if await pg.evaluate(js):
                    return True
                await pg.wait_for_timeout(250)
            return False
        THUMBS = "Stage.FileDB.all().then(a => a.filter(r => r.thumb).map(r => r.thumb))"
        has_thumb = lambda sid: f"Stage.FileDB.all().then(a => a.some(r => r.thumb === {json.dumps(sid)}))"
        await pg.evaluate('Stage.Topics.open(Stage.App.topics[0].id, 0)'); await pg.wait_for_timeout(600)
        orig = await pg.evaluate('JSON.stringify(Stage.App.topics[0].scenes)')
        s0 = await pg.evaluate('Stage.App.topics[0].scenes[0].id')
        check(await wait_for(has_thumb(s0)), 'showing a scene stores a thumbnail in IndexedDB')
        dims = await pg.evaluate(f"""(async () => {{ const r = (await Stage.FileDB.all()).find(x => x.thumb === {json.dumps(s0)});
            const i = new Image(); i.src = URL.createObjectURL(r.blob); await i.decode(); return [r.blob.type, i.naturalWidth, i.naturalHeight]; }})()""")
        check(dims[0] == 'image/jpeg' and dims[1] == 320 and 100 < dims[2] < 320, f'thumbnail is a 320 px JPEG {dims}')
        check(not await pg.evaluate("Stage.FileDB.list().then(a => a.some(r => r.thumb))"), 'thumbnails stay out of the Files list')
        check(not await pg.evaluate("localStorage.getItem('stage.topics').includes('blob') || localStorage.getItem('stage.topics').includes('data:image')"), 'thumbnails are not in localStorage')
        # an old scene without a thumbnail gets one when it is shown
        s1 = await pg.evaluate('Stage.App.topics[0].scenes[1].id')
        await pg.evaluate(f'Stage.Thumbs.del({json.dumps(s1)})'); await pg.wait_for_timeout(200)
        check(not await pg.evaluate(has_thumb(s1)), 'thumbnail removed for the old-scene check')
        await pg.evaluate('Stage.goScene(1)')
        check(await wait_for(has_thumb(s1)), 'a scene without a thumbnail gets one the next time it is shown')
        await pg.evaluate('Stage.goScene(0)'); await pg.wait_for_timeout(1500)

        # Library grid
        await pg.evaluate('Stage.Library.toggle(true)'); await pg.wait_for_timeout(700)
        n_sc = await pg.evaluate('Stage.App.topics[0].scenes.length')
        check(await pg.evaluate("document.querySelectorAll('#lib .sgrid .scard').length") == n_sc, 'Library shows every scene as a card')
        check(await pg.evaluate("document.querySelector('#lib .scard.on')?.dataset.s") == '0', 'current scene is highlighted')
        check(await pg.evaluate("document.querySelector('#lib .scard[data-s=\"0\"] .th').classList.contains('has')"), 'card shows its thumbnail')
        await pg.evaluate("document.querySelector('#lib .scard[data-s=\"0\"] .th').classList.remove('has'); Stage.Thumbs.urls.clear(); Stage.Library.render()"); await pg.wait_for_timeout(500)
        check(await pg.evaluate("document.querySelector('#lib .scard[data-s=\"0\"] .th').classList.contains('has')"), 'thumbnails reload from IndexedDB')
        await pg.screenshot(path=str(OUT / 'library_scenes.png'))

        # duplicate
        name0 = await pg.evaluate('Stage.App.topics[0].scenes[0].name')
        await pg.hover('#lib .scard[data-s="0"]'); await pg.click('#lib .scard[data-s="0"] [data-a=dup]'); await pg.wait_for_timeout(500)
        sc = await pg.evaluate('Stage.App.topics[0].scenes')
        check(len(sc) == n_sc + 1 and sc[1]['name'] == name0 + ' copy' and sc[1]['id'] != s0 and sc[1]['panes'] == sc[0]['panes'], 'Duplicate scene inserts a copy after it')
        dup_id = sc[1]['id']
        check(await wait_for(has_thumb(dup_id), 3000), 'the copy gets a copy of the thumbnail')
        check(await pg.evaluate('Stage.App.sceneIdx') == 0, 'duplicating keeps the current scene')

        # drag to reorder: scene 0 onto the right half of scene 2 (2-column grid) lands at index 2
        ids = [s['id'] for s in sc]
        a = await pg.eval_on_selector('#lib .scard[data-s="0"] .th', 'e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }')
        z = await pg.eval_on_selector('#lib .scard[data-s="2"] .th', 'e => { const r = e.getBoundingClientRect(); return [r.right - 12, r.y + r.height / 2]; }')
        await pg.mouse.move(*a); await pg.mouse.down(); await pg.mouse.move(a[0] + 4, a[1] + 8, steps=2)
        await pg.mouse.move(*z, steps=12)
        check(await pg.evaluate("document.querySelector('#lib').classList.contains('sorting')"), 'dragging a scene card lifts it')
        await pg.screenshot(path=str(OUT / 'library_drag.png'))
        await pg.mouse.up(); await pg.wait_for_timeout(500)
        now = await pg.evaluate('Stage.App.topics[0].scenes.map(s => s.id)')
        check(now == [ids[1], ids[2], ids[0]] + ids[3:], 'drag reorders scenes')
        check(await pg.evaluate('Stage.App.sceneIdx') == 2, 'current scene follows the drag')
        check(json.loads(await pg.evaluate("localStorage.getItem('stage.topics')"))[0]['scenes'][2]['id'] == ids[0], 'new order is saved')
        check(await pg.evaluate('Stage.App.sceneIdx') == 2 and not await pg.evaluate("document.querySelector('#lib').classList.contains('sorting')"), 'drop ends the drag without opening a scene')

        # keyboard reorder: Alt+→ moves the focused scene, focus follows it
        await pg.focus('#lib .scard[data-s="0"] .th'); await pg.keyboard.press('Alt+ArrowRight'); await pg.wait_for_timeout(500)
        check((await pg.evaluate('Stage.App.topics[0].scenes.map(s => s.id)'))[:2] == [ids[2], ids[1]], 'Alt+Right moves a scene one place')
        check(await pg.evaluate("document.activeElement.closest('.scard')?.dataset.s") == '1', 'focus stays on the moved scene')
        await pg.keyboard.press('ArrowLeft'); await pg.wait_for_timeout(100)
        check(await pg.evaluate("document.activeElement.closest('.scard')?.dataset.s") == '0' and await pg.evaluate('Stage.App.sceneIdx') == 2, 'plain arrows move focus between cards, not the stage')
        await pg.keyboard.press('Alt+ArrowLeft'); await pg.wait_for_timeout(300)
        check(await pg.evaluate('Stage.App.topics[0].scenes[0].id') == ids[2], 'Alt+Left at the start leaves the order alone')

        # delete a scene: its thumbnail goes too
        di = await pg.evaluate(f"Stage.App.topics[0].scenes.findIndex(s => s.id === {json.dumps(dup_id)})")
        await pg.hover(f'#lib .scard[data-s="{di}"]'); await pg.click(f'#lib .scard[data-s="{di}"] [data-a=del]'); await pg.wait_for_timeout(200)
        await pg.click(f'#lib .scard[data-s="{di}"] [data-a=del]'); await pg.wait_for_timeout(500)
        check(dup_id not in await pg.evaluate('Stage.App.topics[0].scenes.map(s => s.id)'), 'Delete? removes the scene')
        check(not await pg.evaluate(has_thumb(dup_id)), 'deleting a scene deletes its thumbnail')

        # duplicate a topic (thumbnails copied), then delete it (thumbnails removed)
        await pg.hover(f'#lib [data-t="{await pg.evaluate("Stage.App.topics[0].id")}"]')
        await pg.click(f'#lib [data-t="{await pg.evaluate("Stage.App.topics[0].id")}"] [data-a=dup]'); await pg.wait_for_timeout(800)
        copy = await pg.evaluate('Stage.App.topics[1]')
        copied = [s['id'] for s in copy['scenes'] if s['id'] in await pg.evaluate(THUMBS)]
        check(copy['name'].endswith(' copy') and len(copied) >= 1, f'duplicated topic copies thumbnails ({len(copied)})')
        await pg.evaluate(f"Stage.deleteTopic({json.dumps(copy['id'])})"); await pg.wait_for_timeout(500)
        left = await pg.evaluate(THUMBS)
        check(not any(s['id'] in left for s in copy['scenes']), 'deleting a topic deletes its thumbnails')
        await pg.evaluate("Stage.Thumbs.put('s-orphan', new Blob(['x'], {type: 'image/jpeg'}))")
        check(await pg.evaluate('Stage.Thumbs.sweep()') >= 1 and 's-orphan' not in await pg.evaluate(THUMBS), 'sweep removes thumbnails of scenes that no longer exist')
        await pg.evaluate('Stage.Library.toggle(false)'); await pg.wait_for_timeout(400)

        # scene overview: Shift+O, arrows + Enter jump, Esc closes; Shift+O does not spin the globe
        await pg.evaluate('Stage.goScene(0)'); await pg.wait_for_timeout(1500)
        await pg.mouse.move(800, 300); await pg.keyboard.press('Shift+O'); await pg.wait_for_timeout(600)
        check(await pg.evaluate('Stage.Overview.isOpen()'), 'Shift+O opens the scene overview')
        check(await pg.evaluate("document.querySelectorAll('#ovG .ovc').length") == n_sc and await pg.evaluate("document.activeElement.dataset.i") == '0', 'overview lists every scene with the current one selected')
        await pg.screenshot(path=str(OUT / 'overview.png'))
        await pg.keyboard.press('ArrowRight'); await pg.keyboard.press('ArrowRight'); await pg.keyboard.press('ArrowLeft'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(900)
        check(not await pg.evaluate('Stage.Overview.isOpen()') and await pg.evaluate('Stage.App.sceneIdx') == 1, 'arrow keys + Enter jump to a scene')
        await pg.keyboard.press('Shift+O'); await pg.wait_for_timeout(300)
        await pg.click('#ovG [data-i="2"]'); await pg.wait_for_timeout(900)
        check(await pg.evaluate('Stage.App.sceneIdx') == 2 and not await pg.evaluate('Stage.Overview.isOpen()'), 'clicking a scene in the overview jumps to it')
        await pg.keyboard.press('Shift+O'); await pg.wait_for_timeout(300); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        check(not await pg.evaluate('Stage.Overview.isOpen()') and await pg.evaluate('Stage.App.sceneIdx') == 2, 'Esc closes the overview without moving')
        check(not await pg.evaluate("Stage.App.panes.some(p => p.view?.orbiting)"), 'Shift+O does not spin the globe')
        await pg.evaluate(f"Stage.App.topics[0].scenes = JSON.parse({json.dumps(orig)}); Stage.Topics.save()")

        # installable: service worker and manifest
        await pg.reload(); await pg.wait_for_timeout(2500)
        check(await pg.evaluate('!!navigator.serviceWorker.controller'), 'service worker controls the page')
        check(await pg.evaluate("fetch('manifest.webmanifest').then(r=>r.json()).then(j=>j.name)") == 'Stage', 'manifest is served')

        # phone
        ph = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        await ph.route('**/*', route); pp = await ph.new_page()
        pp.on('pageerror', lambda e: errs.append(f'PHONE {e}'))
        await pp.goto(URL); await pp.wait_for_timeout(3000); await pp.screenshot(path=str(OUT / 'phone.png'))
        dk = await pp.evaluate("(() => { const d = document.querySelector('#dock'), r = d.getBoundingClientRect(); return [d.scrollWidth, d.clientWidth, r.left, r.right, Math.min(...[...d.querySelectorAll('button')].filter(b => b.offsetWidth).map(b => b.offsetWidth))]; })()")
        check(dk[0] <= dk[1] and dk[2] >= 0 and dk[3] <= 390 and dk[4] >= 40, f'phone: dock fits the screen, buttons >= 40 px {dk}')
        await pp.evaluate("document.body.classList.remove('idle')"); await pp.wait_for_timeout(400); await pp.screenshot(path=str(OUT / 'phone_dock.png'))
        nh = await pp.evaluate("(() => { const h = document.querySelector('.note-r > :first-child'); const c = h && h.closest('.pane').querySelector('.ph-pill'); if (!h || !c) return null; return [Math.round(h.getBoundingClientRect().top), Math.round(c.getBoundingClientRect().bottom)]; })()")
        check(nh and nh[0] >= nh[1], f'phone: note text starts below the header chip {nh}')
        nb = await pp.evaluate("(() => { const n = document.querySelector('.note-r'), l = n && n.lastElementChild; if (!l) return null; return [Math.round(l.getBoundingClientRect().bottom), Math.round(n.getBoundingClientRect().bottom), Math.round(document.querySelector('#dock').getBoundingClientRect().top)]; })()")
        check(nb and nb[0] <= nb[1] + 1 and nb[0] <= nb[2], f'phone: whole note shows, last line above the dock {nb}')
        await pp.evaluate('Stage.Topics.open(Stage.App.topics[1].id, 2)'); await pp.wait_for_timeout(3000); await pp.screenshot(path=str(OUT / 'phone_map_text.png'))
        await pp.evaluate('Stage.Topics.open(Stage.App.topics[0].id, 0)'); await pp.wait_for_timeout(1500)
        await pp.evaluate(f"(async () => {{ const v = {mvw}; await v.ready; v.map.jumpTo({{ center: [25, 46], zoom: 3.2, bearing: 0, pitch: 0 }}); }})()"); await pp.wait_for_timeout(800)
        await pp.evaluate(f"(() => {{ const v = {mvw}; v.openFact('642', 'Romania', {{lng: 25, lat: 45.8}}, v.map.project([25, 45.8])); }})()"); await pp.wait_for_timeout(700)
        fw = await pp.evaluate("(() => { const r = document.querySelector('.fact')?.getBoundingClientRect(); return r ? [Math.round(r.left), Math.round(r.right)] : null; })()")
        check(fw and fw[0] >= 0 and fw[1] <= 390, f'phone: fact card fits the screen {fw}')
        await pp.screenshot(path=str(OUT / 'phone_fact.png')); await pp.evaluate(f"{mvw}.closeFact()")
        await pp.evaluate('Stage.Library.toggle(true)'); await pp.wait_for_timeout(1200); await pp.screenshot(path=str(OUT / 'phone_library.png'))
        # touch: a quick swipe scrolls, a long press then drag reorders
        cdp = await ph.new_cdp_session(pp)
        async def touch(kind, x, y):
            await cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [] if kind == 'touchEnd' else [{'x': x, 'y': y}]})
        before = await pp.evaluate('Stage.App.topics[0].scenes.map(s => s.id)')
        a = await pp.eval_on_selector('#lib .scard[data-s="3"] .th', 'e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }')
        z = await pp.eval_on_selector('#lib .scard[data-s="0"] .th', 'e => { const r = e.getBoundingClientRect(); return [r.x + 12, r.y + r.height / 2]; }')
        await touch('touchStart', *a); await pp.wait_for_timeout(500)
        for k in range(1, 11):
            await touch('touchMove', a[0] + (z[0] - a[0]) * k / 10, a[1] + (z[1] - a[1]) * k / 10); await pp.wait_for_timeout(30)
        await touch('touchEnd', 0, 0); await pp.wait_for_timeout(500)
        after = await pp.evaluate('Stage.App.topics[0].scenes.map(s => s.id)')
        check(after == [before[3]] + before[:3], 'touch: hold then drag reorders scenes')
        await touch('touchStart', *a); await touch('touchMove', a[0], a[1] - 60); await touch('touchEnd', 0, 0); await pp.wait_for_timeout(400)
        check(await pp.evaluate('Stage.App.topics[0].scenes.map(s => s.id)') == after, 'touch: a quick swipe does not drag')
        await pp.evaluate('Stage.Library.render()'); await pp.wait_for_timeout(600); await pp.screenshot(path=str(OUT / 'phone_library_sorted.png'))
        await pp.evaluate('Stage.Library.toggle(false); Stage.Overview.open()'); await pp.wait_for_timeout(800); await pp.screenshot(path=str(OUT / 'phone_overview.png'))

        check(not errs, 'no page errors' + ('' if not errs else ':\n  ' + '\n  '.join(dict.fromkeys(errs))))
        await romanian(b)
        await layers(b)
        await years(b)
        await follow(b)
        await satellite(b)
        await flight(b)
        await handout(b)
        await b.close()

srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--directory', str(ROOT / 'docs')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    asyncio.run(main())
finally:
    srv.terminate()
print(f'\n{len(failures)} failure(s)')
sys.exit(1 if failures else 0)
