from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page()
    pg.goto('file:///home/claude/build/book.html'); pg.wait_for_timeout(1500)
    pg.evaluate("document.fonts.ready")
    res=pg.evaluate('''()=>[...document.querySelectorAll('.page')].map(s=>{
      const body=s.querySelector('.body'); let o=0;
      if(body){ const br=body.getBoundingClientRect(); body.querySelectorAll('*').forEach(e=>{const r=e.getBoundingClientRect(); if(r.bottom>br.bottom+0.5) o=Math.max(o,r.bottom-br.bottom)}); 
        const last=[...body.querySelectorAll('.ln,.fl,.pass,.frame,.qrrow,svg')].pop();
        var free= last? (br.bottom-last.getBoundingClientRect().bottom):null;} 
      return {n:+s.dataset.n,k:s.dataset.kind,over:+(o*25.4/96).toFixed(1),free: (typeof free==='number')?+(free*25.4/96).toFixed(1):null}})''')
    bad=[r for r in res if r['over']>0]
    print('overflowing:',bad)
    print([ (r['n'],r['free']) for r in res if r['free'] is not None and r['free']>25])
    pg.pdf(path='book_rgb.pdf',width='216mm',height='303mm',print_background=True,prefer_css_page_size=True)
    b.close()
