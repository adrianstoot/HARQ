"""Find additional open-licensed photos. Candidates require visual review before inclusion."""
import io, json, re, time
from pathlib import Path
import requests
from PIL import Image, ImageChops, ImageStat

headers = {'User-Agent':'ArchiToolPhotoArchive/1.0 (https://github.com/adrianstoot/HARQ)'}
works = json.loads(Path('tmp/image-catalog.json').read_text(encoding='utf-8'))
existing = json.loads(Path('src/data/architecturePhotos.json').read_text(encoding='utf-8'))
out = Path('tmp/photo-candidates')
out.mkdir(exist_ok=True)
bad = re.compile(r'\b(map|mapa|plan|plano|plans|floorplan|drawing|diagram|sketch|engraving|painting|illustration|logo|flag|section|elevation|poster|coin|reconstruction|render|model|stamp|portrait|sign|signpost)\b',re.I)

def query(url, params):
    for attempt in range(3):
        r = requests.get(url, params={**params,'format':'json'},headers=headers,timeout=40)
        if r.status_code == 429 or r.status_code >= 500:
            time.sleep(2**attempt)
            continue
        r.raise_for_status()
        return r.json().get('query',{})
    return {}

pending = [w for w in works if w['id'] not in existing]
leads = {}
for lang, field in [('es','es'),('en','title')]:
    todo = [w for w in pending if w['id'] not in leads]
    for start in range(0,len(todo),40):
        batch = todo[start:start+40]
        titles = [re.split(r'\s+[—–·]\s+|\s*\(',w[field])[0].strip() for w in batch]
        data = query(f'https://{lang}.wikipedia.org/w/api.php',{'action':'query','titles':'|'.join(titles),'redirects':1,'prop':'pageimages','piprop':'name'})
        redirects = {r['from']:r['to'] for k in ('normalized','redirects') for r in data.get(k,[])}
        pages = {p['title']:p for p in data.get('pages',{}).values()}
        for w,title in zip(batch,titles):
            for _ in range(5): title = redirects.get(title,title)
            name = pages.get(title,{}).get('pageimage')
            if name and not bad.search(name.replace('_',' ')):
                leads[w['id']] = name
        time.sleep(.35)

names = list(dict.fromkeys(leads.values()))
info = {}
for start in range(0,len(names),40):
    batch = names[start:start+40]
    data = query('https://commons.wikimedia.org/w/api.php',{'action':'query','titles':'|'.join('File:'+n for n in batch),'prop':'imageinfo','iiprop':'url|size|extmetadata'})
    for p in data.get('pages',{}).values():
        if not p.get('imageinfo'): continue
        item = p['imageinfo'][0]
        meta = item.get('extmetadata',{})
        val = lambda k: re.sub(r'<[^>]*>','',meta.get(k,{}).get('value','')).strip()
        license = val('LicenseShortName')
        if not re.match(r'^(CC BY( |-|$)|CC0|Public domain)',license,re.I): continue
        if bad.search((p['title']+' '+val('ImageDescription')).replace('_',' ')): continue
        if item.get('width',0)<1600 or item.get('height',0)<900: continue
        info[p['title'].removeprefix('File:').replace(' ','_')] = (item,val('Artist'),license)
    time.sleep(.35)

result = {}
for wid,name in leads.items():
    entry = info.get(name.replace(' ','_'))
    if not entry or len(result)>=60: continue
    item,author,license = entry
    try:
        time.sleep(1)
        r = requests.get(item['url'].split('?')[0],headers=headers,timeout=45)
        if r.status_code == 429:
            time.sleep(5)
            continue
        r.raise_for_status()
        im = Image.open(io.BytesIO(r.content)).convert('RGB')
        red,_,blue = im.resize((48,48)).split()
        if ImageStat.Stat(ImageChops.difference(red,blue)).mean[0]<5: continue
        im.thumbnail((2200,1600))
        im.save(out/(wid+'.webp'),'WEBP',quality=87,method=4)
        result[wid] = {'source':item['descriptionurl'],'author':author,'license':license}
    except (requests.RequestException, OSError):
        continue
(out/'manifest.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print('Candidates for visual review',len(result))
