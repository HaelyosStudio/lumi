import sys,json
from playwright.sync_api import sync_playwright
from PIL import Image
sv=open('save.json').read();ids=['walk','catch','jump','fish','ball','field','swing','xylo','house','rocket','car','bridge','drive']
M=sys.argv[1] if len(sys.argv)>1 else 'mob'
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844} if M=='mob' else {'width':1100,'height':700},device_scale_factor=1);g=c.new_page();err=[]
    g.on('pageerror',lambda e:err.append(str(e)[:300]));g.on('console',lambda m:err.append(m.text[:200]) if m.type=='error' else None)
    g.add_init_script("localStorage.getItem('pousse-sauvegarde-1')||localStorage.setItem('pousse-sauvegarde-1',%r);Date.prototype.getHours=()=>14"%sv)
    g.goto('file:///home/claude/jeu/dist/index.html');g.wait_for_timeout(1500);ims=[]
    def s():
        g.screenshot(path='t.png');ims.append(Image.open('t.png').convert('RGB'))
    s()
    for i in ids:
        g.click('[data-a=learn]');g.wait_for_timeout(250);g.click(f'[data-s={i}]');g.wait_for_timeout(4200 if i!='bridge' else 2500);s();g.click('[data-a=back]');g.wait_for_timeout(200)
    for tab in ['shop','pantry','job','learn','menu']:
        if tab=='shop':g.click('[data-a=shop]')
        elif tab=='pantry':g.click('[data-a=close]');g.click('[data-a=feed]')
        elif tab=='job':g.click('[data-a=close]');g.click('[data-a=job]')
        elif tab=='learn':g.click('[data-a=close]');g.click('[data-a=learn]')
        else:g.click('[data-a=close]');g.click('[data-a=menu]')
        g.wait_for_timeout(500);s()
    g.click('[data-a=close]');g.wait_for_timeout(300)
    print(err)
    k=7 if M=='mob' else 4;w,h=(390,844) if M=='mob' else (1100,700);f=.42 if M=='mob' else .3
    W_,H_=int(w*f),int(h*f);m=Image.new('RGB',(W_*k,H_*((len(ims)+k-1)//k)))
    for j,x in enumerate(ims):m.paste(x.resize((W_,H_),Image.LANCZOS),((j%k)*W_,(j//k)*H_))
    m.save(M+'4.png');print(len(ims))
    b.close()
