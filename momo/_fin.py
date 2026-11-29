import json
from playwright.sync_api import sync_playwright
BASE="http://127.0.0.1:8901/momo/"
GS=open(r"C:/Users/nguye/AppData/Local/hermes/cache/scratch/gsap.min.js","rb").read()
STATE={"ok":True,"state":{"session_id":"d1","user":{"name":"Th"},"persona":"girlfriend","persona_name":"Ngoc",
 "daily_cap":200000,"month_fund":1700000,"total_balance":1700000,"wallet_allowance":200000,
 "vault_locked":1500000,"spent_today":75000,"cat_spend":{"food":75000},"mode_on":False,"history":[],
 "chat":[{"from":"ai","text":"Chao","ts":1}],"categories":[{"id":"food","name":"An","color":"#EF4444"}]},
 "items":[{"id":"girlfriend","label":"BG"}],"stream":{}}
rows={}
with sync_playwright() as pw:
    b=pw.chromium.launch(headless=True)
    for w,h in [(360,740),(375,667),(390,844),(1280,800)]:
        mob=w<541
        ctx=b.new_context(viewport={"width":w,"height":h},device_scale_factor=1,is_mobile=mob,has_touch=mob)
        p=ctx.new_page(); errs=[]
        def route(r):
            u=r.request.url
            if "cdnjs.cloudflare.com" in u: return r.fulfill(status=200,body=GS,headers={"content-type":"application/javascript"})
            if u.startswith("http://127.0.0.1:8901/api/"): return r.fulfill(status=200,content_type="application/json",body=json.dumps(STATE))
            return r.continue_()
        p.route("**/*",route)
        p.on("console",lambda m: errs.append("console:"+m.text[:90]) if m.type=="error" else None)
        p.on("pageerror",lambda e: errs.append("pageerror:"+str(e)[:120]))
        p.goto(BASE,wait_until="domcontentloaded"); p.wait_for_timeout(1700)
        p.evaluate("""async ()=>{S=(await (await fetch('/api/onboard',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).json()).state;}""")
        p.wait_for_timeout(300)
        d={}
        d["docSW_iw"]=[p.evaluate("document.documentElement.scrollWidth"), p.evaluate("innerWidth")]
        bad=[]; seen=0; worst=None
        for sid in ["s-onboard","s-name","s-greet","s-phone","s-qr","s-receipt","s-vault","s-home"]:
            p.evaluate(f"show('{sid}')"); p.wait_for_timeout(260)
            z=p.evaluate("""()=>{const vv=visualViewport.height;const els=[...document.querySelectorAll('.cta-footer .btn,.sticky-cta .btn,.bottom2 .btn')].filter(e=>e.offsetParent!==null&&e.getBoundingClientRect().height>0);
              const m=els.length?Math.max(...els.map(e=>e.getBoundingClientRect().bottom)):null;
              return {n:els.length,max:m===null?null:+m.toFixed(1),vv:Math.round(vv)}}""")
            seen+=z["n"]
            if z["max"] is not None and (z["max"]>z["vv"]+0.6 or worst is None or z["max"]-z["vv"]>worst[1]-worst[2]):
                worst=[sid,z["max"],z["vv"]]
            if z["max"] is not None and z["max"]>z["vv"]+0.6: bad.append(sid)
        d["ctas"]={"count":seen,"bad":bad,"worst":worst}
        p.evaluate("show('s-home')"); p.wait_for_timeout(1000)
        d["arc"]=p.evaluate("""(()=>{const e=document.getElementById('arc-menu-wrapper'),cs=getComputedStyle(e),r=e.getBoundingClientRect();
           return {css:cs.width,box:+r.width.toFixed(1),iw:innerWidth,within:(r.left>=-0.6&&r.right<=innerWidth+0.6)}})()""")
        d["iframe"]=p.evaluate("""(()=>{const f=document.getElementById('home-frame'),ph=document.getElementById('phone'),a=f.getBoundingClientRect();
            return {frame:[+a.width.toFixed(1),+a.height.toFixed(1)],client:[ph.clientWidth,ph.clientHeight],eq:Math.abs(a.width-ph.clientWidth)<0.6&&Math.abs(a.height-ph.clientHeight)<0.6,ov:getComputedStyle(f).overflow,sbw:getComputedStyle(f).scrollbarWidth}})()""")
        d["chrome"]=p.evaluate("({island:getComputedStyle(document.querySelector('.island')).display,status:getComputedStyle(document.querySelector('.statusbar')).display})")
        d["tactile"]=p.evaluate("(()=>{const b=document.querySelector('#ob-go');const c=getComputedStyle(b);return {hoverNone:matchMedia('(hover:none)').matches,dur:c.transitionDuration}})()")
        d["chathead"]=p.evaluate("(()=>{const e=document.querySelector('#chathead');return {vis:!e.classList.contains('hide')}})()")
        p.set_viewport_size({"width":max(330,w-40),"height":h-90}); p.wait_for_timeout(450)
        d["chClamp"]=p.evaluate("(()=>{const e=document.querySelector('#chathead'),r=e.getBoundingClientRect(),ph=document.querySelector('#phone').getBoundingClientRect();return r.right<=ph.right+0.5&&r.bottom<=ph.bottom+0.5})()")
        d["pause"]=p.evaluate("(()=>{if(!window.__vmPauseAnimations)return 'missing';window.__vmPauseAnimations(true);const a=gsap.globalTimeline.paused();window.__vmPauseAnimations(false);return {paused:a,resumed:!gsap.globalTimeline.paused()}})()")
        d["errs"]=[e for e in errs if 'Failed to load resource' not in e][:4]
        rows[f"{w}x{h}"]=d; ctx.close()
    b.close()
print(json.dumps(rows,ensure_ascii=False,indent=1))