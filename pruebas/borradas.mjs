// Lo que borraste: anota solo lo que iOS borró, con datos inventados. Después se guarda, se copia y se vacía.
export async function borradas(x){const {assert,act,lib,add,escena,all,pantalla,espera,boton,toca,ok,borradas,dialogos,disco}=x
const RUTA="/docs/ordenar-galeria/borradas-1.json",leer=()=>JSON.parse(disco[RUTA]),t=new Date(2026,2,4,9,8,7,250).getTime()
lib.length=0;let pedidos=[],sinRed=0
const captura=(k,p={})=>add({pinta:(W,H)=>escena(k,W,H),pixelWidth:1170,pixelHeight:2532,mediaSubtypes:["photoScreenshot"],creationDate:t+k*1000,...p})
const live=(a,archivos)=>{a.mediaSubtypes=[...a.mediaSubtypes,"photoLive"];a.requestLivePhoto=async o=>{pedidos.push(a.localIdentifier);if(o.allowNetworkAccess)sinRed++;if(archivos==="cuelga")return new Promise(()=>{});if(!archivos)return null;if(archivos==="falla")throw new Error("no está");return{getAssetResources:async()=>archivos.map(originalFilename=>({originalFilename}))}}}
const C=[1,2,3,4,5,6].map(k=>captura(k));live(C[0],["IMG_0001.MOV","IMG_0001.HEIC"]);live(C[1],["FullSizeRender.jpg","IMG,0002.JPG"]);live(C[2],null);live(C[3],"falla");live(C[4],"cuelga")
add({mediaType:"video",duration:61.4,pixelWidth:1920,pixelHeight:1080,creationDate:null,pinta:(W,H)=>escena(9,W,H)})
lib.forEach(x.envolver);for(const a of lib)a.requestImageData=async()=>({data:{s:a.localIdentifier,size:2100000},orientation:1})
const exportados=[];let salida=["/Drive/x.csv"],copiado=null;globalThis.DocumentPicker={exportFiles:async o=>{exportados.push(...o.files.map(f=>({nombre:f.name,texto:f.data.toRawString()})));return salida}};globalThis.Pasteboard={setString:async s=>{copiado=s}}
x.permitir();x.iOS(true);await boton("Empezar");await espera(50);assert(pantalla().includes("Lo que borraste"))
await boton("Lo que borraste");assert(pantalla().includes("0 anotadas"));assert(!all("Button").some(b=>/Drive|Vaciar/.test(b.props.title??"")));ok("lista vacía: lo explica y no ofrece guardar nada");await boton("Volver")
await boton("Capturas viejas");await boton("Elegir las de esta tanda");await espera(400)
x.responder([false]);await boton("Borrar lo elegido");assert(!(RUTA in disco));assert.equal(pedidos.length,0)
x.iOS(false);await boton("Borrar lo elegido");assert(!(RUTA in disco));assert.equal(borradas.length,0);ok("si cancelás en la app o en el iPhone, no anota nada")
x.iOS(true);dialogos.length=0;await boton("Borrar lo elegido");await espera(300);assert.equal(borradas.length,6);let l=leer();assert.equal(l.fotos.length,6);assert.equal(sinRed,0)
const de=a=>l.fotos.find(b=>b.id===a.localIdentifier);assert.equal(de(C[0]).nombre,"IMG_0001.HEIC");assert.equal(de(C[1]).nombre,"IMG,0002.JPG");for(const k of [2,3,4,5])assert.equal(de(C[k]).nombre,"")
assert.deepEqual([de(C[5]).fecha,de(C[5]).ancho,de(C[5]).alto,de(C[5]).megas,de(C[5]).exacto,de(C[5]).tipo],[t+6000,1170,2532,2.1,true,"captura"]);assert.equal(de(C[0]).exacto,false)
assert(dialogos.at(-1)[1].message.includes("quedaron anotadas"));ok("anota las 6 borradas con fecha, medida y peso, y el nombre cuando se puede; una que no contesta no frena el borrado")
await boton("Volver");assert(pantalla().includes("6 anotadas"))
await boton("Videos pesados");await toca(0);await boton("Borrar lo elegido");l=leer();assert.equal(l.fotos.length,7);assert.deepEqual([l.fotos[6].tipo,l.fotos[6].fecha,l.fotos[6].segundos],["video",0,61]);ok("suma los videos, también si no tienen fecha");await boton("Volver")
await boton("Lo que borraste");assert(pantalla().includes("7 sin guardar todavía (100%)"));assert(pantalla().includes("4/3/2026 a las 09:08:13"));assert(pantalla().includes("Sin fecha"))
salida=[];await boton("Guardar la lista en Drive");assert(pantalla().includes("7 sin guardar"));salida=["/Drive/x.csv"];await boton("Guardar la lista en Drive");assert(pantalla().includes("0 sin guardar todavía (0%)"))
const {nombre,texto}=exportados.at(-1),f=texto.trim().split("\n");assert.match(nombre,/^Borradas del iPhone \d{4}-\d\d-\d\d \d\d\.\d\d\.csv$/);assert.equal(f.length,8);assert.equal(f[0],"tipo,archivo,fecha,hora,fecha_utc,ancho,alto,segundos,mb,peso,borrada_el")
assert(f[1].startsWith("video,,,,,1920,1080,61,"));assert(f[2].startsWith("captura,IMG_0001.HEIC,2026-03-04,09:08:08,"+new Date(t+1000).toISOString()+",1170,2532,,4.6,aproximado,"));assert(f[3].includes('"IMG,0002.JPG"'));assert(f.slice(1).every(r=>r.replace(/"[^"]*"/g,"").split(",").length===11));console.log("   "+f[2]);ok("guardar: si cancelás sigue pendiente; si no, sale una tabla completa")
await boton("Copiar la lista");assert.equal(copiado,texto);ok("copiar: la misma tabla")
lib.push(C[5]);await boton("Guardar la lista en Drive");assert.equal(exportados.at(-1).texto.trim().split("\n").length,7);assert(!leer().fotos.some(b=>b.id===C[5].localIdentifier));ok("una foto recuperada sale de la lista");await boton("Volver")
await boton("Actualizar");await espera(50);await boton("Capturas viejas");await toca(0);await boton("Borrar lo elegido");assert.equal(leer().fotos.length,7);await boton("Volver");await boton("Lo que borraste");assert(pantalla().includes("1 sin guardar todavía (14%)"));ok("avisa cuántas faltan guardar")
x.responder([false]);await boton("Vaciar la lista");assert.equal(leer().fotos.length,7);x.responder([true]);await boton("Vaciar la lista");assert.equal(leer().fotos.length,0);assert(pantalla().includes("0 anotadas"));ok("vaciar: pregunta antes");await boton("Volver")
// Si no se puede escribir, las fotos se borran igual y lo dice.
const n=captura(20);x.envolver(n);n.requestImageData=C[5].requestImageData;await boton("Actualizar");await espera(50);const w=FileManager.writeAsString;FileManager.writeAsString=async(p,s)=>{if(p===RUTA)throw new Error("sin lugar");return w(p,s)}
const error=console.error;console.error=()=>{};dialogos.length=0;await boton("Capturas viejas");await toca(0);await boton("Borrar lo elegido");assert.equal(borradas.at(-1),n.localIdentifier);assert(dialogos.at(-1)[1].message.includes("No pude anotarla"));FileManager.writeAsString=w;console.error=error;ok("si no puede anotar, lo avisa y el borrado sigue")
assert.equal(dialogos.filter(d=>d[1].title==="Algo falló").length,0)
}
