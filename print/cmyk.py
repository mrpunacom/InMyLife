import pikepdf
from pikepdf import Pdf, Name, Array, Operator
pal={ # rgb -> cmyk
 (0xFF,0xFF,0xFF):(0,0,0,0),
 (0x2A,0x23,0x20):(0.0,0.0,0.0,0.90),
 (0xA8,0x48,0x2A):(0.10,0.80,0.95,0.18),
 (0x6B,0x5F,0x55):(0.05,0.10,0.15,0.68),
 (0xBF,0xB3,0xA2):(0.10,0.12,0.20,0.14),
 (0xF1,0xE7,0xD8):(0.04,0.07,0.12,0.0),
}
def near(r,g,b):
    R,G,B=[round(x*255) for x in (r,g,b)]
    best=min(pal,key=lambda k:(k[0]-R)**2+(k[1]-G)**2+(k[2]-B)**2)
    d=((best[0]-R)**2+(best[1]-G)**2+(best[2]-B)**2)**.5
    return pal[best],d,(R,G,B)
pdf=Pdf.open('book_rgb.pdf')
unk=set(); n=0
def conv(ops):
    global n
    out=[]
    for operands,op in ops:
        o=str(op)
        if o in('rg','RG'):
            c,d,rgb=near(*[float(x) for x in operands])
            if d>12: unk.add(rgb)
            out.append((list(c),Operator('k' if o=='rg' else 'K')));n+=1
        elif o in('g','G'):
            v=float(operands[0]); c,d,rgb=near(v,v,v)
            if d>12: unk.add(rgb)
            out.append((list(c),Operator('k' if o=='g' else 'K')));n+=1
        else: out.append((operands,op))
    return out
MB=[0,0,216/25.4*72,303/25.4*72]; b=3/25.4*72
INK=(0x2A,0x23,0x20); INK_K=pal[INK]; INK_COVER=(0.45,0.60,0.65,0.75) # warm rich black: K-only prints grey at title size
for i,page in enumerate(pdf.pages):
    pal[INK]=INK_COVER if i==0 else INK_K
    ops=pikepdf.parse_content_stream(page)
    page.Contents=pdf.make_stream(pikepdf.unparse_content_stream(conv(ops)))
    page.MediaBox=Array(MB); page.BleedBox=Array(MB)
    page.TrimBox=Array([b,b,MB[2]-b,MB[3]-b])
    # forms
    xo=page.Resources.get('/XObject',{})
    for k in list(xo.keys()):
        x=xo[k]
        if x.get('/Subtype')=='/Form':
            nops=conv(pikepdf.parse_content_stream(x)); x.write(pikepdf.unparse_content_stream(nops))
pdf.save('book_cmyk.pdf')
print('converted ops',n,'unmapped colours',unk)
