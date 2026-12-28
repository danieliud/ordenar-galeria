// Arma app/X.Y.Z.tsx a partir de fuente/X.Y.Z.tsx: el mismo código sin comentarios, tipos ni espacios.
// Scripting no abrió la 1.7.0, que pesaba 149 KB; la más grande que abrió pesaba 127 KB. Por eso hay un tope.
// Uso: node compactar.mjs 1.7.1
import {transform} from "esbuild";import fs from "node:fs";import cripto from "node:crypto"
const v=process.argv[2],R=new URL("../",import.meta.url).pathname,fuente=fs.readFileSync(R+`fuente/${v}.tsx`,"utf8")
const {code:junto}=await transform(fuente,{loader:"tsx",jsx:"preserve",format:"esm",charset:"utf8",target:"es2020",minify:true,lineLimit:400})
// La importación y la exportación quedan escritas como siempre, por si Scripting las busca en el texto.
const lista=x=>x.replace(/\s+/g," ").trim().split(",").map(y=>y.trim()).join(", ")
const code=junto.replace(/^import\s*\{([^}]*)\}\s*from\s*"scripting";?\s*/,(_,x)=>`import { ${lista(x)} } from "scripting"\n`).replace(/export\s*\{([^}]*)\};?\s*$/,(_,x)=>`\nexport { ${lista(x)} }\n`)
const t=`// ORDENAR MI GALERÍA · versión ${v}\n// Versión compacta. El código para leer está en github.com/danieliud/ordenar-galeria, en fuente/${v}.tsx\n${code}`
if(!t.includes(`"${v}"`)||!/export\s*\{[^}]*as abrir[^}]*\}/.test(t))throw new Error("falta VERSION o abrir")
if(Buffer.byteLength(t)>120000)throw new Error("pesa demasiado para Scripting: "+Buffer.byteLength(t))
fs.writeFileSync(R+`app/${v}.tsx`,t);console.log(v,Buffer.byteLength(t),cripto.createHash("sha256").update(t).digest("hex"))
