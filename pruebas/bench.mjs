import * as L from "./logic.mjs"; import assert from "node:assert"
assert.equal(L.porciento(1,3),"33%");assert.equal(L.porciento(999,1000),"99%");assert.equal(L.porciento(1,1000),"menos del 1%");assert.equal(L.porciento(0,0),"0%");assert.equal(L.miles(1234567),"1.234.567");assert.equal(L.duracion(3661),"1:01:01");assert.equal(L.peso(1500),"1,5 GB")
const N=10000,f=[],h=new Map();for(let i=0;i<N;i++){f.push({id:"x"+i,fecha:1e12+i*3e4,ancho:4032,alto:3024,captura:i%5==0,favorita:false,asset:{location:null}});
 const cap=i%5==0;const c=new Uint8Array(108);for(let k=0;k<108;k++)c[k]=cap?240+Math.random()*4:Math.random()*255;const r=()=>cap?(1<<((Math.random()*3)|0)):(Math.random()*65536)|0;h.set("x"+i,{bits:[r(),r(),r(),r()],color:c,lisa:false})}
let t=Date.now();const a=L.candidatasRepetidas(f,h);console.log("candidatas 10.000 fotos ms",Date.now()-t,"grupos",a.length,"mayor",Math.max(0,...a.map(g=>g.length)));t=Date.now();L.agruparParecidas(f,h,new Set());console.log("parecidas ms",Date.now()-t)
const px=new Uint8Array(72*54*4).fill(120);t=Date.now();for(let i=0;i<500;i++)L.hacerHuella(px,72,54);console.log("huella c/u ms",(Date.now()-t)/500)
