import json, html, os
HERE=os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)
BOOK=json.load(open('../content/book.json'))
def E(s): return html.escape(s).replace('sixteen-year-old','<span style="white-space:nowrap">sixteen-year-old</span>')
INK='#2A2320'; TERRA='#A8482A'; GREY='#6B5F55'; LINE='#BFB3A2'; TINT='#F1E7D8'
LH=8.5  # line pitch mm
ART='../content/art'
DOMAIN=BOOK.get('domain','inmylife.nz')
ch={c['n']:{'title':c['title'],'q':[[q['ref'],q['type'],q['text'],q.get('lines',0)] for q in c['questions']]} for c in BOOK['chapters']}
subtitle={c['n']:c['subtitle'] for c in BOOK['chapters']}
short_title={c['n']:c['shortTitle'] for c in BOOK['chapters']}
quote={c['n']:(c['openerQuote']['text'],c['openerQuote']['source']) for c in BOOK['chapters'] if 'openerQuote' in c}
closing={c['n']:(c['closingQuote']['text'],c['closingQuote']['source']) for c in BOOK['chapters'] if 'closingQuote' in c}
memento_hint={c['n']:c['mementoHint'] for c in BOOK['chapters'] if 'mementoHint' in c}

def lines(n): return ''.join('<div class="ln"></div>' for _ in range(n))
def qblock(text,n,cls='q'): return f'<div class="blk"><div class="{cls}">{E(text)}</div><div class="lines">{lines(n)}</div></div>'

pages=[]  # (html_inner, kind, chap)
def add(inner, kind, chapno=None, folio=True, head=True): pages.append(dict(inner=inner,kind=kind,ch=chapno,folio=folio,head=head))

def rings(n, size=44):
    # n concentric rings, terracotta line art, in mm
    out=[]
    step = (size/2-4)/max(n,1)
    for i in range(n):
        r = size/2 - i*step
        out.append(f'<circle cx="{size/2}" cy="{size/2}" r="{r:.2f}" fill="none" stroke="{TERRA}" stroke-width="0.45"/>')
    out.append(f'<circle cx="{size/2}" cy="{size/2}" r="1.6" fill="{TERRA}"/>')
    return f'<svg class="rings" width="{size}mm" height="{size}mm" viewBox="0 0 {size} {size}">{"".join(out)}</svg>'


import segno,io
def qr(path=""):
    q=segno.make("https://"+DOMAIN+path,error="m",micro=False)
    b=io.BytesIO(); q.save(b,kind="svg",scale=1,border=2,dark="#2A2320",light="#FFFFFF",xmldecl=False,svgns=True,nl=False)
    return b.getvalue().decode().replace('width="29" height="29"','viewBox="0 0 29 29" preserveAspectRatio="xMidYMid meet" shape-rendering="crispEdges" style="width:100%;height:100%"',1) if False else __import__("re").sub(r'width="(\d+)" height="(\d+)"',lambda m:f'viewBox="0 0 {m.group(1)} {m.group(2)}" shape-rendering="crispEdges" style="width:100%;height:100%"',b.getvalue().decode(),count=1)
INS='<span class="ins"><span class="gw">great-</span><svg class="car" viewBox="0 0 12 10"><polyline points="1.5,9 6,1.5 10.5,9" fill="none" stroke="#A8482A" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>'
def TT(n,br=False):
    if n==10: return 'To my '+INS+('<br>' if br else '')+'grandchild'
    return E(short_title[n])
import os
def art(n):
    return f'<img class="hero" src="{ART}/ch{n}.jpg">' if os.path.exists(f'{ART}/ch{n}.jpg') else rings(n)
def opener(n, quote_html):
    return f'''<div class="opener">
{art(n)}
<div class="oh"><div class="chn">Chapter {n}</div><h1{' class="t10"' if n==10 else ''}>{TT(n)}</h1><div class="sp"></div><p class="sub">{E(subtitle[n])}</p></div>
<div class="oq">{quote_html}</div>
<div class="qrrow"><div class="qr">{qr("/"+str(n))}</div><div class="qrt"><div class="qh">Tell this chapter aloud</div><div class="qp">Scan to write or record this chapter online.</div></div></div>
</div>'''

