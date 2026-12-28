import {build} from "esbuild"; import React from "react"; import TR from "react-test-renderer"; import assert from "node:assert"
globalThis.IS_REACT_ACT_ENVIRONMENT=true
const nueva=process.argv[2];const pro=globalThis.__pro=process.argv[3]==="pro"; const arreglada=nueva&&nueva!=="1.2.0"
// los límites de espera de la app pasan rápido en la simulación
const reloj=globalThis.setTimeout;globalThis.setTimeout=(f,ms,...x)=>reloj(f,ms>=5000?ms/50:ms,...x)
await build({entryPoints:[nueva?`../app/${nueva}.tsx`:"../version-1.1/index.tsx"],outfile:"./out.mjs",bundle:false,format:"esm",jsx:"automatic"})
let src=(await import("node:fs")).readFileSync("out.mjs","utf8").replace('"scripting"','"./mock.mjs"')
if(nueva)src+='\nimport {Script as S} from "./mock.mjs";abrir({version:"'+nueva+'",anterior:"1.1.0",listo(){globalThis.__listo=true},buscar(){},volver(){}}).then(()=>S.exit())\n'
;(await import("node:fs")).writeFileSync("out.mjs",src)
// ── imágenes de mentira ──
const rnd=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/2**32}
function escena(seed,W,H,o={}){const r=rnd(seed);const bl=[...Array(14)].map(()=>[r(),r(),.05+r()*.25,r()*255,r()*255,r()*255]);const base=[r()*200,r()*200,r()*200];const nr=rnd(seed*7+(o.ruido||0));const px=new Uint8Array(W*H*4)
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=x/W+(o.dx||0),v=y/H+(o.dy||0);let c=[...base];for(const b of bl)if((u-b[0])**2+(v-b[1])**2<b[2]**2)c=[b[3],b[4],b[5]];const i=(y*W+x)*4;const n=o.ruido?(nr()-.5)*o.ruido:0;for(let k=0;k<3;k++)px[i+k]=Math.max(0,Math.min(255,c[k]+n));px[i+3]=255}return px}
function chat(seed,W,H){const px=new Uint8Array(W*H*4).fill(245);const r=rnd(seed);for(let l=0;l<18;l++){const y0=Math.floor((l+.5)*H/19),len=r()*.7+.1,left=r()>.5;for(let y=y0;y<y0+H/60;y++)for(let x=0;x<W*len;x++)if(((x/(W/90))|0)%2){const X=Math.floor(left?x+W*.05:W*.95-x);const i=(Math.floor(y)*W+X)*4;px[i]=px[i+1]=px[i+2]=40}}return px}
let now=Date.now(),D=864e5,id=0;const lib=[];const borradas=[];let pidioIOS=0,respuestaIOS=true
function add(p){const a={localIdentifier:"A"+(id++),mediaType:"image",mediaSubtypes:[],pixelWidth:4032,pixelHeight:3024,creationDate:now-D*30-id*36e5,duration:0,isFavorite:false,isHidden:false,location:null,sourceType:"userLibrary",...p}
 a.requestImage=async o=>{a.pedidos=(a.pedidos||0)+1;if(a.cuelga)return new Promise(()=>{});if(a.nube&&!o.allowNetworkAccess)return null;if(a.soloChica&&!o.allowNetworkAccess&&o.deliveryMode!=="fastFormat")return null;const k=Math.min(o.targetWidth/a.pixelWidth,o.targetHeight/a.pixelHeight);const W=Math.max(1,Math.round(a.pixelWidth*k)),H=Math.max(1,Math.round(a.pixelHeight*k));return{width:W,height:H,_a:a,getPixelData:()=>({width:W,height:H,data:{toUint8Array:()=>a.pinta(W,H)}})}};lib.push(a);return a}
