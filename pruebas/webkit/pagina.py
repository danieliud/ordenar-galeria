# Página de WebKit de verdad (el motor de Safari). Lee pedidos JSON por línea y contesta igual.
import sys,json,gi
gi.require_version('Gtk','3.0');gi.require_version('WebKit2','4.1')
from gi.repository import Gtk,WebKit2,GLib
v=WebKit2.WebView.new_with_context(WebKit2.WebContext.new_ephemeral())
s=v.get_settings();s.set_enable_write_console_messages_to_stdout(False)
w=Gtk.OffscreenWindow();w.add(v);w.set_default_size(100,100);w.show_all()
def sale(o):sys.stdout.write(json.dumps(o)+"\n");sys.stdout.flush()
carga=[None]
def cambio(_,e):
    if e==WebKit2.LoadEvent.FINISHED and carga[0]:n=carga[0];carga[0]=None;sale({"n":n,"v":True})
v.connect("load-changed",cambio)
def leer(ch,c):
    l=sys.stdin.readline()
    if not l:Gtk.main_quit();return False
    p=json.loads(l)
    if p["q"]=="html":carga[0]=p["n"];v.load_html(p["t"],None)
    else:
        def fin(o,r,n):
            try:x=v.evaluate_javascript_finish(r);sale({"n":n,"v":json.loads(x.to_json(0) or "null")})
            except GLib.Error as e:sale({"n":n,"e":e.message})
        v.evaluate_javascript("(function(){"+p["t"]+"\n})()",-1,None,None,None,fin,p["n"])
    return True
GLib.io_add_watch(sys.stdin,GLib.IO_IN|GLib.IO_HUP,leer)
Gtk.main()