def quote_html(n):
    if n in quote:
        q,s=quote[n]; return f'<p class="qt">{E(q)}</p><p class="qs">{E(s)}</p>'
    if n==7:
        return '<p class="qlab">A family saying you grew up with:</p><div class="lines">'+lines(2)+'</div>'
    return ''

def tag(t): return f'<div class="tag">{E(t)}</div>'

# ---- page 1: front cover placeholder
add(f'''<div class="cover front"><img src="{ART}/cover.jpg"><div class="ftitle"><div class="ft1">In My</div><div class="ft2">Life</div><div class="ft3">Stories I want remembered</div></div><img class="leaf" src="{ART}/cover-leaf.png"></div>''','cover',folio=False,head=False)
# ---- page 2: dedication (inside front cover, verso)
add(f'''<div class="ded">{tag("This book is for")}<div class="big"><div class="ln tall"></div></div>
<div class="lab">Given to you by</div><div class="lines">{lines(1)}</div>
<div class="lab">On</div><div class="lines">{lines(1)}</div>
<div class="lab">A note from the person giving it</div><div class="lines">{lines(7)}</div>
<div class="online"><div class="oa">Your book online: <b>{DOMAIN}</b></div><div class="row"><span class="lab">Gift code</span><div class="fl"></div></div></div></div>''','ded',folio=False,head=False)
# ---- page 3: how it works
steps=["Write in pen, in your own handwriting. There are no wrong answers.",
"Skip any question you would rather not answer. You can start anywhere.",
"Use the memento pages for photos, tickets and doodles.",
"Prefer to talk? Scan the code at the start of each chapter to record your stories online.",
"When the book is full, it may be scanned so a safe copy can be kept for the family."]
add(f'''<div class="how"><h2>How this book works</h2><div class="sp"></div>
<ol>{''.join(f"<li>{E(s)}</li>" for s in steps)}</ol>
<div class="qrrow big"><div class="qr">{qr()}</div><div class="qrt"><div class="qh">Tell your stories aloud</div><div class="qp">Your own private page for writing and recording.</div></div></div></div>''','how',head=False)
# ---- page 4: about me + family tree
svgtree = """<line x1="166" x2="419" y1="238" y2="238" stroke="#A8482A" stroke-width="3.4"/><text x="292.5" y="276" text-anchor="middle" font-size="28" fill="#4A3F36" stroke="#FFFBF3" stroke-width="5" stroke-linejoin="round" paint-order="stroke" font-family="Literata">My mother</text><line x1="486" x2="736" y1="238" y2="238" stroke="#A8482A" stroke-width="3.4"/><text x="611.0" y="276" text-anchor="middle" font-size="28" fill="#4A3F36" stroke="#FFFBF3" stroke-width="5" stroke-linejoin="round" paint-order="stroke" font-family="Literata">My father</text><line x1="796" x2="1050" y1="237" y2="237" stroke="#A8482A" stroke-width="3.4"/><text x="923.0" y="275" text-anchor="middle" font-size="28" fill="#4A3F36" stroke="#FFFBF3" stroke-width="5" stroke-linejoin="round" paint-order="stroke" font-family="Literata">Husband’s mother</text><line x1="1112" x2="1363" y1="237" y2="237" stroke="#A8482A" stroke-width="3.4"/><text x="1237.5" y="275" text-anchor="middle" font-size="28" fill="#4A3F36" stroke="#FFFBF3" stroke-width="5" stroke-linejoin="round" paint-order="stroke" font-family="Literata">Husband’s father</text><line x1="345" x2="606" y1="420" y2="420" stroke="#A8482A" stroke-width="3.4"/><text x="475.5" y="458" text-anchor="middle" font-size="28" fill="#4A3F36" stroke="#FFFBF3" stroke-width="5" stroke-linejoin="round" paint-order="stroke" font-family="Literata">Me</text><line x1="927" x2="1188" y1="420" y2="420" stroke="#A8482A" stroke-width="3.4"/><text x="1057.5" y="458" text-anchor="middle" font-size="28" fill="#4A3F36" stroke="#FFFBF3" stroke-width="5" stroke-linejoin="round" paint-order="stroke" font-family="Literata">Husband</text><line x1="663" x2="857" y1="531" y2="531" stroke="#A8482A" stroke-width="3.4"/><text x="760.0" y="569" text-anchor="middle" font-size="28" fill="#4A3F36" stroke="#FFFBF3" stroke-width="5" stroke-linejoin="round" paint-order="stroke" font-family="Literata">We married</text><line x1="663" x2="856" y1="633" y2="633" stroke="#A8482A" stroke-width="3.4"/><text x="759.5" y="671" text-anchor="middle" font-size="28" fill="#4A3F36" stroke="#FFFBF3" stroke-width="5" stroke-linejoin="round" paint-order="stroke" font-family="Literata">Where we met</text><line x1="144" x2="362" y1="767" y2="767" stroke="#A8482A" stroke-width="3.4"/><text x="253.0" y="805" text-anchor="middle" font-size="28" fill="#4A3F36" stroke="#FFFBF3" stroke-width="5" stroke-linejoin="round" paint-order="stroke" font-family="Literata">Child</text><line x1="393" x2="627" y1="767" y2="767" stroke="#A8482A" stroke-width="3.4"/><text x="510.0" y="805" text-anchor="middle" font-size="28" fill="#4A3F36" stroke="#FFFBF3" stroke-width="5" stroke-linejoin="round" paint-order="stroke" font-family="Literata">Child</text><line x1="646" x2="883" y1="767" y2="767" stroke="#A8482A" stroke-width="3.4"/><text x="764.5" y="805" text-anchor="middle" font-size="28" fill="#4A3F36" stroke="#FFFBF3" stroke-width="5" stroke-linejoin="round" paint-order="stroke" font-family="Literata">Child</text><line x1="905" x2="1138" y1="766" y2="766" stroke="#A8482A" stroke-width="3.4"/><text x="1021.5" y="804" text-anchor="middle" font-size="28" fill="#4A3F36" stroke="#FFFBF3" stroke-width="5" stroke-linejoin="round" paint-order="stroke" font-family="Literata">Child</text><line x1="1172" x2="1406" y1="766" y2="766" stroke="#A8482A" stroke-width="3.4"/><text x="1289.0" y="804" text-anchor="middle" font-size="28" fill="#4A3F36" stroke="#FFFBF3" stroke-width="5" stroke-linejoin="round" paint-order="stroke" font-family="Literata">Child</text>"""
add(f'''<div class="about"><h2>About me</h2><div class="sp"></div>
<div class="row"><span class="lab">My name</span><div class="fl"></div></div>
<div class="row"><span class="lab">Born</span><div class="fl"></div></div>
<div class="row"><span class="lab">Where I grew up</span><div class="fl"></div></div>
<div class="row"><span class="lab">My family</span><div class="fl"></div></div>
<div class="tree"><img src="{ART}/tree.jpg"><svg viewBox="0 0 1536 1024">{svgtree}</svg></div>
<div class="other">Other family I’d like to remember</div>
<div class="fl2"></div><div class="fl2"></div><div class="fl2"></div><div class="fl2"></div></div>''','about',head=False)