const E={}
for(let s=1;s<=60;s++)add({pinta:(W,H)=>escena(s*101,W,H),location:s<=20?{latitude:-41.13+s*.001,longitude:-71.3}:s<=32?{latitude:-34.6,longitude:-58.4+s*.001}:null})
E.copia=add({pinta:(W,H)=>escena(101,W,H,{ruido:6})})                       // copia recomprimida de A0
E.chica=add({pinta:(W,H)=>escena(202,W,H,{ruido:8}),pixelWidth:1600,pixelHeight:1200}) // A1 por WhatsApp
E.favCopia=add({pinta:(W,H)=>escena(303,W,H),isFavorite:true})                // favorita igual a A2: tiene que quedar la favorita
const t=now-D*3; for(let k=0;k<4;k++)E["raf"+k]=add({pinta:(W,H)=>escena(9999,W,H,{dx:k*.012,dy:k*.006}),creationDate:t+k*4000})
for(let s=0;s<40;s++)add({pinta:(W,H)=>chat(s+1,W,H),pixelWidth:1170,pixelHeight:2532,mediaSubtypes:["photoScreenshot"],creationDate:now-D*(s*10+1)})
E.nube=add({pinta:(W,H)=>escena(5,W,H),nube:true}); E.compartida=add({pinta:(W,H)=>escena(6,W,H),sourceType:"cloudShared"})
E.recibo=add({pinta:(W,H)=>chat(500,W,H),texto:"Factura B  Total $ 12.500 "+"detalle de compra ".repeat(8)})
for(let s=0;s<3;s++)add({mediaType:"video",duration:60*(s+1),pixelWidth:3840,pixelHeight:2160,pinta:(W,H)=>escena(s+70,W,H)})
// fotos con el original solo en iCloud: en el teléfono queda una copia chica, o nada
if(arreglada){E.copiaNube=add({pinta:(W,H)=>escena(1010,W,H,{ruido:6}),soloChica:true});E.reciboNube=add({pinta:(W,H)=>chat(501,W,H),nube:true,texto:"Factura C  Total $ 9.900 "+"detalle de compra ".repeat(8)});E.colgada=add({pinta:(W,H)=>escena(777,W,H),cuelga:true})}
const conExactas=nueva>="1.2.4"
if(conExactas){const de=(n,seed,p={})=>{const a=lib[n];a.archivo="F"+n;return add({pinta:(W,H)=>escena(seed,W,H),creationDate:a.creationDate,location:a.location,archivo:"F"+n,...p})}
E.exacta=de(3,404);E.otraFecha=de(4,505,{creationDate:now-D*50});E.exactaNube=de(5,606,{originalNube:true})}
const REP=conExactas?7:arreglada?4:3
// ── iOS de mentira ──
const albumes=[];let perm="notDetermined"
globalThis.Photos={authorizationStatus:()=>perm,fetchAssets:async o=>{if(perm==="notDetermined")perm=globalThis.__darPermiso;if(perm==="denied")throw new Error("denied");if(globalThis.__fallas>0){globalThis.__fallas--;throw new Error("Permission denied. Please check if Photos is authorized.")}if(Array.isArray(o))return lib.filter(a=>o.includes(a.localIdentifier));return lib.filter(a=>!o?.mediaType||a.mediaType===o.mediaType).sort((a,b)=>b.creationDate-a.creationDate)},
 fetchAlbums:async()=>albumes,createAlbum:async title=>{const it=[];const al={title,localIdentifier:"L"+albumes.length,it,fetchAssets:async()=>it,addAssets:async x=>{it.push(...x);return true}};albumes.push(al);return al},
 deleteAssets:async as=>{pidioIOS++;if(!respuestaIOS)return false;for(const a of as){borradas.push(a.localIdentifier);lib.splice(lib.indexOf(a),1)}return true}}
