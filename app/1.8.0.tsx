// ORDENAR MI GALERÍA · versión 1.8.0
// Versión compacta. El código para leer está en github.com/danieliud/ordenar-galeria, en fuente/1.8.0.tsx
import { AppEvents as Zt, Button as O, HStack as Ce, Image as Me, LazyVGrid as At, List as Oa, MagnifyGesture as Yt, Navigation as Wa, NavigationStack as He, Picker as Ma, ProgressView as Da, Script as Za, ScrollView as Ue, Section as Be, Spacer as Se, Text as S, TextField as Ft, VStack as K, ZStack as Sa, useEffect as Te, useMemo as _e, useRef as Oe, useState as N } from "scripting"
const Eo="1.8.0",je=60,Ya=3,Kt=2,Bo=25,Vo=5,
qo=80,Ro=864e5,Oo=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];function Y(e){return String(Math.round(e)).replace(/\B(?=(\d{3})+(?!\d))/g,".")}function $(e,a){if(a<=0||e<=0)return"0%";const t=e/a*100;return t<1?"menos del 1%":t>99&&e<a?"99%":Math.round(t)+"%"}function ee(e,a,t){return Y(e)+" "+(e===1?a:t)}function Ia(e){if(!e)return"\
sin fecha";const a=new Date(e);return a.getDate()+"/"+(a.getMonth()+1)+"/"+a.getFullYear()}function Io(e){const a=Math.round(e),t=Math.floor(a/3600),o=Math.floor(a%3600/60),n=a%60,s=r=>r<10?"0"+r:String(r);return t>0?t+":"+s(o)+":"+s(n):o+":"+s(n)}function Ka(e){const a=Math.min(e.ancho,e.alto);let t=20;return a>=2e3?t=170:a>=1e3?t=60:a>=700&&(t=40),e.camaraLenta&&(t=t*2.5),e.segundos/60*t}function Xt(e){
const a=t=>t.toFixed(1).replace(".",",").replace(",0","");return e>=999.5?a(e/1e3)+" GB":e>=9.95?Math.round(e)+" MB":e>=.95?a(e)+" MB":Math.max(1,Math.round(e*1e3))+" KB"}function Lt(e,a,t,o,n){const s=new Float32Array(o*n*3);for(let r=0;r<n;r++){const i=Math.floor(r*t/n),l=Math.max(i+1,Math.floor((r+1)*t/n));for(let c=0;c<o;c++){const T=Math.floor(c*a/o),P=Math.max(T+1,Math.floor((c+1)*a/o));let M=0,
L=0,R=0,Z=0;for(let k=i;k<l&&k<t;k++)for(let B=T;B<P&&B<a;B++){const D=(k*a+B)*4;M+=e[D],L+=e[D+1],R+=e[D+2],Z++}const j=(r*o+c)*3;Z>0&&(s[j]=M/Z,s[j+1]=L/Z,s[j+2]=R/Z)}}return s}function Xa(e,a){return .299*e[a*3]+.587*e[a*3+1]+.114*e[a*3+2]}function Go(e,a,t){const o=Lt(e,a,t,9,8),n=[0,0,0,0];let s=255,r=0;for(let c=0;c<8;c++)for(let T=0;T<8;T++){const P=Xa(o,c*9+T),M=Xa(o,c*9+T+1);s=Math.min(s,
P,M),r=Math.max(r,P,M);const L=c*8+T;P>M+1&&(n[L>>4]|=1<<(L&15))}const i=Lt(e,a,t,6,6),l=new Uint8Array(i.length);for(let c=0;c<i.length;c++)l[c]=Math.round(i[c]);return{bits:n,color:l,lisa:r-s<14}}function $a(e){let a=0;for(;e;)e&=e-1,a++;return a}function $t(e,a){return $a(e.bits[0]^a.bits[0])+$a(e.bits[1]^a.bits[1])+$a(e.bits[2]^a.bits[2])+$a(e.bits[3]^a.bits[3])}function eo(e,a){let t=0;for(let o=0;o<
e.color.length;o++)t+=Math.abs(e.color[o]-a.color[o]);return t/e.color.length}function zo(e,a){if(!e.alto||!a.alto)return!1;const t=e.ancho/e.alto,o=a.ancho/a.alto;return Math.abs(t-o)/Math.max(t,o)<.02}function ao(e){const a=[];for(let o=0;o<e;o++)a.push(o);function t(o){for(;a[o]!==o;)a[o]=a[a[o]],o=a[o];return o}return{raiz:t,unir(o,n){const s=t(o),r=t(n);s!==r&&(a[Math.max(s,r)]=Math.min(s,r))}}}
function to(e,a){const t=new Map;return e.forEach((o,n)=>{const s=a(n),r=t.get(s);r?r.push(o):t.set(s,[o])}),[...t.values()].filter(o=>o.length>1)}function Ho(e,a){const t=e.filter(s=>a.has(s.id)),o=ao(t.length);for(let s=0;s<4;s++){const r=new Map;t.forEach((i,l)=>{const c=a.get(i.id).bits[s],T=r.get(c);T?T.push(l):r.set(c,[l])});for(const i of r.values())for(let l=0;l<i.length;l++)for(let c=l+1;c<
i.length&&c<=l+150;c++){const T=t[i[l]],P=t[i[c]];if(o.raiz(i[l])===o.raiz(i[c]))continue;const M=a.get(T.id),L=a.get(P.id);$t(M,L)<=3&&eo(M,L)<=6&&zo(T,P)&&o.unir(i[l],i[c])}}const n=[];for(const s of to(t,o.raiz))for(let r=0;r<s.length;r+=80)n.push(s.slice(r,r+80));return n.filter(s=>s.length>1)}function Jo(e,a,t){const o=e.filter(s=>a.has(s.id)&&!s.captura&&!t.has(s.id)&&s.fecha>0).sort((s,r)=>s.
fecha-r.fecha),n=ao(o.length);for(let s=1;s<o.length;s++)for(let r=s-1;r>=0&&r>=s-12&&!(o[s].fecha-o[r].fecha>Kt*6e4);r--){const i=a.get(o[s].id),l=a.get(o[r].id);$t(i,l)<=14&&eo(i,l)<=22&&n.unir(s,r)}return to(o,n.raiz).map(s=>({clave:"tomas:"+s[0].id,fotos:s,clase:"tomas"})).sort((s,r)=>r.fotos.length-s.fotos.length)}const We=e=>e.ancho*e.alto;function Ga(e){const a=e.every(t=>Ie.has(t.id));return[
...e].sort((t,o)=>We(o)-We(t)||(a?Ie.get(o.id)-Ie.get(t.id):0)||Number(o.favorita)-Number(t.favorita)||Number(o.live)-Number(t.live)||+(o.asset.location!=null)-+(t.asset.location!=null)||t.fecha-o.fecha)}const et=64;function Uo(e,a){let t=0,o=0;const n=et*et;for(let s=0;s<n;s++){const r=Math.abs(Xa(e,s)-Xa(a,s));t+=r,r>o&&(o=r)}return t/n<=2&&o<=28}function _o(e,a){let t=Ga(e.filter(n=>a.has(n.id)));
const o=[];for(;t.length>1;){const n=t[0],s=[n],r=[];for(const i of t.slice(1))Uo(a.get(n.id),a.get(i.id))?s.push(i):r.push(i);s.length>1&&o.push({clave:n.id,fotos:s}),t=r}return o}function Qo(e,a){const t=Math.abs(e.fecha-a.fecha);return e.ancho===a.ancho&&e.alto===a.alto&&t>0&&t<=Kt*6e4}function oo(e,a,t,o){const n=[],s=[],r=new Set;for(const i of e){const l=new Map;for(const M of i.fotos){const L=o[M.
id]??"sin comprobar "+M.id,R=l.get(L);R?R.push(M):l.set(L,[M])}const c=[];for(const M of l.values()){const L=Ga(M);c.push(L[0]),L.length>1&&n.push({clave:"repetida:"+L[0].id,fotos:L});for(const R of L.slice(1))r.add(R.id)}const T=Ga(c),P=T.filter((M,L)=>L===0||!Qo(T[0],M));if(!(P.length<2)){s.push({clave:"misma:"+P[0].id,fotos:P,clase:"misma"});for(const M of P.slice(1))r.add(M.id)}}return{repetidas:n,
parecidas:[...s,...Jo(a,t,r)]}}function Wo(e,a,t,o){const n=Math.PI/180,s=(t-e)*n,r=(o-a)*n,i=Math.sin(s/2)**2+Math.cos(e*n)*Math.cos(t*n)*Math.sin(r/2)**2;return 12742*Math.asin(Math.min(1,Math.sqrt(i)))}function Zo(e){const a=[];for(const t of e){let o=null,n=Bo;for(const s of a){const r=Wo(s.lat,s.lon,t.lat,t.lon);r<=n&&(n=r,o=s)}o?o.fotos.push(t.foto):a.push({clave:t.lat.toFixed(3)+","+t.lon.toFixed(
3),lat:t.lat,lon:t.lon,fotos:[t.foto]})}return a.filter(t=>t.fotos.length>=Vo).sort((t,o)=>o.fotos.length-t.fotos.length)}function Yo(e,a){const t=new Map;for(const o of e){if(!o.fecha)continue;const n=new Date(o.fecha),s=n.getMonth()+1,r=a==="anio"?String(n.getFullYear()):n.getFullYear()+"-"+(s<10?"0"+s:s),i=a==="anio"?"Fotos "+n.getFullYear():Oo[s-1]+" "+n.getFullYear(),l=t.get(r);l?l.fotos.push(
o):t.set(r,{titulo:i,orden:r,fotos:[o]})}return[...t.values()].sort((o,n)=>o.orden<n.orden?1:-1)}function kt(e){return e.fotos.filter(a=>e.fotos.some(t=>t.id!==a.id&&t.ancho===a.ancho&&t.alto===a.alto))}function no(e,a,t){const o=e.asset.location,n=a.asset.location,s=!o&&!n||!!o&&!!n&&o.latitude===n.latitude&&o.longitude===n.longitude,r=[];return e.fecha!==a.fecha&&r.push("la fecha"),s||r.push("el\
 lugar"),e.favorita!==a.favorita&&r.push("si es favorita"),(t?.[e.id]??"")!==(t?.[a.id]??"")&&r.push("en qué álbumes está"),r}function Ko(e,a){const t=e.fotos[0],o=e.fotos.slice(1);if(e.clase==="tomas")return{bien:!1,titulo:"Tomas parecidas",detalle:"Son fotos distintas. Fijate con cuál te quedás."};if(e.clase==="misma"){const s=o.filter(l=>We(l)<We(t)).length,r=kt(e).filter(l=>!a.checksums[l.
id]).length,i=r>0?" Hay "+ee(r,"archivo","archivos")+" solo en iCloud: para saber si son repetidas, bajalas desde Repetidas.":"";return s===0?{bien:!1,titulo:"La misma foto, en otro archivo",detalle:"Tienen la misma resolución, pero cambia la calidad o los datos. Conviene dejar la primera."+i}:{bien:!0,titulo:"La misma foto, en distinta resolución",detalle:"Conviene dejar la primera, la de mejor\
 resolución: "+t.ancho+"×"+t.alto+"."+i}}const n=[...new Set(o.flatMap(s=>no(t,s,a.albumes)))];return n.length>0?{bien:!1,titulo:"El mismo archivo, con otros datos",detalle:"La foto es idéntica, pero cambia "+n.join(" y ")+". Fijate cuál querés dejar."}:{bien:!0,titulo:"Exactamente iguales",detalle:"Mismo archivo y mismos datos. Da lo mismo cuál borres."+(t.live?" No pude comparar el movimie\
nto de la Live Photo.":"")+(a.albumes?"":" No pude mirar en qué álbumes están.")}}function Pa(){return new Promise(e=>setTimeout(()=>e(),0))}let Ct=!1,at=!1;const ro=[];function so(e){if(Ct=e==="background",e==="active")for(const a of ro.splice(0))a()}function jt(){return Ct?new Promise(e=>{ro.push(()=>e())}):Promise.resolve()}function Xo(){try{return Za.hasFullAccess()===!0}catch{return!1}}async function Ze(e){
try{Device.setWakeLockEnabled(!0)}catch{}const a=Xo();if(a)try{const t=BackgroundKeeper.keepAlive().catch(()=>!1);at=await Promise.race([t,new Promise(o=>setTimeout(()=>o(!1),3e3))])}catch{at=!1}try{await e()}finally{at=!1;try{Device.setWakeLockEnabled(!1)}catch{}if(a)try{await BackgroundKeeper.stopKeepAlive()}catch{}}}async function le(e,a){const t=a instanceof Error?a.message:String(a);console.error(
e,a),await Dialog.alert({title:"Algo falló",message:e+`

`+t+`

Sacale una captura a este cartel y mandásela a quien te pasó la app.`,buttonLabel:"Entendido"})}function io(e){const a=e.mediaSubtypes??[];return{id:e.localIdentifier,asset:e,fecha:e.creationDate??0,ancho:e.pixelWidth,alto:e.pixelHeight,favorita:e.isFavorite,captura:a.includes("photoScreenshot"),live:a.includes("photoLive"),video:e.mediaType==="video",camaraLenta:a.includes("videoHighFrameRate"),
segundos:e.duration??0}}function $o(){const e=Photos.authorizationStatus("readWrite");return e==="denied"||e==="restricted"}async function en(){for(let e=0;;e++)try{return await tn()}catch(a){if(e>=3||$o())throw a;await new Promise(t=>setTimeout(()=>t(),700))}}function an(e){const a=(e instanceof Error?e.message:String(e)).toLowerCase();return a.includes("permission")||a.includes("authoriz")}const Dt="\
Configuración > Privacidad y seguridad > Fotos > Scripting > Acceso completo";async function tn(){const e=o=>o.sourceType!=="cloudShared"&&o.sourceType!=="itunesSynced",a=await Photos.fetchAssets({mediaType:"image",sortBy:"creationDate",ascending:!1}),t=await Photos.fetchAssets({mediaType:"video",sortBy:"creationDate",ascending:!1});return{fotos:a.filter(e).map(io),videos:t.filter(e).map(io)}}async function De(e,a,t,o=!1){
return new Promise(n=>{const s=Date.now(),r=setTimeout(()=>{Date.now()-s>t.segundos*1e3+3e3&&!o?De(e,a,t,!0).then(n,()=>n(null)):n(null)},t.segundos*1e3),i=l=>{clearTimeout(r),n(l)};try{e.asset.requestImage({targetWidth:Math.round(a),targetHeight:Math.round(a),contentMode:t.relleno?"aspectFill":"aspectFit",deliveryMode:t.modo,allowNetworkAccess:t.red}).then(i,()=>i(null))}catch{i(null)}})}async function lo(e,a){
let t=0;const o=new Promise(n=>{t=setTimeout(()=>n(null),(a?90:15)*1e3)});try{const n=await Promise.race([e.asset.requestImageData({version:"current",allowNetworkAccess:a}),o]);return n&&n.data.size>0&&sn(e,n.data.size/1e6),n?n.data:null}catch{return null}finally{clearTimeout(t)}}async function co(e,a){const t=await lo(e,a);return t?Crypto.sha256(t).toHexString().toLowerCase():null}const Ie=new Map,
Aa=new Set,za=new Set,on=300,uo=[],mo=[],fo={captura:{megas:0,puntos:0,cuantas:0},foto:{megas:0,puntos:0,cuantas:0}};let Nt=!1,Et=0,go=0;const Bt=()=>La()+"/pesos-1.json";async function nn(){try{if(!await FileManager.exists(Bt()))return;const e=JSON.parse(await FileManager.readAsString(Bt()));for(const a in e)typeof e[a]=="number"&&!Ie.has(a)&&Ie.set(a,e[a])}catch(e){console.error("pesos",e)}}async function rn(){
try{await FileManager.exists(La())||await FileManager.createDirectory(La(),!0),await FileManager.writeAsString(Bt(),JSON.stringify(Object.fromEntries(Ie)))}catch(e){console.error("pesos",e)}}function po(){Et||(Et=setTimeout(()=>{Et=0;for(const e of[...za])e()},250))}function sn(e,a){if(Ie.get(e.id)===a)return;Ie.set(e.id,a),Aa.delete(e.id);const t=fo[e.captura?"captura":"foto"];t.megas+=a,t.puntos+=
e.ancho*e.alto/1e6,t.cuantas++,po(),clearTimeout(go),go=setTimeout(()=>{rn()},3e3)}function bo(e,a){const t=a?uo:mo,o=new Set(t);for(const n of e)!n.video&&!Ie.has(n.id)&&!Aa.has(n.id)&&!o.has(n)&&t.push(n);!Nt&&t.length>0&&ln()}async function ln(){for(Nt=!0;;){await jt();const e=uo.shift()??mo.shift();if(!e)break;Ie.has(e.id)||Aa.has(e.id)||(await lo(e,!1)||(Aa.add(e.id),po()),await Pa())}Nt=!1}function cn(e){
if(e.video)return Ka(e);const a=fo[e.captura?"captura":"foto"];return e.ancho*e.alto/1e6*(a.cuantas>=5?a.megas/a.puntos:e.captura?.5:.25)}const un=2.5;function ho(e){const a=Ie.get(e.id);return{megas:(a??cn(e))+(e.live?un:0),exacto:a!==void 0&&!e.live}}function Vt(e){const a={megas:0,aproximado:!1,nube:0};for(const t of e){const o=ho(t);a.megas+=o.megas,o.exacto||(a.aproximado=!0),Aa.has(t.id)&&a.
nube++}return a}const qt=e=>(e.aproximado?"unos ":"")+Xt(e.megas);function dn(){const[,e]=N(0);Te(()=>{const a=()=>e(t=>t+1);return za.add(a),()=>{za.delete(a)}},[])}async function yo(e){try{const a={};for(const t of await Photos.fetchAlbums({type:"album"}))for(const o of await t.fetchAssets())e.has(o.localIdentifier)&&(a[o.localIdentifier]=(a[o.localIdentifier]??"")+t.localIdentifier+";");return a}catch{
return null}}function vo(e){const a=e?e.getPixelData():null;if(!a)return null;const t=a.data.toUint8Array();return!t||t.length<a.width*a.height*4?null:{bytes:t,ancho:a.width,alto:a.height}}const mn=6,Rt=[];let Ot=0;function It(e){Rt.push(e),wo()}function wo(){for(;Ot<mn&&Rt.length>0;){const e=Rt.shift();Ot++,e().catch(()=>{}).then(()=>{Ot--,wo()})}}async function Na(e,a){if(e.length===0)return[];const t=e.
length===1,o=e.filter(L=>L.video).length,n=o===e.length?ee(o,"video","videos"):ee(e.length,"foto","fotos"),s=e.filter(L=>L.favorita).length;if(!await Dialog.confirm({title:"¿Borrar "+n+"?",message:(t?"Pesa ":"Pesan ")+qt(Vt(e))+`.

`+(a?a+`

`:"")+(s>0?"Ojo: "+(s===1?"1 es favorita":Y(s)+" son favoritas")+`.

`:"")+`Van a "Eliminado" en Fotos, donde quedan unos 30 días por si te arrepentís. Si usás Fotos en iCloud, también se van de tus otros dispositivos.

Después te va a preguntar el iPhone.`,cancelLabel:"Cancelar",confirmLabel:"Seguir"}))return[];const i=new Set(e.map(L=>L.id)),c=(await Photos.fetchAssets([...i])).filter(L=>i.has(L.localIdentifier));if(c.length===0)return await Dialog.alert({message:"Esas fotos ya no están en la galería.",buttonLabel:"Entendido"}),[...i];if(!await Photos.deleteAssets(c))return await Dialog.alert({message:"No se\
 borró nada.",buttonLabel:"Entendido"}),[];const P=new Set(c.map(L=>L.localIdentifier)),M=Vt(e.filter(L=>P.has(L.id)));return await Dialog.alert({title:"Borraste "+n+": "+qt(M),message:"El iPhone "+(t?"la":"las")+" guarda unos 30 días más. Para recuperar ese lugar ahora, "+(t?"borrala":"borralas")+" también en Fotos > Eliminado."+(M.nube>0?`

`+(M.nube===1?"1 está":Y(M.nube)+" están")+" en iCloud: el lugar se libera ahí, y en el iPhone puede ser menos.":""),buttonLabel:"Entendido"}),[...i]}async function fn(e,a){const o=(await Photos.fetchAlbums({type:"album"})).find(r=>r.title===e)??await Photos.createAlbum(e);if(!o)throw new Error('No se pudo crear el álbum "'+e+'".');const n=new Set((await o.fetchAssets()).map(r=>r.localIdentifier)),
s=a.filter(r=>!n.has(r.id)).map(r=>r.asset);for(let r=0;r<s.length;r+=400)if(!await o.addAssets(s.slice(r,r+400)))throw new Error('No se pudieron agregar fotos a "'+e+'".');return s.length}const gn="https://raw.githubusercontent.com/danieliud/ordenar-galeria/main/reconocedor/",So=[{nombre:"tf.js",sha256:"f00ab06c88a3e5ad7a784352fc0430b38b4e8db8b4715b076d59fc174616eea9",bytes:1266448},{nombre:"moto\
r.wasm",sha256:"77ebb28a6d34f371dbbf2086b7f2de8994acd8ea5a3cf1fa24d2c26c840cac7b",bytes:424594}],pn=[...So,{nombre:"pagina.js",sha256:"c76050bba04de5ea199b08d1c17e68f7bada1e357d3294d44f3b7bc054bb14bc",bytes:2600},{nombre:"modelo.json",sha256:"758e913cfcaecfe7b9b88719be4a54b7cf5250d60456cc6f48fcd06bad528901",bytes:195512},{nombre:"modelo.bin",sha256:"1b635a15009071f506f9f2b3519b31c072c534888989f30d\
269ffd44734ef7ef",bytes:4030290}],To=[...So,{nombre:"caras.js",sha256:"68c0da0b19c32308fc43b878a072b385296a6590e4dbd278f5acf919bf01104c",bytes:82663},{nombre:"pagina-caras.js",sha256:"3fa9464fc2e43fa0abe02b65ebaa6d87ffd5ef3d28499336947ce08bd642aa83",bytes:7382},{nombre:"caras-buscar.json",sha256:"095a9d4e43984a4e57b15a216f4bd7e04a41dab74d9c6f2d388de9c5f8d0dabc",bytes:26454},{nombre:"caras-buscar.b\
in",sha256:"2835640602d53718aa6ae9a42896327eaa21beefed056c218d32ca7d79e1e2f8",bytes:5616957},{nombre:"caras-puntos.json",sha256:"191ddea445ca422b2333c822c8b66105095b38ae383863fb2cb4a224e541c23e",bytes:7833},{nombre:"caras-puntos.bin",sha256:"4611ef65c87d836d03d684b30eec4d195d8b219fa1dd58fc58945831c6b9299b",bytes:356840},{nombre:"caras-quien.json",sha256:"f5fe0859499b17d016e7e0ae2a4bd60345889e836fd\
02631eb6b95d066f2e7f9",bytes:18255},{nombre:"caras-quien.bin",sha256:"b413e420d6840b2775fba32008db6f3cddb07d485967fb42cfcf379c16a8c589",bytes:6444032}],bn=[...To.filter(e=>e.nombre!=="pagina-caras.js"),{nombre:"pagina-tomas.js",sha256:"8779d05485f1504400bd2e28f41f46cf3ebe043920f6576a7ab4473c810818d4",bytes:12032},{nombre:"caras-gesto.json",sha256:"303a300b5f67787286279ad52bc83a10c42b709a479e7dcddf\
a1a155e879ba23",bytes:6329},{nombre:"caras-gesto.bin",sha256:"9a9840f2cf1f4c7eab95f197512569345c00d2426754d4608b92af30e0300f3d",bytes:329468},{nombre:"caras-ojos.json",sha256:"49038ac9dcc09aa05474d91d98e9db5b47af4830929bcf102ed5a56bfbabb465",bytes:122025},{nombre:"caras-ojos.bin",sha256:"d7f296d184274213d4642681ae186112cbbec77fd2ab066257d3c56a1940bc71",bytes:2599092}],hn=38,Ha=["Personas|gente per\
sona hombre mujer chico chica nene nena bebé amigos familia","Bicicletas|bici","Autos|auto coche carro","Motos|motocicleta","Aviones|avión vuelo","Colectivos|ómnibus micro bus bondi","Trenes|subte","Camiones|camioneta","Barcos|lancha velero","Semáforos","Hidrantes","Carteles de pare|stop señal","Parquímetros","Bancos|plaza","Pájaros|ave aves","Gatos|mascota animal","Perros|mascota animal","\
Caballos|animal","Ovejas|animal","Vacas|animal","Elefantes|animal","Osos|animal","Cebras|animal","Jirafas|animal","Mochilas","Paraguas|sombrilla","Carteras|bolso","Corbatas","Valijas|maleta viaje","Frisbees|disco","Esquíes|nieve","Snowboards|nieve","Pelotas|fútbol básquet deporte","Barriletes|cometa","Bates|béisbol","Guantes de béisbol","Skates|patineta","Tablas de surf|mar","Raquetas|tenis p\
ádel","Botellas|bebida","Copas|vino brindis","Tazas y vasos|café mate té","Tenedores|cubiertos","Cuchillos|cubiertos","Cucharas|cubiertos","Bowls y platos hondos|ensalada comida","Bananas|fruta comida","Manzanas|fruta comida","Sándwiches|comida","Naranjas|fruta comida","Brócoli|verdura comida","Zanahorias|verdura comida","Panchos|comida","Pizzas|comida","Donas|comida dulce","Tortas|comida cum\
pleaños dulce pastel","Sillas|mueble","Sillones|sofá mueble","Plantas|maceta flor","Camas|mueble","Mesas|comida mueble","Inodoros|baño","Televisores|tele pantalla","Notebooks|compu computadora","Mouses|compu","Controles remotos|control","Teclados|compu","Celulares|teléfono","Microondas|cocina","Hornos|cocina","Tostadoras|cocina","Piletas de cocina|bacha baño","Heladeras|cocina","Libros","Relo\
jes|hora","Floreros|flor","Tijeras","Ositos de peluche|juguete","Secadores de pelo","Cepillos de dientes|baño"].map(e=>{const[a,t]=e.split("|");return{nombre:a,busca:Fa(a+" "+(t??""))}});function Fa(e){return e.toLowerCase().replace(/á/g,"a").replace(/é/g,"e").replace(/í/g,"i").replace(/ó/g,"o").replace(/[úü]/g,"u")}const La=()=>FileManager.documentsDirectory+"/ordenar-galeria";async function yn(e,a){
const t=La();await FileManager.exists(t)||await FileManager.createDirectory(t,!0);const o=e.reduce((r,i)=>r+i.bytes,0),n={};let s=0;for(const r of e){a(s,o);const i=t+"/"+r.nombre,l=T=>!!T&&Crypto.sha256(T).toHexString().toLowerCase()===r.sha256;let c=await FileManager.exists(i)?await FileManager.readAsData(i):null;if(!l(c)){const T=await fetch(gn+r.nombre,{timeout:180});if(!T.ok)throw new Error("\
No se pudo bajar el reconocedor. El sitio contestó "+T.status+".");if(c=await T.data(),!l(c))throw new Error("El reconocedor llegó incompleto o cambiado, así que no se usó. Probá de nuevo en unos minutos.");await FileManager.writeAsData(i,c)}n[r.nombre]=c,s+=r.bytes}return a(o,o),n}function tt(e,a,t){return new Promise((o,n)=>{const s=setTimeout(()=>n(new Error(t+" tardó demasiado.")),a*1e3);
e.then(r=>{clearTimeout(s),o(r)},r=>{clearTimeout(s),n(r)})})}let vn=0;async function Ea(e,a,t,o){const n="p"+ ++vn,s=Date.now()+t*1e3,r=()=>Math.max(1,(s-Date.now())/1e3);for(await tt(e.evaluateJavaScript("const r = globalThis.respuestas = globalThis.respuestas || {}; Promise.resolve().then(function () { return "+a+" }).then(function (x) { r."+n+" = { bien: String(x) } }, function (e) { r."+n+" =\
 { mal: String(e && e.message || e) } }); return true"),r(),o);;){const i=await tt(e.evaluateJavaScript("const r = globalThis.respuestas, x = r."+n+"; delete r."+n+"; return JSON.stringify(x || null)"),r(),o),l=JSON.parse(i);if(l?.mal!==void 0)throw new Error(o+": "+l.mal);if(l)return l.bien??"";if(Date.now()>s)throw new Error(o+" tardó demasiado.");await new Promise(c=>setTimeout(c,25))}}async function Ja(e,a,t){
for(let n=0;n<t.length;n+=16e5)await tt(e.evaluateJavaScript("return recibir("+JSON.stringify(a)+', "'+t.slice(n,n+16e5)+'")'),60,"Pasar datos al reconocedor")}async function Gt(e,a){const t=await yn(e,a),o=new WebViewController({ephemeral:!0});try{try{await o.setSettings({inactiveSchedulingPolicy:"none"})}catch{}const n="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-ev\
al' blob:; connect-src blob:",s=e.filter(i=>i.nombre.endsWith(".js")).map(i=>"<script>"+(t[i.nombre].toRawString("utf-8")??"")+"<\/script>").join(""),r='<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+n+'"></head><body>'+s+"</body></html>";if(!await tt(o.loadHTML(r),60,"Abrir el reconocedor"))throw new Error("No se pudo abrir el reconocedor.");
for(const i of e)i.nombre.endsWith(".js")||await Ja(o,i.nombre,t[i.nombre].toBase64String());return await Ea(o,"preparar()",90,"Preparar el reconocedor"),o}catch(n){throw o.dispose(),n}}async function wn(e){const a=await Gt(pn,e);return{cerrar:()=>{a.dispose()},mirar:async t=>{const o=t.getPixelData();return o?JSON.parse(await Ea(a,'mirar("'+o.data.toBase64String()+'", '+o.width+", "+o.height+")",
40,"Mirar una foto")):null}}}async function Sn(e){const a=await Gt(To,e);return{cerrar:()=>{a.dispose()},mirar:async t=>{const o=t.getPixelData();return o?(await Ja(a,"foto",o.data.toBase64String()),JSON.parse(await Ea(a,"caras("+o.width+", "+o.height+")",60,"Buscar caras")).map(s=>[...s,0])):null},agrupar:async t=>{const o=[...t].sort((s,r)=>r[2]*r[3]-s[2]*s[3]);await Ja(a,"lista",Data.fromRawString(
JSON.stringify(o.map(s=>[s[5],s[6]]))).toBase64String());const n=JSON.parse(await Ea(a,"agrupar()",180,"Juntar las caras"));if(n.length!==o.length)throw new Error("No se pudieron juntar las caras.");o.forEach((s,r)=>{s[6]=n[r]})}}}async function Tn(e){const a=await Gt(bn,e);return{cerrar:()=>{a.dispose()},mirar:async t=>{const o=t.getPixelData();if(!o)return null;await Ja(a,"foto",o.data.toBase64String());
const n=JSON.parse(await Ea(a,"toma("+o.width+", "+o.height+")",60,"Mirar una toma"));return{t:n.t,c:n.c.map(s=>[...s,0]),v:0}},personas:async t=>(await Ja(a,"lista",Data.fromRawString(JSON.stringify(t)).toBase64String()),JSON.parse(await Ea(a,"personas()",120,"Juntar las caras")))}}const zt=()=>La()+"/tomas-1.json";async function xo(){try{if(!await FileManager.exists(zt()))return{};const e=JSON.parse(
await FileManager.readAsString(zt()));return e&&typeof e=="object"?e:{}}catch{return{}}}async function Mo(e){try{await FileManager.writeAsString(zt(),JSON.stringify(e))}catch(a){console.error("tomas",a)}}const Po=60,Ao=24,Ht=60;function xn(e,a){const t=e.filter(x=>a[x.id]),o=t.length>1?a[t[0].id].v:0;if(!o||t.some(x=>a[x.id].v!==o))return null;const n=new Map;for(const x of t)for(const F of a[x.id].
c)n.has(F[9])||n.set(F[9],new Map),n.get(F[9]).set(x.id,F);const s=(x,F)=>Math.max(...[...x.values()].map(Q=>Q[F])),r=[...n.values()].filter(x=>s(x,4)>=Po),i=Math.max(0,...r.map(x=>s(x,2))),l=r.filter(x=>x.size>=Math.ceil(t.length*.4)&&s(x,2)>=i*.35).sort((x,F)=>s(F,2)-s(x,2)),c=x=>t.map(F=>a[F.id].t[x]).sort((F,Q)=>F-Q)[Math.floor(t.length/2)],T=Math.max(...t.map(x=>a[x.id].t[0])),P=c(1),M=c(2),L=x=>x[0]<=
4||x[1]<=4||x[0]+x[2]>=996||x[1]+x[3]>=996,R=l.length===1,Z=new Map,j=new Map,k=new Map;for(const x of t){const[F,Q,te]=a[x.id].t,ne=[];(F<30||F<T*.75)&&ne.push("borrosa"),(Q<45||Q<P*.5)&&ne.push("muy oscura"),te>Math.max(14,M*2+4)&&ne.push("quemada"),k.set(x.id,ne)}const B=(x,F)=>{const Q=[...x].filter(([te])=>k.get(te).length===0).map(([,te])=>te[F]);return Q.length>0?Math.max(...Q):s(x,F)};for(const x of t){
const F=[...k.get(x.id)];let Q=-4*Math.max(0,.9-a[x.id].t[0]/Math.max(1,T))-3*F.length,te=0,ne=0,H=0,C=0,I=0,J=0;for(const U of l){const W=U.get(x.id);if(!W){te++,Q-=3;continue}const ae=B(U,7),Pe=B(U,8),qe=B(U,6);W[7]>=0&&W[7]<Ao&&W[7]<ae*.7&&(ne++,Q-=3),L(W)&&[...U.values()].some(V=>!L(V))&&(H++,Q-=2),Pe>=35&&W[8]<Pe*.6&&(C++,Q-=2),W[6]>=Ht?I++:J++,qe>=Ht&&(Q+=1.2*W[6]/100)}const X=(U,W,ae)=>{U>0&&
F.push(R?W:Y(U)+" "+ae)};X(ne,"ojos cerrados","con ojos cerrados"),X(te,"no se le ve la cara",te===1?"no se ve bien":"no se ven bien"),X(H,"cara cortada",H===1?"cortado":"cortados"),X(C,"cara borrosa","con la cara borrosa"),F.length===0&&l.length>0&&I>0&&F.push(R?"sonríe":"sonríen "+I+" de "+(I+J)+" ("+$(I,I+J)+")"),j.set(x.id,Math.round(Q*4)),Z.set(x.id,{mala:!1,texto:F.join(", ")})}const D=new Map(
Ga(t).map((x,F)=>[x.id,F])),G=[...t].sort((x,F)=>Number(F.favorita)-Number(x.favorita)||j.get(F.id)-j.get(x.id)||D.get(x.id)-D.get(F.id)),_=Math.max(...j.values());for(const x of G.slice(1))!x.favorita&&(k.get(x.id).length>0||j.get(x.id)<=_-7)&&(Z.get(x.id).mala=!0);for(const x of e)a[x.id]||Z.set(x.id,{mala:!1,texto:"sin mirar, está en iCloud"});return{orden:[...G,...e.filter(x=>!a[x.id])],mejor:G[0],
notas:Z,personas:l,conGente:t.some(x=>a[x.id].c.some(F=>F[4]>=Po))}}const Jt=()=>La()+"/vistas-1.json";async function Mn(){try{if(!await FileManager.exists(Jt()))return{};const e=JSON.parse(await FileManager.readAsString(Jt()));return e&&typeof e=="object"?e:{}}catch{return{}}}async function Fo(e){try{await FileManager.writeAsString(Jt(),JSON.stringify(e))}catch(a){console.error("memoria",a)}}const Ut=()=>La()+
"/caras-1.json";async function Pn(){try{if(await FileManager.exists(Ut())){const e=JSON.parse(await FileManager.readAsString(Ut()));if(e&&typeof e.fotos=="object"&&typeof e.nombres=="object")return e}}catch(e){console.error("caras",e)}return{fotos:{},nombres:{}}}async function Lo(e){await FileManager.writeAsString(Ut(),JSON.stringify(e))}async function _t(e){const a=[];let t=0,o=null,n=null;const s=(r,i)=>e.
setPaso({texto:"Preparando el reconocedor",hecho:Math.round(r/1e3),total:Math.round(i/1e3)});try{o=await e.abrir(s);let r=0;for(const i of e.fotos){if(!e.sigue())break;t%3===0&&(e.setPaso({texto:e.texto,hecho:t,total:e.fotos.length}),await Pa());let l=await De(i,e.lado,{modo:"highQualityFormat",red:e.bajar,segundos:e.bajar?30:8});if(!l&&!e.bajar&&(l=await De(i,e.lado,{modo:"fastFormat",red:!1,segundos:5}),
l&&Math.max(l.width,l.height)<(e.minimo??e.lado/2)&&(l=null)),!l)a.push(i);else try{const c=await o.mirar(l);c?e.anotar(i,c):a.push(i),r=0}catch(c){if(a.push(i),++r>3)throw c;await jt(),o.cerrar(),o=await e.abrir(()=>{})}t++,t%200===0&&await e.guardar()}e.alFinal&&await e.alFinal(o)}catch(r){n=r}return o?.cerrar(),e.bajar&&a.push(...e.fotos.slice(t)),{sinVer:a,error:n}}function Co({foto:e,lado:a}){
const[t,o]=N(null),[n,s]=N(!1);return Te(()=>{let r=!0;const i=a*2;return o(null),s(!1),It(async()=>{if(!r)return;const l=await De(e,i,{modo:"fastFormat",red:!1,segundos:5,relleno:!0});r&&(l&&o(l),!(l&&Math.min(l.width,l.height)>=a*1.2)&&It(async()=>{if(!r)return;const c=await De(e,i,{modo:"highQualityFormat",red:!0,segundos:20,relleno:!0});r&&(c?o(c):l||s(!0))}))}),()=>{r=!1}},[e.id]),<Sa frame={{
width:a,height:a}}background="secondarySystemGroupedBackground"clipped={!0}>
    {t?<Me image={t}resizable={!0}scaleToFill={!0}frame={{width:a,height:a}}clipped={!0}/>:<Me systemName={n?"icloud.slash":"photo"}foregroundStyle="tertiaryLabel"/>}
  </Sa>}let ka=!1;async function An(e,a){if(!ka){ka=!0;try{await Fn(e,a)}catch(t){await le("Al abrir el video",t)}finally{ka=!1}}}async function Fn(e,a){const t=await e.asset.requestVideoURL({allowNetworkAccess:!0});if(!t){a()&&await Dialog.alert({title:"No se pudo abrir el video",message:"Puede estar solo en iCloud. Fijate si tenés internet y probá de nuevo.",buttonLabel:"Entendido"});return}try{
a()&&await QuickLook.previewURLs([t],!0)}finally{try{await FileManager.remove(t)}catch{}}}function Qt(){return Math.floor((Device.screen.width-32-(Ya-1)*4)/Ya)}const Ln=400;function Cn({foto:e,marcas:a,pie:t,nota:o,abrir:n}){const s=$e(a,()=>a.ids.has(e.id),e.id),r=Qt(),[i,l]=N(!1),c=Oe(0),T=Oe(!0),[P,M]=N(Ie.get(e.id)),[L,R]=N(Aa.has(e.id));Te(()=>(T.current=!0,()=>{T.current=!1}),[]),Te(()=>{const G=()=>{
M(Ie.get(e.id)),R(Aa.has(e.id))};return za.add(G),G(),bo([e],!0),()=>{za.delete(G)}},[e.id]);const Z=ho(e),j=P===void 0&&!e.video&&!L?"…":(Z.exacto?"":"≈")+Xt(Z.megas),k=e.ancho+"×"+e.alto;async function B(){ka||(l(!0),e.video?await An(e,()=>T.current):await n(),T.current&&l(!1))}function D(){const G=Date.now(),_=G-c.current<Ln;c.current=_?0:G,a.alternar(e),_&&B()}return<K spacing={4}>
    <Sa alignment="topLeading">
      <Sa alignment="bottomTrailing">
        <K contentShape="rect"onTapGesture={D}opacity={s?.55:1}>
          <Co foto={e}lado={r}/>
        </K>
        <Me systemName={s?"checkmark.circle.fill":"circle"}font="title2"foregroundStyle={s?"systemRed":"white"}padding={6}allowsHitTesting={!1}/>
      </Sa>
      <O action={()=>{B()}}buttonStyle="plain">
        <Sa frame={{width:48,height:48}}contentShape="rect">
          <Sa frame={{width:36,height:36}}background="rgba(0, 0, 0, 0.55)"clipShape="circle">
            {i?<Da progressViewStyle="circular"tint="white"/>:<Me systemName={e.video?"play.fill":"plus.magnifyingglass"}font={18}foregroundStyle="white"/>}
          </Sa>
        </Sa>
      </O>
    </Sa>
    {o?<S font="caption"foregroundStyle={s?"systemRed":"systemGreen"}lineLimit={1}frame={{width:r,alignment:"leading"}}>{s?"Se borra":o.mejor?"La mejor":"Queda"}</S>:null}
    {o?.texto?<S font="caption2"foregroundStyle={o.mala?"systemOrange":"label"}lineLimit={2}frame={{width:r,alignment:"leading"}}>{o.texto}</S>:null}
    <S font="caption2"foregroundStyle="secondaryLabel"lineLimit={1}frame={{width:r,alignment:"leading"}}>{t??Ia(e.fecha)}</S>
    <S font="caption2"foregroundStyle="secondaryLabel"lineLimit={1}frame={{width:r,alignment:"leading"}}>{j+(t?.includes(k)?"":" · "+k)}</S>
  </K>}function Ba({fotos:e,marcas:a,pie:t,nota:o,recorrido:n,grupo:s=0}){async function r(l){const c=n();await jn(c,Math.max(0,c.findIndex(T=>T.grupo===s&&T.foto.id===l.id)),a)}const i=_e(()=>{const l=[];for(let c=0;c<Ya;c++)l.push({size:Qt(),spacing:4});return l},[]);return<At columns={i}spacing={10}>
    {e.map(l=><Cn key={l.id}foto={l}marcas={a}pie={t?t(l):void 0}nota={o?o(l):void 0}abrir={()=>r(l)}/>)}
  </At>}const Ua=e=>e.map((a,t)=>({foto:a,grupo:0,grupos:1,lugar:t,suyas:e}));async function jn(e,a,t){if(!(ka||e.length===0)){ka=!0;try{await Wa.present({element:<Bn pasos={e}desde={a}marcas={t}/>,modalPresentationStyle:"fullScreen"})}catch(o){await le("Al ver la foto en grande",o)}finally{ka=!1}}}function Dn({foto:e,ancho:a,alto:t}){const[o,n]=N(null),[s,r]=N(!1);return Te(()=>{let i=!0;async function l(){
const c=await De(e,1e3,{modo:"fastFormat",red:!1,segundos:5});if(!i)return;c&&n(c);const T=await De(e,2400,{modo:"highQualityFormat",red:!0,segundos:60});i&&(T?n(T):c||r(!0))}return l().catch(()=>{i&&r(!0)}),()=>{i=!1}},[e.id]),<Sa frame={{width:a,height:t}}>
    {o?<Me image={o}resizable={!0}scaleToFit={!0}frame={{width:a,height:t}}/>:s?<K spacing={8}>
          <Me systemName="icloud.slash"font="largeTitle"foregroundStyle="secondaryLabel"/>
          <S font="footnote"foregroundStyle="secondaryLabel">No se pudo traer. Puede estar solo en iCloud.</S>
        </K>:<Da/>}
  </Sa>}function Nn({paso:e,marcas:a}){const t=e.foto.id,o=$e(a,()=>a.ids.has(t),t),n=$e(a,()=>a.elegidas(e.suyas).length,t),s=e.suyas.length;return<K spacing={8}>
    <S font="title3"foregroundStyle={o?"systemRed":"systemGreen"}>{o?"Esta se borra":"Esta queda"}</S>
    <Ce spacing={12}>
      <O action={()=>a.sacar([t])}buttonStyle={o?"bordered":"borderedProminent"}tint="systemGreen">
        <S frame={{width:100}}>Queda</S>
      </O>
      <O action={()=>a.sumar([e.foto])}buttonStyle={o?"borderedProminent":"bordered"}tint="systemRed">
        <S frame={{width:100}}>Se borra</S>
      </O>
    </Ce>
    <S font="footnote"foregroundStyle={n===s&&e.grupos>1?"systemOrange":"secondaryLabel"}>
      {(e.grupos>1?"De este grupo":"De esta lista")+(n===1?" se borra 1":" se borran "+Y(n))+" de "+Y(s)+" ("+$(n,s)+")"}
    </S>
  </K>}const En=6;function Bn({pasos:e,desde:a,marcas:t}){const o=Wa.useDismiss(),[n,s]=N(a),[r,i]=N(0),[l,c]=N({escala:1,x:0,y:0}),T=Oe({escala:1,x:0,y:0}),P=Oe(0),M=Oe(!1),L=Oe(!0);Te(()=>(L.current=!0,()=>{L.current=!1}),[]);const R=e[n],Z=Device.screen.width,j=Math.max(240,Device.screen.height-340),k=16,B=n>0?e[n-1]:null,D=n<e.length-1?e[n+1]:null;function G(C,I,J){const X=Math.min(En,Math.max(
1,C)),U=Z*(X-1)/2,W=j*(X-1)/2,ae={escala:X,x:Math.min(U,Math.max(-U,I)),y:Math.min(W,Math.max(-W,J))};return c(ae),ae}const _=()=>Date.now()-P.current<250;function x(C,I){if(M.current)return;const J=C>=0&&C<e.length&&C!==n,X=J?(n-C)*(Z+k):0,U=7;M.current=!0;const W=ae=>{if(L.current){if(ae<U){const Pe=1-(1-ae/U)**3;i(I+(X-I)*Pe),setTimeout(()=>W(ae+1),16);return}J&&(T.current={escala:1,x:0,y:0},c(
T.current),s(C)),i(0),M.current=!1}};W(1)}function F(C){if(M.current||_())return;const{width:I,height:J}=C.translation;T.current.escala>1?G(T.current.escala,T.current.x+I,T.current.y+J):Math.abs(I)>=Math.abs(J)&&i(I>0&&!B||I<0&&!D?I/3:I)}function Q(C){if(M.current||_())return;const{width:I,height:J}=C.translation;if(T.current.escala>1){T.current=G(T.current.escala,T.current.x+I,T.current.y+J);return}
const X=C.predictedEndTranslation?.width??I;if(J>120&&J>Math.abs(I)*1.5){o();return}const U=Math.abs(I)>=Math.abs(J)&&(Math.abs(I)>Z*.25||Math.abs(X)>Z*.6&&Math.sign(X)===Math.sign(I));x(U?n+(I<0?1:-1):n,I>0&&!B||I<0&&!D?I/3:I)}const te=typeof Yt!="function"?void 0:Yt(.01).onChanged(C=>{M.current||(P.current=Date.now(),i(0),G(T.current.escala*C.magnification,T.current.x*C.magnification,T.current.y*
C.magnification))}).onEnded(C=>{M.current||(P.current=Date.now(),T.current=G(T.current.escala*C.magnification,T.current.x*C.magnification,T.current.y*C.magnification))});function ne(){T.current=T.current.escala>1?{escala:1,x:0,y:0}:{escala:2.5,x:0,y:0},c(T.current)}const H=[n-1,n,n+1].filter(C=>C>=0&&C<e.length);return<K spacing={10}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background="systemBackground">
    <Ce padding={{horizontal:16,top:8}}>
      <O title="Listo"action={()=>o()}/>
      <Se/>
      <S font="headline">{(R.grupos>1?"Grupo "+Y(R.grupo+1)+" de "+Y(R.grupos)+" · ":"")+"Foto "+Y(R.lugar+1)+" de "+Y(R.suyas.length)}</S>
    </Ce>
    <Sa frame={{width:Z,height:j}}clipped={!0}contentShape="rect"onTapGesture={{count:2,perform:ne}}onDragGesture={{minDistance:8,coordinateSpace:"global",onChanged:F,onEnded:Q}}simultaneousGesture={te}>
      {H.map(C=><K key={"foto"+C}offset={{x:(C-n)*(Z+k)+r+(C===n?l.x:0),y:C===n?l.y:0}}>
        <K scaleEffect={C===n?l.escala:1}>
          <Dn foto={e[C].foto}ancho={Z}alto={j}/>
        </K>
      </K>)}
    </Sa>
    <S font="subheadline"foregroundStyle={R.nota?.mala?"systemOrange":"secondaryLabel"}lineLimit={1}>
      {[R.nota?.mejor?"La mejor":"",R.nota?.texto??"",R.foto.favorita?"♥":"",Ia(R.foto.fecha),R.foto.ancho+"×"+R.foto.alto].filter(C=>C).join(" · ")}
    </S>
    <Ce padding={{horizontal:16,bottom:12}}>
      <O action={()=>x(n-1,0)}disabled={!B}><Me systemName="chevron.left"font="title2"frame={{width:44,height:60}}/></O>
      <Se/>
      <Nn paso={R}marcas={t}/>
      <Se/>
      <O action={()=>x(n+1,0)}disabled={!D}><Me systemName="chevron.right"font="title2"frame={{width:44,height:60}}/></O>
    </Ce>
  </K>}function St({icono:e,titulo:a,texto:t}){return<K spacing={10}padding={32}frame={{maxWidth:"infinity"}}>
    <Me systemName={e}font="largeTitle"foregroundStyle="systemGreen"/>
    <S font="headline">{a}</S>
    <S font="subheadline"foregroundStyle="secondaryLabel"multilineTextAlignment="center">{t}</S>
  </K>}function Tt({texto:e,hecho:a,total:t,frenar:o}){return<K spacing={12}padding={24}frame={{maxWidth:"infinity"}}>
    <S font="headline">{e}</S>
    <Da value={t>0?a/t:0}total={1}progressViewStyle="linear"/>
    <S font="subheadline"foregroundStyle="secondaryLabel">
      {Y(a)+" de "+Y(t)+" ("+$(a,t)+")"}
    </S>
    <S font="footnote"foregroundStyle="secondaryLabel">{at?"Podés usar otra app o apagar la pantalla. Si el iPhone la pausa, sigue cuando volvés. No cierres Scripting.":"La pantalla no se apaga sola. Si cambiás de app, se pausa y sigue cuando volvés. No cierres Scripting."}</S>
    {o?<O title="Frenar"action={o}buttonStyle="bordered"/>:null}
  </K>}function Va({marcas:e,fotos:a,unidad:t,ocupada:o,borrarAhora:n}){dn(),$e(e,()=>e.version);const s=e.elegidas(a),r=a.length,i=s.length;return Te(()=>{bo(s.slice(0,on),!1)},[i,s[0]?.id,s[i-1]?.id]),<K spacing={6}padding={12}frame={{maxWidth:"infinity"}}background="systemBackground">
    <S font="subheadline"foregroundStyle="secondaryLabel">
      {i===0?"Un toque elige para borrar. Dos toques seguidos abren.":"Elegiste "+Y(i)+" de "+Y(r)+" "+t+" ("+$(i,r)+")"}
    </S>
    <S font="headline">{i===0?"Nada elegido":(i===1?"Pesa ":"Pesan ")+qt(Vt(s))}</S>
    <O title={o?"Un momento…":"Borrar lo elegido"}systemImage="trash"role="destructive"buttonStyle="borderedProminent"disabled={i===0||o}action={n}/>
  </K>}function Vn(e){const a={ids:e,version:0,oyentes:new Set,poner:t=>{a.ids=new Set(t),a.version++;for(const o of[...a.oyentes])o()},alternar:t=>{const o=new Set(a.ids);o.delete(t.id)||o.add(t.id),a.poner(o)},sumar:t=>{a.poner([...a.ids,...t.map(o=>o.id)])},sacar:t=>{const o=new Set(a.ids);for(const n of t)o.delete(n);a.poner(o)},elegidas:t=>t.filter(o=>a.ids.has(o.id))};return a}function qa(e){
const a=Oe(null);return a.current||(a.current=Vn(e())),a.current}function $e(e,a,t){const[,o]=N(a),n=Oe(a);return n.current=a,Te(()=>{const s=()=>o(n.current());return e.oyentes.add(s),s(),()=>{e.oyentes.delete(s)}},[e,t]),a()}const jo=e=>[...new Map(e.map(a=>[a.id,a])).values()];function Wt({marcas:e,fotos:a,ocupada:t,armar:o}){const n=$e(e,()=>a.some(s=>e.ids.has(s.id)));return<O title={n?"Álbum\
 con las elegidas":"Álbum con todas"}systemImage="rectangle.stack.badge.plus"disabled={a.length===0||t}action={o}/>}function Ge({volver:e}){return<O title="Volver"systemImage="chevron.left"action={e}/>}function Rn({biblio:e,volver:a,quitar:t}){const[o,n]=N("180"),[s,r]=N(0),[i,l]=N(!1),c=qa(()=>new Set),T=e.fotos.filter(k=>k.captura),P=Date.now()-Number(o)*Ro,M=T.filter(k=>k.fecha>0&&k.fecha<P).sort(
(k,B)=>k.fecha-B.fecha),L=Math.max(1,Math.ceil(M.length/je)),R=Math.min(s,L-1),Z=M.slice(R*je,(R+1)*je);async function j(){l(!0);try{const k=await Na(c.elegidas(M),"");k.length>0&&(t(k),c.sacar(k))}catch(k){await le("Al borrar capturas",k)}l(!1)}return<Ue navigationTitle="Capturas viejas"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ge volver={a}/>}}safeAreaInset={{bottom:{content:<Va marcas={c}fotos={M}unidad="capturas"ocupada={i}borrarAhora={j}/>}}}>
    <K spacing={12}padding={16}>
      <Ma title="De hace más de"value={o}onChanged={k=>{n(k),r(0),c.poner([])}}pickerStyle="segmented">
        <S tag="30">1 mes</S>
        <S tag="90">3 meses</S>
        <S tag="180">6 meses</S>
        <S tag="365">1 año</S>
      </Ma>
      <S font="subheadline"foregroundStyle="secondaryLabel">
        {Y(M.length)+" de tus "+Y(T.length)+" capturas son más viejas que eso ("+$(M.length,T.length)+")."}
      </S>
      {M.length===0?<St icono="checkmark.circle"titulo="No hay capturas viejas"texto="Probá con un plazo más corto."/>:<K spacing={12}>
          <Ce>
            <O title="Elegir las de esta tanda"action={()=>c.sumar(Z)}/>
            <Se/>
            <O title="Ninguna"action={()=>c.poner([])}/>
          </Ce>
          <Ba key={"tanda"+R}fotos={Z}marcas={c}recorrido={()=>Ua(M)}/>
          {L>1?<Ce>
              <O title="Anterior"disabled={R===0}action={()=>r(R-1)}/>
              <Se/>
              <S font="footnote">{"Tanda "+(R+1)+" de "+L}</S>
              <Se/>
              <O title="Siguiente"disabled={R>=L-1}action={()=>r(R+1)}/>
            </Ce>:null}
        </K>}
    </K>
  </Ue>}function On({marcas:e,videos:a}){const t=$e(e,()=>{const o=n=>n.reduce((s,r)=>s+Ka(r),0);return $(o(e.elegidas(a)),o(a))});return<S font="subheadline"foregroundStyle="secondaryLabel">{"Lo elegido es el "+t+" de lo que ocupan tus videos."}</S>}function In({biblio:e,volver:a,quitar:t}){const[o,n]=N(0),[s,r]=N(!1),i=qa(()=>new Set),l=[...e.videos].sort((M,L)=>Ka(L)-Ka(M)),c=Math.max(1,Math.ceil(
l.length/je)),T=Math.min(o,c-1);async function P(){r(!0);try{const M=await Na(i.elegidas(l),"");M.length>0&&(t(M),i.sacar(M))}catch(M){await le("Al borrar videos",M)}r(!1)}return<Ue navigationTitle="Videos pesados"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ge volver={a}/>}}safeAreaInset={{bottom:{content:<Va marcas={i}fotos={l}unidad="videos"ocupada={s}borrarAhora={P}/>}}}>
    <K spacing={12}padding={16}>
      <S font="subheadline"foregroundStyle="secondaryLabel">Primero los que más ocupan. El peso es estimado, por duración y calidad.</S>
      <On marcas={i}videos={l}/>
      {l.length===0?<St icono="video.slash"titulo="No hay videos"texto="No encontré videos en tu galería."/>:<Ba key={"tanda"+T}fotos={l.slice(T*je,(T+1)*je)}marcas={i}recorrido={()=>Ua(l)}pie={M=>Io(M.segundos)}/>}
      {c>1?<Ce>
          <O title="Anterior"disabled={T===0}action={()=>n(T-1)}/>
          <Se/>
          <S font="footnote">{"Tanda "+(T+1)+" de "+c}</S>
          <Se/>
          <O title="Siguiente"disabled={T>=c-1}action={()=>n(T+1)}/>
        </Ce>:null}
    </K>
  </Ue>}function Gn({grupo:e,juicio:a,marcas:t,comparar:o}){const n=$e(t,()=>t.elegidas(e.fotos).length,e.clave),s=e.fotos.length,r=s-n;function i(){const l=(a?a.mejor:Ga(e.fotos)[0]).id;t.poner([...[...t.ids].filter(c=>c!==l),...e.fotos.map(c=>c.id).filter(c=>c!==l)])}return<K alignment="leading"spacing={6}frame={{maxWidth:"infinity",alignment:"leading"}}>
    <S font="headline">{Ia(e.fotos[0].fecha)+" · "+s+" fotos"}</S>
    <S font="subheadline"foregroundStyle={n===0?"secondaryLabel":r===0?"systemOrange":"systemRed"}>
      {n===0?"Quedan todas":r===0?"Se borran todas: no queda ninguna":(n===1?"Se borra 1":"Se borran "+Y(n))+" de "+Y(s)+" ("+$(n,s)+")"+(r===1?" y queda 1":" y quedan "+Y(r))}
    </S>
    <Ce>
      <O title="Dejar solo una"buttonStyle="bordered"action={i}/>
      <Se/>
      <O title="Dejar todas"disabled={n===0}action={()=>t.sacar(e.fotos.map(l=>l.id))}/>
    </Ce>
    {o?<O title="Comparar las caras"systemImage="person.crop.rectangle.stack"action={o}/>:null}
  </K>}function Hn({foto:e,cara:a,lado:t,marcas:o,nota:n,elegir:s}){const r=$e(o,()=>o.ids.has(e.id),e.id);return<K spacing={4}contentShape="rect"onTapGesture={s}opacity={r?.55:1}>
    <Mt foto={e}cara={a}lado={t}grande={!0}/>
    <S font="subheadline"foregroundStyle={r?"systemRed":"systemGreen"}>{r?"Se borra":"Queda"}</S>
    <S font="caption"foregroundStyle="secondaryLabel"lineLimit={1}>{n}</S>
  </K>}function Jn({grupo:e,juicio:a,marcas:t,cerrar:o}){const[n,s]=N(0),r=a.personas[Math.min(n,a.personas.length-1)],i=a.orden.filter(T=>r.has(T.id)),l=Math.floor((Device.screen.width-44)/2),c=Math.max(...[...r.values()].map(T=>T[7]));return<He>
    <Ue navigationTitle="Comparar las caras"navigationBarTitleDisplayMode="inline"toolbar={{confirmationAction:<O title="Listo"action={o}/>}}>
      <K spacing={14}padding={16}>
        <S font="subheadline"foregroundStyle="secondaryLabel">Tocá la que más te guste. Queda esa foto y las demás de este grupo se eligen para borrar. No se borra nada hasta que lo confirmes.</S>
        {a.personas.length>1?<Ue axes="horizontal">
            <Ce spacing={10}>
              {a.personas.map((T,P)=>{const M=a.orden.find(L=>T.has(L.id));return<O key={"persona"+P}buttonStyle="plain"action={()=>s(P)}>
                  <K spacing={2}opacity={r===T?1:.45}>
                    <Mt foto={M}cara={T.get(M.id)}lado={60}/>
                  </K>
                </O>})}
            </Ce>
          </Ue>:null}
        <At key={"quien"+n}columns={[{size:l,spacing:12},{size:l,spacing:12}]}spacing={14}>
          {i.map(T=>{const P=r.get(T.id);return<Hn key={T.id}foto={T}cara={P}lado={l}marcas={t}nota={P[7]>=0&&P[7]<Ao&&P[7]<c*.7?"Ojos cerrados":P[6]>=Ht?"Sonríe":" "}elegir={()=>t.poner([...[...t.ids].filter(M=>M!==T.id),...e.fotos.map(M=>M.id).filter(M=>M!==T.id)])}/>})}
        </At>
        {i.length<a.orden.length?<S font="footnote"foregroundStyle="secondaryLabel">{"En "+ee(a.orden.length-i.length,"foto","fotos")+" de "+Y(a.orden.length)+" no le encontré la cara ("+$(a.orden.length-i.length,a.orden.length)+")."}</S>:null}
      </K>
    </Ue>
  </He>}function Un({cotejo:e}){return<K spacing={2}alignment="leading"frame={{maxWidth:"infinity",alignment:"leading"}}>
    <S font="subheadline"foregroundStyle={e.bien?"systemGreen":"label"}>{(e.bien?"✓ ":"")+e.titulo}</S>
    <S font="footnote"foregroundStyle="secondaryLabel">{e.detalle}</S>
  </K>}function _n({biblio:e,volver:a,quitar:t,limitado:o,tipo:n,soloPaisajes:s,analisis:r,setAnalisis:i}){const l=n==="repetidas",c=r?r[n]:[];function T(A){const E=new Set;for(const z of A)if(z.clase!=="tomas")for(const oe of z.fotos.slice(1))!oe.favorita&&(!z.clase||!oe.captura&&We(oe)<We(z.fotos[0]))&&E.add(oe.id);return E}const P=qa(()=>s?new Set:T(c)),[M,L]=N(null),[R,Z]=N(s?"paisajes":"todas"),
[j,k]=N([]),[B,D]=N(null);Te(()=>{let A=!0;return l||xo().then(E=>{A&&L(E)}),()=>{A=!1}},[]);const[G,_]=N("1000"),[x,F]=N(null),[Q,te]=N(!1),[ne,H]=N(0),C=Oe(!0);Te(()=>()=>{C.current=!1},[]),Te(()=>{!l||!r||c.length===0||yo(new Set(c.flatMap(A=>A.fotos.map(E=>E.id)))).then(A=>{i(E=>E&&{...E,albumes:A})})},[]);const I=_e(()=>{const A=new Map;if(!l&&M)for(const E of c){const z=E.clase==="tomas"?xn(
E.fotos,M):null;z&&A.set(E.clave,z)}return A},[c,M]),J=A=>I.get(A.clave)??null,X=c.filter(A=>A.clase==="tomas"),U=l?[]:X.filter(A=>!I.has(A.clave)),W=l||R==="todas"?c:R==="misma"?c.filter(A=>A.clase==="misma"):X.filter(A=>I.get(A.clave)?.conGente===(R==="gente")),ae=A=>J(A)?.orden??A.fotos,Pe=(A,E)=>{const z=J(A),oe=z?.notas.get(E.id);return{mejor:z?.mejor.id===E.id,texto:oe?.texto,mala:oe?.mala}},
qe=()=>W.flatMap((A,E)=>{const z=ae(A);return z.map((oe,Re)=>({foto:oe,nota:Pe(A,oe),grupo:E,grupos:W.length,lugar:Re,suyas:z}))}),V=W.filter(A=>I.has(A.clave)),se=V.flatMap(A=>A.fotos.filter(E=>J(A).notas.get(E.id)?.mala)),re=W.filter(A=>A.clase==="misma").length,Ne=l&&r?r.mismas.flatMap(kt).filter(A=>!r.checksums[A.id]):[],Ye=jo(W.flatMap(A=>A.fotos)),ea=Ye.length,aa=15,Ta=Math.max(1,Math.ceil(W.
length/aa)),Ke=Math.min(ne,Ta-1),Xe=B===null?null:W.find(A=>A.clave===B)??null;async function Ca(A,E){C.current=!0;const z={...M??await xo()},oe=jo(A.flatMap(Ee=>Ee.fotos)),{sinVer:Re,error:ze}=await _t({fotos:E?j.filter(Ee=>oe.some(Je=>Je.id===Ee.id)):oe.filter(Ee=>!z[Ee.id]),lado:1200,minimo:1e3,bajar:E,texto:E?"Bajando y mirando las tomas":"Mirando cuál salió mejor",abrir:Tn,setPaso:F,sigue:()=>C.
current,anotar:(Ee,Je)=>{z[Ee.id]=Je},guardar:()=>Mo(z),alFinal:async Ee=>{let Je=Object.values(z).reduce((xa,Fe)=>Math.max(xa,Fe.v),0);for(const xa of A){const Fe=xa.fotos.filter(me=>z[me.id]);if(Fe.length<2||z[Fe[0].id].v>0&&Fe.every(me=>z[me.id].v===z[Fe[0].id].v))continue;const Qa=Fe.flatMap((me,Qe)=>z[me.id].c.map(Le=>[Qe,Le[5]])),Ra=Qa.length>0?await Ee.personas(Qa):[];let ie=0;Je++;for(const me of Fe)
z[me.id]={...z[me.id],v:Je,c:z[me.id].c.map(Qe=>[...Qe.slice(0,9),Ra[ie++]])}}}});ze&&await le("Al buscar la mejor toma",ze),await Mo(z),L(z),k(Re),F(null)}function q(){const A=new Set(V.map(E=>J(E).mejor.id));P.poner([...[...P.ids].filter(E=>!A.has(E)),...V.flatMap(E=>E.fotos).filter(E=>!A.has(E.id)&&!E.favorita&&M[E.id]).map(E=>E.id)])}async function ce(){C.current=!0;const A=G==="todas"?e.fotos:
e.fotos.slice(0,Number(G)),E=new Map;let z=0,oe=0,Re=[];try{F({texto:"Mirando tus fotos",hecho:0,total:A.length});for(let ie=0;ie<A.length&&C.current;ie+=6){const me=A.slice(ie,ie+6);await Promise.all(me.map(async Qe=>{let Le=null;try{Le=vo(await De(Qe,72,{modo:"fastFormat",red:!1,segundos:8}))}catch{Le=null}Le?E.set(Qe.id,Go(Le.bytes,Le.ancho,Le.alto)):z++})),oe+=me.length,ie%30===0&&(F({texto:"M\
irando tus fotos",hecho:oe,total:A.length}),await Pa())}const ze=A.slice(0,oe),Ee=Ho(ze,E),Je=[];C.current=!0;for(let ie=0;ie<Ee.length&&C.current;ie++){F({texto:"Comprobando cuáles son la misma foto",hecho:ie,total:Ee.length});const me=new Map;for(const Qe of Ee[ie]){let Le=null;try{const No=await De(Qe,384,{modo:"highQualityFormat",red:!1,segundos:8});Le=vo(No??await De(Qe,384,{modo:"highQualit\
yFormat",red:!0,segundos:20}))}catch{Le=null}Le?me.set(Qe.id,Lt(Le.bytes,Le.ancho,Le.alto,et,et)):z++}Je.push(..._o(Ee[ie],me))}const xa={},Fe=Je.flatMap(kt);for(let ie=0;ie<Fe.length&&C.current;ie++){F({texto:"Mirando si son el mismo archivo",hecho:ie,total:Fe.length});const me=await co(Fe[ie],!1);me&&(xa[Fe[ie].id]=me)}const Qa=Fe.length>0?await yo(new Set(Fe.map(ie=>ie.id))):{},Ra=oo(Je,ze,E,xa);
i({...Ra,mismas:Je,lista:ze,huellas:E,miradas:oe,sinMirar:z,checksums:xa,albumes:Qa}),P.poner(s?[]:T(Ra[n])),H(0),Re=Ra.parecidas.filter(ie=>ie.clase==="tomas")}catch(ze){await le("Al comparar fotos",ze)}s&&Re.length>0&&C.current&&await Ca(Re,!1),F(null)}async function ue(){C.current=!0;const A={};try{for(let E=0;E<Ne.length&&C.current;E++){F({texto:"Bajando para comprobar",hecho:E,total:Ne.length});
const z=await co(Ne[E],!0);z&&(A[Ne[E].id]=z)}if(r){const E={...r.checksums,...A},z=oo(r.mismas,r.lista,r.huellas,E),oe=new Set(W.flatMap(Re=>Re.fotos.map(ze=>ze.id)));i({...r,...z,checksums:E}),P.poner([...P.ids,...[...T(z.repetidas)].filter(Re=>!oe.has(Re))])}}catch(E){await le("Al comprobar si son iguales",E)}F(null)}function xe(){const A=P.ids;return!r||P.elegidas(Ye).length===0?!1:W.every(E=>E.
fotos.filter(z=>A.has(z.id)).every(z=>E.fotos.some(oe=>!A.has(oe.id)&&!!r.checksums[z.id]&&r.checksums[z.id]===r.checksums[oe.id]&&no(z,oe,r.albumes).length===0)))}async function Ae(){te(!0);try{const A=P.elegidas(Ye),E=W.filter(Re=>Re.fotos.every(ze=>P.ids.has(ze.id))).length,z=l&&xe()?"Queda una copia exactamente igual de todo lo que elegiste.":E>0?"Ojo: en "+ee(E,"grupo","grupos")+" elegiste to\
das y no queda ninguna copia.":"",oe=await Na(A,z);oe.length>0&&(t(oe),P.sacar(oe))}catch(A){await le("Al borrar "+n,A)}te(!1)}const de=x?<Tt texto={x.texto}hecho={x.hecho}total={x.total}frenar={()=>{C.current=!1}}/>:r?<K spacing={14}>
        <S font="subheadline"foregroundStyle="secondaryLabel">
          {ee(W.length,"grupo","grupos")+": "+Y(ea)+" de las "+Y(r.miradas)+" fotos que miré ("+$(ea,r.miradas)+")."+(r.sinMirar>0?" No pude mirar "+Y(r.sinMirar)+" ("+$(r.sinMirar,r.miradas)+"), quizás porque están solo en iCloud.":"")+(l&&W.length>0?" En cada grupo todas son el mismo archivo. Dejé una sin marcar.":"")+(!l&&re>0?" "+(re===1?"1 grupo es":Y(re)+" grupos son")+" de la misma foto\
 en archivos distintos ("+$(re,W.length)+"). Marqué las de menor resolución; si preferís dejar otra, cambialo tocándolas.":"")}
        </S>
        {Ne.length>0?<K spacing={6}>
            <O title={"Bajar y comprobar las que faltan ("+Y(Ne.length)+")"}systemImage="icloud.and.arrow.down"buttonStyle="bordered"disabled={Q}action={()=>{Ze(ue)}}/>
            <S font="footnote"foregroundStyle="secondaryLabel">Se ven iguales, pero están solo en iCloud. Hay que bajarlas para saber si son el mismo archivo. Conviene con Wi-Fi.</S>
          </K>:null}
        {!l&&U.length>0?<K spacing={6}>
            <O title="Buscar la mejor de cada grupo"systemImage="wand.and.stars"buttonStyle="borderedProminent"disabled={Q}action={()=>{Ze(()=>Ca(X,!1))}}/>
            <S font="footnote"foregroundStyle="secondaryLabel">{"Falta mirar "+ee(U.length,"grupo","grupos")+" de "+Y(X.length)+" ("+$(U.length,X.length)+"). Se fija si salió borrosa, oscura o quemada, y en cada cara si sonríe, si cerró los ojos o si quedó cortada. Todo en tu iPhone. Puede tardar. La primera vez baja unos 17 MB."}</S>
          </K>:null}
        {j.length>0?<O title={"Bajar de iCloud y mirar las que faltan ("+Y(j.length)+")"}systemImage="icloud.and.arrow.down"disabled={Q}action={()=>{Ze(()=>Ca(X,!0))}}/>:null}
        {!l&&!s&&c.length>0?<Ma title="Qué ver"value={R}onChanged={A=>{Z(A),H(0)}}pickerStyle="segmented">
            <S tag="todas">Todas</S>
            <S tag="gente">Gente</S>
            <S tag="paisajes">Paisajes</S>
            <S tag="misma">Misma foto</S>
          </Ma>:null}
        {V.length>0?<K spacing={8}>
            <O title={se.length>0?"Elegir las que salieron mal ("+Y(se.length)+")":"No encontré ninguna que haya salido mal"}systemImage="hand.thumbsdown"buttonStyle="bordered"disabled={se.length===0||Q}action={()=>P.sumar(se)}/>
            <O title="Dejar solo la mejor de cada grupo"systemImage="hand.thumbsup"buttonStyle="bordered"disabled={Q}action={q}/>
          </K>:null}
        <O title="Comparar de nuevo"action={()=>i(null)}/>
        {W.length===0?<St icono="checkmark.circle"titulo={"No encontré "+(R==="paisajes"?"paisajes repetidos":R==="gente"?"tomas con gente":n)}texto={U.length>0&&(R==="paisajes"||R==="gente")?"Para separar gente y paisajes, primero tocá Buscar la mejor de cada grupo.":o?"Miré solo las fotos que me permitiste ver. Para comparar todas: "+Dt+".":"Podés comparar de nuevo con más fotos."}/>:null}
        {W.slice(Ke*aa,(Ke+1)*aa).map((A,E)=><K key={A.clave}spacing={6}>
            <Gn grupo={A}juicio={J(A)}marcas={P}comparar={J(A)&&J(A).personas.length>0?()=>D(A.clave):null}/>
            <Un cotejo={Ko(A,r)}/>
            <Ba fotos={ae(A)}marcas={P}grupo={Ke*aa+E}recorrido={qe}nota={z=>Pe(A,z)}pie={z=>(A.clase==="misma"&&We(z)===We(A.fotos[0])&&We(z)>We(A.fotos[A.fotos.length-1])?"mejor · ":"")+(z.favorita?"♥ ":"")+z.ancho+"×"+z.alto}/>
          </K>)}
        {Ta>1?<Ce>
            <O title="Anterior"disabled={Ke===0}action={()=>H(Ke-1)}/>
            <Se/>
            <S font="footnote">{"Tanda "+(Ke+1)+" de "+Ta}</S>
            <Se/>
            <O title="Siguiente"disabled={Ke>=Ta-1}action={()=>H(Ke+1)}/>
          </Ce>:null}
      </K>:<K spacing={14}>
        <S>
          {s?"Busca tomas casi iguales donde no aparece ninguna cara: paisajes, lugares, comida o cosas. De cada grupo te propone la mejor, para que dejes una.":l?"Junta solo las que son exactamente el mismo archivo, guardado más de una vez.":"Junta la misma foto guardada con distinta resolución, para que dejes la mejor, y las varias tomas de lo mismo."}
        </S>
        <Ma title="Cuántas mirar"value={G}onChanged={_}pickerStyle="segmented">
          <S tag="300">300</S>
          <S tag="1000">1.000</S>
          <S tag="5000">5.000</S>
          <S tag="todas">Todas</S>
        </Ma>
        <S font="footnote"foregroundStyle="secondaryLabel">
          {"Empieza por las más nuevas. Tenés "+Y(e.fotos.length)+" fotos. La primera vez conviene probar con 300. Si dos fotos parecen iguales y alguna está solo en iCloud, la baja para comprobarlo."}
        </S>
        <O title="Empezar a comparar"systemImage="magnifyingglass"buttonStyle="borderedProminent"action={()=>{Ze(ce)}}/>
      </K>;return<Ue navigationTitle={l?"Fotos repetidas":s?"Paisajes":"Fotos parecidas"}navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ge volver={a}/>}}safeAreaInset={r&&!x&&W.length>0?{bottom:{content:<Va marcas={P}fotos={Ye}unidad="fotos"ocupada={Q}borrarAhora={Ae}/>}}:void 0}sheet={{isPresented:Xe!==null,onChanged:A=>{A||D(null)},content:Xe&&J(Xe)?<Jn grupo={Xe}juicio={J(Xe)}marcas={P}cerrar={()=>D(
null)}/>:<K/>}}>
    <K padding={16}>{de}</K>
  </Ue>}function Do({titulo:e,detalle:a,marcada:t,alTocar:o,foto:n,renombrar:s}){return<Ce spacing={12}>
    <Ce spacing={12}contentShape="rect"onTapGesture={o}frame={{maxWidth:"infinity",alignment:"leading"}}>
      <Me systemName={t?"checkmark.circle.fill":"circle"}foregroundStyle={t?"systemBlue":"tertiaryLabel"}/>
      {n?<Co foto={n}lado={48}/>:null}
      <K alignment="leading"spacing={2}>
        <S>{e}</S>
        <S font="footnote"foregroundStyle="secondaryLabel">{a}</S>
      </K>
      <Se/>
    </Ce>
    {s?<O action={s}buttonStyle="borderless"><Me systemName="pencil"foregroundStyle="systemBlue"/></O>:null}
  </Ce>}async function _a(e,a){let t=0;for(let o=0;o<e.length;o++)t+=await fn(e[o].titulo,e[o].fotos),a(o+1);await Dialog.alert({title:"Listo",message:ee(e.length,"álbum armado","álbumes armados")+", con "+ee(t,"foto agregada","fotos agregadas")+". Los ves en Fotos > Álbumes. Las fotos siguen también en tu galería.",buttonLabel:"Entendido"})}function Qn({biblio:e,volver:a}){const[t,o]=N("mes"),
[n,s]=N([]),[r,i]=N(null),l=_e(()=>e.fotos.filter(P=>!P.captura),[e]),c=_e(()=>Yo(l,t),[l,t]);async function T(){const P=c.filter(L=>n.includes(L.orden));if(await Dialog.confirm({title:"¿Armar "+ee(P.length,"álbum","álbumes")+"?",message:"Se crean en la app Fotos. No se mueve ni se borra ninguna foto.",cancelLabel:"Cancelar",confirmLabel:"Armar"})){i(0);try{await _a(P,i),s([])}catch(L){await le(
"Al armar álbumes por fecha",L)}i(null)}}return<Oa navigationTitle="Álbumes por fecha"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ge volver={a}/>}}>
    <Be footer={<S>Las capturas de pantalla no se incluyen.</S>}>
      <Ma title="Un álbum por"value={t}onChanged={P=>{o(P),s([])}}pickerStyle="segmented">
        <S tag="mes">Mes</S>
        <S tag="anio">Año</S>
      </Ma>
      {r!==null?<S>{"Armando: "+r+" de "+n.length+" ("+$(r,n.length)+")"}</S>:<O title={n.length===0?"Elegí abajo qué álbumes querés":"Armar "+ee(n.length,"álbum","álbumes")}disabled={n.length===0}action={()=>{T()}}/>}
    </Be>
    <Be>
      {c.map(P=><Do key={P.orden}titulo={P.titulo}detalle={ee(P.fotos.length,"foto","fotos")+" ("+$(P.fotos.length,l.length)+")"}marcada={n.includes(P.orden)}alTocar={()=>s(M=>M.includes(P.orden)?M.filter(L=>L!==P.orden):[...M,P.orden])}/>)}
    </Be>
  </Oa>}function Wn({biblio:e,volver:a}){const[t,o]=N(null),[n,s]=N(0),[r,i]=N({}),[l,c]=N([]),[T,P]=N(""),M=Oe(!0);Te(()=>{M.current=!0;async function j(){try{await Pa();const k=[];for(let B=0;B<e.fotos.length&&M.current;B++){const D=e.fotos[B],G=D.asset.location;G&&!D.captura&&k.push({foto:D,lat:G.latitude,lon:G.longitude}),B%500===499&&await Pa()}if(!M.current)return;s(k.length),o(Zo(k))}catch(k){
await le("Al buscar lugares",k),o([])}}return j(),()=>{M.current=!1}},[]);async function L(j){const k=await Dialog.prompt({title:"¿Qué lugar es?",message:"Ese va a ser el nombre del álbum.",defaultValue:r[j.clave]??"",placeholder:"Por ejemplo: Bariloche",cancelLabel:"Cancelar",confirmLabel:"Guardar"});k&&k.trim()&&i(B=>({...B,[j.clave]:k.trim()}))}async function R(){if(!t||!await Dialog.confirm(
{title:"¿Buscar los nombres?",message:"Para saber cómo se llama cada zona, el iPhone le pregunta al servicio de mapas de Apple. Se manda la ubicación aproximada de cada zona, nunca las fotos. Si preferís no hacerlo, ponele nombre vos con el lápiz.",cancelLabel:"No",confirmLabel:"Buscar"}))return;const k=t.slice(0,30);for(let B=0;B<k.length&&M.current;B++){P("Buscando nombres: "+(B+1)+" de "+k.
length+" ("+$(B+1,k.length)+")");const D=k[B];if(!r[D.clave]){try{const G=await Location.reverseGeocode({latitude:Number(D.lat.toFixed(2)),longitude:Number(D.lon.toFixed(2)),locale:"es-AR"}),_=G&&G[0],x=_?_.locality||_.administrativeArea||_.name:null;x&&i(F=>({...F,[D.clave]:F[D.clave]??x}))}catch{}await new Promise(G=>setTimeout(()=>G(),1200))}}P("")}async function Z(){if(!t)return;const j=t.filter(
D=>l.includes(D.clave));if(j.some(D=>!r[D.clave])){await Dialog.alert({message:'Ponele nombre a los lugares elegidos con el lápiz, o tocá "Buscar los nombres".',buttonLabel:"Entendido"});return}const k=new Map;for(const D of j)k.set(r[D.clave],[...k.get(r[D.clave])??[],...D.fotos]);if(await Dialog.confirm({title:"¿Armar "+ee(k.size,"álbum","álbumes")+"?",message:"Se crean en la app Fotos. No \
se mueve ni se borra ninguna foto.",cancelLabel:"Cancelar",confirmLabel:"Armar"})){try{await _a([...k].map(([D,G])=>({titulo:D,fotos:G})),D=>P("Armando: "+D+" de "+k.size+" ("+$(D,k.size)+")")),c([])}catch(D){await le("Al armar álbumes por lugar",D)}P("")}}return<Oa navigationTitle="Álbumes por lugar"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ge volver={a}/>}}>
    <Be footer={<S>
      {t?Y(n)+" de tus "+Y(e.fotos.length)+" fotos guardaron dónde se sacaron ("+$(n,e.fotos.length)+").":""}
    </S>}>
      {t===null?<S>Buscando lugares…</S>:T?<S>{T}</S>:<O title="Buscar los nombres"systemImage="map"disabled={t.length===0}action={()=>{R()}}/>}
      {t&&!T?<O title={l.length===0?"Elegí abajo qué lugares querés":"Armar álbumes con "+ee(l.length,"lugar","lugares")}disabled={l.length===0}action={()=>{Z()}}/>:null}
    </Be>
    <Be>
      {(t??[]).map((j,k)=><Do key={j.clave}foto={j.fotos[0]}titulo={r[j.clave]??"Lugar "+(k+1)}detalle={ee(j.fotos.length,"foto","fotos")+" ("+$(j.fotos.length,n)+") · "+Ia(j.fotos[j.fotos.length-1].fecha)+" a "+Ia(j.fotos[0].fecha)}marcada={l.includes(j.clave)}alTocar={()=>c(B=>B.includes(j.clave)?B.filter(D=>D!==j.clave):[...B,j.clave])}renombrar={()=>{L(j)}}/>)}
      {t&&t.length===0?<S>No encontré lugares con suficientes fotos.</S>:null}
    </Be>
  </Oa>}function Zn({biblio:e,volver:a,quitar:t}){const[o,n]=N("200"),[s,r]=N(null),[i,l]=N(null),[c,T]=N(0),[P,M]=N([]),[L,R]=N(""),[Z,j]=N(!1),k=qa(()=>new Set),B=Oe(!0);Te(()=>()=>{B.current=!1},[]);const D=e.fotos.filter(H=>!H.captura),G=new Set(D.map(H=>H.id)),_=L.trim().toLowerCase(),x=(i??[]).filter(H=>G.has(H.foto.id)&&(!_||H.texto.includes(_))).map(H=>H.foto);async function F(H,C){if(C)return De(
H,1200,{modo:"highQualityFormat",red:!0,segundos:40});const I=await De(H,1200,{modo:"highQualityFormat",red:!1,segundos:8});if(I)return I;const J=await De(H,1200,{modo:"fastFormat",red:!1,segundos:5});return J&&Math.max(J.width,J.height)>=800?J:null}async function Q(H){B.current=!0;const C=H?P.filter(U=>G.has(U.id)):D.slice(0,Number(o)),I=H&&i?[...i]:[],J=[];let X=0;try{for(const U of C){if(!B.current)
break;(H||X%3===0)&&(r({hecho:X,total:C.length,bajando:H}),await Pa());try{const W=await F(U,H);if(!W)J.push(U);else{const ae=()=>Vision.recognizeText(W,{recognitionLevel:"fast",recognitionLanguages:["es-ES","en-US"]}),Pe=await ae().catch(async qe=>{if(!Ct)throw qe;return await jt(),ae()});Pe.text.replace(/\s/g,"").length>=qo&&I.push({foto:U,texto:Pe.text.toLowerCase()})}}catch{J.push(U)}X++}I.sort(
(U,W)=>W.foto.fecha-U.foto.fecha),l(I),H?M([...J,...C.slice(X)]):(M(J),T(X))}catch(U){await le("Al leer papeles",U)}r(null)}async function te(){const H=k.elegidas(x),C=H.length>0?H:x,I=await Dialog.prompt({title:"Nombre del álbum",message:"Van "+ee(C.length,"foto","fotos")+". Siguen también en tu galería.",defaultValue:"Papeles y comprobantes",cancelLabel:"Cancelar",confirmLabel:"Armar"});if(!(!I||
!I.trim())){j(!0);try{await _a([{titulo:I.trim(),fotos:C}],()=>{})}catch(J){await le("Al armar el álbum de papeles",J)}j(!1)}}async function ne(){j(!0);try{const H=await Na(k.elegidas(x),"");H.length>0&&(t(H),k.sacar(H))}catch(H){await le("Al borrar papeles",H)}j(!1)}return<Ue navigationTitle="Papeles y comprobantes"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ge volver={a}/>}}safeAreaInset={i&&
!s&&x.length>0?{bottom:{content:<Va marcas={k}fotos={x}unidad="fotos"ocupada={Z}borrarAhora={ne}/>}}:void 0}>
    <K spacing={14}padding={16}>
      {s?<Tt texto={s.bajando?"Bajando y leyendo tus fotos":"Leyendo el texto de tus fotos"}hecho={s.hecho}total={s.total}frenar={()=>{B.current=!1}}/>:i===null?<K spacing={14}>
            <S>Busca fotos con bastante texto, como recibos, facturas o apuntes, para juntarlas en un álbum o borrarlas. El texto se lee en tu iPhone.</S>
            <Ma title="Cuántas mirar"value={o}onChanged={n}pickerStyle="segmented">
              <S tag="200">200</S>
              <S tag="500">500</S>
              <S tag="2000">2.000</S>
            </Ma>
            <S font="footnote"foregroundStyle="secondaryLabel">Empieza por las más nuevas. Es lo más lento de la app.</S>
            <O title="Empezar a leer"systemImage="doc.text.magnifyingglass"buttonStyle="borderedProminent"action={()=>{Ze(()=>Q(!1))}}/>
          </K>:<K spacing={14}>
            <S font="subheadline"foregroundStyle="secondaryLabel">
              {ee(x.length,"foto con texto","fotos con texto")+" de "+Y(c)+" que miré ("+$(x.length,c)+")."+(P.length>0?" Quedaron sin leer "+Y(P.length)+" ("+$(P.length,c)+"), quizás porque están solo en iCloud.":"")}
            </S>
            {P.length>0?<K spacing={6}>
                <O title={"Bajar y leer las que faltan ("+Y(P.length)+")"}systemImage="icloud.and.arrow.down"buttonStyle="bordered"disabled={Z}action={()=>{Ze(()=>Q(!0))}}/>
                <S font="footnote"foregroundStyle="secondaryLabel">Usa internet y puede tardar: conviene con Wi-Fi. Podés frenar cuando quieras.</S>
              </K>:null}
            <Ft title="Buscar una palabra"prompt="Por ejemplo: factura"value={L}onChanged={R}textFieldStyle="roundedBorder"/>
            <Ce>
              <Wt marcas={k}fotos={x}ocupada={Z}armar={()=>{te()}}/>
              <Se/>
              <O title="Leer de nuevo"action={()=>{l(null),k.poner([])}}/>
            </Ce>
            {x.length===0?<St icono="doc.text"titulo="No encontré papeles"texto="Probá con otra palabra o con más fotos."/>:<Ba fotos={x}marcas={k}recorrido={()=>Ua(x)}/>}
          </K>}
    </K>
  </Ue>}function Yn({biblio:e,volver:a,quitar:t}){const[o,n]=N(null),[s,r]=N("300"),[i,l]=N(null),[c,T]=N([]),[P,M]=N(""),[L,R]=N(null),[Z,j]=N(0),[k,B]=N(!1),D=qa(()=>new Set),G=Oe(!0);Te(()=>{let V=!0;return Mn().then(se=>{V&&n(se)}),()=>{V=!1,G.current=!1}},[]);const _=_e(()=>e.fotos.filter(V=>!V.captura),[e]),x=_e(()=>o?_.filter(V=>o[V.id]):[],[_,o]),F=_e(()=>{const V=new Map;for(const se of x)
for(const[re,Ne]of o[se.id])Ne<hn||!Ha[re]||(V.has(re)?V.get(re).push(se):V.set(re,[se]));return[...V].map(([se,re])=>({c:se,fotos:re})).sort((se,re)=>re.fotos.length-se.fotos.length)},[x]),Q=Fa(P.trim()).split(/\s+/).filter(V=>V.length>0),te=V=>V.length>3?V.replace(/(es|s)$/,""):V,ne=F.filter(V=>Q.every(se=>(" "+Ha[V.c].busca).includes(" "+te(se)))),H=L===null?null:F.find(V=>V.c===L)??null,C=H?H.
fotos:[],I=Math.max(1,Math.ceil(C.length/je)),J=Math.min(Z,I-1);function X(V){R(V),j(0),D.poner([])}async function U(V){G.current=!0;const se=s==="todas"?_:_.slice(0,Number(s)),re={...o??{}},{sinVer:Ne,error:Ye}=await _t({fotos:V?c:se.filter(ea=>!re[ea.id]),lado:416,bajar:V,texto:V?"Bajando y mirando tus fotos":"Mirando qué hay en tus fotos",abrir:wn,setPaso:l,sigue:()=>G.current,anotar:(ea,aa)=>{
re[ea.id]=aa},guardar:()=>Fo(re)});Ye&&await le("Al reconocer animales y cosas",Ye),await Fo(re),n(re),T(Ne),l(null)}async function W(){const V=D.elegidas(C),se=V.length>0?V:C,re=await Dialog.prompt({title:"Nombre del álbum",message:"Van "+ee(se.length,"foto","fotos")+". Siguen también en tu galería.",defaultValue:H?Ha[H.c].nombre:"",cancelLabel:"Cancelar",confirmLabel:"Armar"});if(!(!re||!re.trim())){
B(!0);try{await _a([{titulo:re.trim(),fotos:se}],()=>{})}catch(Ne){await le("Al armar el álbum",Ne)}B(!1)}}async function ae(){B(!0);try{const V=await Na(D.elegidas(C),"");V.length>0&&(t(V),D.sacar(V))}catch(V){await le("Al borrar",V)}B(!1)}if(i||!o)return<Ue navigationTitle="Animales y cosas"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ge volver={a}/>}}>
    <K padding={16}>
      {i?<Tt texto={i.texto}hecho={i.hecho}total={i.total}frenar={()=>{G.current=!1}}/>:<Da/>}
    </K>
  </Ue>;if(H)return<Ue navigationTitle={Ha[H.c].nombre}navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ge volver={()=>X(null)}/>}}safeAreaInset={{bottom:{content:<Va marcas={D}fotos={C}unidad="fotos"ocupada={k}borrarAhora={ae}/>}}}>
    <K spacing={14}padding={16}>
      <S font="subheadline"foregroundStyle="secondaryLabel">
        {ee(C.length,"foto","fotos")+" de las "+Y(x.length)+" que miré ("+$(C.length,x.length)+"). El reconocedor se puede equivocar: mirá antes de borrar."}
      </S>
      <Wt marcas={D}fotos={C}ocupada={k}armar={()=>{W()}}/>
      <Ba key={"tanda"+J}fotos={C.slice(J*je,(J+1)*je)}marcas={D}recorrido={()=>Ua(C)}/>
      {I>1?<Ce>
          <O title="Anterior"disabled={J===0}action={()=>j(J-1)}/>
          <Se/>
          <S font="footnote">{"Tanda "+(J+1)+" de "+I}</S>
          <Se/>
          <O title="Siguiente"disabled={J>=I-1}action={()=>j(J+1)}/>
        </Ce>:null}
    </K>
  </Ue>;const qe=(s==="todas"?_:_.slice(0,Number(s))).filter(V=>!o[V.id]).length;return<Oa navigationTitle="Animales y cosas"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ge volver={a}/>}}>
    <Be header={<S>Mirar mis fotos</S>}footer={<S>{"Se mira todo en tu iPhone. La primera vez baja el reconocedor, unos 6 MB. Empieza por las más nuevas y no mira dos veces la misma. No incluye capturas de pantalla."}</S>}>
      <Ma title="Cuántas mirar"value={s}onChanged={r}pickerStyle="segmented">
        <S tag="300">300</S>
        <S tag="1000">1.000</S>
        <S tag="5000">5.000</S>
        <S tag="todas">Todas</S>
      </Ma>
      <S foregroundStyle="secondaryLabel">
        {"Ya miré "+Y(x.length)+" de "+Y(_.length)+" fotos ("+$(x.length,_.length)+")."}
      </S>
      <O title={qe>0?"Mirar "+ee(qe,"foto","fotos"):"Esas ya están todas miradas"}systemImage="eye"disabled={qe===0}action={()=>{Ze(()=>U(!1))}}/>
      {c.length>0?<O title={"Bajar de iCloud y mirar las que faltan ("+Y(c.length)+")"}systemImage="icloud.and.arrow.down"action={()=>{Ze(()=>U(!0))}}/>:null}
    </Be>
    {x.length>0?<Be header={<S>Qué encontré</S>}>
        <Ft title="Buscar"prompt="Por ejemplo: perro, torta, celular"value={P}onChanged={M}/>
        {ne.map(V=><Ve key={"cosa"+V.c}icono={V.c===0?"person.2":"photo"}color={V.c===0?"systemBlue":"systemGreen"}titulo={Ha[V.c].nombre}detalle={ee(V.fotos.length,"foto","fotos")+" ("+$(V.fotos.length,x.length)+")"}abrir={()=>X(V.c)}/>)}
        {ne.length===0?<S foregroundStyle="secondaryLabel">{Q.length>0?"No encontré eso. Conoce unas 80 cosas, como perro, auto, torta o celular. Para buscar a alguien por su cara, entrá a Personas.":"No encontré personas ni cosas conocidas en las que miré."}</S>:null}
      </Be>:null}
  </Oa>}function Kn(e,a){const t=new Map;for(const o of e)for(const n of a.fotos[o.id]??[]){if(!n[6])continue;const s=a.nombres[n[6]]??null,r=s?"n:"+Fa(s):"g:"+n[6],i=t.get(r);if(!i){t.set(r,{clave:r,nombre:s,grupos:[n[6]],fotos:[o],tapa:{foto:o,cara:n}});continue}i.grupos.includes(n[6])||i.grupos.push(n[6]),i.fotos[i.fotos.length-1]!==o&&i.fotos.push(o),n[2]*n[3]*n[4]>i.tapa.cara[2]*i.tapa.cara[3]*
i.tapa.cara[4]&&(i.tapa={foto:o,cara:n})}return[...t.values()].sort((o,n)=>+!!n.nombre-+!!o.nombre||n.fotos.length-o.fotos.length)}function Mt({foto:e,cara:a,lado:t,grande:o}){const[n,s]=N(null);return Te(()=>{let r=!0;return s(null),It(async()=>{if(!r)return;const i={red:!0,segundos:20},l=o?Math.round(Math.min(1600,Math.max(800,3e5/Math.max(1,a[2])))):800,c=await De(e,l,{...i,modo:"highQualityFor\
mat"})??await De(e,800,{modo:"fastFormat",red:!1,segundos:5});if(!r||!c)return;const T=c.width,P=c.height,M=Math.max(a[2]*T,a[3]*P)/1e3*.7,L=(a[0]+a[2]/2)*T/1e3,R=(a[1]+a[3]/2)*P/1e3;let Z=null;try{Z=c.croppedTo({x:L-M,y:R-M,width:M*2,height:M*2})}catch{}s(Z??c)}),()=>{r=!1}},[e.id,a[0],a[1]]),<Sa frame={{width:t,height:t}}background="secondarySystemGroupedBackground"clipShape={o?"rect":"circle"}>
    {n?<Me image={n}resizable={!0}scaleToFill={!0}frame={{width:t,height:t}}clipped={!0}/>:<Me systemName="person"foregroundStyle="tertiaryLabel"/>}
  </Sa>}function Xn({marcas:e,fotos:a,nombre:t,ocupada:o,sacar:n}){const s=$e(e,()=>a.some(r=>e.ids.has(r.id)));return<O title={t?"No es "+t:"No es la misma persona"}systemImage="person.crop.circle.badge.xmark"disabled={!s||o}action={n}/>}function $n({biblio:e,volver:a,quitar:t}){const[o,n]=N(null),[s,r]=N("300"),[i,l]=N(null),[c,T]=N([]),[P,M]=N(""),[L,R]=N(null),[Z,j]=N(!1),[k,B]=N(0),[D,G]=N(!1),
_=qa(()=>new Set),x=Oe(!0);Te(()=>{let q=!0;return Pn().then(ce=>{q&&n(ce)}),()=>{q=!1,x.current=!1}},[]);const F=_e(()=>e.fotos.filter(q=>!q.captura),[e]),Q=_e(()=>o?F.filter(q=>o.fotos[q.id]):[],[F,o]),te=_e(()=>o?Kn(Q,o):[],[Q,o]),ne=_e(()=>Q.some(q=>o.fotos[q.id].some(ce=>!ce[6])),[Q]),H=Fa(P.trim()),C=te.filter(q=>!q.nombre&&q.fotos.length===1),I=te.filter(q=>H?!!q.nombre&&Fa(q.nombre).includes(
H):Z||q.nombre||q.fotos.length>1),J=Math.max(1,Math.ceil(I.length/je)),X=L===null?null:te.find(q=>q.grupos.includes(L))??null,U=X?X.fotos:[],W=X?Math.max(1,Math.ceil(U.length/je)):J,ae=Math.min(k,W-1);function Pe(q){R(q),B(0),_.poner([])}const qe=()=>({fotos:Object.fromEntries(Object.entries(o.fotos).map(([q,ce])=>[q,ce.map(ue=>[...ue])])),nombres:{...o.nombres}});async function V(q){try{await Lo(
q)}catch(ce){await le("Al guardar los nombres y las caras",ce)}n(q)}async function se(q){x.current=!0;const ce=s==="todas"?F:F.slice(0,Number(s)),ue=qe(),{sinVer:xe,error:Ae}=await _t({fotos:q?c:ce.filter(de=>!ue.fotos[de.id]),lado:800,bajar:q,texto:q?"Bajando y buscando caras":"Buscando caras en tus fotos",abrir:Sn,setPaso:l,sigue:()=>x.current,anotar:(de,A)=>{ue.fotos[de.id]=A},guardar:()=>Lo(ue),
alFinal:async de=>{const A=Object.values(ue.fotos).flat();A.some(E=>!E[6])&&(l({texto:"Juntando las caras que se parecen",hecho:A.length,total:A.length}),await Pa(),await de.agrupar(A))}});Ae&&await le("Al buscar caras",Ae),await V(ue),T(xe),l(null)}async function re(q){const ue=(await Dialog.prompt({title:q.nombre?"Cambiar el nombre":"¿Quién es?",message:"El nombre queda guardado solo en tu iPh\
one.",defaultValue:q.nombre??"",cancelLabel:"Cancelar",confirmLabel:"Guardar"})??"").trim().replace(/\s+/g," ");if(!ue)return;const xe=te.find(de=>de!==q&&de.nombre&&Fa(de.nombre)===Fa(ue));if(xe&&!await Dialog.confirm({title:"Ya tenés a "+xe.nombre,message:"¿Es la misma persona? Si es así, junto las fotos de las dos.",cancelLabel:"No, es otra",confirmLabel:"Sí, juntarlas"}))return;const Ae=qe();
for(const de of q.grupos)Ae.nombres[de]=xe?xe.nombre:ue;B(0),await V(Ae)}async function Ne(q){const ce=qe(),ue=_.elegidas(U);let xe=Object.values(ce.fotos).flat().reduce((Ae,de)=>Math.max(Ae,de[6]),0);for(const Ae of Object.keys(ce.nombres))xe=Math.max(xe,Number(Ae));for(const Ae of ue)for(const de of ce.fotos[Ae.id])q.grupos.includes(de[6])&&(de[6]=++xe);_.poner([]),ue.length===U.length&&Pe(null),
await V(ce)}async function Ye(q){const ce=_.elegidas(U),ue=ce.length>0?ce:U,xe=await Dialog.prompt({title:"Nombre del álbum",message:"Van "+ee(ue.length,"foto","fotos")+". Siguen también en tu galería.",defaultValue:q.nombre??"",cancelLabel:"Cancelar",confirmLabel:"Armar"});if(!(!xe||!xe.trim())){G(!0);try{await _a([{titulo:xe.trim(),fotos:ue}],()=>{})}catch(Ae){await le("Al armar el álbum",Ae)}
G(!1)}}async function ea(){G(!0);try{const q=await Na(_.elegidas(U),"");q.length>0&&(t(q),_.sacar(q))}catch(q){await le("Al borrar",q)}G(!1)}async function aa(){await Dialog.confirm({title:"¿Olvidar todas las caras?",message:"Borra los nombres y las medidas de las caras que guardó la app. Tus fotos no se tocan.",cancelLabel:"Cancelar",confirmLabel:"Olvidar"})&&(T([]),await V({fotos:{},nombres:{}}))}
const Ta=W>1?<Ce>
      <O title="Anterior"buttonStyle="borderless"disabled={ae===0}action={()=>B(ae-1)}/>
      <Se/>
      <S font="footnote">{"Tanda "+(ae+1)+" de "+W}</S>
      <Se/>
      <O title="Siguiente"buttonStyle="borderless"disabled={ae>=W-1}action={()=>B(ae+1)}/>
    </Ce>:null;if(i||!o)return<Ue navigationTitle="Personas"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ge volver={a}/>}}>
    <K padding={16}>
      {i?<Tt texto={i.texto}hecho={i.hecho}total={i.total}frenar={()=>{x.current=!1}}/>:<Da/>}
    </K>
  </Ue>;if(X)return<Ue navigationTitle={X.nombre??"¿Quién es?"}navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ge volver={()=>Pe(null)}/>}}safeAreaInset={{bottom:{content:<Va marcas={_}fotos={U}unidad="fotos"ocupada={D}borrarAhora={ea}/>}}}>
    <K spacing={14}padding={16}>
      <Mt foto={X.tapa.foto}cara={X.tapa.cara}lado={96}/>
      <O title={X.nombre?"Cambiar el nombre":"Ponerle nombre"}systemImage="pencil"buttonStyle="borderedProminent"disabled={D}action={()=>{re(X)}}/>
      <S font="subheadline"foregroundStyle="secondaryLabel">
        {ee(U.length,"foto","fotos")+" de las "+Y(Q.length)+" que miré ("+$(U.length,Q.length)+"). Puede confundir caras: si una no es, elegila y sacala de acá."}
      </S>
      <Xn marcas={_}fotos={U}nombre={X.nombre}ocupada={D}sacar={()=>{Ne(X)}}/>
      <Wt marcas={_}fotos={U}ocupada={D}armar={()=>{Ye(X)}}/>
      <Ba key={"tanda"+ae}fotos={U.slice(ae*je,(ae+1)*je)}marcas={_}recorrido={()=>Ua(U)}/>
      {Ta}
    </K>
  </Ue>;const Xe=(s==="todas"?F:F.slice(0,Number(s))).filter(q=>!o.fotos[q.id]).length,Ca=Qt();return<Ue navigationTitle="Personas"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ge volver={a}/>}}>
    <K spacing={14}padding={16}>
      {te.length>0?<Ft title="Buscar"prompt="Buscar por nombre"value={P}onChanged={q=>{M(q),B(0)}}textFieldStyle="roundedBorder"/>:null}
      {I.length>0?<At columns={Array.from({length:Ya},()=>({size:Ca,spacing:4}))}spacing={14}>
          {I.slice(ae*je,(ae+1)*je).map(q=><O key={q.clave}buttonStyle="plain"action={()=>Pe(q.grupos[0])}>
            <K spacing={4}contentShape="rect">
              <Mt foto={q.tapa.foto}cara={q.tapa.cara}lado={Ca-16}/>
              <S font="subheadline"lineLimit={1}>{q.nombre??"¿Quién es?"}</S>
              <S font="caption"foregroundStyle="secondaryLabel">{ee(q.fotos.length,"foto","fotos")+" ("+$(q.fotos.length,Q.length)+")"}</S>
            </K>
          </O>)}
        </At>:te.length>0?<S foregroundStyle="secondaryLabel">{H?"No hay nadie con ese nombre. Tocá una cara y ponéselo.":"Nadie sale en más de una foto de las que miré."}</S>:Q.length>0&&!ne?<S foregroundStyle="secondaryLabel">No encontré caras en las que miré.</S>:null}
      {Ta}
      {!H&&C.length>0?<O title={Z?"Ocultar a quienes salen una sola vez":"Ver también a quienes salen una sola vez ("+Y(C.length)+")"}action={()=>{j(!Z),B(0)}}/>:null}
      <S font="headline">Buscar caras en mis fotos</S>
      <Ma title="Cuántas mirar"value={s}onChanged={r}pickerStyle="segmented">
        <S tag="300">300</S>
        <S tag="1000">1.000</S>
        <S tag="5000">5.000</S>
        <S tag="todas">Todas</S>
      </Ma>
      <S font="subheadline"foregroundStyle="secondaryLabel">
        {"Ya miré "+Y(Q.length)+" de "+Y(F.length)+" fotos ("+$(Q.length,F.length)+")."}
      </S>
      <O title={Xe>0?"Buscar en "+ee(Xe,"foto","fotos"):ne?"Terminar de juntar las caras":"Esas ya están todas miradas"}systemImage="person.crop.circle.badge.questionmark"buttonStyle="borderedProminent"disabled={Xe===0&&!ne}action={()=>{Ze(()=>se(!1))}}/>
      {c.length>0?<O title={"Bajar de iCloud y mirar las que faltan ("+Y(c.length)+")"}systemImage="icloud.and.arrow.down"action={()=>{Ze(()=>se(!0))}}/>:null}
      <S font="footnote"foregroundStyle="secondaryLabel">El iPhone no comparte con otras apps los nombres que ya les pusiste a las personas en Fotos, así que acá se ponen de nuevo. Se mira todo en tu iPhone. La primera vez baja el reconocedor de caras, unos 14 MB. Si una persona aparece dos veces, poneles el mismo nombre y se juntan.</S>
      {te.length>0?<O title="Olvidar todas las caras"role="destructive"action={()=>{aa()}}/>:null}
    </K>
  </Ue>}function Sr({volver:e}){return<Oa navigationTitle="Tus fotos y los permisos"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Ge volver={e}/>}}>
    <Be header={<S>Qué permiso pide</S>}>
      <S>Acceso a todas tus fotos. Lo necesita para mostrarlas, compararlas, armar álbumes y borrar las que elijas.</S>
      <S>El permiso queda a nombre de Scripting, la app donde corre esta. Lo cambiás en Configuración, Privacidad y seguridad, Fotos, Scripting.</S>
    </Be>
    <Be header={<S>Qué hace con ellas</S>}>
      <S>Las mira en el teléfono. Este código no manda fotos a ningún lado ni guarda copias.</S>
      <S>Si una foto está solo en iCloud, el iPhone la baja para mostrártela.</S>
      <S>"Personas" y "Animales y cosas" usan reconocedores de otros autores que se bajan de GitHub. Corren en el teléfono, en una página sin acceso a internet. Guardan en el teléfono una lista de qué vieron en cada foto.</S>
      <S>Para elegir la mejor toma, "Parecidas" y "Paisajes" usan los mismos reconocedores y guardan en el teléfono qué encontraron en cada foto.</S>
      <S>"Personas" también guarda en el teléfono las medidas de cada cara y los nombres que escribas. No salen de ahí, y los borrás desde esa misma pantalla.</S>
      <S>Solo si tocás "Buscar los nombres" en Álbumes por lugar, se le pregunta a Apple cómo se llama cada zona.</S>
    </Be>
    <Be header={<S>Versiones nuevas</S>}>
      <S>Al abrir, la app pregunta en GitHub si hay una versión nueva. No manda nada tuyo. Solo la instala si leés los cambios y aceptás.</S>
    </Be>
    <Be header={<S>Cómo borra</S>}>
      <S>Elegís, confirmás en la app y después te pregunta el iPhone. Lo borrado queda unos 30 días en Fotos, en "Eliminado".</S>
    </Be>
  </Oa>}function Ve({icono:e,color:a,titulo:t,detalle:o,abrir:n}){return<O action={n}buttonStyle="plain">
    <Ce spacing={14}contentShape="rect"padding={{vertical:4}}>
      <Me systemName={e}font="title2"foregroundStyle={a}frame={{width:34}}/>
      <K alignment="leading"spacing={2}>
        <S font="headline">{t}</S>
        <S font="footnote"foregroundStyle="secondaryLabel">{o}</S>
      </K>
      <Se/>
      <Me systemName="chevron.right"foregroundStyle="tertiaryLabel"/>
    </Ce>
  </O>}function Tr({sistema:e}){const a=Wa.useDismiss(),[t,o]=N("inicio"),[n,s]=N(null),[r,i]=N(null),[l,c]=N("bienvenida"),[T,P]=N(!1);async function M(){c("leyendo");try{if(typeof Photos.fetchAssets!="function"){await Dialog.alert({title:"Falta actualizar",message:"Actualizá la app Scripting desde el App Store y volvé a abrir esto.",buttonLabel:"Entendido"}),c("bienvenida");return}const G=await en();
await nn();const _=Photos.authorizationStatus("readWrite");if(_==="denied"||_==="restricted"){c("sinPermiso");return}P(_==="limited"),s(G),c("listo"),Storage.set("yaEmpezo",!0)}catch(G){const _=Photos.authorizationStatus("readWrite");if(_==="denied"||_==="restricted"){c("sinPermiso");return}c("bienvenida"),an(G)?c("sinPermiso"):await le("Al leer la galería",G)}}Te(()=>{e.listo(),Storage.get("yaEm\
pezo")&&M()},[]);function L(G){const _=new Set(G),x=F=>!_.has(F.id);s(F=>F&&{fotos:F.fotos.filter(x),videos:F.videos.filter(x)}),i(F=>{if(!F)return F;const Q=te=>te.map(ne=>({...ne,fotos:ne.fotos.filter(x)})).filter(ne=>ne.fotos.length>1);return{...F,repetidas:Q(F.repetidas),parecidas:Q(F.parecidas),mismas:Q(F.mismas),lista:F.lista.filter(x)}})}const R=()=>o("inicio"),Z=<O title="Cerrar"action={()=>a()}/>;
if(t==="privacidad")return<He><Sr volver={R}/></He>;if(!n||l!=="listo")return<He>
      <K spacing={18}padding={24}navigationTitle="Ordenar mi galería"navigationBarTitleDisplayMode="inline"toolbar={{cancellationAction:Z}}frame={{maxWidth:"infinity",maxHeight:"infinity"}}>
        <Me systemName="photo.on.rectangle.angled"font="largeTitle"foregroundStyle="systemBlue"/>
        {l==="leyendo"?<K spacing={12}>
            <Da/>
            <S>Leyendo tu galería…</S>
          </K>:l==="sinPermiso"?<K spacing={12}>
              <S font="headline">Falta el permiso para ver tus fotos</S>
              <S multilineTextAlignment="center">{"Dáselo en "+Dt+". Después volvé y tocá Reintentar."}</S>
              <O title="Reintentar"buttonStyle="borderedProminent"action={()=>{M()}}/>
            </K>:<K spacing={12}>
              <S font="title2">Ordená tus fotos sin subirlas a ningún lado</S>
              <S multilineTextAlignment="center">El iPhone te va a pedir permiso para ver tus fotos. Elegí el acceso completo: la app las mira en tu teléfono y no borra nada sin que lo confirmes.</S>
              <O title="Empezar"buttonStyle="borderedProminent"action={()=>{M()}}/>
              <O title="Qué hace con mis fotos"action={()=>o("privacidad")}/>
            </K>}
      </K>
    </He>;const j={biblio:n,volver:R,quitar:L};if(t==="capturas")return<He><Rn{...j}/></He>;if(t==="videos")return<He><In{...j}/></He>;if(t==="fechas")return<He><Qn{...j}/></He>;if(t==="lugares")return<He><Wn{...j}/></He>;if(t==="personas")return<He><$n{...j}/></He>;if(t==="cosas")return<He><Yn{...j}/></He>;if(t==="papeles")return<He><Zn{...j}/></He>;if(t==="repetidas"||t==="parecidas"||t==="paisa\
jes")return<He>
      <_n key={t}{...j}limitado={T}tipo={t==="repetidas"?"repetidas":"parecidas"}soloPaisajes={t==="paisajes"}analisis={r}setAnalisis={i}/>
    </He>;const k=n.fotos.length+n.videos.length,B=n.fotos.filter(G=>G.captura).length,D=G=>G.reduce((_,x)=>_+x.fotos.length,0);return<He>
    <Oa navigationTitle="Ordenar mi galería"toolbar={{cancellationAction:Z,topBarTrailing:<O title="Actualizar"systemImage="arrow.clockwise"action={()=>{i(null),M()}}/>}}>
      <Be footer={T?<S>{"La app ve solo las fotos que elegiste al dar el permiso, y compara solo esas. Para que vea todas: "+Dt+". Después cerrá y volvé a abrir esta app."}</S>:void 0}>
        <K alignment="leading"spacing={4}>
          <S font="title2">{Y(k)+" en tu galería"}</S>
          <S font="subheadline"foregroundStyle="secondaryLabel">
            {ee(n.fotos.length,"foto","fotos")+" ("+$(n.fotos.length,k)+") y "+ee(n.videos.length,"video","videos")+" ("+$(n.videos.length,k)+")"}
          </S>
        </K>
      </Be>
      <Be header={<S>Hacer lugar</S>}>
        <Ve icono="camera.viewfinder"color="systemOrange"titulo="Capturas viejas"detalle={ee(B,"captura","capturas")+" en total ("+$(B,n.fotos.length)+" de tus fotos)"}abrir={()=>o("capturas")}/>
        <Ve icono="square.on.square"color="systemRed"titulo="Repetidas"detalle={r?ee(D(r.repetidas),"foto","fotos")+" en grupos ("+$(D(r.repetidas),r.miradas)+" de las que miré)":"El mismo archivo, guardado más de una vez"}abrir={()=>o("repetidas")}/>
        <Ve icono="square.stack.3d.down.right"color="systemPurple"titulo="Parecidas"detalle={r?ee(D(r.parecidas),"foto","fotos")+" en grupos ("+$(D(r.parecidas),r.miradas)+" de las que miré)":"Elegí la mejor de varias tomas"}abrir={()=>o("parecidas")}/>
        <Ve icono="mountain.2"color="systemGreen"titulo="Paisajes"detalle="Tomas casi iguales y sin gente: dejá una"abrir={()=>o("paisajes")}/>
        <Ve icono="video"color="systemBlue"titulo="Videos pesados"detalle={ee(n.videos.length,"video","videos")+", primero los que más ocupan"}abrir={()=>o("videos")}/>
      </Be>
      <Be header={<S>Armar álbumes</S>}>
        <Ve icono="calendar"color="systemGreen"titulo="Por fecha"detalle="Un álbum por mes o por año"abrir={()=>o("fechas")}/>
        <Ve icono="mappin.and.ellipse"color="systemRed"titulo="Por lugar"detalle="Viajes y lugares donde sacaste fotos"abrir={()=>o("lugares")}/>
        <Ve icono="person.2"color="systemBlue"titulo="Personas"detalle="Tocá una cara, ponele nombre y mirá sus fotos"abrir={()=>o("personas")}/>
        <Ve icono="pawprint"color="systemOrange"titulo="Animales y cosas"detalle="Fotos con perros, autos, comida y más"abrir={()=>o("cosas")}/>
        <Ve icono="doc.text"color="systemIndigo"titulo="Papeles y comprobantes"detalle="Fotos con texto, buscables por palabra"abrir={()=>o("papeles")}/>
      </Be>
      <Be>
        <Ve icono="lock"color="secondaryLabel"titulo="Tus fotos y los permisos"detalle="Qué ve la app y cómo borra"abrir={()=>o("privacidad")}/>
        <Ve icono="arrow.down.circle"color="secondaryLabel"titulo="Buscar versión nueva"detalle={"Tenés la "+Eo+". Te muestra los cambios antes de instalar"}abrir={()=>{e.buscar()}}/>
        {e.anterior?<Ve icono="arrow.uturn.backward"color="secondaryLabel"titulo={"Volver a la "+e.anterior}detalle="Si la nueva te da problemas"abrir={()=>{e.volver()}}/>:null}
      </Be>
    </Oa>
  </He>}const Pt={archivo:"https://raw.githubusercontent.com/danieliud/ordenar-galeria/main/arranque/2.tsx",sha256:"6658df4c3fe9a36e658a51497399c2cb9ec30403da6a8e26de12835c3357fad9"};async function xr(){try{const e=r=>Crypto.sha256(Data.fromRawString(r)).toHexString().toLowerCase(),a=Za.directory+"/index.tsx",t=await FileManager.readAsString(a);if(e(t)===Pt.sha256||!t.includes("ORDENAR MI GALERÍA \
· arranque"))return;const o="prueba_arranque";await FileManager.writeAsString(Za.directory+"/"+o+".tsx",`export const anda = true
`);try{await import("./"+o)}catch(r){console.error("arranque",r)}await FileManager.remove(Za.directory+"/"+o+".tsx");const n=await fetch(Pt.archivo,{timeout:30});if(!n.ok)return;const s=await n.text();if(e(s)!==Pt.sha256)return;try{if(await FileManager.writeAsString(a,s),e(await FileManager.readAsString(a))!==Pt.sha256)throw new Error("no se guardó bien")}catch(r){throw await FileManager.writeAsString(
a,t),r}}catch(e){console.error("arranque",e)}}async function Pr(e){try{Zt.scenePhase.addListener(so)}catch{}xr();try{await Wa.present({element:<Tr sistema={e}/>,modalPresentationStyle:"fullScreen"})}finally{try{Zt.scenePhase.removeListener(so)}catch{}try{Device.setWakeLockEnabled(!1)}catch{}}}
export { Eo as VERSION, Pr as abrir }