pg=5
REPORT=[]
QC=17.5;LH=8.5;AVAIL=259-8-1
def pageno(): return len(pages)+1

for n in range(1,11):
    d=ch[n]; qs=d['q']
    FUN=[(q[2],q[3]) for q in qs if q[1]=='Fun']
    PPL=[(q[2],q[3]) for q in qs if q[1]=='People' and q[3]>0]  # 0 lines: gets its own pages (6.5)
    DEEP=[(q[2],q[3]) for q in qs if q[1]=='Deep']
    add(opener(n,quote_html(n)),'opener',n,head=False)
    if n==10:
        letters=[q[2] for q in qs]
        for i in range(3):
            grp=letters[i*3:(i+1)*3]
            body=''.join(f'<div class="blk"><div class="qi">{E(t)}</div><div class="lines">{lines(8)}</div></div>' for t in grp)
            add(f'<div class="stack">{tag("A letter to you")}{body}</div>','letter',n)
        continue
    def fit(items,label):
        L=[l for _,l in items]
        cost=lambda: sum(QC+LH*l for l in L)
        while cost()>AVAIL and max(L)>2:
            i=L.index(max(L)); L[i]-=1
        for (t,l0),l1 in zip(items,L):
            if l0!=l1: REPORT.append(f'ch{n} {label}: "{t[:50]}" {l0} -> {l1} lines')
        return L
    L=fit(FUN,'fun')
    add('<div class="stack">'+tag("Just for fun")+''.join(qblock(t,l) for (t,_),l in zip(FUN,L))+'</div>','fun',n)
    L=fit(PPL,'people')
    add('<div class="stack">'+tag("The people")+''.join(qblock(t,l) for (t,_),l in zip(PPL,L))+'</div>','people',n)
    i=0
    while i<len(DEEP):
        if i+1<len(DEEP) and DEEP[i][1]<=12 and DEEP[i+1][1]<=12:
            g=[DEEP[i][0],DEEP[i+1][0]]; i+=2
            add('<div class="stack deep2">'+tag("Take your time")+''.join(f'<div class="blk"><div class="dq s">{E(t)}</div><div class="lines">{lines(11)}</div></div>' for t in g)+'</div>','deep',n)
        else:
            t=DEEP[i][0]; i+=1
            add(f'<div class="stack deep">{tag("Take your time")}<div class="dq">{E(t)}</div><div class="lines">{lines(21)}</div><div class="pass"><span class="box"></span> Pass on this one</div></div>','deep',n)
    if n==6:
        for c in range(5):
            add(f'''<div class="child"><div class="chead"><div class="cl"><div class="lab">Child’s name</div><div class="lines">{lines(1)}</div><div class="lab">Born (date and place)</div><div class="lines">{lines(2)}</div></div><div class="frame" style="width:56mm;height:70mm"><span>Photo</span></div></div>
<div style="height:2mm"></div>
<div class="blk"><div class="qi">The story of their birth: where, when, who was there, and how it felt</div><div class="lines">{lines(6)}</div></div>
<div class="blk"><div class="qi">Who they were as a baby and growing up</div><div class="lines">{lines(6)}</div></div>
<div class="blk"><div class="qi">Who you see in them today</div><div class="lines">{lines(5)}</div></div></div>''','child',n)
        add(f'''<div class="stack">{tag("All of us")}<div class="frame" style="height:185mm"><span>A photo of the whole family</span></div><div class="qi" style="margin-top:6mm">Who is here, and when was it?</div><div class="lines">{lines(5)}</div></div>''','group',n)
    if n in memento_hint:
        add(f'''<div class="stack">{tag("Keep something here")}<div class="frame" style="height:128mm"><span>{E(memento_hint[n][0].upper()+memento_hint[n][1:])}</span></div>
<div class="row"><span class="lab">Where</span><div class="fl"></div></div><div class="row"><span class="lab">When</span><div class="fl"></div></div><div class="row"><span class="lab">Who</span><div class="fl"></div></div>
<div class="qi" style="margin-top:4mm">What I remember about it</div><div class="lines">{lines(5)}</div>
<div class="row" style="margin-top:3mm"><span class="lab">A family saying or favourite line</span><div class="fl"></div></div></div>''','memento',n)
    # full page quote after chapters 4, 7, 9 (left-hand pages 26,48,58)
    if n in (4,7,9):
        q,s=closing[n]
        add(f'<div class="fq"><div class="fqq">{E(q)}</div><div class="fqs">{E(s)}</div></div>','fullquote',n,folio=False,head=False)

