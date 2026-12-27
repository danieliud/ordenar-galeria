// Corre el reconocedor de verdad, con los mismos archivos que baja la app. Uso: node reconocedor.mjs foto.rgba ancho alto ...
import fs from "node:fs"; import vm from "node:vm"
const C=new URL("../reconocedor/",import.meta.url).pathname
const w={console:{log(){},warn(){},error(){},info(){}},atob,URL,Blob,TextDecoder,TextEncoder,performance,setTimeout,clearTimeout,queueMicrotask,Response,WebAssembly,fetch:async u=>{if(!String(u).startsWith("blob:"))throw new Error("pidió internet: "+u);return fetch(u)},navigator:{userAgent:"Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)",vendor:"Apple Computer, Inc."},document:{}}
w.window=w;w.self=w;w.globalThis=w;w.location={href:"about:blank"};vm.createContext(w)
vm.runInContext(fs.readFileSync(C+"tf.js","utf8"),w);vm.runInContext(fs.readFileSync(C+"pagina.js","utf8"),w)
for(const n of ["motor.wasm","modelo.json","modelo.bin"]){const b=fs.readFileSync(C+n);for(let i=0;i<b.length;i+=1500000)w.recibir(n,b.subarray(i,i+1500000).toString("base64"))}
console.log("motor:",await w.preparar());const a=process.argv.slice(2)
for(let i=0;i<a.length;i+=3){const t=performance.now();const r=await w.mirar(fs.readFileSync(a[i]).toString("base64"),+a[i+1],+a[i+2]);console.log(a[i].split("/").pop(),(performance.now()-t|0)+" ms",r)}
