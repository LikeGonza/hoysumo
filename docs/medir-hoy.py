from pathlib import Path
from playwright.sync_api import sync_playwright
import json,mimetypes,urllib.parse
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport={'width':340,'height':750},locale='es-ES',service_workers='block',reduced_motion="no-preference")
 def route(r):
  u=urllib.parse.urlsplit(r.request.url)
  f=Path(u.path.lstrip('/'))
  if u.hostname=='localhost' and f.is_file():r.fulfill(path=f,content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream')
  else:r.abort()
 p.route('**/*',route)
 p.on("pageerror",lambda e: print(str(e)[:160]))
 import statistics,re
 fixture=re.search(r'<script id="hoy-fixture" type="text/plain">(.+?)</script>',Path('tests.html').read_text(encoding='utf8'),re.S)[1]
 session=p.context.new_cdp_session(p)
 print(b.version)
 for rate in [1,4,6]:
  rows=[]
  for i in range(10):
   session.send("Emulation.setCPUThrottlingRate",{"rate":1})
   p.goto('http://localhost/index.html')
   p.wait_for_function('langReady')
   p.evaluate("()=>{S=("+fixture+")();ob=null;tab='hoy'}")
   session.send("Emulation.setCPUThrottlingRate",{"rate":rate})
   rows.append(p.evaluate("""()=>[0,1].map(()=>{const t=performance.now();render();return performance.now()-t})"""))
  print(rate,[(round(statistics.median(col),1),round(max(col),1)) for col in zip(*rows)])
 session.send("Emulation.setCPUThrottlingRate",{"rate":1})
 print(p.evaluate("""()=>Object.fromEntries(Object.entries({ringsCard,foodCard,weekCard,cycleCard,badgeCard,streak,insights,fraseCard,hoy:V.hoy,render}).map(([k,f])=>{const t=performance.now();for(let i=0;i<10;i++)f();return [k,Math.round((performance.now()-t)*10)/100]}))"""))
 b.close()
