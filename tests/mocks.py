SVG='<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="800"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#c9a46a"/><stop offset=".5" stop-color="#3f7fb5"/><stop offset="1" stop-color="#1d3d5c"/></linearGradient></defs><rect width="1400" height="800" fill="url(#g)"/><circle cx="700" cy="400" r="180" fill="#fff8"/></svg>'
def parse(title): return {"parse":{"title":title,"displaytitle":title,"text":f"""<div class="mw-parser-output"><table class="infobox"><tbody><tr><th colspan="2" class="infobox-above">{title}</th></tr><tr><th class="infobox-label">Sample</th><td class="infobox-data">Layout test value</td></tr></tbody></table><p>Sample paragraph about <b>{title}</b> used only to test layout; the app loads the real article from Wikipedia. <a href="/wiki/Egypt">Egypt</a> link.</p><p>Second sample paragraph for rhythm and measure, long enough to wrap over several lines in a narrow pane and a wide one alike.</p><div class="mw-heading mw-heading2"><h2 id="History">History</h2></div><p>More sample text.</p><div class="mw-heading mw-heading2"><h2 id="References">References</h2></div><ol class="references"><li>x</li></ol></div>"""}}
def summary(title): return {"title":title,"description":"Sample description","lang":"en","thumbnail":{"source":"https://upload.wikimedia.org/x/320px-a.jpg","width":320,"height":183},"originalimage":{"source":"https://upload.wikimedia.org/x/a.jpg","width":1400,"height":800},"coordinates":{"lat":41.1,"lon":29.05}}
WSEARCH={"query":{"search":[{"title":"Ottoman Empire","snippet":"The <span class=\"searchmatch\">Ottoman</span> Empire was a sample snippet for testing."},{"title":"Fall of Constantinople","snippet":"Sample snippet two."},{"title":"Ottoman dynasty","snippet":"Sample snippet three."}]}}
COMMONS={"query":{"pages":{str(i):{"title":f"File:Sample {i}.jpg","index":i,"imageinfo":[{"thumburl":f"https://upload.wikimedia.org/t/420px-s{i}.jpg","descriptionurl":"https://commons.wikimedia.org/wiki/File:x","extmetadata":{"ImageDescription":{"value":f"Sample picture {i}"}}}]} for i in range(1,9)}}}
PHOTON={"features":[{"geometry":{"coordinates":[28.98,41.01],"type":"Point"},"properties":{"osm_type":"R","osm_id":1,"name":"Istanbul","country":"Turkey","type":"city","extent":[28.5,41.3,29.5,40.8]}}]}
NOMI=[{"geojson":{"type":"Polygon","coordinates":[[[28.6,40.9],[29.3,40.9],[29.3,41.2],[28.6,41.2],[28.6,40.9]]]}}]
A={'access-control-allow-origin':'*'}
def wdrow(**k): return {f:({"type":"literal","value":v} if f.endswith('Label') else {"type":"uri" if isinstance(v,str) and v.startswith('http') else "literal","value":str(v)}) for f,v in k.items()}
RO=dict(c="http://www.wikidata.org/entity/Q218",cLabel="Romania",flag="http://commons.wikimedia.org/wiki/Special:FilePath/Flag%20of%20Romania.svg",capLabel="Bucharest",area="238397",gdp="351003000000",headLabel="Sample Head",art="https://en.wikipedia.org/wiki/Romania")
WIKIDATA={"results":{"bindings":[wdrow(**RO,pop="19053815"),wdrow(**RO,pop="19317984")]}}
WIKIDATA_CALLS=[]
async def route(r):
    u=r.request.url
    if u.startswith('http://localhost'): return await r.continue_()
    if 'upload.wikimedia.org' in u: return await r.fulfill(body=SVG, content_type='image/svg+xml')
    if 'list=search' in u: return await r.fulfill(json=WSEARCH, headers=A)
    if 'query.wikidata.org/sparql' in u:
        WIKIDATA_CALLS.append(u); return await r.fulfill(json=WIKIDATA if 'P299%20%22642%22' in u else {"results":{"bindings":[]}}, headers=A)
    if 'Special:FilePath' in u: return await r.fulfill(body=SVG, content_type='image/svg+xml')
    if 'commons.wikimedia.org' in u: return await r.fulfill(json=COMMONS, headers=A)
    if 'action=parse' in u:
        import urllib.parse as up; t=up.parse_qs(up.urlparse(u).query).get('page',['X'])[0]; return await r.fulfill(json=parse(t), headers=A)
    if 'rest_v1/page/summary' in u: return await r.fulfill(json=summary(u.split('/')[-1].replace('_',' ')), headers=A)
    if 'action=opensearch' in u: return await r.fulfill(json=["x",["Ottoman Empire","Ottoman dynasty"],["Former empire","Dynasty"],[]], headers=A)
    if 'meta=siteinfo' in u: return await r.fulfill(json={"query":{}}, headers=A)
    if 'photon.komoot.io' in u: return await r.fulfill(json=PHOTON, headers=A)
    if 'nominatim' in u: return await r.fulfill(json=NOMI, headers=A)
    return await r.abort()
