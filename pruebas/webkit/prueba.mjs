// Prueba los reconocedores de una versión de la app (1.4.0 o más nueva) en WebKit de verdad, el motor de Safari.
// Uso: node prueba.mjs 1.4.0 cosas|caras|tomas foto.rgba ancho alto ...   Necesita Python 3 con WebKit2GTK 4.1, y xvfb.
import {spawn,execSync} from "node:child_process";import fs from "node:fs";import {createRequire} from "node:module";import readline from "node:readline"
const R=new URL("../../",import.meta.url).pathname,ts=createRequire("/")(execSync("npm root -g").toString().trim()+"/typescript"),S=fs.mkdtempSync("/tmp/webkit-")+"/app.mjs"
let src=ts.transpileModule(fs.readFileSync(R+(fs.existsSync(R+"fuente/"+process.argv[2]+".tsx")?"fuente/":"app/")+process.argv[2]+".tsx","utf8")+"\nexport const __t={abrirCosas,abrirCaras"+(process.argv[3]==="tomas"?",abrirTomas":"")+"}",{compilerOptions:{jsx:4,module:99,target:9},fileName:"a.tsx"}).outputText.replace(/import \{[^}]*\} from "scripting";?/,"const useState=0,AppEvents={},Script={};").replace(/import .* from "react\/jsx-runtime";?/,"const _jsx=0,_jsxs=0;")
fs.writeFileSync(S,src);const D=b=>({b,toRawString:()=>b.toString("utf8"),toBase64String:()=>b.toString("base64")})
globalThis.Data={fromRawString:s=>D(Buffer.from(s))};globalThis.Crypto={sha256:d=>({toHexString:()=>execSync("sha256sum",{input:d.b}).toString().slice(0,64)})};globalThis.FileManager={documentsDirectory:"/x",exists:async p=>true,readAsData:async p=>D(fs.readFileSync(R+"reconocedor/"+p.split("/").pop()))}
globalThis.WebViewController=class{constructor(){this.p=spawn("xvfb-run",["-a",process.env.PYTHON??"python3","-u","-I",import.meta.dirname+"/pagina.py"],{stdio:["pipe","pipe","ignore"],env:{...process.env,WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS:"1",WEBKIT_DISABLE_COMPOSITING_MODE:"1",LIBGL_ALWAYS_SOFTWARE:"1"}});this.e=new Map;this.k=0;readline.createInterface({input:this.p.stdout}).on("line",l=>{const m=JSON.parse(l),x=this.e.get(m.n);this.e.delete(m.n);m.e?x[1](new Error(m.e)):x[0](m.v)})}
 q(q,t){return new Promise((a,b)=>{const n=++this.k;this.e.set(n,[a,b]);this.p.stdin.write(JSON.stringify({n,q,t})+"\n")})} async setSettings(){} loadHTML(h){return this.q("html",h)} evaluateJavaScript(j){return this.q("js",j)} dispose(){this.p.stdin.end();setTimeout(()=>this.p.kill(),300)}}
const {__t}=await import(S),caras=process.argv[3]==="caras",tomas=process.argv[3]==="tomas",a=process.argv.slice(4);let mal=0
try{let t=Date.now();const r=await (tomas?__t.abrirTomas:caras?__t.abrirCaras:__t.abrirCosas)(()=>{}),todas=[];console.log("preparado en",Date.now()-t,"ms")
 for(let i=0;i<a.length;i+=3){t=Date.now();const v=await r.mirar({getPixelData:()=>({data:D(fs.readFileSync(a[i])),width:+a[i+1],height:+a[i+2]})});if(caras)todas.push(...v);if(tomas)v.c.forEach(c=>{todas.push([i,c[5]]);c[5]=""});console.log(a[i].split("/").pop(),Date.now()-t,"ms",caras?v.length+" caras":JSON.stringify(v))}
 if(caras&&todas.length){await r.agrupar(todas);console.log("grupos:",todas.map(c=>c[6]).join(" "))}
 if(tomas)console.log("personas:",(await r.personas(todas)).join(" "))
 r.cerrar()}catch(e){mal=1;console.log("ERROR:",e.message)}
setTimeout(()=>process.exit(mal),500)
