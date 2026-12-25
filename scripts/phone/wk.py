# a very small WebDriver client for WebKitGTK
import json, urllib.request, base64, time, subprocess, os
def _free():
    import socket
    k=socket.socket(); k.bind(('127.0.0.1',0)); p=k.getsockname()[1]; k.close(); return p
class WK:
    def __init__(s, scale=2, port=None, disp=None):
        port=port or _free(); disp=disp or f':{port%900+80}'
        env=dict(os.environ, DISPLAY=disp, GDK_SCALE=str(scale), LIBGL_ALWAYS_SOFTWARE='1', WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS='1', GDK_BACKEND='x11')
        s.x=subprocess.Popen(['Xvfb',disp,'-screen','0','2400x2400x24','+extension','GLX'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
        s.d=subprocess.Popen(['WebKitWebDriver',f'--port={port}'],env=env,stdout=subprocess.DEVNULL,stderr=open('/tmp/wkd.log','w')); time.sleep(1); s.u=f'http://127.0.0.1:{port}'
        r=s.r('POST','/session',{'capabilities':{'alwaysMatch':{'webkitgtk:browserOptions':{'binary':'/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser','args':['--automation']},'timeouts':{'script':120000,'pageLoad':90000}}}}); s.id=r['sessionId']; s.caps=r['capabilities']
    def r(s,m,p,b=None,t=200):
        q=urllib.request.Request(s.u+p,method=m,data=None if b is None else json.dumps(b).encode(),headers={'Content-Type':'application/json'})
        try: return json.loads(urllib.request.urlopen(q,timeout=t).read())['value']
        except urllib.error.HTTPError as e: raise RuntimeError(e.read().decode()[:600])
    def c(s,m,p,b=None): return s.r(m,f'/session/{s.id}{p}',b)
    def go(s,u): s.c('POST','/url',{'url':u})
    def js(s,code,*a): return s.c('POST','/execute/sync',{'script':code,'args':list(a)})
    def ajs(s,code,*a): return s.c('POST','/execute/async',{'script':code,'args':list(a)})
    def size(s,w,h): s.c('POST','/window/rect',{'width':w,'height':h,'x':0,'y':0})
    def frame(s,sel=None):
        if sel is None: s.c('POST','/frame',{'id':None}); return
        s.c('POST','/frame',{'id':s.c('POST','/element',{'using':'css selector','value':sel})})
    def shot(s,f): open(f,'wb').write(base64.b64decode(s.c('GET','/screenshot')))
    def wait(s,code,t=60):
        e=time.time()+t
        while time.time()<e:
            try:
                if s.js('return !!('+code+')'): return True
            except RuntimeError as x: last=str(x)
            time.sleep(.15)
        raise TimeoutError(code)
    def end(s):
        for f in (lambda:s.c('DELETE',''),s.d.kill,s.x.kill):
            try: f()
            except Exception: pass
