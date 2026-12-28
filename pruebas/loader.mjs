import {transformSync} from "esbuild"; import fs from "node:fs"; import crypto from "node:crypto"; import assert from "node:assert"; import React from "react"; import TR from "react-test-renderer"
globalThis.IS_REACT_ACT_ENVIRONMENT=true
const dir="/tmp/galeria-prueba"; fs.mkdirSync(dir,{recursive:true})
const ARRANQUE=process.argv[2]==="2"?"arranque/2.tsx":"index.tsx",dos=ARRANQUE!=="index.tsx";const AQUI=new URL(".",import.meta.url).pathname;const R=AQUI+"../"; const sha=t=>crypto.createHash("sha256").update(t).digest("hex")
let st={},red="ok",sitio={},dial=[],resp=[],cargas=[],salio=0,k=0
const reinstalar=()=>{for(const f of ["app_a.tsx","app_b.tsx"])fs.copyFileSync(R+f,dir+"/"+f)}
globalThis.Data={fromRawString:s=>({s})};globalThis.Crypto={sha256:d=>({toHexString:()=>sha(d.s).toUpperCase()})}
globalThis.FileManager={readDirectory:async p=>fs.readdirSync(p),remove:async p=>fs.rmSync(p),exists:async p=>fs.existsSync(p),readAsString:async p=>fs.readFileSync(p,"utf8"),writeAsString:async(p,c)=>fs.writeFileSync(p,c)}
globalThis.Storage={get:x=>x in st?JSON.parse(st[x]):null,set:(x,v)=>{st[x]=JSON.stringify(v);return true},remove:x=>{delete st[x]}}
globalThis.Dialog={alert:async o=>{dial.push(["alert",o])},confirm:async o=>{dial.push(["confirm",o]);return resp.length?resp.shift():false}}
const pedidos=[];globalThis.fetch=async u=>{pedidos.push(u);if(red!=="ok")throw new TypeError("sin conexión");const p=u.replace("https://raw.githubusercontent.com/danieliud/ordenar-galeria/main/","");const t=sitio[p];return{ok:t!=null,status:t!=null?200:404,text:async()=>t,json:async()=>JSON.parse(t)}}
globalThis.Photos={authorizationStatus:()=>"authorized",fetchAssets:async()=>[]};globalThis.Device={screen:{width:390,height:844}}
let recuerda=false,sinCopias=false;const memoria={}
globalThis.__load=async c=>{cargas.push(c);if(sinCopias&&c.length>1)throw new Error("no existe el módulo");if(recuerda&&memoria[c])return memoria[c];return memoria[c]=await traerModulo(c)}
const traerModulo=async c=>{const f=`${dir}/m${k++}.mjs`;fs.writeFileSync(f,transformSync(fs.readFileSync(`${dir}/app_${c}.tsx`,"utf8"),{loader:"tsx",jsx:"automatic",format:"esm"}).code.replace('"scripting"',`"${AQUI}mock2.mjs"`).replace('"react/jsx-runtime"',`"${AQUI}node_modules/react/jsx-runtime.js"`));return import(f)}
fs.writeFileSync("mock2.mjs",fs.readFileSync("mock.mjs","utf8").replace("export const Script={hasFullAccess:()=>!!globalThis.__pro,",`export const Script={directory:"${dir}",`).replace("globalThis.__exited=true","globalThis.__salir()"))
globalThis.__presented=[]
let fin;globalThis.__salir=()=>{salio++;fin?.()}
const idx=transformSync(fs.readFileSync(R+ARRANQUE,"utf8"),{loader:"tsx",format:"esm"}).code.replace('"scripting"',`"${AQUI}mock2.mjs"`).replace(/import\("\.\/app_(\w)"\)/g,'__load("$1")').replace('import("./"+nombre)','__load(nombre.slice(4))').replace('import("./" + nombre)','__load(nombre.slice(4))')
// abre; si la app llega a mostrarse la monta y devuelve la pantalla
async function abrir({colgar=false}={}){dial=[];cargas=[];globalThis.__presented.length=0;const f=`${dir}/i${k++}.mjs`;fs.writeFileSync(f,idx);const p=new Promise(r=>fin=r);import(f);for(let i=0;i<60&&!globalThis.__presented.length;i++){await new Promise(r=>setTimeout(r,20));if(colgar&&cargas.length)break}
 if(colgar)return null;let root=null;if(globalThis.__presented.length){await TR.act(async()=>{root=TR.create(globalThis.__presented.at(-1).element)});await TR.act(async()=>{const b=root.root.findAll(x=>x.type==="Button"&&x.props.title==="Empezar")[0];if(b)await b.props.action()});await TR.act(async()=>new Promise(r=>setTimeout(r,30)))}
 return{root,txt:root?root.root.findAll(x=>x.type==="Text").map(x=>[].concat(x.props.children).join("")).join(" | "):"",async toca(t){const b=root.root.findAll(x=>x.type==="Button"&&(x.props.title===t||x.findAll(y=>y.type==="Text"&&String(y.props.children).includes(t)).length))[0];assert(b,"falta "+t);await TR.act(async()=>{await b.props.action()});await TR.act(async()=>new Promise(r=>setTimeout(r,60)))},async cerrar(){globalThis.__close?.();await p}}}
