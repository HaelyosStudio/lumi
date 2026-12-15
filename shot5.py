import json
from playwright.sync_api import sync_playwright
from PIL import Image
sv=json.loads(open('save.json').read())
SC={'pluie':(63,9,8),'neige':(73,-2,5),'chaud':(0,31,6),'vent':(2,14,48),'brouillard':(45,8,3),'doux':(1,19,8)}
ims=[];err=[]
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1)
    for name,(code,t,w) in SC.items():
        g=c.new_page();g.on('pageerror',lambda e:err.append(str(e)[:200]))
        g.route('**/api.open-meteo.com/**',mk(code,t,w) if 0 else (lambda r,*a,V=(code,t,w):r.fulfill(headers={'access-control-allow-origin':'*'},json={'current':{'temperature_2m':V[1],'weather_code':V[0],'wind_speed_10m':V[2]}})))
        d=dict(sv);d['loc']={'lat':48.85,'lon':2.35,'city':'Paris'}
        g.add_init_script("localStorage.setItem('pousse-sauvegarde-1',%r);Date.prototype.getHours=()=>14"%json.dumps(d))
        g.goto('file:///home/claude/jeu/dist/index.html');g.wait_for_timeout(2500);g.screenshot(path='t.png');ims.append(Image.open('t.png').convert('RGB').crop((0,380,390,844)));g.close()
    g=c.new_page();g.on('pageerror',lambda e:err.append(str(e)[:200]))
    g.route('**/api.open-meteo.com/**',lambda r:r.fulfill(headers={'access-control-allow-origin':'*'},json={'current':{'temperature_2m':9,'weather_code':63,'wind_speed_10m':8}}))
    g.route('**/geocoding-api.open-meteo.com/**',lambda r:r.fulfill(headers={'access-control-allow-origin':'*'},json={'results':[{'latitude':45.76,'longitude':4.84,'name':'Lyon'}]}))
    d=dict(sv);d['loc']=None
    del d['loc']
    g.add_init_script("localStorage.setItem('pousse-sauvegarde-1',%r);Date.prototype.getHours=()=>14"%json.dumps(d))
    g.goto('file:///home/claude/jeu/dist/index.html');g.wait_for_timeout(2500);g.screenshot(path='t.png');ims.append(Image.open('t.png').convert('RGB'))
    g.fill('#city','Lyon');g.click('[data-a=city]');g.wait_for_timeout(1500);g.screenshot(path='t.png');ims.append(Image.open('t.png').convert('RGB'))
    g.click('[data-a=learn]');g.wait_for_timeout(300)
    for i in ['crepe','garden','juggle','mail','fire']:
        g.click(f'[data-s={i}]');g.wait_for_timeout(3500);g.screenshot(path='t.png');ims.append(Image.open('t.png').convert('RGB'));g.click('[data-a=back]');g.wait_for_timeout(200);g.click('[data-a=learn]');g.wait_for_timeout(300)
    g.click('[data-a=close]');g.click('[data-a=job]');g.wait_for_timeout(600);g.screenshot(path='t.png');ims.append(Image.open('t.png').convert('RGB'))
    g.click('[data-w=crepe]');g.wait_for_timeout(1500)
    for _ in range(40):
        g.wait_for_timeout(1000)
        if g.evaluate("document.querySelector('#sheet').hidden && !!document.querySelector('[data-a=dock]')||true") and g.locator('text=pièces').count()>0 and g.locator('#top .who b').count()and 'Lumi' in g.inner_text('#top'):break
    g.wait_for_timeout(500);g.screenshot(path='t.png');ims.append(Image.open('t.png').convert('RGB'))
    g.click('[data-a=shop]');g.wait_for_timeout(500);g.evaluate("document.querySelector('#sheet .card').scrollTop=900");g.screenshot(path='t.png');ims.append(Image.open('t.png').convert('RGB'))
    print(err, g.evaluate("JSON.parse(localStorage.getItem('pousse-sauvegarde-1')).coins"))
    b.close()
w,h=390*.5,844*.5;k=7
m=Image.new('RGB',(int(w*k),int(h*2)))
for j,x in enumerate(ims):m.paste(x.resize((int(w),int(h)),Image.LANCZOS),(int(w)*(j%k),int(h)*(j//k)))
m.save('s5.png');print(len(ims))