# inside back cover p63 and back cover p64
add(f'''<div class="stack">{tag("Signed")}<div class="frame" style="height:150mm"><span>Handprint or fingerprint</span></div>
<div class="row" style="margin-top:8mm"><span class="lab">Signature</span><div class="fl"></div></div><div class="row"><span class="lab">Date</span><div class="fl"></div></div></div>''','back',None,folio=False,head=False)
add(f'<div class="cover front"><img src="{ART}/back.jpg"><div class="btext"><div class="bh">Every life is a story worth keeping.</div><div class="bp">Write it down. Say it aloud. Pass it on.</div><div class="bqr"><div class="bq">{qr()}</div></div></div></div>','cover',None,folio=False,head=False)

assert len(pages)==64, len(pages)
# verify parity
for i,p in enumerate(pages,1):
    if p['kind']=='opener': assert i%2==1,(i,'opener not recto')
    if p['kind']=='fullquote': assert i%2==0,(i,'quote not verso')

css=f'''
@font-face{{font-family:"Young Serif";font-weight:400;font-style:normal;src:url(fonts/young-serif-latin-400-normal.woff2)}}
@font-face{{font-family:"Literata";font-weight:400;font-style:normal;src:url(fonts/literata-latin-400-normal.woff2)}}
@font-face{{font-family:"Literata";font-weight:400;font-style:italic;src:url(fonts/literata-latin-400-italic.woff2)}}
@font-face{{font-family:"Literata";font-weight:600;font-style:normal;src:url(fonts/literata-latin-600-normal.woff2)}}
@font-face{{font-family:"Gochi Hand";font-weight:400;font-style:normal;src:url(fonts/gochi-hand-latin-400-normal.woff2)}}
@page{{size:216mm 303mm;margin:0}}
*{{box-sizing:border-box}}
html,body{{margin:0;padding:0;background:#fff}}
body{{font-family:"Literata",Georgia,serif;color:{INK};font-size:13pt;line-height:1.4}}
.page{{position:relative;width:216mm;height:303mm;overflow:hidden;background:#fff;page-break-after:always;break-after:page}}
.body{{position:absolute;top:21mm;bottom:23mm}}
.page.recto .body{{left:23mm;right:18mm}} .page.verso .body{{left:18mm;right:23mm}}
.rh,.fo{{position:absolute;font-family:"Literata",serif;font-size:11pt;color:{GREY}}}
.rh{{top:14.2mm}} .fo{{bottom:13.4mm}} .page[data-kind=letter] .body{{top:22.4mm}}
.recto .rh,.recto .fo{{right:18mm}} .verso .rh,.verso .fo{{left:18mm}}
.tag{{font-family:"Literata",serif;font-weight:600;font-size:13pt;color:{TERRA};height:8mm;line-height:8mm}}
.stack{{display:flex;flex-direction:column;height:100%}}
.blk{{display:block;margin-bottom:2mm}}
.q{{font-size:13pt;line-height:1.4;min-height:15mm;display:flex;align-items:flex-end;padding-bottom:1mm}}
.qi{{font-family:"Literata",serif;font-style:italic;font-size:13pt;line-height:1.3;min-height:11mm;display:flex;align-items:flex-end;padding-bottom:1mm}}
.ln{{height:{LH}mm;border-bottom:.5pt solid {LINE}}} .ln.tall{{height:14mm}}
.lines{{display:block}}
.dq{{font-family:"Young Serif",serif;font-weight:400;font-size:19pt;line-height:1.28;margin:4mm 0 3mm}}
.dq.s{{font-size:15pt;margin:3mm 0 1mm;min-height:20mm;display:flex;align-items:flex-end}}
.stack.deep2 .blk{{margin-bottom:3mm}}
.pass{{margin-top:auto;font-size:12pt;color:{GREY};padding-top:2mm}}
.box{{display:inline-block;width:4mm;height:4mm;border:.5pt solid {GREY};vertical-align:-0.7mm;margin-right:2mm}}
.frame{{border:.5pt dashed {TERRA};background:{TINT};display:flex;align-items:center;justify-content:center;color:{GREY};font-size:12pt;text-align:center;padding:4mm}}
.row{{display:flex;align-items:flex-end;gap:3mm;height:{LH}mm;margin-top:2mm}}
.row .lab{{font-size:12pt;color:{GREY};white-space:nowrap;padding-bottom:.8mm}}
.row .fl{{flex:1;border-bottom:.5pt solid {LINE};height:{LH-1}mm}}
.lab{{font-size:12pt;color:{GREY};margin-top:6mm}}
.sp{{height:7mm}}
h1{{max-width:118mm;margin:0;font-family:"Young Serif",serif;font-weight:400;font-size:41pt;line-height:1.12}}
h2{{margin:0;font-family:"Young Serif",serif;font-weight:400;font-size:27pt;line-height:1.15}}
.opener{{height:100%;position:relative;display:flex;flex-direction:column;justify-content:space-between;padding:12mm 0 4mm}}
.rings{{position:absolute;top:0;right:0}} .ins{{display:inline-block;position:relative;margin:0 .06em 0 .12em}} .gw{{display:inline-block;font-family:'Gochi Hand',cursive;font-weight:400;color:{TERRA};font-size:1.1em;transform:rotate(-9deg);transform-origin:left bottom;position:relative;top:-.3em;letter-spacing:0}} .car{{position:absolute;left:-.1em;bottom:-.3em;width:.36em;height:.3em}} .rh .gw{{top:-.2em}} h1.t10{{font-size:33pt;max-width:none;white-space:nowrap;margin-top:6mm}} h1.t10 .ins{{width:.42em;margin:0 .15em 0 .06em}} h1.t10 .gw{{position:absolute;left:-.12em;bottom:.62em;top:auto;font-size:.95em;white-space:nowrap;transform:rotate(-12deg)}} h1.t10 .car{{left:.04em;bottom:-.12em;width:.42em;height:.36em}} .addon{{font-family:'Gochi Hand',cursive;font-weight:400;color:{TERRA};font-size:1.18em;display:inline-block;transform:rotate(-4deg);margin-right:.04em;letter-spacing:0}} .rh .addon{{font-size:1.35em}} .hero{{position:absolute;top:-4mm;right:-4mm;width:68mm;height:68mm}} .opener h1{{max-width:104mm}}
.chn{{font-family:"Literata",serif;font-weight:600;font-size:14pt;color:{TERRA};margin-bottom:5mm}}
.sub{{margin:0;max-width:105mm;font-size:14pt;line-height:1.45;color:{GREY}}}
.oq{{max-width:140mm}} .qt{{margin:0;font-family:"Literata",serif;font-style:italic;font-weight:400;font-size:25pt;line-height:1.28}}
.qs{{margin:5mm 0 0;font-size:12pt;color:{GREY}}} .qlab{{margin:0;font-size:14pt;font-style:italic;color:{GREY}}}
.qrrow{{display:flex;align-items:center;gap:7mm}} .qr{{width:34mm;height:34mm;display:flex;align-items:center;justify-content:center;font-size:12pt;color:{GREY};flex-shrink:0}}
.qrrow.big .qr{{width:48mm;height:48mm}}
.qrt{{max-width:95mm}} .qh{{font-family:"Young Serif",serif;font-weight:400;font-size:15pt;line-height:1.2}} .qp{{font-size:12pt;line-height:1.4;color:{GREY};margin-top:1.5mm}} .qa{{font-size:12pt;color:{TERRA};margin-top:1.5mm}}
.online{{margin-top:9mm}} .oa{{font-size:12pt;color:{GREY}}} .oa b{{font-weight:600;color:{TERRA}}} .online .row .lab{{margin-top:0}}
.how ol{{margin:0;padding-left:7mm;font-size:14pt;line-height:1.5}} .how li{{margin-bottom:6mm}} .how .qrrow{{margin-top:14mm}}
.about .row{{margin-top:3mm}} .about .tree{{margin-top:8mm;position:relative;width:175mm;height:116.7mm}} .about .tree img,.about .tree svg{{position:absolute;left:0;top:0;width:175mm;height:116.7mm}} .about .other{{margin-top:8mm;font-family:'Young Serif';font-weight:400;font-size:12pt;color:#2A2320}} .about .fl2{{height:8.5mm;border-bottom:0.25pt solid #BFB3A2}}
.cover{{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6mm;position:absolute;inset:0;padding:0}}
.cover.front{{display:block}} .cover.front img{{position:absolute;inset:0;width:216mm;height:303mm;object-fit:cover}} .ftitle{{position:absolute;left:30mm;right:14mm;top:12.5mm;text-align:center;white-space:nowrap;color:{INK}}} .ft1{{font-family:"Literata",serif;font-style:italic;font-size:44pt;line-height:1}} .ft2{{font-family:"Young Serif",serif;font-weight:400;font-size:120pt;line-height:.92;margin-top:3.8mm}} .ft3{{font-family:"Literata",serif;font-style:italic;font-size:19pt;line-height:1.2;margin-top:2mm}} .cover.front img.leaf{{inset:auto;left:77.13mm;top:39.92mm;width:28.75mm;height:27.5mm}}\n.btext{{position:absolute;left:46mm;right:22mm;top:30mm;text-align:center;color:#FBF7EF}} .bh{{font-family:'Young Serif',serif;font-weight:400;font-size:26pt;line-height:1.12}} .bp{{margin-top:6mm;font-family:'Literata',serif;font-style:italic;font-size:15pt}} .bqr{{margin-top:9mm;display:flex;flex-direction:column;align-items:center;gap:3mm}} .bq{{width:34mm;height:34mm;background:#FBF7EF;color:#6B5F55;display:flex;align-items:center;justify-content:center;font-size:12pt;font-family:'Literata',serif}} .ba{{font-size:13pt;font-family:'Literata',serif;color:#FBF7EF}}
.cover .rings{{position:static}} .cvt{{font-family:"Young Serif",serif;font-weight:400;font-size:30pt}} .cvs{{font-size:14pt;color:{GREY};font-style:italic}}
.fq{{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 28mm}}
.fqq{{font-family:"Literata",serif;font-style:italic;font-weight:400;font-size:37pt;line-height:1.3}} .fqs{{margin-top:10mm;font-size:13pt;color:{GREY}}}
.child .chead{{display:flex;justify-content:space-between;gap:8mm;height:70mm;margin-bottom:2mm}} .child .cl{{flex:1}} .child .cl .lab:first-child{{margin-top:0}}
'''
out=['<!doctype html><html><head><meta charset="utf-8"><title>Life story book - print file</title><style>',css,'</style></head><body>']
for i,p in enumerate(pages,1):
    side='recto' if i%2==1 else 'verso'
    ch_no=p['ch']
    rh = f'<div class="rh">{TT(ch_no)}</div>' if (p['head'] and ch_no) else ''
    fo = f'<div class="fo">{i}</div>' if p['folio'] else ''
    if p['kind'] in ('cover','fullquote'):
        inner=p['inner']; body=f'<div class="inner full">{inner}</div>'
        out.append(f'<section class="page {side}" data-n="{i}" data-kind="{p["kind"]}">{inner}</section>')
    else:
        out.append(f'<section class="page {side}" data-n="{i}" data-kind="{p["kind"]}">{rh}<div class="body">{p["inner"]}</div>{fo}</section>')
out.append('</body></html>')
open('book.html','w').write('\n'.join(out))
print('pages',len(pages))
print('\n'.join(REPORT))
for i,p in enumerate(pages,1): print(i,p['kind'],p['ch'] or '',end=' | ')