const base=fs.readFileSync(R+"app/1.2.0.tsx","utf8")
const pub=(v,texto,extra={})=>{sitio["app/"+v+".tsx"]=texto;sitio["version.json"]=JSON.stringify({formato:1,version:v,fecha:"2026-12-28",archivo:"app/"+v+".tsx",sha256:sha(texto),bytes:Buffer.byteLength(texto),cambios:["Cambio de prueba"],...extra})}
const ver=v=>base.replace("ORDENAR MI GALERÍA · versión 1.2.0","ORDENAR MI GALERÍA · versión "+v)
const ok=m=>console.log("✓",m); let p
const real=fs.readFileSync(R+"version.json","utf8");const nueva=JSON.parse(real),codigo=fs.readFileSync(R+nueva.archivo,"utf8");assert.equal(nueva.sha256,sha(codigo));assert.equal(nueva.bytes,Buffer.byteLength(codigo));assert(codigo.slice(0,200).includes("versión "+nueva.version));assert.equal(fs.readFileSync(R+"app_a.tsx","utf8"),base);ok("la ficha preparada coincide con el código")
reinstalar();red="no";p=await abrir();assert(p.txt.includes("Tenés la 1.2.0"));assert.equal(dial.length,0);assert(!("abriendo" in st));await p.cerrar();ok("sin internet: abre sola la que hay, sin carteles")
red="ok";pub("1.2.0",base);p=await abrir();assert.equal(dial.length,0);await p.toca("Buscar versión nueva");assert(dial[0][1].message.includes("última versión"));await p.cerrar();ok("misma versión: no molesta; a mano dice que está al día")
pub("1.2.1",ver("1.2.1"));resp=[false];p=await abrir();assert(dial[0][1].message.includes("Cambio de prueba"));assert(p.txt.includes("Tenés la 1.2.0"));assert(fs.readFileSync(dir+"/app_b.tsx","utf8").length<100);await p.cerrar();p=await abrir();assert.equal(dial.length,0);await p.cerrar();ok("Ahora no: no baja nada y no insiste ese día")
delete st.pausa;sitio["app/1.2.1.tsx"]=ver("1.2.1")+"//x";resp=[true];p=await abrir();assert(dial[1][1].message.includes("incompleta"));assert(p.txt.includes("Tenés la 1.2.0"));await p.cerrar();ok("descarga alterada: no la instala y sigue la actual")
pub("1.2.1",ver("1.2.1"));resp=[true];p=await abrir();assert(p.txt.includes("Tenés la 1.2.1")&&p.txt.includes("Volver a la 1.2.0"));assert.deepEqual(cargas,dos?[sha(ver("1.2.1")).slice(0,16)]:["b"]);await p.cerrar();ok("aceptar: baja, abre la nueva y guarda la anterior")
resp=[true];await p.toca("Volver a la 1.2.0");await p.cerrar();p=await abrir();assert(p.txt.includes("Tenés la 1.2.0"));assert.equal(dial.length,0);await p.cerrar();ok("volver atrás: abre la anterior y no vuelve a ofrecer la descartada")
pub("1.2.2","throw new Error('rota')\n"+"//".repeat(600)+"\nexport {}");resp=[true];p=await abrir();assert(dial.some(d=>d[1].title==="La versión 1.2.2 no abrió"));assert(p.txt.includes("Tenés la 1.2.0"));await p.cerrar();p=await abrir();assert(p.txt.includes("Tenés la 1.2.0"));assert.equal(dial.length,0);await p.cerrar();ok("versión nueva rota: vuelve sola a la anterior")
pub("1.2.3","export async function abrir(){return new Promise(()=>{})}\n"+"//".repeat(600));resp=[true];await abrir({colgar:true});resp=[true];p=await abrir();assert(dial[0][1].title.includes("no terminó de abrir"));assert(p.txt.includes("Tenés la 1.2.0"));await p.cerrar();ok("versión que se cuelga: la próxima vez ofrece volver")
for(const [n,x] of [["ruta rara",{archivo:"../otra.tsx"}],["otro sitio",{archivo:"https://x.com/a.tsx"}],["huella rara",{sha256:"zz"}]]){pub("1.3.0",ver("1.3.0"),x);pedidos.length=0;p=await abrir();assert.equal(dial.length,0,n);assert.equal(pedidos.length,1);await p.cerrar()}
pub("1.0.0",ver("1.0.0"));p=await abrir();assert.equal(dial.length,0);await p.cerrar();ok("fichas inválidas o más viejas: las ignora")
delete st.pausa;delete st.salteada;assert(!p.txt.includes("Volver a la 1.2.3"));
pub("1.2.4",ver("1.2.4"));resp=[true];p=await abrir();assert(p.txt.includes("Tenés la 1.2.4"));await p.cerrar();red="no"
fs.writeFileSync(dir+"/app_"+JSON.parse(st.activo)+".tsx","roto");p=await abrir();assert(p.txt.includes("Tenés la 1.2.0"));await p.cerrar();ok("archivo dañado: abre la anterior")
fs.writeFileSync(dir+"/app_a.tsx","roto");fs.writeFileSync(dir+"/app_b.tsx","roto");p=abrir();await new Promise(r=>setTimeout(r,300));assert(dial[0][1].message.includes("Instalala de nuevo"));await p;ok("los dos dañados: avisa, no abre nada raro")
reinstalar();p=await abrir();assert(p.txt.includes("Tenés la 1.2.0"));await p.cerrar();ok("reinstalada encima: se recupera")
st={};reinstalar();red="ok";sitio={"version.json":real,[nueva.archivo]:codigo};resp=[true];p=await abrir();assert(p.txt.includes("Tenés la "+nueva.version)&&p.txt.includes("Volver a la 1.2.0"));await p.cerrar();p=await abrir();assert.equal(dial.length,0);await p.cerrar();ok("de la 1.2.0 a la "+nueva.version+" publicada: la ofrece, la instala y abre")
// Scripting recuerda el código de un archivo aunque se reescriba: así quedó la pantalla vieja con el número nuevo
const otra=(v,extra="")=>codigo.replaceAll(nueva.version,v)+extra,opciones=()=>p.root.root.findAll(x=>x.type==="Text").map(x=>[].concat(x.props.children).join("")).join(" | ")
for(const f of fs.readdirSync(dir))if(/^app_[0-9a-f]{16}\.tsx$/.test(f))fs.rmSync(dir+"/"+f)
const poner=()=>{st={};reinstalar();fs.copyFileSync(R+ARRANQUE,dir+"/index.tsx");for(const x in memoria)delete memoria[x];recuerda=true}
const vieja=fs.readFileSync(R+"app/1.3.0.tsx","utf8")
async function hasta(v,texto){pub(v,texto);sitio["arranque/2.tsx"]=fs.readFileSync(R+"arranque/2.tsx","utf8");delete st.pausa;resp=[true];p=await abrir();return p}
poner();red="no";p=await abrir();await p.cerrar();red="ok";await hasta("1.2.5",fs.readFileSync(R+"app/1.2.5.tsx","utf8"));await p.cerrar();await hasta("1.3.0",vieja)
if(!dos){assert(p.txt.includes("Tenés la 1.3.0")&&!p.txt.includes("Personas y cosas"));await p.cerrar();ok("arranque viejo: se reproduce la falla, dice 1.3.0 y muestra la pantalla vieja")
 for(const x in memoria)delete memoria[x];sitio["arranque/2.tsx"]="";await hasta(nueva.version,codigo);const antes=fs.readFileSync(R+"index.tsx","utf8");assert(p.txt.includes("Personas y cosas"));await new Promise(r=>setTimeout(r,80));
 assert.equal(fs.readFileSync(dir+"/index.tsx","utf8"),fs.readFileSync(R+"arranque/2.tsx","utf8"));assert(!fs.existsSync(dir+"/prueba_arranque.tsx"));await p.cerrar();ok("la "+nueva.version+" cambia el arranque viejo por el nuevo")
 fs.writeFileSync(dir+"/index.tsx",antes);sitio["arranque/2.tsx"]="otra cosa";p=await abrir();await new Promise(r=>setTimeout(r,80));assert.equal(fs.readFileSync(dir+"/index.tsx","utf8"),antes);await p.cerrar();ok("arranque alterado: no lo instala")
}else{assert(p.txt.includes("Tenés la 1.3.0")&&p.txt.includes("Personas y cosas"));await p.cerrar()
 for(const v of ["1.3.1","1.3.2","1.3.3"]){await hasta(v,otra(v));assert(p.txt.includes("Tenés la "+v),v);assert.equal(dial.length,1);await p.cerrar();p=await abrir();assert(p.txt.includes("Tenés la "+v));await p.cerrar()}
 assert.equal(fs.readdirSync(dir).filter(f=>/^app_[0-9a-f]{16}\.tsx$/.test(f)).length,2);ok("arranque nuevo: varias actualizaciones seguidas muestran siempre el código nuevo y deja solo dos copias")
 p=await abrir();resp=[true];await p.toca("Volver a la 1.3.2");await p.cerrar();p=await abrir();assert(p.txt.includes("Tenés la 1.3.2"));await p.cerrar();ok("volver atrás también abre el código que corresponde")
 delete st.salteada;sinCopias=true;for(const x in memoria)delete memoria[x];p=await abrir();await p.cerrar();dial=[];await hasta("1.3.4",otra("1.3.4"));await p.cerrar();await hasta("1.3.5",otra("1.3.5"));
 assert(dial.some(d=>d[1].title==="Falta un paso para usar la 1.3.5"));assert(!p.txt.includes("Tenés la 1.3.5"));await p.cerrar();for(const x in memoria)delete memoria[x];p=await abrir();assert.equal(dial.length,0);assert(p.txt.includes("Tenés la 1.3.5"));await p.cerrar();ok("si las copias no andan: avisa que falta cerrar Scripting y no dice un número falso")}
console.log("TODO OK");process.exit(0)
