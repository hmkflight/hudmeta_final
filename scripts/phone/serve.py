# serves a build as a phone would see it: coarse pointer on, and an outer page holding it in a sandboxed frame
import http.server, sys, os, functools
root, port = sys.argv[1], int(sys.argv[2])
TOP = sys.argv[3].encode() if len(sys.argv)>3 else None
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(self,*a): pass
    def do_GET(self):
        path=self.path.split('?')[0].split('#')[0]
        if path.startswith('/phone/'):
            w,h=path.split('/')[2].split('x'); q=self.path.split('?',1)[1] if '?' in self.path else 'index.html'
            b=f'''<!doctype html><meta name=viewport content="width=device-width"><style>body{{margin:0;background:#555}}iframe{{border:0;display:block;width:{w}px;height:{h}px;background:#fff}}</style><iframe id=p src="/{q}"></iframe>'''.encode(); t='text/html'
        else:
            f=root+path+('index.html' if path.endswith('/') else '')
            if not os.path.isfile(f): self.send_response(404); self.send_header('Content-Length','0'); self.end_headers(); return
            b=open(f,'rb').read(); t=self.guess_type(f)
            if f.endswith(('.js','.css','.html')):
                if TOP:
                    import re; b=re.sub(rb'env\(safe-area-inset-top,\s*0(px)?\)',TOP,b); b=re.sub(rb'env\(safe-area-inset-bottom,\s*0(px)?\)',b'34px',b)
                b=b.replace(b'(pointer: coarse)',b'(min-width: 1px)').replace(b'(pointer:coarse)',b'(min-width:1px)').replace(b'(hover: hover)',b'(max-width: 1px)').replace(b'(hover:hover)',b'(max-width:1px)').replace(b'(pointer: fine)',b'(max-width: 1px)').replace(b'(pointer:fine)',b'(max-width:1px)')
        self.send_response(200); self.send_header('Content-Type',t); self.send_header('Content-Length',str(len(b))); self.send_header('Access-Control-Allow-Origin','*'); self.end_headers(); self.wfile.write(b)
http.server.ThreadingHTTPServer(('127.0.0.1',port),H).serve_forever()
