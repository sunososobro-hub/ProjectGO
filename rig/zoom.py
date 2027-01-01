from PIL import Image, ImageDraw, ImageFont
import subprocess
F=subprocess.run("fc-match -f '%{file}' 'Noto Sans CJK TC:bold'",shell=True,capture_output=True,text=True).stdout
f=lambda s:ImageFont.truetype(F,s)
def sheet(out,rows,cols,cw):
    # rows: (title,[imgs],box)
    hs=[round(cw*(b[3]-b[1])/(b[2]-b[0])) for _,_,b in rows]; g=8
    W=Image.new('RGB',(cw*len(cols)+g*(len(cols)-1),sum(h+64 for h in hs)+64),'#14161a'); d=ImageDraw.Draw(W)
    for j,c in enumerate(cols): d.text((j*(cw+g)+cw//2,32),c,font=f(36),fill='#ffd166',anchor='mm')
    y=64
    for (t,ims,b),h in zip(rows,hs):
        d.text((12,y+32),t,font=f(30),fill='white',anchor='lm'); y+=64
        for j,p in enumerate(ims): W.paste(Image.open(p).convert('RGB').crop(b).resize((cw,h),Image.LANCZOS),(j*(cw+g),y))
        y+=h
    W.save(out,quality=88); print(out,W.size)
T=lambda c:[f'tp_{c}_{k}.png' for k in('off','1','palette')]
sheet('z1.jpg',[('樹幹、草地',T('street'),(150,320,420,490)),('河岸沙地',T('street'),(600,360,900,550)),('島邊崖壁',T('overview'),(160,400,470,555))],['現在','#378','色票草案'],620)
M=lambda i:[f'mat_{i}_{k}.png' for k in('off','on')]; B=lambda i:[f'bench_{i}_{k}.png' for k in('off','on')]
sheet('z2.jpg',[('柏油路',M(0),(60,300,500,560)),('人行道磚、草地',M(1),(170,310,720,560)),('長椅',B(0),(330,190,650,340))],['現在','打開後'],900)
