// Grupos grandes de tomas: dejar una, no perder el lugar al marcar, elegir la mejor y separar paisajes.
export async function tomas(x){const {nueva,assert,act,lib,add,escena,all,texto,pantalla,espera,boton,ok,borradas,dialogos,disco,rnd}=x
lib.length=0;const t=Date.now()-3*864e5,z=rnd(5),v=()=>Array.from({length:128},()=>(z()-.5)*.16),A=v(),B=v(),C=v()
const cara=(m,xx,{risa=95,ojos=34,foco=60,borde=false}={})=>[borde?0:xx,200,150,200,95,Buffer.from(Int8Array.from(m,n=>Math.round((n+(z()-.5)*.02)*200)).buffer).toString("base64"),risa,ojos,foco]
const buena=()=>({t:[70,200,0,50],c:[cara(A,100),cara(B,400),cara(C,700)]}),G=[],P=[]
// 18 tomas de tres personas. La 7 es la única en la que salen bien las tres.
for(let k=0;k<18;k++)G.push(add({pinta:(W,H)=>escena(9999,W,H,{dx:(k%5)*.012,dy:(k%4)*.008}),creationDate:t+k*4000,toma:buena()}))
G.forEach((f,k)=>{const c=f.toma.c;if(k===7)return;if(k===0)f.toma.t[0]=30;else if(k===1)f.toma.t[1]=20;else if(k===2)f.toma.t[2]=60;else if(k===3)c.splice(1,1);else if(k===4)c[0]=cara(A,0,{borde:true});else if(k%3===0)c[0]=cara(A,100,{ojos:12});else if(k%3===1)c[1]=cara(B,400,{ojos:10});else c[2]=cara(C,700,{risa:3})})
G[9].isFavorite=true;G[9].toma=buena()
const chica=add({pinta:(W,H)=>escena(9999,W,H,{ruido:6}),pixelWidth:1600,pixelHeight:1200,creationDate:t-9*864e5})  // la primera toma, por WhatsApp
for(let k=0;k<5;k++)P.push(add({pinta:(W,H)=>escena(4242,W,H,{dx:k*.012,dy:k*.006}),creationDate:t-5*864e5+k*5000}))
for(let s=1;s<=12;s++)add({pinta:(W,H)=>escena(s*101,W,H),creationDate:t-(20+s)*864e5})
lib.forEach(x.envolver);x.permitir();x.iOS(true);await boton("Empezar");await espera(50)
const id=f=>f.localIdentifier,todosBotones=()=>all("Button"),b=n=>todosBotones().filter(k=>k.props.title===n),termina=async(que)=>{for(let i=0;i<400&&!que();i++)await espera(30)}
const celdas=()=>all("VStack").filter(k=>k.props.onTapGesture),elegidas=()=>/Elegiste ([\d.]+) de ([\d.]+)/.exec(pantalla())?.slice(1).map(Number)??[0,0]
const comparar=async()=>{await act(async()=>{b("Empezar a comparar")[0].props.action()});await termina(()=>b("Comparar de nuevo").length)}
await boton("Parecidas");await comparar();console.log("  ",pantalla().slice(0,260))
assert.equal(b("Dejar solo una").length,3);assert.deepEqual(elegidas(),[1,24]);ok("una foto que está en dos grupos se cuenta una sola vez (24 fotos, 1 elegida)")
let antes=all("ScrollView")[0].props;const sv=()=>all("ScrollView")[0].props===antes;await espera(300);await act(async()=>{await b("Dejar solo una")[1].props.action()});await espera()
assert.deepEqual(elegidas(),[18,24]);assert(pantalla().includes("Se borran 17 de 18 (94%) y queda 1"));ok("dejar solo una: en un grupo de 18 elige 17 y deja 1")
await act(async()=>celdas()[5].props.onTapGesture());await espera(450);await act(async()=>celdas()[5].props.onTapGesture());await espera(450)
assert.strictEqual(all("ScrollView")[0].props,antes);ok("al marcar no se redibuja la lista, así la pantalla no se mueve")
await act(async()=>{await b("Dejar todas")[1].props.action()});assert.deepEqual(elegidas(),[1,24]);assert(pantalla().includes("Quedan todas"))
await act(async()=>{todosBotones().find(k=>k.props.title==="Buscar la mejor de cada grupo").props.action()});await espera(60);assert(pantalla().includes("Preparando")||pantalla().includes("Mirando"));await termina(()=>b("Comparar de nuevo").length);await espera(60)
assert.equal(dialogos.length,0,JSON.stringify(dialogos));assert.equal(x.abiertas(),0);assert(x.bajadas().includes("caras-ojos.bin")&&!x.bajadas().includes("pagina-caras.js"));assert(!b("Buscar la mejor de cada grupo").length)
const p=pantalla();for(const q of ["borrosa","muy oscura","quemada","1 con ojos cerrados","1 no se ve bien","1 cortado","sonríen 3 de 3 (100%)"])assert(p.includes(q),"falta "+q+" en "+p.slice(0,1500));ok("dice por qué: borrosa, oscura, quemada, ojos cerrados, alguien que no se ve o quedó cortado")
const m=JSON.parse(disco["/docs/ordenar-galeria/tomas-1.json"]);assert.equal(Object.keys(m).length,23);const quien=f=>m[id(f)].c.map(c=>c[9]);assert.deepEqual(quien(G[7]),quien(G[5]));assert.equal(new Set(quien(G[7])).size,3);ok("reconoce a cada persona en todas las tomas")
await act(async()=>{await b("Dejar solo una")[1].props.action()});borradas.length=0
await act(async()=>{await b("Dejar todas")[1].props.action()})
const malas=todosBotones().find(k=>k.props.title?.startsWith("Elegir las que salieron mal"));await act(async()=>{await malas.props.action()});await espera();const n=Number(/\((\d+)\)/.exec(malas.props.title)[1]);assert.equal(elegidas()[0],n+1);console.log("   malas",n)
dialogos.length=0;x.responder([true]);await boton("Borrar lo elegido");assert.equal(borradas.length,n+1);assert(!borradas.includes(id(G[7]))&&!borradas.includes(id(G[9])));for(const k of [0,1,2,3,4,5,6])if(k!==5)assert(borradas.includes(id(G[k])),"quedó la "+k);assert(!P.some(f=>borradas.includes(id(f))));ok("elegir las que salieron mal: borra esas y deja la buena y la favorita ("+n+")")
await boton("Comparar las caras");assert(all("sheet").length===1);const hoja=all("sheet")[0],caras=()=>hoja.findAll(k=>k.type==="VStack"&&k.props.onTapGesture);assert(caras().length>=2);const lista=all("ScrollView")[0].props;await act(async()=>caras()[1].props.onTapGesture());await espera()
assert.equal(hoja.findAll(k=>k.type==="Text"&&[].concat(k.props.children).join("")==="Queda").length,1);await act(async()=>all("sheet")[0].findAll(k=>k.type==="Button"&&k.props.title==="Listo")[0].props.action());assert.equal(all("sheet").length,0);assert(pantalla().includes("y queda 1"));ok("comparar las caras: tocás una, queda esa toma y se eligen las demás")
const antesV=elegidas();await act(async()=>all("Picker")[0].props.onChanged("paisajes"));await espera();assert.equal(b("Dejar solo una").length,1);assert.equal(elegidas()[0],0);await act(async()=>all("Picker")[0].props.onChanged("gente"));await espera();assert.deepEqual(elegidas()[0],antesV[0]);assert(!pantalla().includes("Comparar las caras")||b("Dejar solo una").length===1);ok("separa gente y paisajes, y lo elegido de una lista no se borra desde la otra")
await boton("Volver");await boton("Paisajes");assert(pantalla().includes("fotos"));assert.equal(b("Dejar solo una").length,1);assert.equal(elegidas()[0],0)
await boton("Comparar de nuevo");await comparar();await espera(50);assert.equal(b("Dejar solo una").length,1);await boton("Dejar solo la mejor de cada grupo");assert.deepEqual(elegidas(),[4,5]);borradas.length=0;x.responder([true]);await boton("Borrar lo elegido");assert.equal(borradas.length,4);assert.equal(P.filter(f=>borradas.includes(id(f))).length,4);assert(pantalla().includes("No encontré paisajes repetidos"));ok("paisajes: de 5 tomas sin gente deja la mejor")
}
