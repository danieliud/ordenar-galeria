// Prueba el reconocedor de una versión de la app en WebKit de verdad, el motor de Safari.
// Uso: node prueba.mjs 1.3.1 foto.rgba ancho alto ...   Necesita Python 3 con WebKit2GTK 4.1, y xvfb.
import {spawn} from "node:child_process";import fs from "node:fs";import {createRequire} from "node:module";import {execSync} from "node:child_process";import readline from "node:readline"
const ver=process.argv[2],ts=createRequire("/")(execSync("npm root -g").toString().trim()+"/typescript"),R=new URL("../../",import.meta.url).pathname
let src=ts.transpileModule(fs.readFileSync(R+"app/"+ver+".tsx","utf8")+"\nexport const __t={abrirReconocedor}",{compilerOptions:{jsx:4,module:99,target:9},fileName:"a.tsx"}).outputText
src=src.replace(/import \{[^}]*\} from "scripting";?/,"const useState=0,AppEvents={},Script={};").replace(/import .* from "react\/jsx-runtime";?/,"const _jsx=0,_jsxs=0;")
const SALIDA=fs.mkdtempSync("/tmp/webkit-")+"/app.mjs";fs.writeFileSync(SALIDA,src)
globalThis.WebViewController=class{constructor(){this.p=spawn("xvfb-run",["-a",process.env.PYTHON??"python3","-u","-I",import.meta.dirname+"/pagina.py"],{stdio:["pipe","pipe","ignore"],env:{...process.env,WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS:"1",WEBKIT_DISABLE_COMPOSITING_MODE:"1",LIBGL_ALWAYS_SOFTWARE:"1"}});this.e=new Map;this.k=0;readline.createInterface({input:this.p.stdout}).on("line",l=>{const m=JSON.parse(l),x=this.e.get(m.n);this.e.delete(m.n);m.e?x[1](new Error(m.e)):x[0](m.v)})}
 q(q,t){return new Promise((a,b)=>{const n=++this.k;this.e.set(n,[a,b]);this.p.stdin.write(JSON.stringify({n,q,t})+"\n")})}
 async setSettings(){} loadHTML(h){return this.q("html",h)} evaluateJavaScript(j){return this.q("js",j)} dispose(){this.p.stdin.end();setTimeout(()=>this.p.kill(),300)}}
const D=b=>({toRawString:()=>b.toString("utf8"),toBase64String:()=>b.toString("base64")})
const {__t}=await import(SALIDA);const arch={};for(const n of ["tf.js","pagina.js","motor.wasm","modelo.json","modelo.bin"])arch[n]=D(fs.readFileSync(R+"reconocedor/"+n))
let t=Date.now(),mal=0;const a=process.argv.slice(3)
try{const r=await __t.abrirReconocedor(arch);console.log("preparado en",Date.now()-t,"ms")
 for(let i=0;i<a.length;i+=3){t=Date.now();const v=await r.mirar({getPixelData:()=>({data:D(fs.readFileSync(a[i])),width:+a[i+1],height:+a[i+2]})});console.log(a[i].split("/").pop(),Date.now()-t,"ms",JSON.stringify(v))}
 r.cerrar()}catch(e){mal=1;console.log("ERROR:",e.message)}
setTimeout(()=>process.exit(mal),500)
