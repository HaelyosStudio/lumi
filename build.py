import base64
r=lambda p:open(p,encoding='utf8').read()
f=base64.b64encode(open('node_modules/@fontsource-variable/grandstander/files/grandstander-latin-wght-normal.woff2','rb').read()).decode()
pl=r('node_modules/planck/dist/planck.min.js').split('//# sourceMappingURL')[0].replace('</script','<\\/script')
g='{\n"use strict";\n'+r('src/sim.js')+r('src/rpg.js')+r('src/draw.js')+r('src/land.js')+r('src/ui.js')+'}\n'
h=r('src/page.html').replace('/*CSS*/',r('src/style.css').replace('FONT',f)).replace('/*PLANCK*/',pl).replace('/*GAME*/',g)
import os;os.makedirs('dist',exist_ok=True);open('dist/index.html','w',encoding='utf8').write(h);print(len(h)//1024,'Ko')
