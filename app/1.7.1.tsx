// ORDENAR MI GALERÍA · versión 1.7.1
// Versión compacta. El código para leer está en github.com/danieliud/ordenar-galeria, en fuente/1.7.1.tsx
import { AppEvents as Ut, Button as R, HStack as De, Image as Ee, LazyVGrid as St, List as Ca, Navigation as _t, NavigationStack as Ve, Picker as We, ProgressView as Na, Script as Ia, ScrollView as Oe, Section as Ae, Spacer as Se, Text as S, TextField as Tt, VStack as U, ZStack as Sa, useEffect as Te, useMemo as Ie, useRef as _e, useState as E } from "scripting"
const ko="1.7.1",Pe=60,za=3,Qt=2,Co=25,jo=5,No=80,Bo=864e5,Do=[
"Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];function _(e){return String(Math.round(e)).replace(/\B(?=(\d{3})+(?!\d))/g,".")}function ae(e,a){if(a<=0||e<=0)return"0%";const t=e/a*100;return t<1?"menos del 1%":t>99&&e<a?"99%":Math.round(t)+"%"}function ee(e,a,t){return _(e)+" "+(e===1?a:t)}function Ga(e){if(!e)return"sin fecha";const a=new Date(
e);return a.getDate()+"/"+(a.getMonth()+1)+"/"+a.getFullYear()}function Eo(e){const a=Math.round(e),t=Math.floor(a/3600),o=Math.floor(a%3600/60),r=a%60,s=n=>n<10?"0"+n:String(n);return t>0?t+":"+s(o)+":"+s(r):o+":"+s(r)}function Ha(e){const a=Math.min(e.ancho,e.alto);let t=20;return a>=2e3?t=170:a>=1e3?t=60:a>=700&&(t=40),e.camaraLenta&&(t=t*2.5),e.segundos/60*t}function Wt(e){const a=t=>t.toFixed(
1).replace(".",",").replace(",0","");return e>=999.5?a(e/1e3)+" GB":e>=9.95?Math.round(e)+" MB":e>=.95?a(e)+" MB":Math.max(1,Math.round(e*1e3))+" KB"}function Pt(e,a,t,o,r){const s=new Float32Array(o*r*3);for(let n=0;n<r;n++){const i=Math.floor(n*t/r),l=Math.max(i+1,Math.floor((n+1)*t/r));for(let c=0;c<o;c++){const A=Math.floor(c*a/o),M=Math.max(A+1,Math.floor((c+1)*a/o));let P=0,C=0,z=0,Y=0;for(let k=i;k<
l&&k<t;k++)for(let q=A;q<M&&q<a;q++){const j=(k*a+q)*4;P+=e[j],C+=e[j+1],z+=e[j+2],Y++}const N=(n*o+c)*3;Y>0&&(s[N]=P/Y,s[N+1]=C/Y,s[N+2]=z/Y)}}return s}function Ja(e,a){return .299*e[a*3]+.587*e[a*3+1]+.114*e[a*3+2]}function Vo(e,a,t){const o=Pt(e,a,t,9,8),r=[0,0,0,0];let s=255,n=0;for(let c=0;c<8;c++)for(let A=0;A<8;A++){const M=Ja(o,c*9+A),P=Ja(o,c*9+A+1);s=Math.min(s,M,P),n=Math.max(n,M,P);const C=c*
8+A;M>P+1&&(r[C>>4]|=1<<(C&15))}const i=Pt(e,a,t,6,6),l=new Uint8Array(i.length);for(let c=0;c<i.length;c++)l[c]=Math.round(i[c]);return{bits:r,color:l,lisa:n-s<14}}function Ua(e){let a=0;for(;e;)e&=e-1,a++;return a}function Zt(e,a){return Ua(e.bits[0]^a.bits[0])+Ua(e.bits[1]^a.bits[1])+Ua(e.bits[2]^a.bits[2])+Ua(e.bits[3]^a.bits[3])}function Yt(e,a){let t=0;for(let o=0;o<e.color.length;o++)t+=Math.
abs(e.color[o]-a.color[o]);return t/e.color.length}function qo(e,a){if(!e.alto||!a.alto)return!1;const t=e.ancho/e.alto,o=a.ancho/a.alto;return Math.abs(t-o)/Math.max(t,o)<.02}function Kt(e){const a=[];for(let o=0;o<e;o++)a.push(o);function t(o){for(;a[o]!==o;)a[o]=a[a[o]],o=a[o];return o}return{raiz:t,unir(o,r){const s=t(o),n=t(r);s!==n&&(a[Math.max(s,n)]=Math.min(s,n))}}}function $t(e,a){const t=new Map;
return e.forEach((o,r)=>{const s=a(r),n=t.get(s);n?n.push(o):t.set(s,[o])}),[...t.values()].filter(o=>o.length>1)}function Ro(e,a){const t=e.filter(s=>a.has(s.id)),o=Kt(t.length);for(let s=0;s<4;s++){const n=new Map;t.forEach((i,l)=>{const c=a.get(i.id).bits[s],A=n.get(c);A?A.push(l):n.set(c,[l])});for(const i of n.values())for(let l=0;l<i.length;l++)for(let c=l+1;c<i.length&&c<=l+150;c++){const A=t[i[l]],
M=t[i[c]];if(o.raiz(i[l])===o.raiz(i[c]))continue;const P=a.get(A.id),C=a.get(M.id);Zt(P,C)<=3&&Yt(P,C)<=6&&qo(A,M)&&o.unir(i[l],i[c])}}const r=[];for(const s of $t(t,o.raiz))for(let n=0;n<s.length;n+=80)r.push(s.slice(n,n+80));return r.filter(s=>s.length>1)}function Oo(e,a,t){const o=e.filter(s=>a.has(s.id)&&!s.captura&&!t.has(s.id)&&s.fecha>0).sort((s,n)=>s.fecha-n.fecha),r=Kt(o.length);for(let s=1;s<
o.length;s++)for(let n=s-1;n>=0&&n>=s-12&&!(o[s].fecha-o[n].fecha>Qt*6e4);n--){const i=a.get(o[s].id),l=a.get(o[n].id);Zt(i,l)<=14&&Yt(i,l)<=22&&r.unir(s,n)}return $t(o,r.raiz).map(s=>({clave:"tomas:"+s[0].id,fotos:s,clase:"tomas"})).sort((s,n)=>n.fotos.length-s.fotos.length)}const Ge=e=>e.ancho*e.alto;function Ba(e){const a=e.every(t=>Ce.has(t.id));return[...e].sort((t,o)=>Ge(o)-Ge(t)||(a?Ce.get(
o.id)-Ce.get(t.id):0)||Number(o.favorita)-Number(t.favorita)||Number(o.live)-Number(t.live)||+(o.asset.location!=null)-+(t.asset.location!=null)||t.fecha-o.fecha)}const _a=64;function Io(e,a){let t=0,o=0;const r=_a*_a;for(let s=0;s<r;s++){const n=Math.abs(Ja(e,s)-Ja(a,s));t+=n,n>o&&(o=n)}return t/r<=2&&o<=28}function zo(e,a){let t=Ba(e.filter(r=>a.has(r.id)));const o=[];for(;t.length>1;){const r=t[0],
s=[r],n=[];for(const i of t.slice(1))Io(a.get(r.id),a.get(i.id))?s.push(i):n.push(i);s.length>1&&o.push({clave:r.id,fotos:s}),t=n}return o}function Go(e,a){const t=Math.abs(e.fecha-a.fecha);return e.ancho===a.ancho&&e.alto===a.alto&&t>0&&t<=Qt*6e4}function Xt(e,a,t,o){const r=[],s=[],n=new Set;for(const i of e){const l=new Map;for(const P of i.fotos){const C=o[P.id]??"sin comprobar "+P.id,z=l.get(
C);z?z.push(P):l.set(C,[P])}const c=[];for(const P of l.values()){const C=Ba(P);c.push(C[0]),C.length>1&&r.push({clave:"repetida:"+C[0].id,fotos:C});for(const z of C.slice(1))n.add(z.id)}const A=Ba(c),M=A.filter((P,C)=>C===0||!Go(A[0],P));if(!(M.length<2)){s.push({clave:"misma:"+M[0].id,fotos:M,clase:"misma"});for(const P of M.slice(1))n.add(P.id)}}return{repetidas:r,parecidas:[...s,...Oo(a,t,n)]}}
function Ho(e,a,t,o){const r=Math.PI/180,s=(t-e)*r,n=(o-a)*r,i=Math.sin(s/2)**2+Math.cos(e*r)*Math.cos(t*r)*Math.sin(n/2)**2;return 12742*Math.asin(Math.min(1,Math.sqrt(i)))}function Jo(e){const a=[];for(const t of e){let o=null,r=Co;for(const s of a){const n=Ho(s.lat,s.lon,t.lat,t.lon);n<=r&&(r=n,o=s)}o?o.fotos.push(t.foto):a.push({clave:t.lat.toFixed(3)+","+t.lon.toFixed(3),lat:t.lat,lon:t.lon,fotos:[
t.foto]})}return a.filter(t=>t.fotos.length>=jo).sort((t,o)=>o.fotos.length-t.fotos.length)}function Uo(e,a){const t=new Map;for(const o of e){if(!o.fecha)continue;const r=new Date(o.fecha),s=r.getMonth()+1,n=a==="anio"?String(r.getFullYear()):r.getFullYear()+"-"+(s<10?"0"+s:s),i=a==="anio"?"Fotos "+r.getFullYear():Do[s-1]+" "+r.getFullYear(),l=t.get(n);l?l.fotos.push(o):t.set(n,{titulo:i,orden:n,
fotos:[o]})}return[...t.values()].sort((o,r)=>o.orden<r.orden?1:-1)}function xt(e){return e.fotos.filter(a=>e.fotos.some(t=>t.id!==a.id&&t.ancho===a.ancho&&t.alto===a.alto))}function eo(e,a,t){const o=e.asset.location,r=a.asset.location,s=!o&&!r||!!o&&!!r&&o.latitude===r.latitude&&o.longitude===r.longitude,n=[];return e.fecha!==a.fecha&&n.push("la fecha"),s||n.push("el lugar"),e.favorita!==a.favorita&&
n.push("si es favorita"),(t?.[e.id]??"")!==(t?.[a.id]??"")&&n.push("en qué álbumes está"),n}function _o(e,a){const t=e.fotos[0],o=e.fotos.slice(1);if(e.clase==="tomas")return{bien:!1,titulo:"Tomas parecidas",detalle:"Son fotos distintas. Fijate con cuál te quedás."};if(e.clase==="misma"){const s=o.filter(l=>Ge(l)<Ge(t)).length,n=xt(e).filter(l=>!a.checksums[l.id]).length,i=n>0?" Hay "+ee(n,"a\
rchivo","archivos")+" solo en iCloud: para saber si son repetidas, bajalas desde Repetidas.":"";return s===0?{bien:!1,titulo:"La misma foto, en otro archivo",detalle:"Tienen la misma resolución, pero cambia la calidad o los datos. Conviene dejar la primera."+i}:{bien:!0,titulo:"La misma foto, en distinta resolución",detalle:"Conviene dejar la primera, la de mejor resolución: "+t.ancho+"×"+t.alto+
"."+i}}const r=[...new Set(o.flatMap(s=>eo(t,s,a.albumes)))];return r.length>0?{bien:!1,titulo:"El mismo archivo, con otros datos",detalle:"La foto es idéntica, pero cambia "+r.join(" y ")+". Fijate cuál querés dejar."}:{bien:!0,titulo:"Exactamente iguales",detalle:"Mismo archivo y mismos datos. Da lo mismo cuál borres."+(t.live?" No pude comparar el movimiento de la Live Photo.":"")+(a.albumes?
"":" No pude mirar en qué álbumes están.")}}function Ze(){return new Promise(e=>setTimeout(()=>e(),0))}let Mt=!1,Qa=!1;const ao=[];function to(e){if(Mt=e==="background",e==="active")for(const a of ao.splice(0))a()}function At(){return Mt?new Promise(e=>{ao.push(()=>e())}):Promise.resolve()}function Qo(){try{return Ia.hasFullAccess()===!0}catch{return!1}}async function He(e){try{Device.setWakeLockEnabled(
!0)}catch{}const a=Qo();if(a)try{const t=BackgroundKeeper.keepAlive().catch(()=>!1);Qa=await Promise.race([t,new Promise(o=>setTimeout(()=>o(!1),3e3))])}catch{Qa=!1}try{await e()}finally{Qa=!1;try{Device.setWakeLockEnabled(!1)}catch{}if(a)try{await BackgroundKeeper.stopKeepAlive()}catch{}}}async function le(e,a){const t=a instanceof Error?a.message:String(a);console.error(e,a),await Dialog.alert({
title:"Algo falló",message:e+`

`+t+`

Sacale una captura a este cartel y mandásela a quien te pasó la app.`,buttonLabel:"Entendido"})}function oo(e){const a=e.mediaSubtypes??[];return{id:e.localIdentifier,asset:e,fecha:e.creationDate??0,ancho:e.pixelWidth,alto:e.pixelHeight,favorita:e.isFavorite,captura:a.includes("photoScreenshot"),live:a.includes("photoLive"),video:e.mediaType==="video",camaraLenta:a.includes("videoHighFrameRate"),
segundos:e.duration??0}}function Wo(){const e=Photos.authorizationStatus("readWrite");return e==="denied"||e==="restricted"}async function Zo(){for(let e=0;;e++)try{return await Ko()}catch(a){if(e>=3||Wo())throw a;await new Promise(t=>setTimeout(()=>t(),700))}}function Yo(e){const a=(e instanceof Error?e.message:String(e)).toLowerCase();return a.includes("permission")||a.includes("authoriz")}const Ft="\
Configuración > Privacidad y seguridad > Fotos > Scripting > Acceso completo";async function Ko(){const e=o=>o.sourceType!=="cloudShared"&&o.sourceType!=="itunesSynced",a=await Photos.fetchAssets({mediaType:"image",sortBy:"creationDate",ascending:!1}),t=await Photos.fetchAssets({mediaType:"video",sortBy:"creationDate",ascending:!1});return{fotos:a.filter(e).map(oo),videos:t.filter(e).map(oo)}}async function xe(e,a,t,o=!1){
return new Promise(r=>{const s=Date.now(),n=setTimeout(()=>{Date.now()-s>t.segundos*1e3+3e3&&!o?xe(e,a,t,!0).then(r,()=>r(null)):r(null)},t.segundos*1e3),i=l=>{clearTimeout(n),r(l)};try{e.asset.requestImage({targetWidth:Math.round(a),targetHeight:Math.round(a),contentMode:t.relleno?"aspectFill":"aspectFit",deliveryMode:t.modo,allowNetworkAccess:t.red}).then(i,()=>i(null))}catch{i(null)}})}async function no(e,a){
let t=0;const o=new Promise(r=>{t=setTimeout(()=>r(null),(a?90:15)*1e3)});try{const r=await Promise.race([e.asset.requestImageData({version:"current",allowNetworkAccess:a}),o]);return r&&r.data.size>0&&an(e,r.data.size/1e6),r?r.data:null}catch{return null}finally{clearTimeout(t)}}async function ro(e,a){const t=await no(e,a);return t?Crypto.sha256(t).toHexString().toLowerCase():null}const Ce=new Map,
Ye=new Set,Da=new Set,$o=300,so=[],io=[],lo={captura:{megas:0,puntos:0,cuantas:0},foto:{megas:0,puntos:0,cuantas:0}};let Lt=!1,kt=0,co=0;const Ct=()=>$e()+"/pesos-1.json";async function Xo(){try{if(!await FileManager.exists(Ct()))return;const e=JSON.parse(await FileManager.readAsString(Ct()));for(const a in e)typeof e[a]=="number"&&!Ce.has(a)&&Ce.set(a,e[a])}catch(e){console.error("pesos",e)}}async function en(){
try{await FileManager.exists($e())||await FileManager.createDirectory($e(),!0),await FileManager.writeAsString(Ct(),JSON.stringify(Object.fromEntries(Ce)))}catch(e){console.error("pesos",e)}}function uo(){kt||(kt=setTimeout(()=>{kt=0;for(const e of[...Da])e()},250))}function an(e,a){if(Ce.get(e.id)===a)return;Ce.set(e.id,a),Ye.delete(e.id);const t=lo[e.captura?"captura":"foto"];t.megas+=a,t.puntos+=
e.ancho*e.alto/1e6,t.cuantas++,uo(),clearTimeout(co),co=setTimeout(()=>{en()},3e3)}function mo(e,a){const t=a?so:io,o=new Set(t);for(const r of e)!r.video&&!Ce.has(r.id)&&!Ye.has(r.id)&&!o.has(r)&&t.push(r);!Lt&&t.length>0&&tn()}async function tn(){for(Lt=!0;;){await At();const e=so.shift()??io.shift();if(!e)break;Ce.has(e.id)||Ye.has(e.id)||(await no(e,!1)||(Ye.add(e.id),uo()),await Ze())}Lt=!1}function on(e){
if(e.video)return Ha(e);const a=lo[e.captura?"captura":"foto"];return e.ancho*e.alto/1e6*(a.cuantas>=5?a.megas/a.puntos:e.captura?.5:.25)}const nn=2.5;function fo(e){const a=Ce.get(e.id);return{megas:(a??on(e))+(e.live?nn:0),exacto:a!==void 0&&!e.live}}function jt(e){const a={megas:0,aproximado:!1,nube:0};for(const t of e){const o=fo(t);a.megas+=o.megas,o.exacto||(a.aproximado=!0),Ye.has(t.id)&&a.
nube++}return a}const Nt=e=>(e.aproximado?"unos ":"")+Wt(e.megas);function rn(){const[,e]=E(0);Te(()=>{const a=()=>e(t=>t+1);return Da.add(a),()=>{Da.delete(a)}},[])}async function go(e){try{const a={};for(const t of await Photos.fetchAlbums({type:"album"}))for(const o of await t.fetchAssets())e.has(o.localIdentifier)&&(a[o.localIdentifier]=(a[o.localIdentifier]??"")+t.localIdentifier+";");return a}catch{
return null}}function po(e){const a=e?e.getPixelData():null;if(!a)return null;const t=a.data.toUint8Array();return!t||t.length<a.width*a.height*4?null:{bytes:t,ancho:a.width,alto:a.height}}const sn=6,Bt=[];let Dt=0;function Et(e){Bt.push(e),bo()}function bo(){for(;Dt<sn&&Bt.length>0;){const e=Bt.shift();Dt++,e().catch(()=>{}).then(()=>{Dt--,bo()})}}async function Ta(e,a){if(e.length===0)return[];const t=e.
length===1,o=e.filter(C=>C.video).length,r=o===e.length?ee(o,"video","videos"):ee(e.length,"foto","fotos"),s=e.filter(C=>C.favorita).length;if(!await Dialog.confirm({title:"¿Borrar "+r+"?",message:(t?"Pesa ":"Pesan ")+Nt(jt(e))+`.

`+(a?a+`

`:"")+(s>0?"Ojo: "+(s===1?"1 es favorita":_(s)+" son favoritas")+`.

`:"")+`Van a "Eliminado" en Fotos, donde quedan unos 30 días por si te arrepentís. Si usás Fotos en iCloud, también se van de tus otros dispositivos.

Después te va a preguntar el iPhone.`,cancelLabel:"Cancelar",confirmLabel:"Seguir"}))return[];const i=new Set(e.map(C=>C.id)),c=(await Photos.fetchAssets([...i])).filter(C=>i.has(C.localIdentifier));if(c.length===0)return await Dialog.alert({message:"Esas fotos ya no están en la galería.",buttonLabel:"Entendido"}),[...i];if(!await Photos.deleteAssets(c))return await Dialog.alert({message:"No se\
 borró nada.",buttonLabel:"Entendido"}),[];const M=new Set(c.map(C=>C.localIdentifier)),P=jt(e.filter(C=>M.has(C.id)));return await Dialog.alert({title:"Borraste "+r+": "+Nt(P),message:"El iPhone "+(t?"la":"las")+" guarda unos 30 días más. Para recuperar ese lugar ahora, "+(t?"borrala":"borralas")+" también en Fotos > Eliminado."+(P.nube>0?`

`+(P.nube===1?"1 está":_(P.nube)+" están")+" en iCloud: el lugar se libera ahí, y en el iPhone puede ser menos.":""),buttonLabel:"Entendido"}),[...i]}async function ln(e,a){const o=(await Photos.fetchAlbums({type:"album"})).find(n=>n.title===e)??await Photos.createAlbum(e);if(!o)throw new Error('No se pudo crear el álbum "'+e+'".');const r=new Set((await o.fetchAssets()).map(n=>n.localIdentifier)),
s=a.filter(n=>!r.has(n.id)).map(n=>n.asset);for(let n=0;n<s.length;n+=400)if(!await o.addAssets(s.slice(n,n+400)))throw new Error('No se pudieron agregar fotos a "'+e+'".');return s.length}const cn="https://raw.githubusercontent.com/danieliud/ordenar-galeria/main/reconocedor/",ho=[{nombre:"tf.js",sha256:"f00ab06c88a3e5ad7a784352fc0430b38b4e8db8b4715b076d59fc174616eea9",bytes:1266448},{nombre:"moto\
r.wasm",sha256:"77ebb28a6d34f371dbbf2086b7f2de8994acd8ea5a3cf1fa24d2c26c840cac7b",bytes:424594}],un=[...ho,{nombre:"pagina.js",sha256:"c76050bba04de5ea199b08d1c17e68f7bada1e357d3294d44f3b7bc054bb14bc",bytes:2600},{nombre:"modelo.json",sha256:"758e913cfcaecfe7b9b88719be4a54b7cf5250d60456cc6f48fcd06bad528901",bytes:195512},{nombre:"modelo.bin",sha256:"1b635a15009071f506f9f2b3519b31c072c534888989f30d\
269ffd44734ef7ef",bytes:4030290}],yo=[...ho,{nombre:"caras.js",sha256:"68c0da0b19c32308fc43b878a072b385296a6590e4dbd278f5acf919bf01104c",bytes:82663},{nombre:"pagina-caras.js",sha256:"3fa9464fc2e43fa0abe02b65ebaa6d87ffd5ef3d28499336947ce08bd642aa83",bytes:7382},{nombre:"caras-buscar.json",sha256:"095a9d4e43984a4e57b15a216f4bd7e04a41dab74d9c6f2d388de9c5f8d0dabc",bytes:26454},{nombre:"caras-buscar.b\
in",sha256:"2835640602d53718aa6ae9a42896327eaa21beefed056c218d32ca7d79e1e2f8",bytes:5616957},{nombre:"caras-puntos.json",sha256:"191ddea445ca422b2333c822c8b66105095b38ae383863fb2cb4a224e541c23e",bytes:7833},{nombre:"caras-puntos.bin",sha256:"4611ef65c87d836d03d684b30eec4d195d8b219fa1dd58fc58945831c6b9299b",bytes:356840},{nombre:"caras-quien.json",sha256:"f5fe0859499b17d016e7e0ae2a4bd60345889e836fd\
02631eb6b95d066f2e7f9",bytes:18255},{nombre:"caras-quien.bin",sha256:"b413e420d6840b2775fba32008db6f3cddb07d485967fb42cfcf379c16a8c589",bytes:6444032}],dn=[...yo.filter(e=>e.nombre!=="pagina-caras.js"),{nombre:"pagina-tomas.js",sha256:"8779d05485f1504400bd2e28f41f46cf3ebe043920f6576a7ab4473c810818d4",bytes:12032},{nombre:"caras-gesto.json",sha256:"303a300b5f67787286279ad52bc83a10c42b709a479e7dcddf\
a1a155e879ba23",bytes:6329},{nombre:"caras-gesto.bin",sha256:"9a9840f2cf1f4c7eab95f197512569345c00d2426754d4608b92af30e0300f3d",bytes:329468},{nombre:"caras-ojos.json",sha256:"49038ac9dcc09aa05474d91d98e9db5b47af4830929bcf102ed5a56bfbabb465",bytes:122025},{nombre:"caras-ojos.bin",sha256:"d7f296d184274213d4642681ae186112cbbec77fd2ab066257d3c56a1940bc71",bytes:2599092}],mn=38,Ea=["Personas|gente per\
sona hombre mujer chico chica nene nena bebé amigos familia","Bicicletas|bici","Autos|auto coche carro","Motos|motocicleta","Aviones|avión vuelo","Colectivos|ómnibus micro bus bondi","Trenes|subte","Camiones|camioneta","Barcos|lancha velero","Semáforos","Hidrantes","Carteles de pare|stop señal","Parquímetros","Bancos|plaza","Pájaros|ave aves","Gatos|mascota animal","Perros|mascota animal","\
Caballos|animal","Ovejas|animal","Vacas|animal","Elefantes|animal","Osos|animal","Cebras|animal","Jirafas|animal","Mochilas","Paraguas|sombrilla","Carteras|bolso","Corbatas","Valijas|maleta viaje","Frisbees|disco","Esquíes|nieve","Snowboards|nieve","Pelotas|fútbol básquet deporte","Barriletes|cometa","Bates|béisbol","Guantes de béisbol","Skates|patineta","Tablas de surf|mar","Raquetas|tenis p\
ádel","Botellas|bebida","Copas|vino brindis","Tazas y vasos|café mate té","Tenedores|cubiertos","Cuchillos|cubiertos","Cucharas|cubiertos","Bowls y platos hondos|ensalada comida","Bananas|fruta comida","Manzanas|fruta comida","Sándwiches|comida","Naranjas|fruta comida","Brócoli|verdura comida","Zanahorias|verdura comida","Panchos|comida","Pizzas|comida","Donas|comida dulce","Tortas|comida cum\
pleaños dulce pastel","Sillas|mueble","Sillones|sofá mueble","Plantas|maceta flor","Camas|mueble","Mesas|comida mueble","Inodoros|baño","Televisores|tele pantalla","Notebooks|compu computadora","Mouses|compu","Controles remotos|control","Teclados|compu","Celulares|teléfono","Microondas|cocina","Hornos|cocina","Tostadoras|cocina","Piletas de cocina|bacha baño","Heladeras|cocina","Libros","Relo\
jes|hora","Floreros|flor","Tijeras","Ositos de peluche|juguete","Secadores de pelo","Cepillos de dientes|baño"].map(e=>{const[a,t]=e.split("|");return{nombre:a,busca:Ke(a+" "+(t??""))}});function Ke(e){return e.toLowerCase().replace(/á/g,"a").replace(/é/g,"e").replace(/í/g,"i").replace(/ó/g,"o").replace(/[úü]/g,"u")}const $e=()=>FileManager.documentsDirectory+"/ordenar-galeria";async function fn(e,a){
const t=$e();await FileManager.exists(t)||await FileManager.createDirectory(t,!0);const o=e.reduce((n,i)=>n+i.bytes,0),r={};let s=0;for(const n of e){a(s,o);const i=t+"/"+n.nombre,l=A=>!!A&&Crypto.sha256(A).toHexString().toLowerCase()===n.sha256;let c=await FileManager.exists(i)?await FileManager.readAsData(i):null;if(!l(c)){const A=await fetch(cn+n.nombre,{timeout:180});if(!A.ok)throw new Error("\
No se pudo bajar el reconocedor. El sitio contestó "+A.status+".");if(c=await A.data(),!l(c))throw new Error("El reconocedor llegó incompleto o cambiado, así que no se usó. Probá de nuevo en unos minutos.");await FileManager.writeAsData(i,c)}r[n.nombre]=c,s+=n.bytes}return a(o,o),r}function Wa(e,a,t){return new Promise((o,r)=>{const s=setTimeout(()=>r(new Error(t+" tardó demasiado.")),a*1e3);
e.then(n=>{clearTimeout(s),o(n)},n=>{clearTimeout(s),r(n)})})}let gn=0;async function Pa(e,a,t,o){const r="p"+ ++gn,s=Date.now()+t*1e3,n=()=>Math.max(1,(s-Date.now())/1e3);for(await Wa(e.evaluateJavaScript("const r = globalThis.respuestas = globalThis.respuestas || {}; Promise.resolve().then(function () { return "+a+" }).then(function (x) { r."+r+" = { bien: String(x) } }, function (e) { r."+r+" =\
 { mal: String(e && e.message || e) } }); return true"),n(),o);;){const i=await Wa(e.evaluateJavaScript("const r = globalThis.respuestas, x = r."+r+"; delete r."+r+"; return JSON.stringify(x || null)"),n(),o),l=JSON.parse(i);if(l?.mal!==void 0)throw new Error(o+": "+l.mal);if(l)return l.bien??"";if(Date.now()>s)throw new Error(o+" tardó demasiado.");await new Promise(c=>setTimeout(c,25))}}async function Va(e,a,t){
for(let r=0;r<t.length;r+=16e5)await Wa(e.evaluateJavaScript("return recibir("+JSON.stringify(a)+', "'+t.slice(r,r+16e5)+'")'),60,"Pasar datos al reconocedor")}async function Vt(e,a){const t=await fn(e,a),o=new WebViewController({ephemeral:!0});try{try{await o.setSettings({inactiveSchedulingPolicy:"none"})}catch{}const r="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-ev\
al' blob:; connect-src blob:",s=e.filter(i=>i.nombre.endsWith(".js")).map(i=>"<script>"+(t[i.nombre].toRawString("utf-8")??"")+"<\/script>").join(""),n='<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+r+'"></head><body>'+s+"</body></html>";if(!await Wa(o.loadHTML(n),60,"Abrir el reconocedor"))throw new Error("No se pudo abrir el reconocedor.");
for(const i of e)i.nombre.endsWith(".js")||await Va(o,i.nombre,t[i.nombre].toBase64String());return await Pa(o,"preparar()",90,"Preparar el reconocedor"),o}catch(r){throw o.dispose(),r}}async function pn(e){const a=await Vt(un,e);return{cerrar:()=>{a.dispose()},mirar:async t=>{const o=t.getPixelData();return o?JSON.parse(await Pa(a,'mirar("'+o.data.toBase64String()+'", '+o.width+", "+o.height+")",
40,"Mirar una foto")):null}}}async function bn(e){const a=await Vt(yo,e);return{cerrar:()=>{a.dispose()},mirar:async t=>{const o=t.getPixelData();return o?(await Va(a,"foto",o.data.toBase64String()),JSON.parse(await Pa(a,"caras("+o.width+", "+o.height+")",60,"Buscar caras")).map(s=>[...s,0])):null},agrupar:async t=>{const o=[...t].sort((s,n)=>n[2]*n[3]-s[2]*s[3]);await Va(a,"lista",Data.fromRawString(
JSON.stringify(o.map(s=>[s[5],s[6]]))).toBase64String());const r=JSON.parse(await Pa(a,"agrupar()",180,"Juntar las caras"));if(r.length!==o.length)throw new Error("No se pudieron juntar las caras.");o.forEach((s,n)=>{s[6]=r[n]})}}}async function hn(e){const a=await Vt(dn,e);return{cerrar:()=>{a.dispose()},mirar:async t=>{const o=t.getPixelData();if(!o)return null;await Va(a,"foto",o.data.toBase64String());
const r=JSON.parse(await Pa(a,"toma("+o.width+", "+o.height+")",60,"Mirar una toma"));return{t:r.t,c:r.c.map(s=>[...s,0]),v:0}},personas:async t=>(await Va(a,"lista",Data.fromRawString(JSON.stringify(t)).toBase64String()),JSON.parse(await Pa(a,"personas()",120,"Juntar las caras")))}}const qt=()=>$e()+"/tomas-1.json";async function vo(){try{if(!await FileManager.exists(qt()))return{};const e=JSON.parse(
await FileManager.readAsString(qt()));return e&&typeof e=="object"?e:{}}catch{return{}}}async function wo(e){try{await FileManager.writeAsString(qt(),JSON.stringify(e))}catch(a){console.error("tomas",a)}}const So=60,To=24,Rt=60;function yn(e,a){const t=e.filter(T=>a[T.id]),o=t.length>1?a[t[0].id].v:0;if(!o||t.some(T=>a[T.id].v!==o))return null;const r=new Map;for(const T of t)for(const L of a[T.id].
c)r.has(L[9])||r.set(L[9],new Map),r.get(L[9]).set(T.id,L);const s=(T,L)=>Math.max(...[...T.values()].map(G=>G[L])),n=[...r.values()].filter(T=>s(T,4)>=So),i=Math.max(0,...n.map(T=>s(T,2))),l=n.filter(T=>T.size>=Math.ceil(t.length*.4)&&s(T,2)>=i*.35).sort((T,L)=>s(L,2)-s(T,2)),c=T=>t.map(L=>a[L.id].t[T]).sort((L,G)=>L-G)[Math.floor(t.length/2)],A=Math.max(...t.map(T=>a[T.id].t[0])),M=c(1),P=c(2),C=T=>T[0]<=
4||T[1]<=4||T[0]+T[2]>=996||T[1]+T[3]>=996,z=l.length===1,Y=new Map,N=new Map,k=new Map;for(const T of t){const[L,G,te]=a[T.id].t,re=[];(L<30||L<A*.75)&&re.push("borrosa"),(G<45||G<M*.5)&&re.push("muy oscura"),te>Math.max(14,P*2+4)&&re.push("quemada"),k.set(T.id,re)}const q=(T,L)=>{const G=[...T].filter(([te])=>k.get(te).length===0).map(([,te])=>te[L]);return G.length>0?Math.max(...G):s(T,L)};for(const T of t){
const L=[...k.get(T.id)];let G=-4*Math.max(0,.9-a[T.id].t[0]/Math.max(1,A))-3*L.length,te=0,re=0,O=0,Q=0,X=0,Z=0;for(const J of l){const W=J.get(T.id);if(!W){te++,G-=3;continue}const oe=q(J,7),fe=q(J,8),me=q(J,6);W[7]>=0&&W[7]<To&&W[7]<oe*.7&&(re++,G-=3),C(W)&&[...J.values()].some(B=>!C(B))&&(O++,G-=2),fe>=35&&W[8]<fe*.6&&(Q++,G-=2),W[6]>=Rt?X++:Z++,me>=Rt&&(G+=1.2*W[6]/100)}const K=(J,W,oe)=>{J>0&&
L.push(z?W:_(J)+" "+oe)};K(re,"ojos cerrados","con ojos cerrados"),K(te,"no se le ve la cara",te===1?"no se ve bien":"no se ven bien"),K(O,"cara cortada",O===1?"cortado":"cortados"),K(Q,"cara borrosa","con la cara borrosa"),L.length===0&&l.length>0&&X>0&&L.push(z?"sonríe":"sonríen "+X+" de "+(X+Z)+" ("+ae(X,X+Z)+")"),N.set(T.id,Math.round(G*4)),Y.set(T.id,{mala:!1,texto:L.join(", ")})}const j=new Map(
Ba(t).map((T,L)=>[T.id,L])),I=[...t].sort((T,L)=>Number(L.favorita)-Number(T.favorita)||N.get(L.id)-N.get(T.id)||j.get(T.id)-j.get(L.id)),H=Math.max(...N.values());for(const T of I.slice(1))!T.favorita&&(k.get(T.id).length>0||N.get(T.id)<=H-7)&&(Y.get(T.id).mala=!0);for(const T of e)a[T.id]||Y.set(T.id,{mala:!1,texto:"sin mirar, está en iCloud"});return{orden:[...I,...e.filter(T=>!a[T.id])],mejor:I[0],
notas:Y,personas:l,conGente:t.some(T=>a[T.id].c.some(L=>L[4]>=So))}}const Ot=()=>$e()+"/vistas-1.json";async function vn(){try{if(!await FileManager.exists(Ot()))return{};const e=JSON.parse(await FileManager.readAsString(Ot()));return e&&typeof e=="object"?e:{}}catch{return{}}}async function Po(e){try{await FileManager.writeAsString(Ot(),JSON.stringify(e))}catch(a){console.error("memoria",a)}}const It=()=>$e()+
"/caras-1.json";async function wn(){try{if(await FileManager.exists(It())){const e=JSON.parse(await FileManager.readAsString(It()));if(e&&typeof e.fotos=="object"&&typeof e.nombres=="object")return e}}catch(e){console.error("caras",e)}return{fotos:{},nombres:{}}}async function xo(e){await FileManager.writeAsString(It(),JSON.stringify(e))}async function zt(e){const a=[];let t=0,o=null,r=null;const s=(n,i)=>e.
setPaso({texto:"Preparando el reconocedor",hecho:Math.round(n/1e3),total:Math.round(i/1e3)});try{o=await e.abrir(s);let n=0;for(const i of e.fotos){if(!e.sigue())break;t%3===0&&(e.setPaso({texto:e.texto,hecho:t,total:e.fotos.length}),await Ze());let l=await xe(i,e.lado,{modo:"highQualityFormat",red:e.bajar,segundos:e.bajar?30:8});if(!l&&!e.bajar&&(l=await xe(i,e.lado,{modo:"fastFormat",red:!1,segundos:5}),
l&&Math.max(l.width,l.height)<(e.minimo??e.lado/2)&&(l=null)),!l)a.push(i);else try{const c=await o.mirar(l);c?e.anotar(i,c):a.push(i),n=0}catch(c){if(a.push(i),++n>3)throw c;await At(),o.cerrar(),o=await e.abrir(()=>{})}t++,t%200===0&&await e.guardar()}e.alFinal&&await e.alFinal(o)}catch(n){r=n}return o?.cerrar(),e.bajar&&a.push(...e.fotos.slice(t)),{sinVer:a,error:r}}function Mo({foto:e,lado:a}){
const[t,o]=E(null),[r,s]=E(!1);return Te(()=>{let n=!0;const i=a*2;return o(null),s(!1),Et(async()=>{if(!n)return;const l=await xe(e,i,{modo:"fastFormat",red:!1,segundos:5,relleno:!0});n&&(l&&o(l),!(l&&Math.min(l.width,l.height)>=a*1.2)&&Et(async()=>{if(!n)return;const c=await xe(e,i,{modo:"highQualityFormat",red:!0,segundos:20,relleno:!0});n&&(c?o(c):l||s(!0))}))}),()=>{n=!1}},[e.id]),<Sa frame={{
width:a,height:a}}background="secondarySystemGroupedBackground"clipped={!0}>
    {t?<Ee image={t}resizable={!0}scaleToFill={!0}frame={{width:a,height:a}}clipped={!0}/>:<Ee systemName={r?"icloud.slash":"photo"}foregroundStyle="tertiaryLabel"/>}
  </Sa>}let Za=!1;async function Sn(e,a){if(!Za){Za=!0;try{if(e.video)await Tn(e,a);else{const t=await xe(e,3e3,{modo:"highQualityFormat",red:!0,segundos:60})??await xe(e,3e3,{modo:"fastFormat",red:!1,segundos:5});if(!a())return;t?await QuickLook.previewImage(t,!0):await Dialog.alert({title:"No se pudo abrir la foto",message:"Puede estar solo en iCloud. Fijate si tenés internet y probá de nuevo.",
buttonLabel:"Entendido"})}}catch(t){await le("Al abrir "+(e.video?"el video":"la foto"),t)}finally{Za=!1}}}async function Tn(e,a){const t=await e.asset.requestVideoURL({allowNetworkAccess:!0});if(!t){a()&&await Dialog.alert({title:"No se pudo abrir el video",message:"Puede estar solo en iCloud. Fijate si tenés internet y probá de nuevo.",buttonLabel:"Entendido"});return}try{a()&&await QuickLook.
previewURLs([t],!0)}finally{try{await FileManager.remove(t)}catch{}}}function Gt(){return Math.floor((Device.screen.width-32-(za-1)*4)/za)}const Pn=400;function Mn({foto:e,marcas:a,pie:t,nota:o}){const r=Xe(a,()=>a.ids.has(e.id),e.id),s=Gt(),[n,i]=E(!1),l=_e(0),c=_e(!0),[A,M]=E(Ce.get(e.id)),[P,C]=E(Ye.has(e.id));Te(()=>(c.current=!0,()=>{c.current=!1}),[]),Te(()=>{const j=()=>{M(Ce.get(e.id)),C(Ye.
has(e.id))};return Da.add(j),j(),mo([e],!0),()=>{Da.delete(j)}},[e.id]);const z=fo(e),Y=A===void 0&&!e.video&&!P?"…":(z.exacto?"":"≈")+Wt(z.megas),N=e.ancho+"×"+e.alto;async function k(){Za||(i(!0),await Sn(e,()=>c.current),c.current&&i(!1))}function q(){const j=Date.now(),I=j-l.current<Pn;l.current=I?0:j,a.alternar(e),I&&k()}return<U spacing={4}>
    <Sa alignment="topLeading">
      <Sa alignment="bottomTrailing">
        <U contentShape="rect"onTapGesture={q}opacity={r?.55:1}>
          <Mo foto={e}lado={s}/>
        </U>
        <Ee systemName={r?"checkmark.circle.fill":"circle"}font="title2"foregroundStyle={r?"systemRed":"white"}padding={6}allowsHitTesting={!1}/>
      </Sa>
      <R action={()=>{k()}}buttonStyle="plain">
        <Sa frame={{width:48,height:48}}contentShape="rect">
          <Sa frame={{width:36,height:36}}background="rgba(0, 0, 0, 0.55)"clipShape="circle">
            {n?<Na progressViewStyle="circular"tint="white"/>:<Ee systemName={e.video?"play.fill":"plus.magnifyingglass"}font={18}foregroundStyle="white"/>}
          </Sa>
        </Sa>
      </R>
    </Sa>
    {o?<S font="caption"foregroundStyle={r?"systemRed":"systemGreen"}lineLimit={1}frame={{width:s,alignment:"leading"}}>{r?"Se borra":o.mejor?"La mejor":"Queda"}</S>:null}
    {o?.texto?<S font="caption2"foregroundStyle={o.mala?"systemOrange":"label"}lineLimit={2}frame={{width:s,alignment:"leading"}}>{o.texto}</S>:null}
    <S font="caption2"foregroundStyle="secondaryLabel"lineLimit={1}frame={{width:s,alignment:"leading"}}>{t??Ga(e.fecha)}</S>
    <S font="caption2"foregroundStyle="secondaryLabel"lineLimit={1}frame={{width:s,alignment:"leading"}}>{Y+(t?.includes(N)?"":" · "+N)}</S>
  </U>}function Ma({fotos:e,marcas:a,pie:t,nota:o}){const r=Ie(()=>{const s=[];for(let n=0;n<za;n++)s.push({size:Gt(),spacing:4});return s},[]);return<St columns={r}spacing={10}>
    {e.map(s=><Mn key={s.id}foto={s}marcas={a}pie={t?t(s):void 0}nota={o?o(s):void 0}/>)}
  </St>}function Ya({icono:e,titulo:a,texto:t}){return<U spacing={10}padding={32}frame={{maxWidth:"infinity"}}>
    <Ee systemName={e}font="largeTitle"foregroundStyle="systemGreen"/>
    <S font="headline">{a}</S>
    <S font="subheadline"foregroundStyle="secondaryLabel"multilineTextAlignment="center">{t}</S>
  </U>}function Ka({texto:e,hecho:a,total:t,frenar:o}){return<U spacing={12}padding={24}frame={{maxWidth:"infinity"}}>
    <S font="headline">{e}</S>
    <Na value={t>0?a/t:0}total={1}progressViewStyle="linear"/>
    <S font="subheadline"foregroundStyle="secondaryLabel">
      {_(a)+" de "+_(t)+" ("+ae(a,t)+")"}
    </S>
    <S font="footnote"foregroundStyle="secondaryLabel">{Qa?"Podés usar otra app o apagar la pantalla. Si el iPhone la pausa, sigue cuando volvés. No cierres Scripting.":"La pantalla no se apaga sola. Si cambiás de app, se pausa y sigue cuando volvés. No cierres Scripting."}</S>
    {o?<R title="Frenar"action={o}buttonStyle="bordered"/>:null}
  </U>}function Aa({marcas:e,fotos:a,unidad:t,ocupada:o,borrarAhora:r}){rn(),Xe(e,()=>e.version);const s=e.elegidas(a),n=a.length,i=s.length;return Te(()=>{mo(s.slice(0,$o),!1)},[i,s[0]?.id,s[i-1]?.id]),<U spacing={6}padding={12}frame={{maxWidth:"infinity"}}background="systemBackground">
    <S font="subheadline"foregroundStyle="secondaryLabel">
      {i===0?"Un toque elige para borrar. Dos toques seguidos abren.":"Elegiste "+_(i)+" de "+_(n)+" "+t+" ("+ae(i,n)+")"}
    </S>
    <S font="headline">{i===0?"Nada elegido":(i===1?"Pesa ":"Pesan ")+Nt(jt(s))}</S>
    <R title={o?"Un momento…":"Borrar lo elegido"}systemImage="trash"role="destructive"buttonStyle="borderedProminent"disabled={i===0||o}action={r}/>
  </U>}function An(e){const a={ids:e,version:0,oyentes:new Set,poner:t=>{a.ids=new Set(t),a.version++;for(const o of[...a.oyentes])o()},alternar:t=>{const o=new Set(a.ids);o.delete(t.id)||o.add(t.id),a.poner(o)},sumar:t=>{a.poner([...a.ids,...t.map(o=>o.id)])},sacar:t=>{const o=new Set(a.ids);for(const r of t)o.delete(r);a.poner(o)},elegidas:t=>t.filter(o=>a.ids.has(o.id))};return a}function Fa(e){
const a=_e(null);return a.current||(a.current=An(e())),a.current}function Xe(e,a,t){const[,o]=E(a),r=_e(a);return r.current=a,Te(()=>{const s=()=>o(r.current());return e.oyentes.add(s),s(),()=>{e.oyentes.delete(s)}},[e,t]),a()}const Ao=e=>[...new Map(e.map(a=>[a.id,a])).values()];function Ht({marcas:e,fotos:a,ocupada:t,armar:o}){const r=Xe(e,()=>a.some(s=>e.ids.has(s.id)));return<R title={r?"Álbum\
 con las elegidas":"Álbum con todas"}systemImage="rectangle.stack.badge.plus"disabled={a.length===0||t}action={o}/>}function Ne({volver:e}){return<R title="Volver"systemImage="chevron.left"action={e}/>}function Fn({biblio:e,volver:a,quitar:t}){const[o,r]=E("180"),[s,n]=E(0),[i,l]=E(!1),c=Fa(()=>new Set),A=e.fotos.filter(k=>k.captura),M=Date.now()-Number(o)*Bo,P=A.filter(k=>k.fecha>0&&k.fecha<M).sort(
(k,q)=>k.fecha-q.fecha),C=Math.max(1,Math.ceil(P.length/Pe)),z=Math.min(s,C-1),Y=P.slice(z*Pe,(z+1)*Pe);async function N(){l(!0);try{const k=await Ta(c.elegidas(P),"");k.length>0&&(t(k),c.sacar(k))}catch(k){await le("Al borrar capturas",k)}l(!1)}return<Oe navigationTitle="Capturas viejas"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ne volver={a}/>}}safeAreaInset={{bottom:{content:<Aa marcas={c}fotos={P}unidad="capturas"ocupada={i}borrarAhora={N}/>}}}>
    <U spacing={12}padding={16}>
      <We title="De hace más de"value={o}onChanged={k=>{r(k),n(0),c.poner([])}}pickerStyle="segmented">
        <S tag="30">1 mes</S>
        <S tag="90">3 meses</S>
        <S tag="180">6 meses</S>
        <S tag="365">1 año</S>
      </We>
      <S font="subheadline"foregroundStyle="secondaryLabel">
        {_(P.length)+" de tus "+_(A.length)+" capturas son más viejas que eso ("+ae(P.length,A.length)+")."}
      </S>
      {P.length===0?<Ya icono="checkmark.circle"titulo="No hay capturas viejas"texto="Probá con un plazo más corto."/>:<U spacing={12}>
          <De>
            <R title="Elegir las de esta tanda"action={()=>c.sumar(Y)}/>
            <Se/>
            <R title="Ninguna"action={()=>c.poner([])}/>
          </De>
          <Ma key={"tanda"+z}fotos={Y}marcas={c}/>
          {C>1?<De>
              <R title="Anterior"disabled={z===0}action={()=>n(z-1)}/>
              <Se/>
              <S font="footnote">{"Tanda "+(z+1)+" de "+C}</S>
              <Se/>
              <R title="Siguiente"disabled={z>=C-1}action={()=>n(z+1)}/>
            </De>:null}
        </U>}
    </U>
  </Oe>}function Ln({marcas:e,videos:a}){const t=Xe(e,()=>{const o=r=>r.reduce((s,n)=>s+Ha(n),0);return ae(o(e.elegidas(a)),o(a))});return<S font="subheadline"foregroundStyle="secondaryLabel">{"Lo elegido es el "+t+" de lo que ocupan tus videos."}</S>}function Cn({biblio:e,volver:a,quitar:t}){const[o,r]=E(0),[s,n]=E(!1),i=Fa(()=>new Set),l=[...e.videos].sort((P,C)=>Ha(C)-Ha(P)),c=Math.max(1,Math.ceil(
l.length/Pe)),A=Math.min(o,c-1);async function M(){n(!0);try{const P=await Ta(i.elegidas(l),"");P.length>0&&(t(P),i.sacar(P))}catch(P){await le("Al borrar videos",P)}n(!1)}return<Oe navigationTitle="Videos pesados"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ne volver={a}/>}}safeAreaInset={{bottom:{content:<Aa marcas={i}fotos={l}unidad="videos"ocupada={s}borrarAhora={M}/>}}}>
    <U spacing={12}padding={16}>
      <S font="subheadline"foregroundStyle="secondaryLabel">Primero los que más ocupan. El peso es estimado, por duración y calidad.</S>
      <Ln marcas={i}videos={l}/>
      {l.length===0?<Ya icono="video.slash"titulo="No hay videos"texto="No encontré videos en tu galería."/>:<Ma key={"tanda"+A}fotos={l.slice(A*Pe,(A+1)*Pe)}marcas={i}pie={P=>Eo(P.segundos)}/>}
      {c>1?<De>
          <R title="Anterior"disabled={A===0}action={()=>r(A-1)}/>
          <Se/>
          <S font="footnote">{"Tanda "+(A+1)+" de "+c}</S>
          <Se/>
          <R title="Siguiente"disabled={A>=c-1}action={()=>r(A+1)}/>
        </De>:null}
    </U>
  </Oe>}function Nn({grupo:e,juicio:a,marcas:t,comparar:o}){const r=Xe(t,()=>t.elegidas(e.fotos).length,e.clave),s=e.fotos.length,n=s-r;function i(){const l=(a?a.mejor:Ba(e.fotos)[0]).id;t.poner([...[...t.ids].filter(c=>c!==l),...e.fotos.map(c=>c.id).filter(c=>c!==l)])}return<U alignment="leading"spacing={6}frame={{maxWidth:"infinity",alignment:"leading"}}>
    <S font="headline">{Ga(e.fotos[0].fecha)+" · "+s+" fotos"}</S>
    <S font="subheadline"foregroundStyle={r===0?"secondaryLabel":n===0?"systemOrange":"systemRed"}>
      {r===0?"Quedan todas":n===0?"Se borran todas: no queda ninguna":(r===1?"Se borra 1":"Se borran "+_(r))+" de "+_(s)+" ("+ae(r,s)+")"+(n===1?" y queda 1":" y quedan "+_(n))}
    </S>
    <De>
      <R title="Dejar solo una"buttonStyle="bordered"action={i}/>
      <Se/>
      <R title="Dejar todas"disabled={r===0}action={()=>t.sacar(e.fotos.map(l=>l.id))}/>
    </De>
    {o?<R title="Comparar las caras"systemImage="person.crop.rectangle.stack"action={o}/>:null}
  </U>}function Bn({foto:e,cara:a,lado:t,marcas:o,nota:r,elegir:s}){const n=Xe(o,()=>o.ids.has(e.id),e.id);return<U spacing={4}contentShape="rect"onTapGesture={s}opacity={n?.55:1}>
    <$a foto={e}cara={a}lado={t}grande={!0}/>
    <S font="subheadline"foregroundStyle={n?"systemRed":"systemGreen"}>{n?"Se borra":"Queda"}</S>
    <S font="caption"foregroundStyle="secondaryLabel"lineLimit={1}>{r}</S>
  </U>}function Dn({grupo:e,juicio:a,marcas:t,cerrar:o}){const[r,s]=E(0),n=a.personas[Math.min(r,a.personas.length-1)],i=a.orden.filter(A=>n.has(A.id)),l=Math.floor((Device.screen.width-44)/2),c=Math.max(...[...n.values()].map(A=>A[7]));return<Ve>
    <Oe navigationTitle="Comparar las caras"navigationBarTitleDisplayMode="inline"toolbar={{confirmationAction:<R title="Listo"action={o}/>}}>
      <U spacing={14}padding={16}>
        <S font="subheadline"foregroundStyle="secondaryLabel">Tocá la que más te guste. Queda esa foto y las demás de este grupo se eligen para borrar. No se borra nada hasta que lo confirmes.</S>
        {a.personas.length>1?<Oe axes="horizontal">
            <De spacing={10}>
              {a.personas.map((A,M)=>{const P=a.orden.find(C=>A.has(C.id));return<R key={"persona"+M}buttonStyle="plain"action={()=>s(M)}>
                  <U spacing={2}opacity={n===A?1:.45}>
                    <$a foto={P}cara={A.get(P.id)}lado={60}/>
                  </U>
                </R>})}
            </De>
          </Oe>:null}
        <St key={"quien"+r}columns={[{size:l,spacing:12},{size:l,spacing:12}]}spacing={14}>
          {i.map(A=>{const M=n.get(A.id);return<Bn key={A.id}foto={A}cara={M}lado={l}marcas={t}nota={M[7]>=0&&M[7]<To&&M[7]<c*.7?"Ojos cerrados":M[6]>=Rt?"Sonríe":" "}elegir={()=>t.poner([...[...t.ids].filter(P=>P!==A.id),...e.fotos.map(P=>P.id).filter(P=>P!==A.id)])}/>})}
        </St>
        {i.length<a.orden.length?<S font="footnote"foregroundStyle="secondaryLabel">{"En "+ee(a.orden.length-i.length,"foto","fotos")+" de "+_(a.orden.length)+" no le encontré la cara ("+ae(a.orden.length-i.length,a.orden.length)+")."}</S>:null}
      </U>
    </Oe>
  </Ve>}function En({cotejo:e}){return<U spacing={2}alignment="leading"frame={{maxWidth:"infinity",alignment:"leading"}}>
    <S font="subheadline"foregroundStyle={e.bien?"systemGreen":"label"}>{(e.bien?"✓ ":"")+e.titulo}</S>
    <S font="footnote"foregroundStyle="secondaryLabel">{e.detalle}</S>
  </U>}function Vn({biblio:e,volver:a,quitar:t,limitado:o,tipo:r,soloPaisajes:s,analisis:n,setAnalisis:i}){const l=r==="repetidas",c=n?n[r]:[];function A(x){const F=new Set;for(const D of x)if(D.clase!=="tomas")for(const $ of D.fotos.slice(1))!$.favorita&&(!D.clase||!$.captura&&Ge($)<Ge(D.fotos[0]))&&F.add($.id);return F}const M=Fa(()=>s?new Set:A(c)),[P,C]=E(null),[z,Y]=E(s?"paisajes":"todas"),[N,
k]=E([]),[q,j]=E(null);Te(()=>{let x=!0;return l||vo().then(F=>{x&&C(F)}),()=>{x=!1}},[]);const[I,H]=E("1000"),[T,L]=E(null),[G,te]=E(!1),[re,O]=E(0),Q=_e(!0);Te(()=>()=>{Q.current=!1},[]),Te(()=>{!l||!n||c.length===0||go(new Set(c.flatMap(x=>x.fotos.map(F=>F.id)))).then(x=>{i(F=>F&&{...F,albumes:x})})},[]);const X=Ie(()=>{const x=new Map;if(!l&&P)for(const F of c){const D=F.clase==="tomas"?yn(F.fotos,
P):null;D&&x.set(F.clave,D)}return x},[c,P]),Z=x=>X.get(x.clave)??null,K=c.filter(x=>x.clase==="tomas"),J=l?[]:K.filter(x=>!X.has(x.clave)),W=l||z==="todas"?c:z==="misma"?c.filter(x=>x.clase==="misma"):K.filter(x=>X.get(x.clave)?.conGente===(z==="gente")),oe=W.filter(x=>X.has(x.clave)),fe=oe.flatMap(x=>x.fotos.filter(F=>Z(x).notas.get(F.id)?.mala)),me=W.filter(x=>x.clase==="misma").length,B=l&&n?n.
mismas.flatMap(xt).filter(x=>!n.checksums[x.id]):[],ne=Ao(W.flatMap(x=>x.fotos)),se=ne.length,qe=15,Je=Math.max(1,Math.ceil(W.length/qe)),Le=Math.min(re,Je-1),Ue=q===null?null:W.find(x=>x.clave===q)??null;async function ea(x,F){Q.current=!0;const D={...P??await vo()},$=Ao(x.flatMap(Me=>Me.fotos)),{sinVer:ke,error:Be}=await zt({fotos:F?N.filter(Me=>$.some(Re=>Re.id===Me.id)):$.filter(Me=>!D[Me.id]),
lado:1200,minimo:1e3,bajar:F,texto:F?"Bajando y mirando las tomas":"Mirando cuál salió mejor",abrir:hn,setPaso:L,sigue:()=>Q.current,anotar:(Me,Re)=>{D[Me.id]=Re},guardar:()=>wo(D),alFinal:async Me=>{let Re=Object.values(D).reduce((Qe,ge)=>Math.max(Qe,ge.v),0);for(const Qe of x){const ge=Qe.fotos.filter(de=>D[de.id]);if(ge.length<2||D[ge[0].id].v>0&&ge.every(de=>D[de.id].v===D[ge[0].id].v))continue;
const Oa=ge.flatMap((de,ze)=>D[de.id].c.map(pe=>[ze,pe[5]])),ka=Oa.length>0?await Me.personas(Oa):[];let ie=0;Re++;for(const de of ge)D[de.id]={...D[de.id],v:Re,c:D[de.id].c.map(ze=>[...ze.slice(0,9),ka[ie++]])}}}});Be&&await le("Al buscar la mejor toma",Be),await wo(D),C(D),k(ke),L(null)}function Jt(){const x=new Set(oe.map(F=>Z(F).mejor.id));M.poner([...[...M.ids].filter(F=>!x.has(F)),...oe.flatMap(
F=>F.fotos).filter(F=>!x.has(F.id)&&!F.favorita&&P[F.id]).map(F=>F.id)])}async function La(){Q.current=!0;const x=I==="todas"?e.fotos:e.fotos.slice(0,Number(I)),F=new Map;let D=0,$=0,ke=[];try{L({texto:"Mirando tus fotos",hecho:0,total:x.length});for(let ie=0;ie<x.length&&Q.current;ie+=6){const de=x.slice(ie,ie+6);await Promise.all(de.map(async ze=>{let pe=null;try{pe=po(await xe(ze,72,{modo:"fast\
Format",red:!1,segundos:8}))}catch{pe=null}pe?F.set(ze.id,Vo(pe.bytes,pe.ancho,pe.alto)):D++})),$+=de.length,ie%30===0&&(L({texto:"Mirando tus fotos",hecho:$,total:x.length}),await Ze())}const Be=x.slice(0,$),Me=Ro(Be,F),Re=[];Q.current=!0;for(let ie=0;ie<Me.length&&Q.current;ie++){L({texto:"Comprobando cuáles son la misma foto",hecho:ie,total:Me.length});const de=new Map;for(const ze of Me[ie]){
let pe=null;try{const Lo=await xe(ze,384,{modo:"highQualityFormat",red:!1,segundos:8});pe=po(Lo??await xe(ze,384,{modo:"highQualityFormat",red:!0,segundos:20}))}catch{pe=null}pe?de.set(ze.id,Pt(pe.bytes,pe.ancho,pe.alto,_a,_a)):D++}Re.push(...zo(Me[ie],de))}const Qe={},ge=Re.flatMap(xt);for(let ie=0;ie<ge.length&&Q.current;ie++){L({texto:"Mirando si son el mismo archivo",hecho:ie,total:ge.length});
const de=await ro(ge[ie],!1);de&&(Qe[ge[ie].id]=de)}const Oa=ge.length>0?await go(new Set(ge.map(ie=>ie.id))):{},ka=Xt(Re,Be,F,Qe);i({...ka,mismas:Re,lista:Be,huellas:F,miradas:$,sinMirar:D,checksums:Qe,albumes:Oa}),M.poner(s?[]:A(ka[r])),O(0),ke=ka.parecidas.filter(ie=>ie.clase==="tomas")}catch(Be){await le("Al comparar fotos",Be)}s&&ke.length>0&&Q.current&&await ea(ke,!1),L(null)}async function Ra(){
Q.current=!0;const x={};try{for(let F=0;F<B.length&&Q.current;F++){L({texto:"Bajando para comprobar",hecho:F,total:B.length});const D=await ro(B[F],!0);D&&(x[B[F].id]=D)}if(n){const F={...n.checksums,...x},D=Xt(n.mismas,n.lista,n.huellas,F),$=new Set(W.flatMap(ke=>ke.fotos.map(Be=>Be.id)));i({...n,...D,checksums:F}),M.poner([...M.ids,...[...A(D.repetidas)].filter(ke=>!$.has(ke))])}}catch(F){await le(
"Al comprobar si son iguales",F)}L(null)}function V(){const x=M.ids;return!n||M.elegidas(ne).length===0?!1:W.every(F=>F.fotos.filter(D=>x.has(D.id)).every(D=>F.fotos.some($=>!x.has($.id)&&!!n.checksums[D.id]&&n.checksums[D.id]===n.checksums[$.id]&&eo(D,$,n.albumes).length===0)))}async function ce(){te(!0);try{const x=M.elegidas(ne),F=W.filter(ke=>ke.fotos.every(Be=>M.ids.has(Be.id))).length,D=l&&V()?
"Queda una copia exactamente igual de todo lo que elegiste.":F>0?"Ojo: en "+ee(F,"grupo","grupos")+" elegiste todas y no queda ninguna copia.":"",$=await Ta(x,D);$.length>0&&(t($),M.sacar($))}catch(x){await le("Al borrar "+r,x)}te(!1)}const ue=T?<Ka texto={T.texto}hecho={T.hecho}total={T.total}frenar={()=>{Q.current=!1}}/>:n?<U spacing={14}>
        <S font="subheadline"foregroundStyle="secondaryLabel">
          {ee(W.length,"grupo","grupos")+": "+_(se)+" de las "+_(n.miradas)+" fotos que miré ("+ae(se,n.miradas)+")."+(n.sinMirar>0?" No pude mirar "+_(n.sinMirar)+" ("+ae(n.sinMirar,n.miradas)+"), quizás porque están solo en iCloud.":"")+(l&&W.length>0?" En cada grupo todas son el mismo archivo. Dejé una sin marcar.":"")+(!l&&me>0?" "+(me===1?"1 grupo es":_(me)+" grupos son")+" de la misma fo\
to en archivos distintos ("+ae(me,W.length)+"). Marqué las de menor resolución; si preferís dejar otra, cambialo tocándolas.":"")}
        </S>
        {B.length>0?<U spacing={6}>
            <R title={"Bajar y comprobar las que faltan ("+_(B.length)+")"}systemImage="icloud.and.arrow.down"buttonStyle="bordered"disabled={G}action={()=>{He(Ra)}}/>
            <S font="footnote"foregroundStyle="secondaryLabel">Se ven iguales, pero están solo en iCloud. Hay que bajarlas para saber si son el mismo archivo. Conviene con Wi-Fi.</S>
          </U>:null}
        {!l&&J.length>0?<U spacing={6}>
            <R title="Buscar la mejor de cada grupo"systemImage="wand.and.stars"buttonStyle="borderedProminent"disabled={G}action={()=>{He(()=>ea(K,!1))}}/>
            <S font="footnote"foregroundStyle="secondaryLabel">{"Falta mirar "+ee(J.length,"grupo","grupos")+" de "+_(K.length)+" ("+ae(J.length,K.length)+"). Se fija si salió borrosa, oscura o quemada, y en cada cara si sonríe, si cerró los ojos o si quedó cortada. Todo en tu iPhone. Puede tardar. La primera vez baja unos 17 MB."}</S>
          </U>:null}
        {N.length>0?<R title={"Bajar de iCloud y mirar las que faltan ("+_(N.length)+")"}systemImage="icloud.and.arrow.down"disabled={G}action={()=>{He(()=>ea(K,!0))}}/>:null}
        {!l&&!s&&c.length>0?<We title="Qué ver"value={z}onChanged={x=>{Y(x),O(0)}}pickerStyle="segmented">
            <S tag="todas">Todas</S>
            <S tag="gente">Gente</S>
            <S tag="paisajes">Paisajes</S>
            <S tag="misma">Misma foto</S>
          </We>:null}
        {oe.length>0?<U spacing={8}>
            <R title={fe.length>0?"Elegir las que salieron mal ("+_(fe.length)+")":"No encontré ninguna que haya salido mal"}systemImage="hand.thumbsdown"buttonStyle="bordered"disabled={fe.length===0||G}action={()=>M.sumar(fe)}/>
            <R title="Dejar solo la mejor de cada grupo"systemImage="hand.thumbsup"buttonStyle="bordered"disabled={G}action={Jt}/>
          </U>:null}
        <R title="Comparar de nuevo"action={()=>i(null)}/>
        {W.length===0?<Ya icono="checkmark.circle"titulo={"No encontré "+(z==="paisajes"?"paisajes repetidos":z==="gente"?"tomas con gente":r)}texto={J.length>0&&(z==="paisajes"||z==="gente")?"Para separar gente y paisajes, primero tocá Buscar la mejor de cada grupo.":o?"Miré solo las fotos que me permitiste ver. Para comparar todas: "+Ft+".":"Podés comparar de nuevo con más fotos."}/>:null}
        {W.slice(Le*qe,(Le+1)*qe).map(x=><U key={x.clave}spacing={6}>
            <Nn grupo={x}juicio={Z(x)}marcas={M}comparar={Z(x)&&Z(x).personas.length>0?()=>j(x.clave):null}/>
            <En cotejo={_o(x,n)}/>
            <Ma fotos={Z(x)?.orden??x.fotos}marcas={M}nota={F=>{const D=Z(x),$=D?.notas.get(F.id);return{mejor:D?.mejor.id===F.id,texto:$?.texto,mala:$?.mala}}}pie={F=>(x.clase==="misma"&&Ge(F)===Ge(x.fotos[0])&&Ge(F)>Ge(x.fotos[x.fotos.length-1])?"mejor · ":"")+(F.favorita?"♥ ":"")+F.ancho+"×"+F.alto}/>
          </U>)}
        {Je>1?<De>
            <R title="Anterior"disabled={Le===0}action={()=>O(Le-1)}/>
            <Se/>
            <S font="footnote">{"Tanda "+(Le+1)+" de "+Je}</S>
            <Se/>
            <R title="Siguiente"disabled={Le>=Je-1}action={()=>O(Le+1)}/>
          </De>:null}
      </U>:<U spacing={14}>
        <S>
          {s?"Busca tomas casi iguales donde no aparece ninguna cara: paisajes, lugares, comida o cosas. De cada grupo te propone la mejor, para que dejes una.":l?"Junta solo las que son exactamente el mismo archivo, guardado más de una vez.":"Junta la misma foto guardada con distinta resolución, para que dejes la mejor, y las varias tomas de lo mismo."}
        </S>
        <We title="Cuántas mirar"value={I}onChanged={H}pickerStyle="segmented">
          <S tag="300">300</S>
          <S tag="1000">1.000</S>
          <S tag="5000">5.000</S>
          <S tag="todas">Todas</S>
        </We>
        <S font="footnote"foregroundStyle="secondaryLabel">
          {"Empieza por las más nuevas. Tenés "+_(e.fotos.length)+" fotos. La primera vez conviene probar con 300. Si dos fotos parecen iguales y alguna está solo en iCloud, la baja para comprobarlo."}
        </S>
        <R title="Empezar a comparar"systemImage="magnifyingglass"buttonStyle="borderedProminent"action={()=>{He(La)}}/>
      </U>;return<Oe navigationTitle={l?"Fotos repetidas":s?"Paisajes":"Fotos parecidas"}navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ne volver={a}/>}}safeAreaInset={n&&!T&&W.length>0?{bottom:{content:<Aa marcas={M}fotos={ne}unidad="fotos"ocupada={G}borrarAhora={ce}/>}}:void 0}sheet={{isPresented:Ue!==null,onChanged:x=>{x||j(null)},content:Ue&&Z(Ue)?<Dn grupo={Ue}juicio={Z(Ue)}marcas={M}cerrar={()=>j(
null)}/>:<U/>}}>
    <U padding={16}>{ue}</U>
  </Oe>}function Fo({titulo:e,detalle:a,marcada:t,alTocar:o,foto:r,renombrar:s}){return<De spacing={12}>
    <De spacing={12}contentShape="rect"onTapGesture={o}frame={{maxWidth:"infinity",alignment:"leading"}}>
      <Ee systemName={t?"checkmark.circle.fill":"circle"}foregroundStyle={t?"systemBlue":"tertiaryLabel"}/>
      {r?<Mo foto={r}lado={48}/>:null}
      <U alignment="leading"spacing={2}>
        <S>{e}</S>
        <S font="footnote"foregroundStyle="secondaryLabel">{a}</S>
      </U>
      <Se/>
    </De>
    {s?<R action={s}buttonStyle="borderless"><Ee systemName="pencil"foregroundStyle="systemBlue"/></R>:null}
  </De>}async function qa(e,a){let t=0;for(let o=0;o<e.length;o++)t+=await ln(e[o].titulo,e[o].fotos),a(o+1);await Dialog.alert({title:"Listo",message:ee(e.length,"álbum armado","álbumes armados")+", con "+ee(t,"foto agregada","fotos agregadas")+". Los ves en Fotos > Álbumes. Las fotos siguen también en tu galería.",buttonLabel:"Entendido"})}function Rn({biblio:e,volver:a}){const[t,o]=E("mes"),
[r,s]=E([]),[n,i]=E(null),l=Ie(()=>e.fotos.filter(M=>!M.captura),[e]),c=Ie(()=>Uo(l,t),[l,t]);async function A(){const M=c.filter(C=>r.includes(C.orden));if(await Dialog.confirm({title:"¿Armar "+ee(M.length,"álbum","álbumes")+"?",message:"Se crean en la app Fotos. No se mueve ni se borra ninguna foto.",cancelLabel:"Cancelar",confirmLabel:"Armar"})){i(0);try{await qa(M,i),s([])}catch(C){await le(
"Al armar álbumes por fecha",C)}i(null)}}return<Ca navigationTitle="Álbumes por fecha"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ne volver={a}/>}}>
    <Ae footer={<S>Las capturas de pantalla no se incluyen.</S>}>
      <We title="Un álbum por"value={t}onChanged={M=>{o(M),s([])}}pickerStyle="segmented">
        <S tag="mes">Mes</S>
        <S tag="anio">Año</S>
      </We>
      {n!==null?<S>{"Armando: "+n+" de "+r.length+" ("+ae(n,r.length)+")"}</S>:<R title={r.length===0?"Elegí abajo qué álbumes querés":"Armar "+ee(r.length,"álbum","álbumes")}disabled={r.length===0}action={()=>{A()}}/>}
    </Ae>
    <Ae>
      {c.map(M=><Fo key={M.orden}titulo={M.titulo}detalle={ee(M.fotos.length,"foto","fotos")+" ("+ae(M.fotos.length,l.length)+")"}marcada={r.includes(M.orden)}alTocar={()=>s(P=>P.includes(M.orden)?P.filter(C=>C!==M.orden):[...P,M.orden])}/>)}
    </Ae>
  </Ca>}function On({biblio:e,volver:a}){const[t,o]=E(null),[r,s]=E(0),[n,i]=E({}),[l,c]=E([]),[A,M]=E(""),P=_e(!0);Te(()=>{P.current=!0;async function N(){try{await Ze();const k=[];for(let q=0;q<e.fotos.length&&P.current;q++){const j=e.fotos[q],I=j.asset.location;I&&!j.captura&&k.push({foto:j,lat:I.latitude,lon:I.longitude}),q%500===499&&await Ze()}if(!P.current)return;s(k.length),o(Jo(k))}catch(k){
await le("Al buscar lugares",k),o([])}}return N(),()=>{P.current=!1}},[]);async function C(N){const k=await Dialog.prompt({title:"¿Qué lugar es?",message:"Ese va a ser el nombre del álbum.",defaultValue:n[N.clave]??"",placeholder:"Por ejemplo: Bariloche",cancelLabel:"Cancelar",confirmLabel:"Guardar"});k&&k.trim()&&i(q=>({...q,[N.clave]:k.trim()}))}async function z(){if(!t||!await Dialog.confirm(
{title:"¿Buscar los nombres?",message:"Para saber cómo se llama cada zona, el iPhone le pregunta al servicio de mapas de Apple. Se manda la ubicación aproximada de cada zona, nunca las fotos. Si preferís no hacerlo, ponele nombre vos con el lápiz.",cancelLabel:"No",confirmLabel:"Buscar"}))return;const k=t.slice(0,30);for(let q=0;q<k.length&&P.current;q++){M("Buscando nombres: "+(q+1)+" de "+k.
length+" ("+ae(q+1,k.length)+")");const j=k[q];if(!n[j.clave]){try{const I=await Location.reverseGeocode({latitude:Number(j.lat.toFixed(2)),longitude:Number(j.lon.toFixed(2)),locale:"es-AR"}),H=I&&I[0],T=H?H.locality||H.administrativeArea||H.name:null;T&&i(L=>({...L,[j.clave]:L[j.clave]??T}))}catch{}await new Promise(I=>setTimeout(()=>I(),1200))}}M("")}async function Y(){if(!t)return;const N=t.filter(
j=>l.includes(j.clave));if(N.some(j=>!n[j.clave])){await Dialog.alert({message:'Ponele nombre a los lugares elegidos con el lápiz, o tocá "Buscar los nombres".',buttonLabel:"Entendido"});return}const k=new Map;for(const j of N)k.set(n[j.clave],[...k.get(n[j.clave])??[],...j.fotos]);if(await Dialog.confirm({title:"¿Armar "+ee(k.size,"álbum","álbumes")+"?",message:"Se crean en la app Fotos. No \
se mueve ni se borra ninguna foto.",cancelLabel:"Cancelar",confirmLabel:"Armar"})){try{await qa([...k].map(([j,I])=>({titulo:j,fotos:I})),j=>M("Armando: "+j+" de "+k.size+" ("+ae(j,k.size)+")")),c([])}catch(j){await le("Al armar álbumes por lugar",j)}M("")}}return<Ca navigationTitle="Álbumes por lugar"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ne volver={a}/>}}>
    <Ae footer={<S>
      {t?_(r)+" de tus "+_(e.fotos.length)+" fotos guardaron dónde se sacaron ("+ae(r,e.fotos.length)+").":""}
    </S>}>
      {t===null?<S>Buscando lugares…</S>:A?<S>{A}</S>:<R title="Buscar los nombres"systemImage="map"disabled={t.length===0}action={()=>{z()}}/>}
      {t&&!A?<R title={l.length===0?"Elegí abajo qué lugares querés":"Armar álbumes con "+ee(l.length,"lugar","lugares")}disabled={l.length===0}action={()=>{Y()}}/>:null}
    </Ae>
    <Ae>
      {(t??[]).map((N,k)=><Fo key={N.clave}foto={N.fotos[0]}titulo={n[N.clave]??"Lugar "+(k+1)}detalle={ee(N.fotos.length,"foto","fotos")+" ("+ae(N.fotos.length,r)+") · "+Ga(N.fotos[N.fotos.length-1].fecha)+" a "+Ga(N.fotos[0].fecha)}marcada={l.includes(N.clave)}alTocar={()=>c(q=>q.includes(N.clave)?q.filter(j=>j!==N.clave):[...q,N.clave])}renombrar={()=>{C(N)}}/>)}
      {t&&t.length===0?<S>No encontré lugares con suficientes fotos.</S>:null}
    </Ae>
  </Ca>}function In({biblio:e,volver:a,quitar:t}){const[o,r]=E("200"),[s,n]=E(null),[i,l]=E(null),[c,A]=E(0),[M,P]=E([]),[C,z]=E(""),[Y,N]=E(!1),k=Fa(()=>new Set),q=_e(!0);Te(()=>()=>{q.current=!1},[]);const j=e.fotos.filter(O=>!O.captura),I=new Set(j.map(O=>O.id)),H=C.trim().toLowerCase(),T=(i??[]).filter(O=>I.has(O.foto.id)&&(!H||O.texto.includes(H))).map(O=>O.foto);async function L(O,Q){if(Q)return xe(
O,1200,{modo:"highQualityFormat",red:!0,segundos:40});const X=await xe(O,1200,{modo:"highQualityFormat",red:!1,segundos:8});if(X)return X;const Z=await xe(O,1200,{modo:"fastFormat",red:!1,segundos:5});return Z&&Math.max(Z.width,Z.height)>=800?Z:null}async function G(O){q.current=!0;const Q=O?M.filter(J=>I.has(J.id)):j.slice(0,Number(o)),X=O&&i?[...i]:[],Z=[];let K=0;try{for(const J of Q){if(!q.current)
break;(O||K%3===0)&&(n({hecho:K,total:Q.length,bajando:O}),await Ze());try{const W=await L(J,O);if(!W)Z.push(J);else{const oe=()=>Vision.recognizeText(W,{recognitionLevel:"fast",recognitionLanguages:["es-ES","en-US"]}),fe=await oe().catch(async me=>{if(!Mt)throw me;return await At(),oe()});fe.text.replace(/\s/g,"").length>=No&&X.push({foto:J,texto:fe.text.toLowerCase()})}}catch{Z.push(J)}K++}X.sort(
(J,W)=>W.foto.fecha-J.foto.fecha),l(X),O?P([...Z,...Q.slice(K)]):(P(Z),A(K))}catch(J){await le("Al leer papeles",J)}n(null)}async function te(){const O=k.elegidas(T),Q=O.length>0?O:T,X=await Dialog.prompt({title:"Nombre del álbum",message:"Van "+ee(Q.length,"foto","fotos")+". Siguen también en tu galería.",defaultValue:"Papeles y comprobantes",cancelLabel:"Cancelar",confirmLabel:"Armar"});if(!(!X||
!X.trim())){N(!0);try{await qa([{titulo:X.trim(),fotos:Q}],()=>{})}catch(Z){await le("Al armar el álbum de papeles",Z)}N(!1)}}async function re(){N(!0);try{const O=await Ta(k.elegidas(T),"");O.length>0&&(t(O),k.sacar(O))}catch(O){await le("Al borrar papeles",O)}N(!1)}return<Oe navigationTitle="Papeles y comprobantes"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ne volver={a}/>}}safeAreaInset={i&&
!s&&T.length>0?{bottom:{content:<Aa marcas={k}fotos={T}unidad="fotos"ocupada={Y}borrarAhora={re}/>}}:void 0}>
    <U spacing={14}padding={16}>
      {s?<Ka texto={s.bajando?"Bajando y leyendo tus fotos":"Leyendo el texto de tus fotos"}hecho={s.hecho}total={s.total}frenar={()=>{q.current=!1}}/>:i===null?<U spacing={14}>
            <S>Busca fotos con bastante texto, como recibos, facturas o apuntes, para juntarlas en un álbum o borrarlas. El texto se lee en tu iPhone.</S>
            <We title="Cuántas mirar"value={o}onChanged={r}pickerStyle="segmented">
              <S tag="200">200</S>
              <S tag="500">500</S>
              <S tag="2000">2.000</S>
            </We>
            <S font="footnote"foregroundStyle="secondaryLabel">Empieza por las más nuevas. Es lo más lento de la app.</S>
            <R title="Empezar a leer"systemImage="doc.text.magnifyingglass"buttonStyle="borderedProminent"action={()=>{He(()=>G(!1))}}/>
          </U>:<U spacing={14}>
            <S font="subheadline"foregroundStyle="secondaryLabel">
              {ee(T.length,"foto con texto","fotos con texto")+" de "+_(c)+" que miré ("+ae(T.length,c)+")."+(M.length>0?" Quedaron sin leer "+_(M.length)+" ("+ae(M.length,c)+"), quizás porque están solo en iCloud.":"")}
            </S>
            {M.length>0?<U spacing={6}>
                <R title={"Bajar y leer las que faltan ("+_(M.length)+")"}systemImage="icloud.and.arrow.down"buttonStyle="bordered"disabled={Y}action={()=>{He(()=>G(!0))}}/>
                <S font="footnote"foregroundStyle="secondaryLabel">Usa internet y puede tardar: conviene con Wi-Fi. Podés frenar cuando quieras.</S>
              </U>:null}
            <Tt title="Buscar una palabra"prompt="Por ejemplo: factura"value={C}onChanged={z}textFieldStyle="roundedBorder"/>
            <De>
              <Ht marcas={k}fotos={T}ocupada={Y}armar={()=>{te()}}/>
              <Se/>
              <R title="Leer de nuevo"action={()=>{l(null),k.poner([])}}/>
            </De>
            {T.length===0?<Ya icono="doc.text"titulo="No encontré papeles"texto="Probá con otra palabra o con más fotos."/>:<Ma fotos={T}marcas={k}/>}
          </U>}
    </U>
  </Oe>}function Gn({biblio:e,volver:a,quitar:t}){const[o,r]=E(null),[s,n]=E("300"),[i,l]=E(null),[c,A]=E([]),[M,P]=E(""),[C,z]=E(null),[Y,N]=E(0),[k,q]=E(!1),j=Fa(()=>new Set),I=_e(!0);Te(()=>{let B=!0;return vn().then(ne=>{B&&r(ne)}),()=>{B=!1,I.current=!1}},[]);const H=Ie(()=>e.fotos.filter(B=>!B.captura),[e]),T=Ie(()=>o?H.filter(B=>o[B.id]):[],[H,o]),L=Ie(()=>{const B=new Map;for(const ne of T)
for(const[se,qe]of o[ne.id])qe<mn||!Ea[se]||(B.has(se)?B.get(se).push(ne):B.set(se,[ne]));return[...B].map(([ne,se])=>({c:ne,fotos:se})).sort((ne,se)=>se.fotos.length-ne.fotos.length)},[T]),G=Ke(M.trim()).split(/\s+/).filter(B=>B.length>0),te=B=>B.length>3?B.replace(/(es|s)$/,""):B,re=L.filter(B=>G.every(ne=>(" "+Ea[B.c].busca).includes(" "+te(ne)))),O=C===null?null:L.find(B=>B.c===C)??null,Q=O?O.
fotos:[],X=Math.max(1,Math.ceil(Q.length/Pe)),Z=Math.min(Y,X-1);function K(B){z(B),N(0),j.poner([])}async function J(B){I.current=!0;const ne=s==="todas"?H:H.slice(0,Number(s)),se={...o??{}},{sinVer:qe,error:Je}=await zt({fotos:B?c:ne.filter(Le=>!se[Le.id]),lado:416,bajar:B,texto:B?"Bajando y mirando tus fotos":"Mirando qué hay en tus fotos",abrir:pn,setPaso:l,sigue:()=>I.current,anotar:(Le,Ue)=>{
se[Le.id]=Ue},guardar:()=>Po(se)});Je&&await le("Al reconocer animales y cosas",Je),await Po(se),r(se),A(qe),l(null)}async function W(){const B=j.elegidas(Q),ne=B.length>0?B:Q,se=await Dialog.prompt({title:"Nombre del álbum",message:"Van "+ee(ne.length,"foto","fotos")+". Siguen también en tu galería.",defaultValue:O?Ea[O.c].nombre:"",cancelLabel:"Cancelar",confirmLabel:"Armar"});if(!(!se||!se.trim())){
q(!0);try{await qa([{titulo:se.trim(),fotos:ne}],()=>{})}catch(qe){await le("Al armar el álbum",qe)}q(!1)}}async function oe(){q(!0);try{const B=await Ta(j.elegidas(Q),"");B.length>0&&(t(B),j.sacar(B))}catch(B){await le("Al borrar",B)}q(!1)}if(i||!o)return<Oe navigationTitle="Animales y cosas"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ne volver={a}/>}}>
    <U padding={16}>
      {i?<Ka texto={i.texto}hecho={i.hecho}total={i.total}frenar={()=>{I.current=!1}}/>:<Na/>}
    </U>
  </Oe>;if(O)return<Oe navigationTitle={Ea[O.c].nombre}navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ne volver={()=>K(null)}/>}}safeAreaInset={{bottom:{content:<Aa marcas={j}fotos={Q}unidad="fotos"ocupada={k}borrarAhora={oe}/>}}}>
    <U spacing={14}padding={16}>
      <S font="subheadline"foregroundStyle="secondaryLabel">
        {ee(Q.length,"foto","fotos")+" de las "+_(T.length)+" que miré ("+ae(Q.length,T.length)+"). El reconocedor se puede equivocar: mirá antes de borrar."}
      </S>
      <Ht marcas={j}fotos={Q}ocupada={k}armar={()=>{W()}}/>
      <Ma key={"tanda"+Z}fotos={Q.slice(Z*Pe,(Z+1)*Pe)}marcas={j}/>
      {X>1?<De>
          <R title="Anterior"disabled={Z===0}action={()=>N(Z-1)}/>
          <Se/>
          <S font="footnote">{"Tanda "+(Z+1)+" de "+X}</S>
          <Se/>
          <R title="Siguiente"disabled={Z>=X-1}action={()=>N(Z+1)}/>
        </De>:null}
    </U>
  </Oe>;const me=(s==="todas"?H:H.slice(0,Number(s))).filter(B=>!o[B.id]).length;return<Ca navigationTitle="Animales y cosas"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ne volver={a}/>}}>
    <Ae header={<S>Mirar mis fotos</S>}footer={<S>{"Se mira todo en tu iPhone. La primera vez baja el reconocedor, unos 6 MB. Empieza por las más nuevas y no mira dos veces la misma. No incluye capturas de pantalla."}</S>}>
      <We title="Cuántas mirar"value={s}onChanged={n}pickerStyle="segmented">
        <S tag="300">300</S>
        <S tag="1000">1.000</S>
        <S tag="5000">5.000</S>
        <S tag="todas">Todas</S>
      </We>
      <S foregroundStyle="secondaryLabel">
        {"Ya miré "+_(T.length)+" de "+_(H.length)+" fotos ("+ae(T.length,H.length)+")."}
      </S>
      <R title={me>0?"Mirar "+ee(me,"foto","fotos"):"Esas ya están todas miradas"}systemImage="eye"disabled={me===0}action={()=>{He(()=>J(!1))}}/>
      {c.length>0?<R title={"Bajar de iCloud y mirar las que faltan ("+_(c.length)+")"}systemImage="icloud.and.arrow.down"action={()=>{He(()=>J(!0))}}/>:null}
    </Ae>
    {T.length>0?<Ae header={<S>Qué encontré</S>}>
        <Tt title="Buscar"prompt="Por ejemplo: perro, torta, celular"value={M}onChanged={P}/>
        {re.map(B=><Fe key={"cosa"+B.c}icono={B.c===0?"person.2":"photo"}color={B.c===0?"systemBlue":"systemGreen"}titulo={Ea[B.c].nombre}detalle={ee(B.fotos.length,"foto","fotos")+" ("+ae(B.fotos.length,T.length)+")"}abrir={()=>K(B.c)}/>)}
        {re.length===0?<S foregroundStyle="secondaryLabel">{G.length>0?"No encontré eso. Conoce unas 80 cosas, como perro, auto, torta o celular. Para buscar a alguien por su cara, entrá a Personas.":"No encontré personas ni cosas conocidas en las que miré."}</S>:null}
      </Ae>:null}
  </Ca>}function Hn(e,a){const t=new Map;for(const o of e)for(const r of a.fotos[o.id]??[]){if(!r[6])continue;const s=a.nombres[r[6]]??null,n=s?"n:"+Ke(s):"g:"+r[6],i=t.get(n);if(!i){t.set(n,{clave:n,nombre:s,grupos:[r[6]],fotos:[o],tapa:{foto:o,cara:r}});continue}i.grupos.includes(r[6])||i.grupos.push(r[6]),i.fotos[i.fotos.length-1]!==o&&i.fotos.push(o),r[2]*r[3]*r[4]>i.tapa.cara[2]*i.tapa.cara[3]*
i.tapa.cara[4]&&(i.tapa={foto:o,cara:r})}return[...t.values()].sort((o,r)=>+!!r.nombre-+!!o.nombre||r.fotos.length-o.fotos.length)}function $a({foto:e,cara:a,lado:t,grande:o}){const[r,s]=E(null);return Te(()=>{let n=!0;return s(null),Et(async()=>{if(!n)return;const i={red:!0,segundos:20},l=o?Math.round(Math.min(1600,Math.max(800,3e5/Math.max(1,a[2])))):800,c=await xe(e,l,{...i,modo:"highQualityFor\
mat"})??await xe(e,800,{modo:"fastFormat",red:!1,segundos:5});if(!n||!c)return;const A=c.width,M=c.height,P=Math.max(a[2]*A,a[3]*M)/1e3*.7,C=(a[0]+a[2]/2)*A/1e3,z=(a[1]+a[3]/2)*M/1e3;let Y=null;try{Y=c.croppedTo({x:C-P,y:z-P,width:P*2,height:P*2})}catch{}s(Y??c)}),()=>{n=!1}},[e.id,a[0],a[1]]),<Sa frame={{width:t,height:t}}background="secondarySystemGroupedBackground"clipShape={o?"rect":"circle"}>
    {r?<Ee image={r}resizable={!0}scaleToFill={!0}frame={{width:t,height:t}}clipped={!0}/>:<Ee systemName="person"foregroundStyle="tertiaryLabel"/>}
  </Sa>}function Jn({marcas:e,fotos:a,nombre:t,ocupada:o,sacar:r}){const s=Xe(e,()=>a.some(n=>e.ids.has(n.id)));return<R title={t?"No es "+t:"No es la misma persona"}systemImage="person.crop.circle.badge.xmark"disabled={!s||o}action={r}/>}function Un({biblio:e,volver:a,quitar:t}){const[o,r]=E(null),[s,n]=E("300"),[i,l]=E(null),[c,A]=E([]),[M,P]=E(""),[C,z]=E(null),[Y,N]=E(!1),[k,q]=E(0),[j,I]=E(!1),
H=Fa(()=>new Set),T=_e(!0);Te(()=>{let V=!0;return wn().then(ce=>{V&&r(ce)}),()=>{V=!1,T.current=!1}},[]);const L=Ie(()=>e.fotos.filter(V=>!V.captura),[e]),G=Ie(()=>o?L.filter(V=>o.fotos[V.id]):[],[L,o]),te=Ie(()=>o?Hn(G,o):[],[G,o]),re=Ie(()=>G.some(V=>o.fotos[V.id].some(ce=>!ce[6])),[G]),O=Ke(M.trim()),Q=te.filter(V=>!V.nombre&&V.fotos.length===1),X=te.filter(V=>O?!!V.nombre&&Ke(V.nombre).includes(
O):Y||V.nombre||V.fotos.length>1),Z=Math.max(1,Math.ceil(X.length/Pe)),K=C===null?null:te.find(V=>V.grupos.includes(C))??null,J=K?K.fotos:[],W=K?Math.max(1,Math.ceil(J.length/Pe)):Z,oe=Math.min(k,W-1);function fe(V){z(V),q(0),H.poner([])}const me=()=>({fotos:Object.fromEntries(Object.entries(o.fotos).map(([V,ce])=>[V,ce.map(ue=>[...ue])])),nombres:{...o.nombres}});async function B(V){try{await xo(
V)}catch(ce){await le("Al guardar los nombres y las caras",ce)}r(V)}async function ne(V){T.current=!0;const ce=s==="todas"?L:L.slice(0,Number(s)),ue=me(),{sinVer:x,error:F}=await zt({fotos:V?c:ce.filter(D=>!ue.fotos[D.id]),lado:800,bajar:V,texto:V?"Bajando y buscando caras":"Buscando caras en tus fotos",abrir:bn,setPaso:l,sigue:()=>T.current,anotar:(D,$)=>{ue.fotos[D.id]=$},guardar:()=>xo(ue),alFinal:async D=>{
const $=Object.values(ue.fotos).flat();$.some(ke=>!ke[6])&&(l({texto:"Juntando las caras que se parecen",hecho:$.length,total:$.length}),await Ze(),await D.agrupar($))}});F&&await le("Al buscar caras",F),await B(ue),A(x),l(null)}async function se(V){const ue=(await Dialog.prompt({title:V.nombre?"Cambiar el nombre":"¿Quién es?",message:"El nombre queda guardado solo en tu iPhone.",defaultValue:V.
nombre??"",cancelLabel:"Cancelar",confirmLabel:"Guardar"})??"").trim().replace(/\s+/g," ");if(!ue)return;const x=te.find(D=>D!==V&&D.nombre&&Ke(D.nombre)===Ke(ue));if(x&&!await Dialog.confirm({title:"Ya tenés a "+x.nombre,message:"¿Es la misma persona? Si es así, junto las fotos de las dos.",cancelLabel:"No, es otra",confirmLabel:"Sí, juntarlas"}))return;const F=me();for(const D of V.grupos)F.
nombres[D]=x?x.nombre:ue;q(0),await B(F)}async function qe(V){const ce=me(),ue=H.elegidas(J);let x=Object.values(ce.fotos).flat().reduce((F,D)=>Math.max(F,D[6]),0);for(const F of Object.keys(ce.nombres))x=Math.max(x,Number(F));for(const F of ue)for(const D of ce.fotos[F.id])V.grupos.includes(D[6])&&(D[6]=++x);H.poner([]),ue.length===J.length&&fe(null),await B(ce)}async function Je(V){const ce=H.elegidas(
J),ue=ce.length>0?ce:J,x=await Dialog.prompt({title:"Nombre del álbum",message:"Van "+ee(ue.length,"foto","fotos")+". Siguen también en tu galería.",defaultValue:V.nombre??"",cancelLabel:"Cancelar",confirmLabel:"Armar"});if(!(!x||!x.trim())){I(!0);try{await qa([{titulo:x.trim(),fotos:ue}],()=>{})}catch(F){await le("Al armar el álbum",F)}I(!1)}}async function Le(){I(!0);try{const V=await Ta(H.elegidas(
J),"");V.length>0&&(t(V),H.sacar(V))}catch(V){await le("Al borrar",V)}I(!1)}async function Ue(){await Dialog.confirm({title:"¿Olvidar todas las caras?",message:"Borra los nombres y las medidas de las caras que guardó la app. Tus fotos no se tocan.",cancelLabel:"Cancelar",confirmLabel:"Olvidar"})&&(A([]),await B({fotos:{},nombres:{}}))}const ea=W>1?<De>
      <R title="Anterior"buttonStyle="borderless"disabled={oe===0}action={()=>q(oe-1)}/>
      <Se/>
      <S font="footnote">{"Tanda "+(oe+1)+" de "+W}</S>
      <Se/>
      <R title="Siguiente"buttonStyle="borderless"disabled={oe>=W-1}action={()=>q(oe+1)}/>
    </De>:null;if(i||!o)return<Oe navigationTitle="Personas"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ne volver={a}/>}}>
    <U padding={16}>
      {i?<Ka texto={i.texto}hecho={i.hecho}total={i.total}frenar={()=>{T.current=!1}}/>:<Na/>}
    </U>
  </Oe>;if(K)return<Oe navigationTitle={K.nombre??"¿Quién es?"}navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ne volver={()=>fe(null)}/>}}safeAreaInset={{bottom:{content:<Aa marcas={H}fotos={J}unidad="fotos"ocupada={j}borrarAhora={Le}/>}}}>
    <U spacing={14}padding={16}>
      <$a foto={K.tapa.foto}cara={K.tapa.cara}lado={96}/>
      <R title={K.nombre?"Cambiar el nombre":"Ponerle nombre"}systemImage="pencil"buttonStyle="borderedProminent"disabled={j}action={()=>{se(K)}}/>
      <S font="subheadline"foregroundStyle="secondaryLabel">
        {ee(J.length,"foto","fotos")+" de las "+_(G.length)+" que miré ("+ae(J.length,G.length)+"). Puede confundir caras: si una no es, elegila y sacala de acá."}
      </S>
      <Jn marcas={H}fotos={J}nombre={K.nombre}ocupada={j}sacar={()=>{qe(K)}}/>
      <Ht marcas={H}fotos={J}ocupada={j}armar={()=>{Je(K)}}/>
      <Ma key={"tanda"+oe}fotos={J.slice(oe*Pe,(oe+1)*Pe)}marcas={H}/>
      {ea}
    </U>
  </Oe>;const La=(s==="todas"?L:L.slice(0,Number(s))).filter(V=>!o.fotos[V.id]).length,Ra=Gt();return<Oe navigationTitle="Personas"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ne volver={a}/>}}>
    <U spacing={14}padding={16}>
      {te.length>0?<Tt title="Buscar"prompt="Buscar por nombre"value={M}onChanged={V=>{P(V),q(0)}}textFieldStyle="roundedBorder"/>:null}
      {X.length>0?<St columns={Array.from({length:za},()=>({size:Ra,spacing:4}))}spacing={14}>
          {X.slice(oe*Pe,(oe+1)*Pe).map(V=><R key={V.clave}buttonStyle="plain"action={()=>fe(V.grupos[0])}>
            <U spacing={4}contentShape="rect">
              <$a foto={V.tapa.foto}cara={V.tapa.cara}lado={Ra-16}/>
              <S font="subheadline"lineLimit={1}>{V.nombre??"¿Quién es?"}</S>
              <S font="caption"foregroundStyle="secondaryLabel">{ee(V.fotos.length,"foto","fotos")+" ("+ae(V.fotos.length,G.length)+")"}</S>
            </U>
          </R>)}
        </St>:te.length>0?<S foregroundStyle="secondaryLabel">{O?"No hay nadie con ese nombre. Tocá una cara y ponéselo.":"Nadie sale en más de una foto de las que miré."}</S>:G.length>0&&!re?<S foregroundStyle="secondaryLabel">No encontré caras en las que miré.</S>:null}
      {ea}
      {!O&&Q.length>0?<R title={Y?"Ocultar a quienes salen una sola vez":"Ver también a quienes salen una sola vez ("+_(Q.length)+")"}action={()=>{N(!Y),q(0)}}/>:null}
      <S font="headline">Buscar caras en mis fotos</S>
      <We title="Cuántas mirar"value={s}onChanged={n}pickerStyle="segmented">
        <S tag="300">300</S>
        <S tag="1000">1.000</S>
        <S tag="5000">5.000</S>
        <S tag="todas">Todas</S>
      </We>
      <S font="subheadline"foregroundStyle="secondaryLabel">
        {"Ya miré "+_(G.length)+" de "+_(L.length)+" fotos ("+ae(G.length,L.length)+")."}
      </S>
      <R title={La>0?"Buscar en "+ee(La,"foto","fotos"):re?"Terminar de juntar las caras":"Esas ya están todas miradas"}systemImage="person.crop.circle.badge.questionmark"buttonStyle="borderedProminent"disabled={La===0&&!re}action={()=>{He(()=>ne(!1))}}/>
      {c.length>0?<R title={"Bajar de iCloud y mirar las que faltan ("+_(c.length)+")"}systemImage="icloud.and.arrow.down"action={()=>{He(()=>ne(!0))}}/>:null}
      <S font="footnote"foregroundStyle="secondaryLabel">El iPhone no comparte con otras apps los nombres que ya les pusiste a las personas en Fotos, así que acá se ponen de nuevo. Se mira todo en tu iPhone. La primera vez baja el reconocedor de caras, unos 14 MB. Si una persona aparece dos veces, poneles el mismo nombre y se juntan.</S>
      {te.length>0?<R title="Olvidar todas las caras"role="destructive"action={()=>{Ue()}}/>:null}
    </U>
  </Oe>}function _n({volver:e}){return<Ca navigationTitle="Tus fotos y los permisos"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ne volver={e}/>}}>
    <Ae header={<S>Qué permiso pide</S>}>
      <S>Acceso a todas tus fotos. Lo necesita para mostrarlas, compararlas, armar álbumes y borrar las que elijas.</S>
      <S>El permiso queda a nombre de Scripting, la app donde corre esta. Lo cambiás en Configuración, Privacidad y seguridad, Fotos, Scripting.</S>
    </Ae>
    <Ae header={<S>Qué hace con ellas</S>}>
      <S>Las mira en el teléfono. Este código no manda fotos a ningún lado ni guarda copias.</S>
      <S>Si una foto está solo en iCloud, el iPhone la baja para mostrártela.</S>
      <S>"Personas" y "Animales y cosas" usan reconocedores de otros autores que se bajan de GitHub. Corren en el teléfono, en una página sin acceso a internet. Guardan en el teléfono una lista de qué vieron en cada foto.</S>
      <S>Para elegir la mejor toma, "Parecidas" y "Paisajes" usan los mismos reconocedores y guardan en el teléfono qué encontraron en cada foto.</S>
      <S>"Personas" también guarda en el teléfono las medidas de cada cara y los nombres que escribas. No salen de ahí, y los borrás desde esa misma pantalla.</S>
      <S>Solo si tocás "Buscar los nombres" en Álbumes por lugar, se le pregunta a Apple cómo se llama cada zona.</S>
    </Ae>
    <Ae header={<S>Versiones nuevas</S>}>
      <S>Al abrir, la app pregunta en GitHub si hay una versión nueva. No manda nada tuyo. Solo la instala si leés los cambios y aceptás.</S>
    </Ae>
    <Ae header={<S>Cómo borra</S>}>
      <S>Elegís, confirmás en la app y después te pregunta el iPhone. Lo borrado queda unos 30 días en Fotos, en "Eliminado".</S>
    </Ae>
  </Ca>}function Fe({icono:e,color:a,titulo:t,detalle:o,abrir:r}){return<R action={r}buttonStyle="plain">
    <De spacing={14}contentShape="rect"padding={{vertical:4}}>
      <Ee systemName={e}font="title2"foregroundStyle={a}frame={{width:34}}/>
      <U alignment="leading"spacing={2}>
        <S font="headline">{t}</S>
        <S font="footnote"foregroundStyle="secondaryLabel">{o}</S>
      </U>
      <Se/>
      <Ee systemName="chevron.right"foregroundStyle="tertiaryLabel"/>
    </De>
  </R>}function Qn({sistema:e}){const a=_t.useDismiss(),[t,o]=E("inicio"),[r,s]=E(null),[n,i]=E(null),[l,c]=E("bienvenida"),[A,M]=E(!1);async function P(){c("leyendo");try{if(typeof Photos.fetchAssets!="function"){await Dialog.alert({title:"Falta actualizar",message:"Actualizá la app Scripting desde el App Store y volvé a abrir esto.",buttonLabel:"Entendido"}),c("bienvenida");return}const I=await Zo();
await Xo();const H=Photos.authorizationStatus("readWrite");if(H==="denied"||H==="restricted"){c("sinPermiso");return}M(H==="limited"),s(I),c("listo"),Storage.set("yaEmpezo",!0)}catch(I){const H=Photos.authorizationStatus("readWrite");if(H==="denied"||H==="restricted"){c("sinPermiso");return}c("bienvenida"),Yo(I)?c("sinPermiso"):await le("Al leer la galería",I)}}Te(()=>{e.listo(),Storage.get("yaEm\
pezo")&&P()},[]);function C(I){const H=new Set(I),T=L=>!H.has(L.id);s(L=>L&&{fotos:L.fotos.filter(T),videos:L.videos.filter(T)}),i(L=>{if(!L)return L;const G=te=>te.map(re=>({...re,fotos:re.fotos.filter(T)})).filter(re=>re.fotos.length>1);return{...L,repetidas:G(L.repetidas),parecidas:G(L.parecidas),mismas:G(L.mismas),lista:L.lista.filter(T)}})}const z=()=>o("inicio"),Y=<R title="Cerrar"action={()=>a()}/>;
if(t==="privacidad")return<Ve><_n volver={z}/></Ve>;if(!r||l!=="listo")return<Ve>
      <U spacing={18}padding={24}navigationTitle="Ordenar mi galería"navigationBarTitleDisplayMode="inline"toolbar={{cancellationAction:Y}}frame={{maxWidth:"infinity",maxHeight:"infinity"}}>
        <Ee systemName="photo.on.rectangle.angled"font="largeTitle"foregroundStyle="systemBlue"/>
        {l==="leyendo"?<U spacing={12}>
            <Na/>
            <S>Leyendo tu galería…</S>
          </U>:l==="sinPermiso"?<U spacing={12}>
              <S font="headline">Falta el permiso para ver tus fotos</S>
              <S multilineTextAlignment="center">{"Dáselo en "+Ft+". Después volvé y tocá Reintentar."}</S>
              <R title="Reintentar"buttonStyle="borderedProminent"action={()=>{P()}}/>
            </U>:<U spacing={12}>
              <S font="title2">Ordená tus fotos sin subirlas a ningún lado</S>
              <S multilineTextAlignment="center">El iPhone te va a pedir permiso para ver tus fotos. Elegí el acceso completo: la app las mira en tu teléfono y no borra nada sin que lo confirmes.</S>
              <R title="Empezar"buttonStyle="borderedProminent"action={()=>{P()}}/>
              <R title="Qué hace con mis fotos"action={()=>o("privacidad")}/>
            </U>}
      </U>
    </Ve>;const N={biblio:r,volver:z,quitar:C};if(t==="capturas")return<Ve><Fn{...N}/></Ve>;if(t==="videos")return<Ve><Cn{...N}/></Ve>;if(t==="fechas")return<Ve><Rn{...N}/></Ve>;if(t==="lugares")return<Ve><On{...N}/></Ve>;if(t==="personas")return<Ve><Un{...N}/></Ve>;if(t==="cosas")return<Ve><Gn{...N}/></Ve>;if(t==="papeles")return<Ve><In{...N}/></Ve>;if(t==="repetidas"||t==="parecidas"||t==="paisa\
jes")return<Ve>
      <Vn key={t}{...N}limitado={A}tipo={t==="repetidas"?"repetidas":"parecidas"}soloPaisajes={t==="paisajes"}analisis={n}setAnalisis={i}/>
    </Ve>;const k=r.fotos.length+r.videos.length,q=r.fotos.filter(I=>I.captura).length,j=I=>I.reduce((H,T)=>H+T.fotos.length,0);return<Ve>
    <Ca navigationTitle="Ordenar mi galería"toolbar={{cancellationAction:Y,topBarTrailing:<R title="Actualizar"systemImage="arrow.clockwise"action={()=>{i(null),P()}}/>}}>
      <Ae footer={A?<S>{"La app ve solo las fotos que elegiste al dar el permiso, y compara solo esas. Para que vea todas: "+Ft+". Después cerrá y volvé a abrir esta app."}</S>:void 0}>
        <U alignment="leading"spacing={4}>
          <S font="title2">{_(k)+" en tu galería"}</S>
          <S font="subheadline"foregroundStyle="secondaryLabel">
            {ee(r.fotos.length,"foto","fotos")+" ("+ae(r.fotos.length,k)+") y "+ee(r.videos.length,"video","videos")+" ("+ae(r.videos.length,k)+")"}
          </S>
        </U>
      </Ae>
      <Ae header={<S>Hacer lugar</S>}>
        <Fe icono="camera.viewfinder"color="systemOrange"titulo="Capturas viejas"detalle={ee(q,"captura","capturas")+" en total ("+ae(q,r.fotos.length)+" de tus fotos)"}abrir={()=>o("capturas")}/>
        <Fe icono="square.on.square"color="systemRed"titulo="Repetidas"detalle={n?ee(j(n.repetidas),"foto","fotos")+" en grupos ("+ae(j(n.repetidas),n.miradas)+" de las que miré)":"El mismo archivo, guardado más de una vez"}abrir={()=>o("repetidas")}/>
        <Fe icono="square.stack.3d.down.right"color="systemPurple"titulo="Parecidas"detalle={n?ee(j(n.parecidas),"foto","fotos")+" en grupos ("+ae(j(n.parecidas),n.miradas)+" de las que miré)":"Elegí la mejor de varias tomas"}abrir={()=>o("parecidas")}/>
        <Fe icono="mountain.2"color="systemGreen"titulo="Paisajes"detalle="Tomas casi iguales y sin gente: dejá una"abrir={()=>o("paisajes")}/>
        <Fe icono="video"color="systemBlue"titulo="Videos pesados"detalle={ee(r.videos.length,"video","videos")+", primero los que más ocupan"}abrir={()=>o("videos")}/>
      </Ae>
      <Ae header={<S>Armar álbumes</S>}>
        <Fe icono="calendar"color="systemGreen"titulo="Por fecha"detalle="Un álbum por mes o por año"abrir={()=>o("fechas")}/>
        <Fe icono="mappin.and.ellipse"color="systemRed"titulo="Por lugar"detalle="Viajes y lugares donde sacaste fotos"abrir={()=>o("lugares")}/>
        <Fe icono="person.2"color="systemBlue"titulo="Personas"detalle="Tocá una cara, ponele nombre y mirá sus fotos"abrir={()=>o("personas")}/>
        <Fe icono="pawprint"color="systemOrange"titulo="Animales y cosas"detalle="Fotos con perros, autos, comida y más"abrir={()=>o("cosas")}/>
        <Fe icono="doc.text"color="systemIndigo"titulo="Papeles y comprobantes"detalle="Fotos con texto, buscables por palabra"abrir={()=>o("papeles")}/>
      </Ae>
      <Ae>
        <Fe icono="lock"color="secondaryLabel"titulo="Tus fotos y los permisos"detalle="Qué ve la app y cómo borra"abrir={()=>o("privacidad")}/>
        <Fe icono="arrow.down.circle"color="secondaryLabel"titulo="Buscar versión nueva"detalle={"Tenés la "+ko+". Te muestra los cambios antes de instalar"}abrir={()=>{e.buscar()}}/>
        {e.anterior?<Fe icono="arrow.uturn.backward"color="secondaryLabel"titulo={"Volver a la "+e.anterior}detalle="Si la nueva te da problemas"abrir={()=>{e.volver()}}/>:null}
      </Ae>
    </Ca>
  </Ve>}const Xa={archivo:"https://raw.githubusercontent.com/danieliud/ordenar-galeria/main/arranque/2.tsx",sha256:"6658df4c3fe9a36e658a51497399c2cb9ec30403da6a8e26de12835c3357fad9"};async function Wn(){try{const e=n=>Crypto.sha256(Data.fromRawString(n)).toHexString().toLowerCase(),a=Ia.directory+"/index.tsx",t=await FileManager.readAsString(a);if(e(t)===Xa.sha256||!t.includes("ORDENAR MI GALERÍA \
· arranque"))return;const o="prueba_arranque";await FileManager.writeAsString(Ia.directory+"/"+o+".tsx",`export const anda = true
`);try{await import("./"+o)}catch(n){console.error("arranque",n)}await FileManager.remove(Ia.directory+"/"+o+".tsx");const r=await fetch(Xa.archivo,{timeout:30});if(!r.ok)return;const s=await r.text();if(e(s)!==Xa.sha256)return;try{if(await FileManager.writeAsString(a,s),e(await FileManager.readAsString(a))!==Xa.sha256)throw new Error("no se guardó bien")}catch(n){throw await FileManager.writeAsString(
a,t),n}}catch(e){console.error("arranque",e)}}async function Yn(e){try{Ut.scenePhase.addListener(to)}catch{}Wn();try{await _t.present({element:<Qn sistema={e}/>,modalPresentationStyle:"fullScreen"})}finally{try{Ut.scenePhase.removeListener(to)}catch{}try{Device.setWakeLockEnabled(!1)}catch{}}}
export { ko as VERSION, Yn as abrir }