const dialogos=[];let resp=[];globalThis.Dialog={alert:async o=>{dialogos.push(["alert",o])},confirm:async o=>{dialogos.push(["confirm",o]);return resp.length?resp.shift():true},prompt:async o=>{dialogos.push(["prompt",o]);return resp.length?resp.shift():o.defaultValue}}
const st={};globalThis.Storage={set:(k,v)=>{st[k]=v;return true},get:k=>st[k]??null};globalThis.Device={screen:{width:390,height:844,scale:3}}
globalThis.Location={reverseGeocode:async o=>[{locality:o.latitude<-40?"San Carlos de Bariloche":"Buenos Aires"}]}
globalThis.Vision={recognizeText:async i=>({text:i._a.texto??"hola",candidates:[]})}
const luz=[];let guarda=0;Object.assign(globalThis.Device,{setWakeLockEnabled:v=>luz.push(v)});globalThis.BackgroundKeeper={keepAlive:async()=>{if(!pro&&nueva>="1.2.5")throw new Error("salió el cartel de PRO");guarda++;return true},stopKeepAlive:async()=>{if(!pro&&nueva>="1.2.5")carteles++;guarda=0}};let carteles=0;const fondoSi=pro||nueva<"1.2.5"
let fase;globalThis.__fase=f=>{fase=f};const conFondo=nueva>="1.2.2",conVisor=nueva>="1.2.3";const visor=[],temporales=new Set;globalThis.QuickLook={previewImage:async i=>{visor.push(["foto",i._a.localIdentifier])},previewURLs:async u=>{assert(temporales.has(u[0]));visor.push(["video",u[0]])}};globalThis.FileManager={remove:async p=>{temporales.delete(p)}};for(const a of lib)a.requestVideoURL=async()=>{const p="/tmp/"+a.localIdentifier+".mov";temporales.add(p);return p}
let fallaOculta=0;const leerTexto=globalThis.Vision.recognizeText;globalThis.Vision.recognizeText=async i=>{if(fallaOculta){fallaOculta--;throw new Error("sin permiso en segundo plano")}return leerTexto(i)}
for(const a of lib)a.requestImageData=async o=>a.cuelga?new Promise(()=>{}):(a.nube||a.soloChica||a.originalNube)&&!o.allowNetworkAccess?null:{data:{s:a.archivo??a.localIdentifier},orientation:1};globalThis.Crypto={sha256:d=>({toHexString:()=>"H"+d.s})}
// Personas y cosas: página oculta de mentira que corre el reconocedor de verdad, sin internet
const conCosas=nueva>="1.3.0",RUTA=new URL("../reconocedor/",import.meta.url).pathname,{default:fs}=await import("node:fs"),{default:vm}=await import("node:vm"),{default:cripto}=await import("node:crypto")
const disco={};let bajadas=[],paginas=0,abiertas=0,romper=0,cortar=0,ultima=null,html=""
class Dato{constructor(b){this.b=b}toRawString(){return this.b.toString("utf8")}toBase64String(){return this.b.toString("base64")}}
if(conCosas){for(const a of lib){const r=a.requestImage;a.requestImage=async o=>{const i=await r(o);if(!i)return i;const g=i.getPixelData;return{...i,getPixelData:()=>{const p=g();const u=p.data.toUint8Array;return{...p,data:{toUint8Array:u,toBase64String:()=>{ultima=a;return Buffer.from(u()).toString("base64")}}}}}}}
const sha0=globalThis.Crypto.sha256;globalThis.Crypto={sha256:d=>d instanceof Dato?{toHexString:()=>cripto.createHash("sha256").update(d.b).digest("hex").toUpperCase()}:sha0(d)}
Object.assign(globalThis.FileManager,{documentsDirectory:"/docs",exists:async p=>p in disco,createDirectory:async p=>{disco[p]=1},readAsData:async p=>disco[p],writeAsData:async(p,d)=>{disco[p]=d},readAsString:async p=>disco[p],writeAsString:async(p,t)=>{disco[p]=t}})
const traer=globalThis.fetch;globalThis.fetch=async(u,o)=>{if(!u.startsWith("https://raw.githubusercontent.com/danieliud/ordenar-galeria/main/reconocedor/"))throw new Error("otra dirección "+u);const n=u.split("/").pop();bajadas.push(n);const b=fs.readFileSync(RUTA+n);if(romper){romper--;b[10]^=1}return{ok:true,status:200,data:async()=>new Dato(b)}}
globalThis.WebViewController=class{constructor(){paginas++;abiertas++;const w={console:{log(){},warn(){},error(){},info(){}},atob,URL,Blob,TextDecoder,TextEncoder,performance,setTimeout:reloj,clearTimeout,queueMicrotask,Response,WebAssembly,fetch:u=>{if(!String(u).startsWith("blob:"))throw new Error("la página pidió internet: "+u);return traer(u)},navigator:{userAgent:"iPhone AppleWebKit",vendor:"Apple Computer, Inc."},document:{},location:{href:"about:blank"}};w.window=w.self=w.globalThis=w;this.w=vm.createContext(w)}
async setSettings(){}async loadHTML(h){html=h;assert(h.includes("default-src 'none'"));const g=[...h.matchAll(/<script>([\s\S]*?)<\/script>/g)];assert.equal(g.length,2);for(const m of g)vm.runInContext(m[1],this.w);return true}
async evaluateJavaScript(j){if(this.muerta)throw new Error("la página se cerró");if(j.includes("mirar(")){if(cortar){cortar--;this.muerta=true;throw new Error("la página se cortó")}const w=this.w;w.__mirar??=w.mirar;const ve=ultima.ve;w.mirar=async(...a)=>{const x=await w.__mirar(...a);return ve?JSON.stringify(ve):x}}/* como en el iPhone: una función común, sin await, que no espera promesas */const x=vm.runInContext(`(function(){${j}\n})()`,this.w);assert(typeof x?.then!=="function","evaluateJavaScript no espera promesas");return x}dispose(){if(!this.fin){this.fin=true;abiertas--}}}
lib.filter(a=>a.mediaType==="image"&&!a.mediaSubtypes.length).slice(6,12).forEach((a,i)=>{a.ve=i<4?[[0,80,i+1],[16,i?70:30,1]]:[[55,60,1]]})}
globalThis.__presented=[];const act=TR.act
globalThis.__darPermiso="denied"
await import("./out.mjs"); let root; await act(async()=>{root=TR.create(globalThis.__presented[0].element)})
const all=n=>root.root.findAll(x=>typeof x.type==="string"&&x.type===n)
const texto=n=>n.findAll(x=>x.type==="Text").map(x=>[].concat(x.props.children).join("")).join(" | ")
const pantalla=()=>all("Text").map(x=>[].concat(x.props.children).join("")).join(" | ")
const espera=(ms=30)=>act(async()=>{await new Promise(r=>setTimeout(r,ms))})
async function boton(t){const b=all("Button").find(x=>x.props.title===t||(!x.props.title&&texto(x).includes(t)));assert(b,"no hay botón: "+t+" en "+pantalla().slice(0,300));assert(!b.props.disabled,"deshabilitado: "+t);await act(async()=>{await b.props.action()});await espera()}
const elegir=async v=>{await act(async()=>all("Picker")[0].props.onChanged(v));await espera()}
const toca=async i=>{const c=all("VStack").filter(x=>x.props.onTapGesture)[i];await act(async()=>c.props.onTapGesture());await espera()}
const marcas=()=>all("Image").filter(x=>x.props.systemName==="checkmark.circle.fill").length
const ok=m=>console.log("✓",m)
await boton("Empezar");assert(pantalla().includes("Falta el permiso"));ok("sin permiso: lo explica")
perm="limited";globalThis.__fallas=99;await boton("Reintentar");await espera(2400);assert(pantalla().includes("Falta el permiso"));ok("error de permiso con acceso limitado: muestra cómo darlo, sin cartel de error")
globalThis.__fallas=2;await boton("Reintentar");await espera(1700);assert(pantalla().includes("Para que vea todas"));ok("si falla y después anda: reintenta sola y avisa del acceso limitado")
perm="authorized";globalThis.__fallas=0;await boton("Actualizar");assert(pantalla().includes("Hacer lugar"));ok("con permiso: abre el inicio → "+pantalla().slice(0,110))
assert(!pantalla().includes("NaN"))
await boton("Capturas viejas");console.log("  ",pantalla().slice(0,130));assert.equal(marcas(),0);ok("capturas: nada marcado de entrada")
assert(all("Button").find(b=>b.props.title==="Borrar lo elegido").props.disabled);ok("borrar está apagado sin elegir")
if(conVisor){await toca(0);assert.equal(visor.length,0);await toca(0);await espera(50);assert.equal(visor.length,1);assert.equal(marcas(),0);await toca(0);await espera(450);await toca(0);assert.equal(visor.length,1);assert.equal(marcas(),0);const lupa=all("Button").filter(b=>b.findAll(x=>x.props?.systemName==="plus.magnifyingglass").length)[1];await act(async()=>{lupa.props.action();lupa.props.action()});await espera(50);assert.equal(visor.length,2);assert.equal(marcas(),0);await espera(450);ok("doble toque y lupa: abren la foto una sola vez y no cambian lo elegido; dos toques lentos no abren")}
await toca(0);await toca(1);assert.equal(marcas(),2);resp=[false];await boton("Borrar lo elegido");assert.equal(pidioIOS,0);assert.equal(borradas.length,0);ok("cancelar en la app: no borra ni llama a iOS")
respuestaIOS=false;await boton("Borrar lo elegido");assert.equal(pidioIOS,1);assert.equal(borradas.length,0);assert.equal(marcas(),2);ok("cancelar en iOS: no borra y conserva lo elegido")
respuestaIOS=true;const antes=lib.length;await boton("Borrar lo elegido");assert.equal(borradas.length,2);assert.equal(lib.length,antes-2);ok("confirmar: borra exactamente las 2 elegidas")
await boton("Elegir las de esta tanda");await boton("Ninguna");assert.equal(marcas(),0);await boton("Volver")
await boton("Repetidas");await elegir("todas");let t0=Date.now();await act(async()=>{all("Button").find(b=>b.props.title==="Empezar a comparar").props.action()});for(let i=0;i<200&&!pantalla().includes("Comparar")&&!all("Button").some(b=>b.props.title==="Comparar de nuevo");i++)await espera(50)
console.log("  ",pantalla().slice(0,330));const nM=marcas();console.log("   marcadas",nM,"ms",Date.now()-t0)
const grupos=all("Button").filter(b=>b.props.title==="Dejar solo una").length;assert.equal(grupos,REP,"grupos repetidas "+grupos);assert.equal(nM,REP);ok("repetidas: encuentra las "+REP+" copias y ninguna captura de chat")
if(conExactas){const cuenta=t=>pantalla().split(t).length-1;assert.equal(cuenta("✓ Exactamente iguales"),1);assert.equal(cuenta("cambia la fecha."),1);assert(cuenta("Falta comprobar si son exactas")>=1);assert(cuenta("no son el mismo archivo")>=2);assert(pantalla().includes("1 grupo es de fotos exactamente iguales (14%"));await act(async()=>{all("Button").find(b=>b.props.title.startsWith("Bajar y comprobar")).props.action()});for(let i=0;i<60&&!all("Button").some(b=>b.props.title==="Comparar de nuevo");i++)await espera(30);assert.equal(cuenta("✓ Exactamente iguales"),2);assert.equal(cuenta("Falta comprobar"),0);ok("repetidas: distingue exactas, mismo archivo con otra fecha y las que solo se ven iguales; las de iCloud, al bajarlas")}
borradas.length=0;await boton("Borrar lo elegido");console.log("   borradas",borradas.join(),"copias",E.copia.localIdentifier,E.chica.localIdentifier,"fav",E.favCopia.localIdentifier);assert(!borradas.includes(E.favCopia.localIdentifier)&&borradas.includes("A2")&&!borradas.includes("A0")&&borradas.includes(E.copia.localIdentifier)&&borradas.includes(E.chica.localIdentifier));ok("deja la favorita y la de mayor tamaño")
await boton("Volver");await boton("Parecidas");assert.equal(all("Button").filter(b=>b.props.title==="Dejar solo una").length,1);assert.equal(marcas(),0);ok("parecidas: junta las 4 tomas, sin marcar nada")
await boton("Dejar solo una");assert.equal(marcas(),3);for(let i=0;i<4;i++){const c=all("ZStack").filter(z=>z.props.alignment==="bottomTrailing")[i];if(!c.findAll(x=>x.props.systemName==="checkmark.circle.fill").length){await toca(i);break}}
dialogos.length=0;resp=[false];await boton("Borrar lo elegido");assert(dialogos[0][1].message.includes("no queda ninguna copia"));ok("avisa si elegís todo el grupo")
await boton("Volver");await boton("Videos pesados");console.log("  ",pantalla().slice(0,200));if(conVisor){visor.length=0;const p=all("Button").filter(b=>b.findAll(x=>x.props?.systemName==="play.fill").length);assert.equal(p.length,3);await act(async()=>p[0].props.action());await espera(50);assert.equal(visor[0][0],"video");assert.equal(temporales.size,0);ok("videos: se ven y la copia temporal se borra")}
await toca(0);assert(pantalla().includes("50%"));await boton("Volver")
await boton("Por fecha");console.log("  ",pantalla().slice(0,160));await act(async()=>all("HStack").filter(x=>x.props.onTapGesture)[0].props.onTapGesture());resp=[];await act(async()=>{await all("Button").find(b=>b.props.title.startsWith("Armar")).props.action()});await espera(80);assert.equal(albumes.length,1);console.log("   álbum:",albumes[0].title,albumes[0].it.length);const n1=albumes[0].it.length
await act(async()=>all("HStack").filter(x=>x.props.onTapGesture)[0].props.onTapGesture());await act(async()=>{await all("Button").find(b=>b.props.title.startsWith("Armar")).props.action()});await espera(80);assert.equal(albumes.length,1);assert.equal(albumes[0].it.length,n1);ok("álbum por fecha: repetirlo no duplica álbum ni fotos");await boton("Volver")
await boton("Por lugar");await espera(80);console.log("  ",pantalla().slice(0,260));assert.equal(all("HStack").filter(x=>x.props.onTapGesture).length,2)
await act(async()=>all("HStack").filter(x=>x.props.onTapGesture)[0].props.onTapGesture());dialogos.length=0;await act(async()=>{await all("Button").find(b=>b.props.title.startsWith("Armar")).props.action()});assert(dialogos[0][1].message.includes("Ponele nombre"));ok("lugares: pide nombre antes de armar")
await act(async()=>{all("Button").find(b=>b.props.title==="Buscar los nombres").props.action()});await espera(2700);assert(pantalla().includes("Bariloche"));await act(async()=>{await all("Button").find(b=>b.props.title.startsWith("Armar")).props.action()});await espera(80);assert.equal(albumes[1].title,"San Carlos de Bariloche");ok("lugares: nombra y arma ("+albumes[1].it.length+" fotos)");await boton("Volver")
await boton("Papeles y comprobantes");await act(async()=>{all("Button").find(b=>b.props.title==="Empezar a leer").props.action()});
if(conFondo){assert.equal(luz.at(-1),true);assert.equal(guarda,fondoSi?1:0);await espera(20);assert(pantalla().includes(fondoSi?"Podés usar otra app":"La pantalla no se apaga sola"),pantalla());fase("background");fallaOculta=1;await espera(500);assert(!all("TextField").length);const quieta=pantalla();await espera(100);assert.equal(pantalla(),quieta);fase("active")}
for(let i=0;i<60&&!all("TextField").length;i++)await espera(50);if(conFondo){assert.equal(luz.at(-1),false);assert.equal(guarda,0);ok("papeles: mantiene la pantalla, sigue de fondo, espera si falla oculta y al terminar suelta todo")}
console.log("  ",pantalla().slice(0,160));assert(pantalla().includes("1 foto con texto"));await act(async()=>all("TextField")[0].props.onChanged("factura"));assert(pantalla().includes("1 foto con texto"));await act(async()=>all("TextField")[0].props.onChanged("zzz"));assert(pantalla().includes("0 fotos con texto"));ok("papeles: lee y busca por palabra");await act(async()=>all("TextField")[0].props.onChanged(""));
if(arreglada){assert(pantalla().includes("Quedaron sin leer 3"),pantalla().slice(0,400));await act(async()=>{all("Button").find(b=>b.props.title.startsWith("Bajar y leer")).props.action()});for(let i=0;i<60&&!all("TextField").length;i++)await espera(50);assert(pantalla().includes("2 fotos con texto"));assert(pantalla().includes("Quedaron sin leer 1"));ok("papeles: baja de iCloud solo si lo pedís, y la que no responde no traba nada")
await espera(400);const con=all("Image").filter(x=>x.props.image).length;assert.equal(con,2);ok("papeles: se ven todas las miniaturas ("+con+" de 2)")}
await boton("Álbum con todas");assert.equal(albumes[2].title,"Papeles y comprobantes");await boton("Volver")
if(conCosas){await boton("Personas y cosas");assert(pantalla().includes("Ya miré 0 de"));romper=1;dialogos.length=0
const correr=async t=>{await act(async()=>{all("Button").find(b=>b.props.title?.startsWith(t)).props.action()});for(let i=0;i<500&&!all("Picker").length;i++)await espera(40)}
await correr("Mirar ");assert(dialogos[0][1].message.includes("incompleto o cambiado"));assert.equal(paginas,0);dialogos.length=0;ok("reconocedor alterado: no lo usa");bajadas=[]
cortar=1;const t1=Date.now();await correr("Mirar ");console.log("  ",pantalla().slice(0,420),Date.now()-t1,"ms");assert.equal(dialogos.length,0);assert.equal(paginas,2);assert.equal(abiertas,0);assert.equal(bajadas.length,5)
assert(pantalla().includes("Personas | 4 fotos"));assert(pantalla().includes("Perros | 3 fotos"));assert(pantalla().includes("Tortas | 2 fotos"));ok("personas y cosas: baja el reconocedor una vez, se recupera si la página se corta y agrupa")
const f=all("Button").find(b=>b.props.title?.startsWith("Bajar de iCloud"));assert(f);await correr("Bajar de iCloud");assert.equal(bajadas.length,5)
const busca=async t=>{await act(async()=>all("TextField")[0].props.onChanged(t))};await busca("perro");assert(pantalla().includes("Perros |")&&!pantalla().includes("Personas |"));await busca("pastel");assert(pantalla().includes("Tortas |"));await busca("gente");assert(pantalla().includes("Personas |"));await busca("unicornio");assert(pantalla().includes("No encontré eso"));await busca("");ok("busca por palabra, con singular y sinónimos")
await boton("Perros");assert(pantalla().includes("3 fotos de las"));await toca(0);assert.equal(marcas(),1);resp=["Perritos"];await boton("Álbum con las elegidas");resp=[];assert.equal(albumes.at(-1).title,"Perritos");assert.equal(albumes.at(-1).it.length,1);await boton("Volver");await boton("Volver")
await boton("Personas y cosas");await espera(50);assert(pantalla().includes("Personas | 4 fotos"));ok("lo visto queda guardado");await boton("Volver")}
await boton("Tus fotos y los permisos");await boton("Volver");await boton("Cerrar");await espera();assert(globalThis.__exited);if(conFondo){assert.equal(fase,null);assert.equal(carteles,0);assert.equal(luz.at(-1),false)};ok("cerrar termina el script")
const errores=dialogos.filter(d=>d[1].title==="Algo falló");assert.equal(errores.length,0);if(nueva)assert(globalThis.__listo,"no avisó que abrió");console.log("TODO OK");process.exit(0)
