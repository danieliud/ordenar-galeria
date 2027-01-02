// ORDENAR MI GALERÍA · versión 1.9.0
// Versión compacta. El código para leer está en github.com/danieliud/ordenar-galeria, en fuente/1.9.0.tsx
import { AppEvents as Xt, Button as R, HStack as De, Image as Fe, LazyVGrid as At, List as Ca, MagnifyGesture as eo, Navigation as Za, NavigationStack as Ge, Picker as Ma, ProgressView as Da, Script as Ya, ScrollView as _e, Section as Se, Spacer as Me, Text as S, TextField as Ft, VStack as K, ZStack as Sa, useEffect as Pe, useMemo as Qe, useRef as ze, useState as B } from "scripting"
const Vo="1.9.0",Be=60,Ka=3,ao=2,qo=25,Ro=5,
Oo=80,Io=864e5,Go=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];function Z(e){return String(Math.round(e)).replace(/\B(?=(\d{3})+(?!\d))/g,".")}function X(e,a){if(a<=0||e<=0)return"0%";const t=e/a*100;return t<1?"menos del 1%":t>99&&e<a?"99%":Math.round(t)+"%"}function ee(e,a,t){return Z(e)+" "+(e===1?a:t)}function Ba(e){if(!e)return"\
sin fecha";const a=new Date(e);return a.getDate()+"/"+(a.getMonth()+1)+"/"+a.getFullYear()}function zo(e){const a=Math.round(e),t=Math.floor(a/3600),o=Math.floor(a%3600/60),n=a%60,s=r=>r<10?"0"+r:String(r);return t>0?t+":"+s(o)+":"+s(n):o+":"+s(n)}function $a(e){const a=Math.min(e.ancho,e.alto);let t=20;return a>=2e3?t=170:a>=1e3?t=60:a>=700&&(t=40),e.camaraLenta&&(t=t*2.5),e.segundos/60*t}function Lt(e){
const a=t=>t.toFixed(1).replace(".",",").replace(",0","");return e>=999.5?a(e/1e3)+" GB":e>=9.95?Math.round(e)+" MB":e>=.95?a(e)+" MB":Math.max(1,Math.round(e*1e3))+" KB"}function kt(e,a,t,o,n){const s=new Float32Array(o*n*3);for(let r=0;r<n;r++){const i=Math.floor(r*t/n),l=Math.max(i+1,Math.floor((r+1)*t/n));for(let c=0;c<o;c++){const u=Math.floor(c*a/o),M=Math.max(u+1,Math.floor((c+1)*a/o));let x=0,
D=0,P=0,E=0;for(let k=i;k<l&&k<t;k++)for(let V=u;V<M&&V<a;V++){const j=(k*a+V)*4;x+=e[j],D+=e[j+1],P+=e[j+2],E++}const F=(r*o+c)*3;E>0&&(s[F]=x/E,s[F+1]=D/E,s[F+2]=P/E)}}return s}function Xa(e,a){return .299*e[a*3]+.587*e[a*3+1]+.114*e[a*3+2]}function Ho(e,a,t){const o=kt(e,a,t,9,8),n=[0,0,0,0];let s=255,r=0;for(let c=0;c<8;c++)for(let u=0;u<8;u++){const M=Xa(o,c*9+u),x=Xa(o,c*9+u+1);s=Math.min(s,
M,x),r=Math.max(r,M,x);const D=c*8+u;M>x+1&&(n[D>>4]|=1<<(D&15))}const i=kt(e,a,t,6,6),l=new Uint8Array(i.length);for(let c=0;c<i.length;c++)l[c]=Math.round(i[c]);return{bits:n,color:l,lisa:r-s<14}}function et(e){let a=0;for(;e;)e&=e-1,a++;return a}function to(e,a){return et(e.bits[0]^a.bits[0])+et(e.bits[1]^a.bits[1])+et(e.bits[2]^a.bits[2])+et(e.bits[3]^a.bits[3])}function oo(e,a){let t=0;for(let o=0;o<
e.color.length;o++)t+=Math.abs(e.color[o]-a.color[o]);return t/e.color.length}function Uo(e,a){if(!e.alto||!a.alto)return!1;const t=e.ancho/e.alto,o=a.ancho/a.alto;return Math.abs(t-o)/Math.max(t,o)<.02}function no(e){const a=[];for(let o=0;o<e;o++)a.push(o);function t(o){for(;a[o]!==o;)a[o]=a[a[o]],o=a[o];return o}return{raiz:t,unir(o,n){const s=t(o),r=t(n);s!==r&&(a[Math.max(s,r)]=Math.min(s,r))}}}
function ro(e,a){const t=new Map;return e.forEach((o,n)=>{const s=a(n),r=t.get(s);r?r.push(o):t.set(s,[o])}),[...t.values()].filter(o=>o.length>1)}function Jo(e,a){const t=e.filter(s=>a.has(s.id)),o=no(t.length);for(let s=0;s<4;s++){const r=new Map;t.forEach((i,l)=>{const c=a.get(i.id).bits[s],u=r.get(c);u?u.push(l):r.set(c,[l])});for(const i of r.values())for(let l=0;l<i.length;l++)for(let c=l+1;c<
i.length&&c<=l+150;c++){const u=t[i[l]],M=t[i[c]];if(o.raiz(i[l])===o.raiz(i[c]))continue;const x=a.get(u.id),D=a.get(M.id);to(x,D)<=3&&oo(x,D)<=6&&Uo(u,M)&&o.unir(i[l],i[c])}}const n=[];for(const s of ro(t,o.raiz))for(let r=0;r<s.length;r+=80)n.push(s.slice(r,r+80));return n.filter(s=>s.length>1)}function _o(e,a,t){const o=e.filter(s=>a.has(s.id)&&!s.captura&&!t.has(s.id)&&s.fecha>0).sort((s,r)=>s.
fecha-r.fecha),n=no(o.length);for(let s=1;s<o.length;s++)for(let r=s-1;r>=0&&r>=s-12&&!(o[s].fecha-o[r].fecha>ao*6e4);r--){const i=a.get(o[s].id),l=a.get(o[r].id);to(i,l)<=14&&oo(i,l)<=22&&n.unir(s,r)}return ro(o,n.raiz).map(s=>({clave:"tomas:"+s[0].id,fotos:s,clase:"tomas"})).sort((s,r)=>r.fotos.length-s.fotos.length)}const Ye=e=>e.ancho*e.alto;function Ga(e){const a=e.every(t=>He.has(t.id));return[
...e].sort((t,o)=>Ye(o)-Ye(t)||(a?He.get(o.id)-He.get(t.id):0)||Number(o.favorita)-Number(t.favorita)||Number(o.live)-Number(t.live)||+(o.asset.location!=null)-+(t.asset.location!=null)||t.fecha-o.fecha)}const at=64;function Qo(e,a){let t=0,o=0;const n=at*at;for(let s=0;s<n;s++){const r=Math.abs(Xa(e,s)-Xa(a,s));t+=r,r>o&&(o=r)}return t/n<=2&&o<=28}function Wo(e,a){let t=Ga(e.filter(n=>a.has(n.id)));
const o=[];for(;t.length>1;){const n=t[0],s=[n],r=[];for(const i of t.slice(1))Qo(a.get(n.id),a.get(i.id))?s.push(i):r.push(i);s.length>1&&o.push({clave:n.id,fotos:s}),t=r}return o}function Zo(e,a){const t=Math.abs(e.fecha-a.fecha);return e.ancho===a.ancho&&e.alto===a.alto&&t>0&&t<=ao*6e4}function so(e,a,t,o){const n=[],s=[],r=new Set;for(const i of e){const l=new Map;for(const x of i.fotos){const D=o[x.
id]??"sin comprobar "+x.id,P=l.get(D);P?P.push(x):l.set(D,[x])}const c=[];for(const x of l.values()){const D=Ga(x);c.push(D[0]),D.length>1&&n.push({clave:"repetida:"+D[0].id,fotos:D});for(const P of D.slice(1))r.add(P.id)}const u=Ga(c),M=u.filter((x,D)=>D===0||!Zo(u[0],x));if(!(M.length<2)){s.push({clave:"misma:"+M[0].id,fotos:M,clase:"misma"});for(const x of M.slice(1))r.add(x.id)}}return{repetidas:n,
parecidas:[...s,..._o(a,t,r)]}}function Yo(e,a,t,o){const n=Math.PI/180,s=(t-e)*n,r=(o-a)*n,i=Math.sin(s/2)**2+Math.cos(e*n)*Math.cos(t*n)*Math.sin(r/2)**2;return 12742*Math.asin(Math.min(1,Math.sqrt(i)))}function Ko(e){const a=[];for(const t of e){let o=null,n=qo;for(const s of a){const r=Yo(s.lat,s.lon,t.lat,t.lon);r<=n&&(n=r,o=s)}o?o.fotos.push(t.foto):a.push({clave:t.lat.toFixed(3)+","+t.lon.toFixed(
3),lat:t.lat,lon:t.lon,fotos:[t.foto]})}return a.filter(t=>t.fotos.length>=Ro).sort((t,o)=>o.fotos.length-t.fotos.length)}function $o(e,a){const t=new Map;for(const o of e){if(!o.fecha)continue;const n=new Date(o.fecha),s=n.getMonth()+1,r=a==="anio"?String(n.getFullYear()):n.getFullYear()+"-"+(s<10?"0"+s:s),i=a==="anio"?"Fotos "+n.getFullYear():Go[s-1]+" "+n.getFullYear(),l=t.get(r);l?l.fotos.push(
o):t.set(r,{titulo:i,orden:r,fotos:[o]})}return[...t.values()].sort((o,n)=>o.orden<n.orden?1:-1)}function Ct(e){return e.fotos.filter(a=>e.fotos.some(t=>t.id!==a.id&&t.ancho===a.ancho&&t.alto===a.alto))}function io(e,a,t){const o=e.asset.location,n=a.asset.location,s=!o&&!n||!!o&&!!n&&o.latitude===n.latitude&&o.longitude===n.longitude,r=[];return e.fecha!==a.fecha&&r.push("la fecha"),s||r.push("el\
 lugar"),e.favorita!==a.favorita&&r.push("si es favorita"),(t?.[e.id]??"")!==(t?.[a.id]??"")&&r.push("en qué álbumes está"),r}function Xo(e,a){const t=e.fotos[0],o=e.fotos.slice(1);if(e.clase==="tomas")return{bien:!1,titulo:"Tomas parecidas",detalle:"Son fotos distintas. Fijate con cuál te quedás."};if(e.clase==="misma"){const s=o.filter(l=>Ye(l)<Ye(t)).length,r=Ct(e).filter(l=>!a.checksums[l.
id]).length,i=r>0?" Hay "+ee(r,"archivo","archivos")+" solo en iCloud: para saber si son repetidas, bajalas desde Repetidas.":"";return s===0?{bien:!1,titulo:"La misma foto, en otro archivo",detalle:"Tienen la misma resolución, pero cambia la calidad o los datos. Conviene dejar la primera."+i}:{bien:!0,titulo:"La misma foto, en distinta resolución",detalle:"Conviene dejar la primera, la de mejor\
 resolución: "+t.ancho+"×"+t.alto+"."+i}}const n=[...new Set(o.flatMap(s=>io(t,s,a.albumes)))];return n.length>0?{bien:!1,titulo:"El mismo archivo, con otros datos",detalle:"La foto es idéntica, pero cambia "+n.join(" y ")+". Fijate cuál querés dejar."}:{bien:!0,titulo:"Exactamente iguales",detalle:"Mismo archivo y mismos datos. Da lo mismo cuál borres."+(t.live?" No pude comparar el movimie\
nto de la Live Photo.":"")+(a.albumes?"":" No pude mirar en qué álbumes están.")}}function Pa(){return new Promise(e=>setTimeout(()=>e(),0))}let jt=!1,tt=!1;const lo=[];function co(e){if(jt=e==="background",e==="active")for(const a of lo.splice(0))a()}function Dt(){return jt?new Promise(e=>{lo.push(()=>e())}):Promise.resolve()}function en(){try{return Ya.hasFullAccess()===!0}catch{return!1}}async function Ke(e){
try{Device.setWakeLockEnabled(!0)}catch{}const a=en();if(a)try{const t=BackgroundKeeper.keepAlive().catch(()=>!1);tt=await Promise.race([t,new Promise(o=>setTimeout(()=>o(!1),3e3))])}catch{tt=!1}try{await e()}finally{tt=!1;try{Device.setWakeLockEnabled(!1)}catch{}if(a)try{await BackgroundKeeper.stopKeepAlive()}catch{}}}async function le(e,a){const t=a instanceof Error?a.message:String(a);console.error(
e,a),await Dialog.alert({title:"Algo falló",message:e+`

`+t+`

Sacale una captura a este cartel y mandásela a quien te pasó la app.`,buttonLabel:"Entendido"})}function uo(e){const a=e.mediaSubtypes??[];return{id:e.localIdentifier,asset:e,fecha:e.creationDate??0,ancho:e.pixelWidth,alto:e.pixelHeight,favorita:e.isFavorite,captura:a.includes("photoScreenshot"),live:a.includes("photoLive"),video:e.mediaType==="video",camaraLenta:a.includes("videoHighFrameRate"),
segundos:e.duration??0}}function an(){const e=Photos.authorizationStatus("readWrite");return e==="denied"||e==="restricted"}async function tn(){for(let e=0;;e++)try{return await nn()}catch(a){if(e>=3||an())throw a;await new Promise(t=>setTimeout(()=>t(),700))}}function on(e){const a=(e instanceof Error?e.message:String(e)).toLowerCase();return a.includes("permission")||a.includes("authoriz")}const Bt="\
Configuración > Privacidad y seguridad > Fotos > Scripting > Acceso completo";async function nn(){const e=o=>o.sourceType!=="cloudShared"&&o.sourceType!=="itunesSynced",a=await Photos.fetchAssets({mediaType:"image",sortBy:"creationDate",ascending:!1}),t=await Photos.fetchAssets({mediaType:"video",sortBy:"creationDate",ascending:!1});return{fotos:a.filter(e).map(uo),videos:t.filter(e).map(uo)}}async function Ne(e,a,t,o=!1){
return new Promise(n=>{const s=Date.now(),r=setTimeout(()=>{Date.now()-s>t.segundos*1e3+3e3&&!o?Ne(e,a,t,!0).then(n,()=>n(null)):n(null)},t.segundos*1e3),i=l=>{clearTimeout(r),n(l)};try{e.asset.requestImage({targetWidth:Math.round(a),targetHeight:Math.round(a),contentMode:t.relleno?"aspectFill":"aspectFit",deliveryMode:t.modo,allowNetworkAccess:t.red}).then(i,()=>i(null))}catch{i(null)}})}async function mo(e,a){
let t=0;const o=new Promise(n=>{t=setTimeout(()=>n(null),(a?90:15)*1e3)});try{const n=await Promise.race([e.asset.requestImageData({version:"current",allowNetworkAccess:a}),o]);return n&&n.data.size>0&&cn(e,n.data.size/1e6),n?n.data:null}catch{return null}finally{clearTimeout(t)}}async function fo(e,a){const t=await mo(e,a);return t?Crypto.sha256(t).toHexString().toLowerCase():null}const He=new Map,
Aa=new Set,za=new Set,rn=300,go=[],po=[],ho={captura:{megas:0,puntos:0,cuantas:0},foto:{megas:0,puntos:0,cuantas:0}};let Nt=!1,Et=0,bo=0;const Vt=()=>We()+"/pesos-1.json";async function sn(){try{if(!await FileManager.exists(Vt()))return;const e=JSON.parse(await FileManager.readAsString(Vt()));for(const a in e)typeof e[a]=="number"&&!He.has(a)&&He.set(a,e[a])}catch(e){console.error("pesos",e)}}async function ln(){
try{await FileManager.exists(We())||await FileManager.createDirectory(We(),!0),await FileManager.writeAsString(Vt(),JSON.stringify(Object.fromEntries(He)))}catch(e){console.error("pesos",e)}}function yo(){Et||(Et=setTimeout(()=>{Et=0;for(const e of[...za])e()},250))}function cn(e,a){if(He.get(e.id)===a)return;He.set(e.id,a),Aa.delete(e.id);const t=ho[e.captura?"captura":"foto"];t.megas+=a,t.puntos+=
e.ancho*e.alto/1e6,t.cuantas++,yo(),clearTimeout(bo),bo=setTimeout(()=>{ln()},3e3)}function vo(e,a){const t=a?go:po,o=new Set(t);for(const n of e)!n.video&&!He.has(n.id)&&!Aa.has(n.id)&&!o.has(n)&&t.push(n);!Nt&&t.length>0&&un()}async function un(){for(Nt=!0;;){await Dt();const e=go.shift()??po.shift();if(!e)break;He.has(e.id)||Aa.has(e.id)||(await mo(e,!1)||(Aa.add(e.id),yo()),await Pa())}Nt=!1}function dn(e){
if(e.video)return $a(e);const a=ho[e.captura?"captura":"foto"];return e.ancho*e.alto/1e6*(a.cuantas>=5?a.megas/a.puntos:e.captura?.5:.25)}const mn=2.5;function qt(e){const a=He.get(e.id);return{megas:(a??dn(e))+(e.live?mn:0),exacto:a!==void 0&&!e.live}}function Rt(e){const a={megas:0,aproximado:!1,nube:0};for(const t of e){const o=qt(t);a.megas+=o.megas,o.exacto||(a.aproximado=!0),Aa.has(t.id)&&a.
nube++}return a}const Ot=e=>(e.aproximado?"unos ":"")+Lt(e.megas);function fn(){const[,e]=B(0);Pe(()=>{const a=()=>e(t=>t+1);return za.add(a),()=>{za.delete(a)}},[])}async function wo(e){try{const a={};for(const t of await Photos.fetchAlbums({type:"album"}))for(const o of await t.fetchAssets())e.has(o.localIdentifier)&&(a[o.localIdentifier]=(a[o.localIdentifier]??"")+t.localIdentifier+";");return a}catch{
return null}}function So(e){const a=e?e.getPixelData():null;if(!a)return null;const t=a.data.toUint8Array();return!t||t.length<a.width*a.height*4?null:{bytes:t,ancho:a.width,alto:a.height}}const gn=6,It=[];let Gt=0;function zt(e){It.push(e),To()}function To(){for(;Gt<gn&&It.length>0;){const e=It.shift();Gt++,e().catch(()=>{}).then(()=>{Gt--,To()})}}const Ht=()=>We()+"/borradas-1.json";let $e=null;
async function Ut(){if($e)return $e;if(!await FileManager.exists(Ht()))return $e={guardada:0,fotos:[]};const e=await FileManager.readAsString(Ht());try{const a=JSON.parse(e);if(!Array.isArray(a.fotos))throw new Error("lista dañada");return $e={guardada:Number(a.guardada)||0,fotos:a.fotos}}catch(a){return console.error("borradas",a),await FileManager.writeAsString(We()+"/borradas-danada-"+Date.now()+
".json",e),$e={guardada:0,fotos:[]}}}async function ot(e){await FileManager.exists(We())||await FileManager.createDirectory(We(),!0),await FileManager.writeAsString(Ht(),JSON.stringify(e)),$e=e}const pn=8;async function hn(e){const a=new Map,t=e.filter(r=>r.live);let o=!0;const n=async()=>{for(;o;){const r=t.shift();if(!r)return;try{const i=await r.asset.requestLivePhoto({targetWidth:64,targetHeight:64,
allowNetworkAccess:!1});if(!i||!o)continue;const c=(await i.getAssetResources()).map(u=>u.originalFilename).find(u=>/\.(heic|heif|jpe?g|png|dng)$/i.test(u)&&!/^FullSizeRender/i.test(u));c&&o&&a.set(r.id,c)}catch(i){console.error("nombre",i)}}};let s=0;return await Promise.race([Promise.all([n(),n(),n()]),new Promise(r=>{s=setTimeout(()=>r(),pn*1e3)})]),o=!1,clearTimeout(s),a}async function bn(e,a){
try{const t=await Ut(),o=Date.now(),n=new Set(e.map(r=>r.id)),s=e.map(r=>{const i=qt(r);return{id:r.id,nombre:a.get(r.id)??"",tipo:r.video?"video":r.captura?"captura":r.live?"live":"foto",fecha:r.fecha,ancho:r.ancho,alto:r.alto,segundos:Math.round(r.segundos),megas:Math.round(i.megas*1e3)/1e3,exacto:i.exacto,borrada:o}});return await ot({guardada:t.guardada,fotos:[...t.fotos.filter(r=>!n.has(r.id)),
...s]}),!0}catch(t){return console.error("borradas",t),!1}}async function yn(e){const a=new Set;for(let t=0;t<e.fotos.length;t+=500){const o=await Photos.fetchAssets(e.fotos.slice(t,t+500).map(n=>n.id));for(const n of o)a.add(n.localIdentifier)}return a.size===0?e:{guardada:e.guardada,fotos:e.fotos.filter(t=>!a.has(t.id))}}const Ha=e=>e<10?"0"+e:String(e);function nt(e){if(!e)return{dia:"",hora:""};
const a=new Date(e);return{dia:a.getFullYear()+"-"+Ha(a.getMonth()+1)+"-"+Ha(a.getDate()),hora:Ha(a.getHours())+":"+Ha(a.getMinutes())+":"+Ha(a.getSeconds())}}function xo(e){const a=o=>/[",\n]/.test(String(o))?'"'+String(o).replace(/"/g,'""')+'"':String(o);return["tipo,archivo,fecha,hora,fecha_utc,ancho,alto,segundos,mb,peso,borrada_el",...[...e].sort((o,n)=>o.fecha-n.fecha).map(o=>{const n=nt(o.fecha),
s=nt(o.borrada);return[o.tipo,o.nombre,n.dia,n.hora,o.fecha?new Date(o.fecha).toISOString():"",o.ancho,o.alto,o.segundos||"",o.megas,o.exacto?"exacto":"aproximado",(s.dia+" "+s.hora).trim()].map(a).join(",")})].join(`
`)+`
`}async function Na(e,a){if(e.length===0)return[];const t=e.length===1,o=e.filter(F=>F.video).length,n=o===e.length?ee(o,"video","videos"):ee(e.length,"foto","fotos"),s=e.filter(F=>F.favorita).length;if(!await Dialog.confirm({title:"¿Borrar "+n+"?",message:(t?"Pesa ":"Pesan ")+Ot(Rt(e))+`.

`+(a?a+`

`:"")+(s>0?"Ojo: "+(s===1?"1 es favorita":Z(s)+" son favoritas")+`.

`:"")+`Van a "Eliminado" en Fotos, donde quedan unos 30 días por si te arrepentís. Si usás Fotos en iCloud, también se van de tus otros dispositivos.

Después te va a preguntar el iPhone.`,cancelLabel:"Cancelar",confirmLabel:"Seguir"}))return[];const i=new Set(e.map(F=>F.id)),c=(await Photos.fetchAssets([...i])).filter(F=>i.has(F.localIdentifier));if(c.length===0)return await Dialog.alert({message:"Esas fotos ya no están en la galería.",buttonLabel:"Entendido"}),[...i];const u=new Set(c.map(F=>F.localIdentifier)),M=await hn(e.filter(F=>u.has(
F.id)));if(!await Photos.deleteAssets(c))return await Dialog.alert({message:"No se borró nada.",buttonLabel:"Entendido"}),[];const D=e.filter(F=>u.has(F.id)),P=Rt(D),E=await bn(D,M);return await Dialog.alert({title:"Borraste "+n+": "+Ot(P),message:"El iPhone "+(t?"la":"las")+" guarda unos 30 días más. Para recuperar ese lugar ahora, "+(t?"borrala":"borralas")+" también en Fotos > Eliminado."+(P.
nube>0?`

`+(P.nube===1?"1 está":Z(P.nube)+" están")+" en iCloud: el lugar se libera ahí, y en el iPhone puede ser menos.":"")+`

`+(E?"Si también "+(t?"está":"están")+" en Google Fotos, ahí no se "+(t?"borra":"borran")+": "+(t?"quedó anotada":"quedaron anotadas")+' en "Lo que borraste".':"No pude "+(t?"anotarla":"anotarlas")+' en "Lo que borraste".'),buttonLabel:"Entendido"}),[...i]}async function vn(e,a){const o=(await Photos.fetchAlbums({type:"album"})).find(r=>r.title===e)??await Photos.createAlbum(e);if(!o)throw new Error(
'No se pudo crear el álbum "'+e+'".');const n=new Set((await o.fetchAssets()).map(r=>r.localIdentifier)),s=a.filter(r=>!n.has(r.id)).map(r=>r.asset);for(let r=0;r<s.length;r+=400)if(!await o.addAssets(s.slice(r,r+400)))throw new Error('No se pudieron agregar fotos a "'+e+'".');return s.length}const wn="https://raw.githubusercontent.com/danieliud/ordenar-galeria/main/reconocedor/",Mo=[{nombre:"tf.\
js",sha256:"f00ab06c88a3e5ad7a784352fc0430b38b4e8db8b4715b076d59fc174616eea9",bytes:1266448},{nombre:"motor.wasm",sha256:"77ebb28a6d34f371dbbf2086b7f2de8994acd8ea5a3cf1fa24d2c26c840cac7b",bytes:424594}],Sn=[...Mo,{nombre:"pagina.js",sha256:"c76050bba04de5ea199b08d1c17e68f7bada1e357d3294d44f3b7bc054bb14bc",bytes:2600},{nombre:"modelo.json",sha256:"758e913cfcaecfe7b9b88719be4a54b7cf5250d60456cc6f48f\
cd06bad528901",bytes:195512},{nombre:"modelo.bin",sha256:"1b635a15009071f506f9f2b3519b31c072c534888989f30d269ffd44734ef7ef",bytes:4030290}],Po=[...Mo,{nombre:"caras.js",sha256:"68c0da0b19c32308fc43b878a072b385296a6590e4dbd278f5acf919bf01104c",bytes:82663},{nombre:"pagina-caras.js",sha256:"3fa9464fc2e43fa0abe02b65ebaa6d87ffd5ef3d28499336947ce08bd642aa83",bytes:7382},{nombre:"caras-buscar.json",sha256:"\
095a9d4e43984a4e57b15a216f4bd7e04a41dab74d9c6f2d388de9c5f8d0dabc",bytes:26454},{nombre:"caras-buscar.bin",sha256:"2835640602d53718aa6ae9a42896327eaa21beefed056c218d32ca7d79e1e2f8",bytes:5616957},{nombre:"caras-puntos.json",sha256:"191ddea445ca422b2333c822c8b66105095b38ae383863fb2cb4a224e541c23e",bytes:7833},{nombre:"caras-puntos.bin",sha256:"4611ef65c87d836d03d684b30eec4d195d8b219fa1dd58fc58945831\
c6b9299b",bytes:356840},{nombre:"caras-quien.json",sha256:"f5fe0859499b17d016e7e0ae2a4bd60345889e836fd02631eb6b95d066f2e7f9",bytes:18255},{nombre:"caras-quien.bin",sha256:"b413e420d6840b2775fba32008db6f3cddb07d485967fb42cfcf379c16a8c589",bytes:6444032}],Tn=[...Po.filter(e=>e.nombre!=="pagina-caras.js"),{nombre:"pagina-tomas.js",sha256:"8779d05485f1504400bd2e28f41f46cf3ebe043920f6576a7ab4473c810818\
d4",bytes:12032},{nombre:"caras-gesto.json",sha256:"303a300b5f67787286279ad52bc83a10c42b709a479e7dcddfa1a155e879ba23",bytes:6329},{nombre:"caras-gesto.bin",sha256:"9a9840f2cf1f4c7eab95f197512569345c00d2426754d4608b92af30e0300f3d",bytes:329468},{nombre:"caras-ojos.json",sha256:"49038ac9dcc09aa05474d91d98e9db5b47af4830929bcf102ed5a56bfbabb465",bytes:122025},{nombre:"caras-ojos.bin",sha256:"d7f296d18\
4274213d4642681ae186112cbbec77fd2ab066257d3c56a1940bc71",bytes:2599092}],xn=38,Ua=["Personas|gente persona hombre mujer chico chica nene nena bebé amigos familia","Bicicletas|bici","Autos|auto coche carro","Motos|motocicleta","Aviones|avión vuelo","Colectivos|ómnibus micro bus bondi","Trenes|subte","Camiones|camioneta","Barcos|lancha velero","Semáforos","Hidrantes","Carteles de pare|stop señal",
"Parquímetros","Bancos|plaza","Pájaros|ave aves","Gatos|mascota animal","Perros|mascota animal","Caballos|animal","Ovejas|animal","Vacas|animal","Elefantes|animal","Osos|animal","Cebras|animal","Jirafas|animal","Mochilas","Paraguas|sombrilla","Carteras|bolso","Corbatas","Valijas|maleta viaje","Frisbees|disco","Esquíes|nieve","Snowboards|nieve","Pelotas|fútbol básquet deporte","Barriletes|come\
ta","Bates|béisbol","Guantes de béisbol","Skates|patineta","Tablas de surf|mar","Raquetas|tenis pádel","Botellas|bebida","Copas|vino brindis","Tazas y vasos|café mate té","Tenedores|cubiertos","Cuchillos|cubiertos","Cucharas|cubiertos","Bowls y platos hondos|ensalada comida","Bananas|fruta comida","Manzanas|fruta comida","Sándwiches|comida","Naranjas|fruta comida","Brócoli|verdura comida","\
Zanahorias|verdura comida","Panchos|comida","Pizzas|comida","Donas|comida dulce","Tortas|comida cumpleaños dulce pastel","Sillas|mueble","Sillones|sofá mueble","Plantas|maceta flor","Camas|mueble","Mesas|comida mueble","Inodoros|baño","Televisores|tele pantalla","Notebooks|compu computadora","Mouses|compu","Controles remotos|control","Teclados|compu","Celulares|teléfono","Microondas|cocina","H\
ornos|cocina","Tostadoras|cocina","Piletas de cocina|bacha baño","Heladeras|cocina","Libros","Relojes|hora","Floreros|flor","Tijeras","Ositos de peluche|juguete","Secadores de pelo","Cepillos de dientes|baño"].map(e=>{const[a,t]=e.split("|");return{nombre:a,busca:Fa(a+" "+(t??""))}});function Fa(e){return e.toLowerCase().replace(/á/g,"a").replace(/é/g,"e").replace(/í/g,"i").replace(/ó/g,"o").
replace(/[úü]/g,"u")}const We=()=>FileManager.documentsDirectory+"/ordenar-galeria";async function Mn(e,a){const t=We();await FileManager.exists(t)||await FileManager.createDirectory(t,!0);const o=e.reduce((r,i)=>r+i.bytes,0),n={};let s=0;for(const r of e){a(s,o);const i=t+"/"+r.nombre,l=u=>!!u&&Crypto.sha256(u).toHexString().toLowerCase()===r.sha256;let c=await FileManager.exists(i)?await FileManager.
readAsData(i):null;if(!l(c)){const u=await fetch(wn+r.nombre,{timeout:180});if(!u.ok)throw new Error("No se pudo bajar el reconocedor. El sitio contestó "+u.status+".");if(c=await u.data(),!l(c))throw new Error("El reconocedor llegó incompleto o cambiado, así que no se usó. Probá de nuevo en unos minutos.");await FileManager.writeAsData(i,c)}n[r.nombre]=c,s+=r.bytes}return a(o,o),n}function rt(e,a,t){
return new Promise((o,n)=>{const s=setTimeout(()=>n(new Error(t+" tardó demasiado.")),a*1e3);e.then(r=>{clearTimeout(s),o(r)},r=>{clearTimeout(s),n(r)})})}let Pn=0;async function Ea(e,a,t,o){const n="p"+ ++Pn,s=Date.now()+t*1e3,r=()=>Math.max(1,(s-Date.now())/1e3);for(await rt(e.evaluateJavaScript("const r = globalThis.respuestas = globalThis.respuestas || {}; Promise.resolve().then(function () {\
 return "+a+" }).then(function (x) { r."+n+" = { bien: String(x) } }, function (e) { r."+n+" = { mal: String(e && e.message || e) } }); return true"),r(),o);;){const i=await rt(e.evaluateJavaScript("const r = globalThis.respuestas, x = r."+n+"; delete r."+n+"; return JSON.stringify(x || null)"),r(),o),l=JSON.parse(i);if(l?.mal!==void 0)throw new Error(o+": "+l.mal);if(l)return l.bien??"";if(Date.now()>
s)throw new Error(o+" tardó demasiado.");await new Promise(c=>setTimeout(c,25))}}async function Ja(e,a,t){for(let n=0;n<t.length;n+=16e5)await rt(e.evaluateJavaScript("return recibir("+JSON.stringify(a)+', "'+t.slice(n,n+16e5)+'")'),60,"Pasar datos al reconocedor")}async function Jt(e,a){const t=await Mn(e,a),o=new WebViewController({ephemeral:!0});try{try{await o.setSettings({inactiveSchedulingPolicy:"\
none"})}catch{}const n="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob:; connect-src blob:",s=e.filter(i=>i.nombre.endsWith(".js")).map(i=>"<script>"+(t[i.nombre].toRawString("utf-8")??"")+"<\/script>").join(""),r='<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+n+'"></head><body>'+s+"</body></html>";if(!await rt(
o.loadHTML(r),60,"Abrir el reconocedor"))throw new Error("No se pudo abrir el reconocedor.");for(const i of e)i.nombre.endsWith(".js")||await Ja(o,i.nombre,t[i.nombre].toBase64String());return await Ea(o,"preparar()",90,"Preparar el reconocedor"),o}catch(n){throw o.dispose(),n}}async function An(e){const a=await Jt(Sn,e);return{cerrar:()=>{a.dispose()},mirar:async t=>{const o=t.getPixelData();return o?
JSON.parse(await Ea(a,'mirar("'+o.data.toBase64String()+'", '+o.width+", "+o.height+")",40,"Mirar una foto")):null}}}async function Fn(e){const a=await Jt(Po,e);return{cerrar:()=>{a.dispose()},mirar:async t=>{const o=t.getPixelData();return o?(await Ja(a,"foto",o.data.toBase64String()),JSON.parse(await Ea(a,"caras("+o.width+", "+o.height+")",60,"Buscar caras")).map(s=>[...s,0])):null},agrupar:async t=>{
const o=[...t].sort((s,r)=>r[2]*r[3]-s[2]*s[3]);await Ja(a,"lista",Data.fromRawString(JSON.stringify(o.map(s=>[s[5],s[6]]))).toBase64String());const n=JSON.parse(await Ea(a,"agrupar()",180,"Juntar las caras"));if(n.length!==o.length)throw new Error("No se pudieron juntar las caras.");o.forEach((s,r)=>{s[6]=n[r]})}}}async function Ln(e){const a=await Jt(Tn,e);return{cerrar:()=>{a.dispose()},mirar:async t=>{
const o=t.getPixelData();if(!o)return null;await Ja(a,"foto",o.data.toBase64String());const n=JSON.parse(await Ea(a,"toma("+o.width+", "+o.height+")",60,"Mirar una toma"));return{t:n.t,c:n.c.map(s=>[...s,0]),v:0}},personas:async t=>(await Ja(a,"lista",Data.fromRawString(JSON.stringify(t)).toBase64String()),JSON.parse(await Ea(a,"personas()",120,"Juntar las caras")))}}const _t=()=>We()+"/tomas-1.js\
on";async function Ao(){try{if(!await FileManager.exists(_t()))return{};const e=JSON.parse(await FileManager.readAsString(_t()));return e&&typeof e=="object"?e:{}}catch{return{}}}async function Fo(e){try{await FileManager.writeAsString(_t(),JSON.stringify(e))}catch(a){console.error("tomas",a)}}const Lo=60,ko=24,Qt=60;function kn(e,a){const t=e.filter(T=>a[T.id]),o=t.length>1?a[t[0].id].v:0;if(!o||
t.some(T=>a[T.id].v!==o))return null;const n=new Map;for(const T of t)for(const L of a[T.id].c)n.has(L[9])||n.set(L[9],new Map),n.get(L[9]).set(T.id,L);const s=(T,L)=>Math.max(...[...T.values()].map(W=>W[L])),r=[...n.values()].filter(T=>s(T,4)>=Lo),i=Math.max(0,...r.map(T=>s(T,2))),l=r.filter(T=>T.size>=Math.ceil(t.length*.4)&&s(T,2)>=i*.35).sort((T,L)=>s(L,2)-s(T,2)),c=T=>t.map(L=>a[L.id].t[T]).sort(
(L,W)=>L-W)[Math.floor(t.length/2)],u=Math.max(...t.map(T=>a[T.id].t[0])),M=c(1),x=c(2),D=T=>T[0]<=4||T[1]<=4||T[0]+T[2]>=996||T[1]+T[3]>=996,P=l.length===1,E=new Map,F=new Map,k=new Map;for(const T of t){const[L,W,te]=a[T.id].t,ne=[];(L<30||L<u*.75)&&ne.push("borrosa"),(W<45||W<M*.5)&&ne.push("muy oscura"),te>Math.max(14,x*2+4)&&ne.push("quemada"),k.set(T.id,ne)}const V=(T,L)=>{const W=[...T].filter(
([te])=>k.get(te).length===0).map(([,te])=>te[L]);return W.length>0?Math.max(...W):s(T,L)};for(const T of t){const L=[...k.get(T.id)];let W=-4*Math.max(0,.9-a[T.id].t[0]/Math.max(1,u))-3*L.length,te=0,ne=0,U=0,C=0,G=0,J=0;for(const _ of l){const Y=_.get(T.id);if(!Y){te++,W-=3;continue}const ae=V(_,7),Le=V(_,8),Oe=V(_,6);Y[7]>=0&&Y[7]<ko&&Y[7]<ae*.7&&(ne++,W-=3),D(Y)&&[..._.values()].some(O=>!D(O))&&
(U++,W-=2),Le>=35&&Y[8]<Le*.6&&(C++,W-=2),Y[6]>=Qt?G++:J++,Oe>=Qt&&(W+=1.2*Y[6]/100)}const $=(_,Y,ae)=>{_>0&&L.push(P?Y:Z(_)+" "+ae)};$(ne,"ojos cerrados","con ojos cerrados"),$(te,"no se le ve la cara",te===1?"no se ve bien":"no se ven bien"),$(U,"cara cortada",U===1?"cortado":"cortados"),$(C,"cara borrosa","con la cara borrosa"),L.length===0&&l.length>0&&G>0&&L.push(P?"sonríe":"sonríen "+G+" d\
e "+(G+J)+" ("+X(G,G+J)+")"),F.set(T.id,Math.round(W*4)),E.set(T.id,{mala:!1,texto:L.join(", ")})}const j=new Map(Ga(t).map((T,L)=>[T.id,L])),z=[...t].sort((T,L)=>Number(L.favorita)-Number(T.favorita)||F.get(L.id)-F.get(T.id)||j.get(T.id)-j.get(L.id)),Q=Math.max(...F.values());for(const T of z.slice(1))!T.favorita&&(k.get(T.id).length>0||F.get(T.id)<=Q-7)&&(E.get(T.id).mala=!0);for(const T of e)a[T.
id]||E.set(T.id,{mala:!1,texto:"sin mirar, está en iCloud"});return{orden:[...z,...e.filter(T=>!a[T.id])],mejor:z[0],notas:E,personas:l,conGente:t.some(T=>a[T.id].c.some(L=>L[4]>=Lo))}}const Wt=()=>We()+"/vistas-1.json";async function Cn(){try{if(!await FileManager.exists(Wt()))return{};const e=JSON.parse(await FileManager.readAsString(Wt()));return e&&typeof e=="object"?e:{}}catch{return{}}}async function Co(e){
try{await FileManager.writeAsString(Wt(),JSON.stringify(e))}catch(a){console.error("memoria",a)}}const Zt=()=>We()+"/caras-1.json";async function jn(){try{if(await FileManager.exists(Zt())){const e=JSON.parse(await FileManager.readAsString(Zt()));if(e&&typeof e.fotos=="object"&&typeof e.nombres=="object")return e}}catch(e){console.error("caras",e)}return{fotos:{},nombres:{}}}async function jo(e){await FileManager.
writeAsString(Zt(),JSON.stringify(e))}async function Yt(e){const a=[];let t=0,o=null,n=null;const s=(r,i)=>e.setPaso({texto:"Preparando el reconocedor",hecho:Math.round(r/1e3),total:Math.round(i/1e3)});try{o=await e.abrir(s);let r=0;for(const i of e.fotos){if(!e.sigue())break;t%3===0&&(e.setPaso({texto:e.texto,hecho:t,total:e.fotos.length}),await Pa());let l=await Ne(i,e.lado,{modo:"highQualityFor\
mat",red:e.bajar,segundos:e.bajar?30:8});if(!l&&!e.bajar&&(l=await Ne(i,e.lado,{modo:"fastFormat",red:!1,segundos:5}),l&&Math.max(l.width,l.height)<(e.minimo??e.lado/2)&&(l=null)),!l)a.push(i);else try{const c=await o.mirar(l);c?e.anotar(i,c):a.push(i),r=0}catch(c){if(a.push(i),++r>3)throw c;await Dt(),o.cerrar(),o=await e.abrir(()=>{})}t++,t%200===0&&await e.guardar()}e.alFinal&&await e.alFinal(o)}catch(r){
n=r}return o?.cerrar(),e.bajar&&a.push(...e.fotos.slice(t)),{sinVer:a,error:n}}function Do({foto:e,lado:a}){const[t,o]=B(null),[n,s]=B(!1);return Pe(()=>{let r=!0;const i=a*2;return o(null),s(!1),zt(async()=>{if(!r)return;const l=await Ne(e,i,{modo:"fastFormat",red:!1,segundos:5,relleno:!0});r&&(l&&o(l),!(l&&Math.min(l.width,l.height)>=a*1.2)&&zt(async()=>{if(!r)return;const c=await Ne(e,i,{modo:"\
highQualityFormat",red:!0,segundos:20,relleno:!0});r&&(c?o(c):l||s(!0))}))}),()=>{r=!1}},[e.id]),<Sa frame={{width:a,height:a}}background="secondarySystemGroupedBackground"clipped={!0}>
    {t?<Fe image={t}resizable={!0}scaleToFill={!0}frame={{width:a,height:a}}clipped={!0}/>:<Fe systemName={n?"icloud.slash":"photo"}foregroundStyle="tertiaryLabel"/>}
  </Sa>}let La=!1;async function Dn(e,a){if(!La){La=!0;try{await Bn(e,a)}catch(t){await le("Al abrir el video",t)}finally{La=!1}}}async function Bn(e,a){const t=await e.asset.requestVideoURL({allowNetworkAccess:!0});if(!t){a()&&await Dialog.alert({title:"No se pudo abrir el video",message:"Puede estar solo en iCloud. Fijate si tenés internet y probá de nuevo.",buttonLabel:"Entendido"});return}try{
a()&&await QuickLook.previewURLs([t],!0)}finally{try{await FileManager.remove(t)}catch{}}}function Kt(){return Math.floor((Device.screen.width-32-(Ka-1)*4)/Ka)}const Nn=400;function En({foto:e,marcas:a,pie:t,nota:o,abrir:n}){const s=ta(a,()=>a.ids.has(e.id),e.id),r=Kt(),[i,l]=B(!1),c=ze(0),u=ze(!0),[M,x]=B(He.get(e.id)),[D,P]=B(Aa.has(e.id));Pe(()=>(u.current=!0,()=>{u.current=!1}),[]),Pe(()=>{const z=()=>{
x(He.get(e.id)),P(Aa.has(e.id))};return za.add(z),z(),vo([e],!0),()=>{za.delete(z)}},[e.id]);const E=qt(e),F=M===void 0&&!e.video&&!D?"…":(E.exacto?"":"≈")+Lt(E.megas),k=e.ancho+"×"+e.alto;async function V(){La||(l(!0),e.video?await Dn(e,()=>u.current):await n(),u.current&&l(!1))}function j(){const z=Date.now(),Q=z-c.current<Nn;c.current=Q?0:z,a.alternar(e),Q&&V()}return<K spacing={4}>
    <Sa alignment="topLeading">
      <Sa alignment="bottomTrailing">
        <K contentShape="rect"onTapGesture={j}opacity={s?.55:1}>
          <Do foto={e}lado={r}/>
        </K>
        <Fe systemName={s?"checkmark.circle.fill":"circle"}font="title2"foregroundStyle={s?"systemRed":"white"}padding={6}allowsHitTesting={!1}/>
      </Sa>
      <R action={()=>{V()}}buttonStyle="plain">
        <Sa frame={{width:48,height:48}}contentShape="rect">
          <Sa frame={{width:36,height:36}}background="rgba(0, 0, 0, 0.55)"clipShape="circle">
            {i?<Da progressViewStyle="circular"tint="white"/>:<Fe systemName={e.video?"play.fill":"plus.magnifyingglass"}font={18}foregroundStyle="white"/>}
          </Sa>
        </Sa>
      </R>
    </Sa>
    {o?<S font="caption"foregroundStyle={s?"systemRed":"systemGreen"}lineLimit={1}frame={{width:r,alignment:"leading"}}>{s?"Se borra":o.mejor?"La mejor":"Queda"}</S>:null}
    {o?.texto?<S font="caption2"foregroundStyle={o.mala?"systemOrange":"label"}lineLimit={2}frame={{width:r,alignment:"leading"}}>{o.texto}</S>:null}
    <S font="caption2"foregroundStyle="secondaryLabel"lineLimit={1}frame={{width:r,alignment:"leading"}}>{t??Ba(e.fecha)}</S>
    <S font="caption2"foregroundStyle="secondaryLabel"lineLimit={1}frame={{width:r,alignment:"leading"}}>{F+(t?.includes(k)?"":" · "+k)}</S>
  </K>}function Va({fotos:e,marcas:a,pie:t,nota:o,recorrido:n,grupo:s=0}){async function r(l){const c=n();await Vn(c,Math.max(0,c.findIndex(u=>u.grupo===s&&u.foto.id===l.id)),a)}const i=Qe(()=>{const l=[];for(let c=0;c<Ka;c++)l.push({size:Kt(),spacing:4});return l},[]);return<At columns={i}spacing={10}>
    {e.map(l=><En key={l.id}foto={l}marcas={a}pie={t?t(l):void 0}nota={o?o(l):void 0}abrir={()=>r(l)}/>)}
  </At>}const _a=e=>e.map((a,t)=>({foto:a,grupo:0,grupos:1,lugar:t,suyas:e}));async function Vn(e,a,t){if(!(La||e.length===0)){La=!0;try{await Za.present({element:<Gn pasos={e}desde={a}marcas={t}/>,modalPresentationStyle:"fullScreen"})}catch(o){await le("Al ver la foto en grande",o)}finally{La=!1}}}function Rn({foto:e,ancho:a,alto:t}){const[o,n]=B(null),[s,r]=B(!1);return Pe(()=>{let i=!0;async function l(){
const c=await Ne(e,1e3,{modo:"fastFormat",red:!1,segundos:5});if(!i)return;c&&n(c);const u=await Ne(e,2400,{modo:"highQualityFormat",red:!0,segundos:60});i&&(u?n(u):c||r(!0))}return l().catch(()=>{i&&r(!0)}),()=>{i=!1}},[e.id]),<Sa frame={{width:a,height:t}}>
    {o?<Fe image={o}resizable={!0}scaleToFit={!0}frame={{width:a,height:t}}/>:s?<K spacing={8}>
          <Fe systemName="icloud.slash"font="largeTitle"foregroundStyle="secondaryLabel"/>
          <S font="footnote"foregroundStyle="secondaryLabel">No se pudo traer. Puede estar solo en iCloud.</S>
        </K>:<Da/>}
  </Sa>}function On({paso:e,marcas:a}){const t=e.foto.id,o=ta(a,()=>a.ids.has(t),t),n=ta(a,()=>a.elegidas(e.suyas).length,t),s=e.suyas.length;return<K spacing={8}>
    <S font="title3"foregroundStyle={o?"systemRed":"systemGreen"}>{o?"Esta se borra":"Esta queda"}</S>
    <De spacing={12}>
      <R action={()=>a.sacar([t])}buttonStyle={o?"bordered":"borderedProminent"}tint="systemGreen">
        <S frame={{width:100}}>Queda</S>
      </R>
      <R action={()=>a.sumar([e.foto])}buttonStyle={o?"borderedProminent":"bordered"}tint="systemRed">
        <S frame={{width:100}}>Se borra</S>
      </R>
    </De>
    <S font="footnote"foregroundStyle={n===s&&e.grupos>1?"systemOrange":"secondaryLabel"}>
      {(e.grupos>1?"De este grupo":"De esta lista")+(n===1?" se borra 1":" se borran "+Z(n))+" de "+Z(s)+" ("+X(n,s)+")"}
    </S>
  </K>}const In=6;function Gn({pasos:e,desde:a,marcas:t}){const o=Za.useDismiss(),[n,s]=B(a),[r,i]=B(0),[l,c]=B({escala:1,x:0,y:0}),u=ze({escala:1,x:0,y:0}),M=ze(0),x=ze(!1),D=ze(!0);Pe(()=>(D.current=!0,()=>{D.current=!1}),[]);const P=e[n],E=Device.screen.width,F=Math.max(240,Device.screen.height-340),k=16,V=n>0?e[n-1]:null,j=n<e.length-1?e[n+1]:null;function z(C,G,J){const $=Math.min(In,Math.max(
1,C)),_=E*($-1)/2,Y=F*($-1)/2,ae={escala:$,x:Math.min(_,Math.max(-_,G)),y:Math.min(Y,Math.max(-Y,J))};return c(ae),ae}const Q=()=>Date.now()-M.current<250;function T(C,G){if(x.current)return;const J=C>=0&&C<e.length&&C!==n,$=J?(n-C)*(E+k):0,_=7;x.current=!0;const Y=ae=>{if(D.current){if(ae<_){const Le=1-(1-ae/_)**3;i(G+($-G)*Le),setTimeout(()=>Y(ae+1),16);return}J&&(u.current={escala:1,x:0,y:0},c(
u.current),s(C)),i(0),x.current=!1}};Y(1)}function L(C){if(x.current||Q())return;const{width:G,height:J}=C.translation;u.current.escala>1?z(u.current.escala,u.current.x+G,u.current.y+J):Math.abs(G)>=Math.abs(J)&&i(G>0&&!V||G<0&&!j?G/3:G)}function W(C){if(x.current||Q())return;const{width:G,height:J}=C.translation;if(u.current.escala>1){u.current=z(u.current.escala,u.current.x+G,u.current.y+J);return}
const $=C.predictedEndTranslation?.width??G;if(J>120&&J>Math.abs(G)*1.5){o();return}const _=Math.abs(G)>=Math.abs(J)&&(Math.abs(G)>E*.25||Math.abs($)>E*.6&&Math.sign($)===Math.sign(G));T(_?n+(G<0?1:-1):n,G>0&&!V||G<0&&!j?G/3:G)}const te=typeof eo!="function"?void 0:eo(.01).onChanged(C=>{x.current||(M.current=Date.now(),i(0),z(u.current.escala*C.magnification,u.current.x*C.magnification,u.current.y*
C.magnification))}).onEnded(C=>{x.current||(M.current=Date.now(),u.current=z(u.current.escala*C.magnification,u.current.x*C.magnification,u.current.y*C.magnification))});function ne(){u.current=u.current.escala>1?{escala:1,x:0,y:0}:{escala:2.5,x:0,y:0},c(u.current)}const U=[n-1,n,n+1].filter(C=>C>=0&&C<e.length);return<K spacing={10}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background="systemBackground">
    <De padding={{horizontal:16,top:8}}>
      <R title="Listo"action={()=>o()}/>
      <Me/>
      <S font="headline">{(P.grupos>1?"Grupo "+Z(P.grupo+1)+" de "+Z(P.grupos)+" · ":"")+"Foto "+Z(P.lugar+1)+" de "+Z(P.suyas.length)}</S>
    </De>
    <Sa frame={{width:E,height:F}}clipped={!0}contentShape="rect"onTapGesture={{count:2,perform:ne}}onDragGesture={{minDistance:8,coordinateSpace:"global",onChanged:L,onEnded:W}}simultaneousGesture={te}>
      {U.map(C=><K key={"foto"+C}offset={{x:(C-n)*(E+k)+r+(C===n?l.x:0),y:C===n?l.y:0}}>
        <K scaleEffect={C===n?l.escala:1}>
          <Rn foto={e[C].foto}ancho={E}alto={F}/>
        </K>
      </K>)}
    </Sa>
    <S font="subheadline"foregroundStyle={P.nota?.mala?"systemOrange":"secondaryLabel"}lineLimit={1}>
      {[P.nota?.mejor?"La mejor":"",P.nota?.texto??"",P.foto.favorita?"♥":"",Ba(P.foto.fecha),P.foto.ancho+"×"+P.foto.alto].filter(C=>C).join(" · ")}
    </S>
    <De padding={{horizontal:16,bottom:12}}>
      <R action={()=>T(n-1,0)}disabled={!V}><Fe systemName="chevron.left"font="title2"frame={{width:44,height:60}}/></R>
      <Me/>
      <On paso={P}marcas={t}/>
      <Me/>
      <R action={()=>T(n+1,0)}disabled={!j}><Fe systemName="chevron.right"font="title2"frame={{width:44,height:60}}/></R>
    </De>
  </K>}function St({icono:e,titulo:a,texto:t}){return<K spacing={10}padding={32}frame={{maxWidth:"infinity"}}>
    <Fe systemName={e}font="largeTitle"foregroundStyle="systemGreen"/>
    <S font="headline">{a}</S>
    <S font="subheadline"foregroundStyle="secondaryLabel"multilineTextAlignment="center">{t}</S>
  </K>}function Tt({texto:e,hecho:a,total:t,frenar:o}){return<K spacing={12}padding={24}frame={{maxWidth:"infinity"}}>
    <S font="headline">{e}</S>
    <Da value={t>0?a/t:0}total={1}progressViewStyle="linear"/>
    <S font="subheadline"foregroundStyle="secondaryLabel">
      {Z(a)+" de "+Z(t)+" ("+X(a,t)+")"}
    </S>
    <S font="footnote"foregroundStyle="secondaryLabel">{tt?"Podés usar otra app o apagar la pantalla. Si el iPhone la pausa, sigue cuando volvés. No cierres Scripting.":"La pantalla no se apaga sola. Si cambiás de app, se pausa y sigue cuando volvés. No cierres Scripting."}</S>
    {o?<R title="Frenar"action={o}buttonStyle="bordered"/>:null}
  </K>}function Ra({marcas:e,fotos:a,unidad:t,ocupada:o,borrarAhora:n}){fn(),ta(e,()=>e.version);const s=e.elegidas(a),r=a.length,i=s.length;return Pe(()=>{vo(s.slice(0,rn),!1)},[i,s[0]?.id,s[i-1]?.id]),<K spacing={6}padding={12}frame={{maxWidth:"infinity"}}background="systemBackground">
    <S font="subheadline"foregroundStyle="secondaryLabel">
      {i===0?"Un toque elige para borrar. Dos toques seguidos abren.":"Elegiste "+Z(i)+" de "+Z(r)+" "+t+" ("+X(i,r)+")"}
    </S>
    <S font="headline">{i===0?"Nada elegido":(i===1?"Pesa ":"Pesan ")+Ot(Rt(s))}</S>
    <R title={o?"Un momento…":"Borrar lo elegido"}systemImage="trash"role="destructive"buttonStyle="borderedProminent"disabled={i===0||o}action={n}/>
  </K>}function zn(e){const a={ids:e,version:0,oyentes:new Set,poner:t=>{a.ids=new Set(t),a.version++;for(const o of[...a.oyentes])o()},alternar:t=>{const o=new Set(a.ids);o.delete(t.id)||o.add(t.id),a.poner(o)},sumar:t=>{a.poner([...a.ids,...t.map(o=>o.id)])},sacar:t=>{const o=new Set(a.ids);for(const n of t)o.delete(n);a.poner(o)},elegidas:t=>t.filter(o=>a.ids.has(o.id))};return a}function Oa(e){
const a=ze(null);return a.current||(a.current=zn(e())),a.current}function ta(e,a,t){const[,o]=B(a),n=ze(a);return n.current=a,Pe(()=>{const s=()=>o(n.current());return e.oyentes.add(s),s(),()=>{e.oyentes.delete(s)}},[e,t]),a()}const Bo=e=>[...new Map(e.map(a=>[a.id,a])).values()];function $t({marcas:e,fotos:a,ocupada:t,armar:o}){const n=ta(e,()=>a.some(s=>e.ids.has(s.id)));return<R title={n?"Álbum\
 con las elegidas":"Álbum con todas"}systemImage="rectangle.stack.badge.plus"disabled={a.length===0||t}action={o}/>}function Re({volver:e}){return<R title="Volver"systemImage="chevron.left"action={e}/>}function Hn({biblio:e,volver:a,quitar:t}){const[o,n]=B("180"),[s,r]=B(0),[i,l]=B(!1),c=Oa(()=>new Set),u=e.fotos.filter(k=>k.captura),M=Date.now()-Number(o)*Io,x=u.filter(k=>k.fecha>0&&k.fecha<M).sort(
(k,V)=>k.fecha-V.fecha),D=Math.max(1,Math.ceil(x.length/Be)),P=Math.min(s,D-1),E=x.slice(P*Be,(P+1)*Be);async function F(){l(!0);try{const k=await Na(c.elegidas(x),"");k.length>0&&(t(k),c.sacar(k))}catch(k){await le("Al borrar capturas",k)}l(!1)}return<_e navigationTitle="Capturas viejas"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Re volver={a}/>}}safeAreaInset={{bottom:{content:<Ra marcas={c}fotos={x}unidad="capturas"ocupada={i}borrarAhora={F}/>}}}>
    <K spacing={12}padding={16}>
      <Ma title="De hace más de"value={o}onChanged={k=>{n(k),r(0),c.poner([])}}pickerStyle="segmented">
        <S tag="30">1 mes</S>
        <S tag="90">3 meses</S>
        <S tag="180">6 meses</S>
        <S tag="365">1 año</S>
      </Ma>
      <S font="subheadline"foregroundStyle="secondaryLabel">
        {Z(x.length)+" de tus "+Z(u.length)+" capturas son más viejas que eso ("+X(x.length,u.length)+")."}
      </S>
      {x.length===0?<St icono="checkmark.circle"titulo="No hay capturas viejas"texto="Probá con un plazo más corto."/>:<K spacing={12}>
          <De>
            <R title="Elegir las de esta tanda"action={()=>c.sumar(E)}/>
            <Me/>
            <R title="Ninguna"action={()=>c.poner([])}/>
          </De>
          <Va key={"tanda"+P}fotos={E}marcas={c}recorrido={()=>_a(x)}/>
          {D>1?<De>
              <R title="Anterior"disabled={P===0}action={()=>r(P-1)}/>
              <Me/>
              <S font="footnote">{"Tanda "+(P+1)+" de "+D}</S>
              <Me/>
              <R title="Siguiente"disabled={P>=D-1}action={()=>r(P+1)}/>
            </De>:null}
        </K>}
    </K>
  </_e>}function Un({marcas:e,videos:a}){const t=ta(e,()=>{const o=n=>n.reduce((s,r)=>s+$a(r),0);return X(o(e.elegidas(a)),o(a))});return<S font="subheadline"foregroundStyle="secondaryLabel">{"Lo elegido es el "+t+" de lo que ocupan tus videos."}</S>}function Jn({biblio:e,volver:a,quitar:t}){const[o,n]=B(0),[s,r]=B(!1),i=Oa(()=>new Set),l=[...e.videos].sort((x,D)=>$a(D)-$a(x)),c=Math.max(1,Math.ceil(
l.length/Be)),u=Math.min(o,c-1);async function M(){r(!0);try{const x=await Na(i.elegidas(l),"");x.length>0&&(t(x),i.sacar(x))}catch(x){await le("Al borrar videos",x)}r(!1)}return<_e navigationTitle="Videos pesados"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Re volver={a}/>}}safeAreaInset={{bottom:{content:<Ra marcas={i}fotos={l}unidad="videos"ocupada={s}borrarAhora={M}/>}}}>
    <K spacing={12}padding={16}>
      <S font="subheadline"foregroundStyle="secondaryLabel">Primero los que más ocupan. El peso es estimado, por duración y calidad.</S>
      <Un marcas={i}videos={l}/>
      {l.length===0?<St icono="video.slash"titulo="No hay videos"texto="No encontré videos en tu galería."/>:<Va key={"tanda"+u}fotos={l.slice(u*Be,(u+1)*Be)}marcas={i}recorrido={()=>_a(l)}pie={x=>zo(x.segundos)}/>}
      {c>1?<De>
          <R title="Anterior"disabled={u===0}action={()=>n(u-1)}/>
          <Me/>
          <S font="footnote">{"Tanda "+(u+1)+" de "+c}</S>
          <Me/>
          <R title="Siguiente"disabled={u>=c-1}action={()=>n(u+1)}/>
        </De>:null}
    </K>
  </_e>}function _n({grupo:e,juicio:a,marcas:t,comparar:o}){const n=ta(t,()=>t.elegidas(e.fotos).length,e.clave),s=e.fotos.length,r=s-n;function i(){const l=(a?a.mejor:Ga(e.fotos)[0]).id;t.poner([...[...t.ids].filter(c=>c!==l),...e.fotos.map(c=>c.id).filter(c=>c!==l)])}return<K alignment="leading"spacing={6}frame={{maxWidth:"infinity",alignment:"leading"}}>
    <S font="headline">{Ba(e.fotos[0].fecha)+" · "+s+" fotos"}</S>
    <S font="subheadline"foregroundStyle={n===0?"secondaryLabel":r===0?"systemOrange":"systemRed"}>
      {n===0?"Quedan todas":r===0?"Se borran todas: no queda ninguna":(n===1?"Se borra 1":"Se borran "+Z(n))+" de "+Z(s)+" ("+X(n,s)+")"+(r===1?" y queda 1":" y quedan "+Z(r))}
    </S>
    <De>
      <R title="Dejar solo una"buttonStyle="bordered"action={i}/>
      <Me/>
      <R title="Dejar todas"disabled={n===0}action={()=>t.sacar(e.fotos.map(l=>l.id))}/>
    </De>
    {o?<R title="Comparar las caras"systemImage="person.crop.rectangle.stack"action={o}/>:null}
  </K>}function Qn({foto:e,cara:a,lado:t,marcas:o,nota:n,elegir:s}){const r=ta(o,()=>o.ids.has(e.id),e.id);return<K spacing={4}contentShape="rect"onTapGesture={s}opacity={r?.55:1}>
    <Mt foto={e}cara={a}lado={t}grande={!0}/>
    <S font="subheadline"foregroundStyle={r?"systemRed":"systemGreen"}>{r?"Se borra":"Queda"}</S>
    <S font="caption"foregroundStyle="secondaryLabel"lineLimit={1}>{n}</S>
  </K>}function Wn({grupo:e,juicio:a,marcas:t,cerrar:o}){const[n,s]=B(0),r=a.personas[Math.min(n,a.personas.length-1)],i=a.orden.filter(u=>r.has(u.id)),l=Math.floor((Device.screen.width-44)/2),c=Math.max(...[...r.values()].map(u=>u[7]));return<Ge>
    <_e navigationTitle="Comparar las caras"navigationBarTitleDisplayMode="inline"toolbar={{confirmationAction:<R title="Listo"action={o}/>}}>
      <K spacing={14}padding={16}>
        <S font="subheadline"foregroundStyle="secondaryLabel">Tocá la que más te guste. Queda esa foto y las demás de este grupo se eligen para borrar. No se borra nada hasta que lo confirmes.</S>
        {a.personas.length>1?<_e axes="horizontal">
            <De spacing={10}>
              {a.personas.map((u,M)=>{const x=a.orden.find(D=>u.has(D.id));return<R key={"persona"+M}buttonStyle="plain"action={()=>s(M)}>
                  <K spacing={2}opacity={r===u?1:.45}>
                    <Mt foto={x}cara={u.get(x.id)}lado={60}/>
                  </K>
                </R>})}
            </De>
          </_e>:null}
        <At key={"quien"+n}columns={[{size:l,spacing:12},{size:l,spacing:12}]}spacing={14}>
          {i.map(u=>{const M=r.get(u.id);return<Qn key={u.id}foto={u}cara={M}lado={l}marcas={t}nota={M[7]>=0&&M[7]<ko&&M[7]<c*.7?"Ojos cerrados":M[6]>=Qt?"Sonríe":" "}elegir={()=>t.poner([...[...t.ids].filter(x=>x!==u.id),...e.fotos.map(x=>x.id).filter(x=>x!==u.id)])}/>})}
        </At>
        {i.length<a.orden.length?<S font="footnote"foregroundStyle="secondaryLabel">{"En "+ee(a.orden.length-i.length,"foto","fotos")+" de "+Z(a.orden.length)+" no le encontré la cara ("+X(a.orden.length-i.length,a.orden.length)+")."}</S>:null}
      </K>
    </_e>
  </Ge>}function Zn({cotejo:e}){return<K spacing={2}alignment="leading"frame={{maxWidth:"infinity",alignment:"leading"}}>
    <S font="subheadline"foregroundStyle={e.bien?"systemGreen":"label"}>{(e.bien?"✓ ":"")+e.titulo}</S>
    <S font="footnote"foregroundStyle="secondaryLabel">{e.detalle}</S>
  </K>}function Yn({biblio:e,volver:a,quitar:t,limitado:o,tipo:n,soloPaisajes:s,analisis:r,setAnalisis:i}){const l=n==="repetidas",c=r?r[n]:[];function u(A){const N=new Set;for(const H of A)if(H.clase!=="tomas")for(const oe of H.fotos.slice(1))!oe.favorita&&(!H.clase||!oe.captura&&Ye(oe)<Ye(H.fotos[0]))&&N.add(oe.id);return N}const M=Oa(()=>s?new Set:u(c)),[x,D]=B(null),[P,E]=B(s?"paisajes":"todas"),
[F,k]=B([]),[V,j]=B(null);Pe(()=>{let A=!0;return l||Ao().then(N=>{A&&D(N)}),()=>{A=!1}},[]);const[z,Q]=B("1000"),[T,L]=B(null),[W,te]=B(!1),[ne,U]=B(0),C=ze(!0);Pe(()=>()=>{C.current=!1},[]),Pe(()=>{!l||!r||c.length===0||wo(new Set(c.flatMap(A=>A.fotos.map(N=>N.id)))).then(A=>{i(N=>N&&{...N,albumes:A})})},[]);const G=Qe(()=>{const A=new Map;if(!l&&x)for(const N of c){const H=N.clase==="tomas"?kn(
N.fotos,x):null;H&&A.set(N.clave,H)}return A},[c,x]),J=A=>G.get(A.clave)??null,$=c.filter(A=>A.clase==="tomas"),_=l?[]:$.filter(A=>!G.has(A.clave)),Y=l||P==="todas"?c:P==="misma"?c.filter(A=>A.clase==="misma"):$.filter(A=>G.get(A.clave)?.conGente===(P==="gente")),ae=A=>J(A)?.orden??A.fotos,Le=(A,N)=>{const H=J(A),oe=H?.notas.get(N.id);return{mejor:H?.mejor.id===N.id,texto:oe?.texto,mala:oe?.mala}},
Oe=()=>Y.flatMap((A,N)=>{const H=ae(A);return H.map((oe,Ie)=>({foto:oe,nota:Le(A,oe),grupo:N,grupos:Y.length,lugar:Ie,suyas:H}))}),O=Y.filter(A=>G.has(A.clave)),se=O.flatMap(A=>A.fotos.filter(N=>J(A).notas.get(N.id)?.mala)),re=Y.filter(A=>A.clase==="misma").length,Ve=l&&r?r.mismas.flatMap(Ct).filter(A=>!r.checksums[A.id]):[],Xe=Bo(Y.flatMap(A=>A.fotos)),oa=Xe.length,na=15,Ta=Math.max(1,Math.ceil(Y.
length/na)),ea=Math.min(ne,Ta-1),aa=V===null?null:Y.find(A=>A.clave===V)??null;async function ka(A,N){C.current=!0;const H={...x??await Ao()},oe=Bo(A.flatMap(qe=>qe.fotos)),{sinVer:Ie,error:Ue}=await Yt({fotos:N?F.filter(qe=>oe.some(Je=>Je.id===qe.id)):oe.filter(qe=>!H[qe.id]),lado:1200,minimo:1e3,bajar:N,texto:N?"Bajando y mirando las tomas":"Mirando cuál salió mejor",abrir:Ln,setPaso:L,sigue:()=>C.
current,anotar:(qe,Je)=>{H[qe.id]=Je},guardar:()=>Fo(H),alFinal:async qe=>{let Je=Object.values(H).reduce((xa,Ce)=>Math.max(xa,Ce.v),0);for(const xa of A){const Ce=xa.fotos.filter(xe=>H[xe.id]);if(Ce.length<2||H[Ce[0].id].v>0&&Ce.every(xe=>H[xe.id].v===H[Ce[0].id].v))continue;const Wa=Ce.flatMap((xe,Ze)=>H[xe.id].c.map(je=>[Ze,je[5]])),Ia=Wa.length>0?await qe.personas(Wa):[];let ie=0;Je++;for(const xe of Ce)
H[xe.id]={...H[xe.id],v:Je,c:H[xe.id].c.map(Ze=>[...Ze.slice(0,9),Ia[ie++]])}}}});Ue&&await le("Al buscar la mejor toma",Ue),await Fo(H),D(H),k(Ie),L(null)}function I(){const A=new Set(O.map(N=>J(N).mejor.id));M.poner([...[...M.ids].filter(N=>!A.has(N)),...O.flatMap(N=>N.fotos).filter(N=>!A.has(N.id)&&!N.favorita&&x[N.id]).map(N=>N.id)])}async function ce(){C.current=!0;const A=z==="todas"?e.fotos:
e.fotos.slice(0,Number(z)),N=new Map;let H=0,oe=0,Ie=[];try{L({texto:"Mirando tus fotos",hecho:0,total:A.length});for(let ie=0;ie<A.length&&C.current;ie+=6){const xe=A.slice(ie,ie+6);await Promise.all(xe.map(async Ze=>{let je=null;try{je=So(await Ne(Ze,72,{modo:"fastFormat",red:!1,segundos:8}))}catch{je=null}je?N.set(Ze.id,Ho(je.bytes,je.ancho,je.alto)):H++})),oe+=xe.length,ie%30===0&&(L({texto:"M\
irando tus fotos",hecho:oe,total:A.length}),await Pa())}const Ue=A.slice(0,oe),qe=Jo(Ue,N),Je=[];C.current=!0;for(let ie=0;ie<qe.length&&C.current;ie++){L({texto:"Comprobando cuáles son la misma foto",hecho:ie,total:qe.length});const xe=new Map;for(const Ze of qe[ie]){let je=null;try{const Eo=await Ne(Ze,384,{modo:"highQualityFormat",red:!1,segundos:8});je=So(Eo??await Ne(Ze,384,{modo:"highQualit\
yFormat",red:!0,segundos:20}))}catch{je=null}je?xe.set(Ze.id,kt(je.bytes,je.ancho,je.alto,at,at)):H++}Je.push(...Wo(qe[ie],xe))}const xa={},Ce=Je.flatMap(Ct);for(let ie=0;ie<Ce.length&&C.current;ie++){L({texto:"Mirando si son el mismo archivo",hecho:ie,total:Ce.length});const xe=await fo(Ce[ie],!1);xe&&(xa[Ce[ie].id]=xe)}const Wa=Ce.length>0?await wo(new Set(Ce.map(ie=>ie.id))):{},Ia=so(Je,Ue,N,xa);
i({...Ia,mismas:Je,lista:Ue,huellas:N,miradas:oe,sinMirar:H,checksums:xa,albumes:Wa}),M.poner(s?[]:u(Ia[n])),U(0),Ie=Ia.parecidas.filter(ie=>ie.clase==="tomas")}catch(Ue){await le("Al comparar fotos",Ue)}s&&Ie.length>0&&C.current&&await ka(Ie,!1),L(null)}async function ue(){C.current=!0;const A={};try{for(let N=0;N<Ve.length&&C.current;N++){L({texto:"Bajando para comprobar",hecho:N,total:Ve.length});
const H=await fo(Ve[N],!0);H&&(A[Ve[N].id]=H)}if(r){const N={...r.checksums,...A},H=so(r.mismas,r.lista,r.huellas,N),oe=new Set(Y.flatMap(Ie=>Ie.fotos.map(Ue=>Ue.id)));i({...r,...H,checksums:N}),M.poner([...M.ids,...[...u(H.repetidas)].filter(Ie=>!oe.has(Ie))])}}catch(N){await le("Al comprobar si son iguales",N)}L(null)}function Ae(){const A=M.ids;return!r||M.elegidas(Xe).length===0?!1:Y.every(N=>N.
fotos.filter(H=>A.has(H.id)).every(H=>N.fotos.some(oe=>!A.has(oe.id)&&!!r.checksums[H.id]&&r.checksums[H.id]===r.checksums[oe.id]&&io(H,oe,r.albumes).length===0)))}async function ke(){te(!0);try{const A=M.elegidas(Xe),N=Y.filter(Ie=>Ie.fotos.every(Ue=>M.ids.has(Ue.id))).length,H=l&&Ae()?"Queda una copia exactamente igual de todo lo que elegiste.":N>0?"Ojo: en "+ee(N,"grupo","grupos")+" elegiste to\
das y no queda ninguna copia.":"",oe=await Na(A,H);oe.length>0&&(t(oe),M.sacar(oe))}catch(A){await le("Al borrar "+n,A)}te(!1)}const Te=T?<Tt texto={T.texto}hecho={T.hecho}total={T.total}frenar={()=>{C.current=!1}}/>:r?<K spacing={14}>
        <S font="subheadline"foregroundStyle="secondaryLabel">
          {ee(Y.length,"grupo","grupos")+": "+Z(oa)+" de las "+Z(r.miradas)+" fotos que miré ("+X(oa,r.miradas)+")."+(r.sinMirar>0?" No pude mirar "+Z(r.sinMirar)+" ("+X(r.sinMirar,r.miradas)+"), quizás porque están solo en iCloud.":"")+(l&&Y.length>0?" En cada grupo todas son el mismo archivo. Dejé una sin marcar.":"")+(!l&&re>0?" "+(re===1?"1 grupo es":Z(re)+" grupos son")+" de la misma foto\
 en archivos distintos ("+X(re,Y.length)+"). Marqué las de menor resolución; si preferís dejar otra, cambialo tocándolas.":"")}
        </S>
        {Ve.length>0?<K spacing={6}>
            <R title={"Bajar y comprobar las que faltan ("+Z(Ve.length)+")"}systemImage="icloud.and.arrow.down"buttonStyle="bordered"disabled={W}action={()=>{Ke(ue)}}/>
            <S font="footnote"foregroundStyle="secondaryLabel">Se ven iguales, pero están solo en iCloud. Hay que bajarlas para saber si son el mismo archivo. Conviene con Wi-Fi.</S>
          </K>:null}
        {!l&&_.length>0?<K spacing={6}>
            <R title="Buscar la mejor de cada grupo"systemImage="wand.and.stars"buttonStyle="borderedProminent"disabled={W}action={()=>{Ke(()=>ka($,!1))}}/>
            <S font="footnote"foregroundStyle="secondaryLabel">{"Falta mirar "+ee(_.length,"grupo","grupos")+" de "+Z($.length)+" ("+X(_.length,$.length)+"). Se fija si salió borrosa, oscura o quemada, y en cada cara si sonríe, si cerró los ojos o si quedó cortada. Todo en tu iPhone. Puede tardar. La primera vez baja unos 17 MB."}</S>
          </K>:null}
        {F.length>0?<R title={"Bajar de iCloud y mirar las que faltan ("+Z(F.length)+")"}systemImage="icloud.and.arrow.down"disabled={W}action={()=>{Ke(()=>ka($,!0))}}/>:null}
        {!l&&!s&&c.length>0?<Ma title="Qué ver"value={P}onChanged={A=>{E(A),U(0)}}pickerStyle="segmented">
            <S tag="todas">Todas</S>
            <S tag="gente">Gente</S>
            <S tag="paisajes">Paisajes</S>
            <S tag="misma">Misma foto</S>
          </Ma>:null}
        {O.length>0?<K spacing={8}>
            <R title={se.length>0?"Elegir las que salieron mal ("+Z(se.length)+")":"No encontré ninguna que haya salido mal"}systemImage="hand.thumbsdown"buttonStyle="bordered"disabled={se.length===0||W}action={()=>M.sumar(se)}/>
            <R title="Dejar solo la mejor de cada grupo"systemImage="hand.thumbsup"buttonStyle="bordered"disabled={W}action={I}/>
          </K>:null}
        <R title="Comparar de nuevo"action={()=>i(null)}/>
        {Y.length===0?<St icono="checkmark.circle"titulo={"No encontré "+(P==="paisajes"?"paisajes repetidos":P==="gente"?"tomas con gente":n)}texto={_.length>0&&(P==="paisajes"||P==="gente")?"Para separar gente y paisajes, primero tocá Buscar la mejor de cada grupo.":o?"Miré solo las fotos que me permitiste ver. Para comparar todas: "+Bt+".":"Podés comparar de nuevo con más fotos."}/>:null}
        {Y.slice(ea*na,(ea+1)*na).map((A,N)=><K key={A.clave}spacing={6}>
            <_n grupo={A}juicio={J(A)}marcas={M}comparar={J(A)&&J(A).personas.length>0?()=>j(A.clave):null}/>
            <Zn cotejo={Xo(A,r)}/>
            <Va fotos={ae(A)}marcas={M}grupo={ea*na+N}recorrido={Oe}nota={H=>Le(A,H)}pie={H=>(A.clase==="misma"&&Ye(H)===Ye(A.fotos[0])&&Ye(H)>Ye(A.fotos[A.fotos.length-1])?"mejor · ":"")+(H.favorita?"♥ ":"")+H.ancho+"×"+H.alto}/>
          </K>)}
        {Ta>1?<De>
            <R title="Anterior"disabled={ea===0}action={()=>U(ea-1)}/>
            <Me/>
            <S font="footnote">{"Tanda "+(ea+1)+" de "+Ta}</S>
            <Me/>
            <R title="Siguiente"disabled={ea>=Ta-1}action={()=>U(ea+1)}/>
          </De>:null}
      </K>:<K spacing={14}>
        <S>
          {s?"Busca tomas casi iguales donde no aparece ninguna cara: paisajes, lugares, comida o cosas. De cada grupo te propone la mejor, para que dejes una.":l?"Junta solo las que son exactamente el mismo archivo, guardado más de una vez.":"Junta la misma foto guardada con distinta resolución, para que dejes la mejor, y las varias tomas de lo mismo."}
        </S>
        <Ma title="Cuántas mirar"value={z}onChanged={Q}pickerStyle="segmented">
          <S tag="300">300</S>
          <S tag="1000">1.000</S>
          <S tag="5000">5.000</S>
          <S tag="todas">Todas</S>
        </Ma>
        <S font="footnote"foregroundStyle="secondaryLabel">
          {"Empieza por las más nuevas. Tenés "+Z(e.fotos.length)+" fotos. La primera vez conviene probar con 300. Si dos fotos parecen iguales y alguna está solo en iCloud, la baja para comprobarlo."}
        </S>
        <R title="Empezar a comparar"systemImage="magnifyingglass"buttonStyle="borderedProminent"action={()=>{Ke(ce)}}/>
      </K>;return<_e navigationTitle={l?"Fotos repetidas":s?"Paisajes":"Fotos parecidas"}navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Re volver={a}/>}}safeAreaInset={r&&!T&&Y.length>0?{bottom:{content:<Ra marcas={M}fotos={Xe}unidad="fotos"ocupada={W}borrarAhora={ke}/>}}:void 0}sheet={{isPresented:aa!==null,onChanged:A=>{A||j(null)},content:aa&&J(aa)?<Wn grupo={aa}juicio={J(aa)}marcas={M}cerrar={()=>j(
null)}/>:<K/>}}>
    <K padding={16}>{Te}</K>
  </_e>}function No({titulo:e,detalle:a,marcada:t,alTocar:o,foto:n,renombrar:s}){return<De spacing={12}>
    <De spacing={12}contentShape="rect"onTapGesture={o}frame={{maxWidth:"infinity",alignment:"leading"}}>
      <Fe systemName={t?"checkmark.circle.fill":"circle"}foregroundStyle={t?"systemBlue":"tertiaryLabel"}/>
      {n?<Do foto={n}lado={48}/>:null}
      <K alignment="leading"spacing={2}>
        <S>{e}</S>
        <S font="footnote"foregroundStyle="secondaryLabel">{a}</S>
      </K>
      <Me/>
    </De>
    {s?<R action={s}buttonStyle="borderless"><Fe systemName="pencil"foregroundStyle="systemBlue"/></R>:null}
  </De>}async function Qa(e,a){let t=0;for(let o=0;o<e.length;o++)t+=await vn(e[o].titulo,e[o].fotos),a(o+1);await Dialog.alert({title:"Listo",message:ee(e.length,"álbum armado","álbumes armados")+", con "+ee(t,"foto agregada","fotos agregadas")+". Los ves en Fotos > Álbumes. Las fotos siguen también en tu galería.",buttonLabel:"Entendido"})}function Kn({biblio:e,volver:a}){const[t,o]=B("mes"),
[n,s]=B([]),[r,i]=B(null),l=Qe(()=>e.fotos.filter(M=>!M.captura),[e]),c=Qe(()=>$o(l,t),[l,t]);async function u(){const M=c.filter(D=>n.includes(D.orden));if(await Dialog.confirm({title:"¿Armar "+ee(M.length,"álbum","álbumes")+"?",message:"Se crean en la app Fotos. No se mueve ni se borra ninguna foto.",cancelLabel:"Cancelar",confirmLabel:"Armar"})){i(0);try{await Qa(M,i),s([])}catch(D){await le(
"Al armar álbumes por fecha",D)}i(null)}}return<Ca navigationTitle="Álbumes por fecha"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Re volver={a}/>}}>
    <Se footer={<S>Las capturas de pantalla no se incluyen.</S>}>
      <Ma title="Un álbum por"value={t}onChanged={M=>{o(M),s([])}}pickerStyle="segmented">
        <S tag="mes">Mes</S>
        <S tag="anio">Año</S>
      </Ma>
      {r!==null?<S>{"Armando: "+r+" de "+n.length+" ("+X(r,n.length)+")"}</S>:<R title={n.length===0?"Elegí abajo qué álbumes querés":"Armar "+ee(n.length,"álbum","álbumes")}disabled={n.length===0}action={()=>{u()}}/>}
    </Se>
    <Se>
      {c.map(M=><No key={M.orden}titulo={M.titulo}detalle={ee(M.fotos.length,"foto","fotos")+" ("+X(M.fotos.length,l.length)+")"}marcada={n.includes(M.orden)}alTocar={()=>s(x=>x.includes(M.orden)?x.filter(D=>D!==M.orden):[...x,M.orden])}/>)}
    </Se>
  </Ca>}function $n({biblio:e,volver:a}){const[t,o]=B(null),[n,s]=B(0),[r,i]=B({}),[l,c]=B([]),[u,M]=B(""),x=ze(!0);Pe(()=>{x.current=!0;async function F(){try{await Pa();const k=[];for(let V=0;V<e.fotos.length&&x.current;V++){const j=e.fotos[V],z=j.asset.location;z&&!j.captura&&k.push({foto:j,lat:z.latitude,lon:z.longitude}),V%500===499&&await Pa()}if(!x.current)return;s(k.length),o(Ko(k))}catch(k){
await le("Al buscar lugares",k),o([])}}return F(),()=>{x.current=!1}},[]);async function D(F){const k=await Dialog.prompt({title:"¿Qué lugar es?",message:"Ese va a ser el nombre del álbum.",defaultValue:r[F.clave]??"",placeholder:"Por ejemplo: Bariloche",cancelLabel:"Cancelar",confirmLabel:"Guardar"});k&&k.trim()&&i(V=>({...V,[F.clave]:k.trim()}))}async function P(){if(!t||!await Dialog.confirm(
{title:"¿Buscar los nombres?",message:"Para saber cómo se llama cada zona, el iPhone le pregunta al servicio de mapas de Apple. Se manda la ubicación aproximada de cada zona, nunca las fotos. Si preferís no hacerlo, ponele nombre vos con el lápiz.",cancelLabel:"No",confirmLabel:"Buscar"}))return;const k=t.slice(0,30);for(let V=0;V<k.length&&x.current;V++){M("Buscando nombres: "+(V+1)+" de "+k.
length+" ("+X(V+1,k.length)+")");const j=k[V];if(!r[j.clave]){try{const z=await Location.reverseGeocode({latitude:Number(j.lat.toFixed(2)),longitude:Number(j.lon.toFixed(2)),locale:"es-AR"}),Q=z&&z[0],T=Q?Q.locality||Q.administrativeArea||Q.name:null;T&&i(L=>({...L,[j.clave]:L[j.clave]??T}))}catch{}await new Promise(z=>setTimeout(()=>z(),1200))}}M("")}async function E(){if(!t)return;const F=t.filter(
j=>l.includes(j.clave));if(F.some(j=>!r[j.clave])){await Dialog.alert({message:'Ponele nombre a los lugares elegidos con el lápiz, o tocá "Buscar los nombres".',buttonLabel:"Entendido"});return}const k=new Map;for(const j of F)k.set(r[j.clave],[...k.get(r[j.clave])??[],...j.fotos]);if(await Dialog.confirm({title:"¿Armar "+ee(k.size,"álbum","álbumes")+"?",message:"Se crean en la app Fotos. No \
se mueve ni se borra ninguna foto.",cancelLabel:"Cancelar",confirmLabel:"Armar"})){try{await Qa([...k].map(([j,z])=>({titulo:j,fotos:z})),j=>M("Armando: "+j+" de "+k.size+" ("+X(j,k.size)+")")),c([])}catch(j){await le("Al armar álbumes por lugar",j)}M("")}}return<Ca navigationTitle="Álbumes por lugar"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Re volver={a}/>}}>
    <Se footer={<S>
      {t?Z(n)+" de tus "+Z(e.fotos.length)+" fotos guardaron dónde se sacaron ("+X(n,e.fotos.length)+").":""}
    </S>}>
      {t===null?<S>Buscando lugares…</S>:u?<S>{u}</S>:<R title="Buscar los nombres"systemImage="map"disabled={t.length===0}action={()=>{P()}}/>}
      {t&&!u?<R title={l.length===0?"Elegí abajo qué lugares querés":"Armar álbumes con "+ee(l.length,"lugar","lugares")}disabled={l.length===0}action={()=>{E()}}/>:null}
    </Se>
    <Se>
      {(t??[]).map((F,k)=><No key={F.clave}foto={F.fotos[0]}titulo={r[F.clave]??"Lugar "+(k+1)}detalle={ee(F.fotos.length,"foto","fotos")+" ("+X(F.fotos.length,n)+") · "+Ba(F.fotos[F.fotos.length-1].fecha)+" a "+Ba(F.fotos[0].fecha)}marcada={l.includes(F.clave)}alTocar={()=>c(V=>V.includes(F.clave)?V.filter(j=>j!==F.clave):[...V,F.clave])}renombrar={()=>{D(F)}}/>)}
      {t&&t.length===0?<S>No encontré lugares con suficientes fotos.</S>:null}
    </Se>
  </Ca>}function Xn({biblio:e,volver:a,quitar:t}){const[o,n]=B("200"),[s,r]=B(null),[i,l]=B(null),[c,u]=B(0),[M,x]=B([]),[D,P]=B(""),[E,F]=B(!1),k=Oa(()=>new Set),V=ze(!0);Pe(()=>()=>{V.current=!1},[]);const j=e.fotos.filter(U=>!U.captura),z=new Set(j.map(U=>U.id)),Q=D.trim().toLowerCase(),T=(i??[]).filter(U=>z.has(U.foto.id)&&(!Q||U.texto.includes(Q))).map(U=>U.foto);async function L(U,C){if(C)return Ne(
U,1200,{modo:"highQualityFormat",red:!0,segundos:40});const G=await Ne(U,1200,{modo:"highQualityFormat",red:!1,segundos:8});if(G)return G;const J=await Ne(U,1200,{modo:"fastFormat",red:!1,segundos:5});return J&&Math.max(J.width,J.height)>=800?J:null}async function W(U){V.current=!0;const C=U?M.filter(_=>z.has(_.id)):j.slice(0,Number(o)),G=U&&i?[...i]:[],J=[];let $=0;try{for(const _ of C){if(!V.current)
break;(U||$%3===0)&&(r({hecho:$,total:C.length,bajando:U}),await Pa());try{const Y=await L(_,U);if(!Y)J.push(_);else{const ae=()=>Vision.recognizeText(Y,{recognitionLevel:"fast",recognitionLanguages:["es-ES","en-US"]}),Le=await ae().catch(async Oe=>{if(!jt)throw Oe;return await Dt(),ae()});Le.text.replace(/\s/g,"").length>=Oo&&G.push({foto:_,texto:Le.text.toLowerCase()})}}catch{J.push(_)}$++}G.sort(
(_,Y)=>Y.foto.fecha-_.foto.fecha),l(G),U?x([...J,...C.slice($)]):(x(J),u($))}catch(_){await le("Al leer papeles",_)}r(null)}async function te(){const U=k.elegidas(T),C=U.length>0?U:T,G=await Dialog.prompt({title:"Nombre del álbum",message:"Van "+ee(C.length,"foto","fotos")+". Siguen también en tu galería.",defaultValue:"Papeles y comprobantes",cancelLabel:"Cancelar",confirmLabel:"Armar"});if(!(!G||
!G.trim())){F(!0);try{await Qa([{titulo:G.trim(),fotos:C}],()=>{})}catch(J){await le("Al armar el álbum de papeles",J)}F(!1)}}async function ne(){F(!0);try{const U=await Na(k.elegidas(T),"");U.length>0&&(t(U),k.sacar(U))}catch(U){await le("Al borrar papeles",U)}F(!1)}return<_e navigationTitle="Papeles y comprobantes"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Re volver={a}/>}}safeAreaInset={i&&
!s&&T.length>0?{bottom:{content:<Ra marcas={k}fotos={T}unidad="fotos"ocupada={E}borrarAhora={ne}/>}}:void 0}>
    <K spacing={14}padding={16}>
      {s?<Tt texto={s.bajando?"Bajando y leyendo tus fotos":"Leyendo el texto de tus fotos"}hecho={s.hecho}total={s.total}frenar={()=>{V.current=!1}}/>:i===null?<K spacing={14}>
            <S>Busca fotos con bastante texto, como recibos, facturas o apuntes, para juntarlas en un álbum o borrarlas. El texto se lee en tu iPhone.</S>
            <Ma title="Cuántas mirar"value={o}onChanged={n}pickerStyle="segmented">
              <S tag="200">200</S>
              <S tag="500">500</S>
              <S tag="2000">2.000</S>
            </Ma>
            <S font="footnote"foregroundStyle="secondaryLabel">Empieza por las más nuevas. Es lo más lento de la app.</S>
            <R title="Empezar a leer"systemImage="doc.text.magnifyingglass"buttonStyle="borderedProminent"action={()=>{Ke(()=>W(!1))}}/>
          </K>:<K spacing={14}>
            <S font="subheadline"foregroundStyle="secondaryLabel">
              {ee(T.length,"foto con texto","fotos con texto")+" de "+Z(c)+" que miré ("+X(T.length,c)+")."+(M.length>0?" Quedaron sin leer "+Z(M.length)+" ("+X(M.length,c)+"), quizás porque están solo en iCloud.":"")}
            </S>
            {M.length>0?<K spacing={6}>
                <R title={"Bajar y leer las que faltan ("+Z(M.length)+")"}systemImage="icloud.and.arrow.down"buttonStyle="bordered"disabled={E}action={()=>{Ke(()=>W(!0))}}/>
                <S font="footnote"foregroundStyle="secondaryLabel">Usa internet y puede tardar: conviene con Wi-Fi. Podés frenar cuando quieras.</S>
              </K>:null}
            <Ft title="Buscar una palabra"prompt="Por ejemplo: factura"value={D}onChanged={P}textFieldStyle="roundedBorder"/>
            <De>
              <$t marcas={k}fotos={T}ocupada={E}armar={()=>{te()}}/>
              <Me/>
              <R title="Leer de nuevo"action={()=>{l(null),k.poner([])}}/>
            </De>
            {T.length===0?<St icono="doc.text"titulo="No encontré papeles"texto="Probá con otra palabra o con más fotos."/>:<Va fotos={T}marcas={k}recorrido={()=>_a(T)}/>}
          </K>}
    </K>
  </_e>}function Sr({biblio:e,volver:a,quitar:t}){const[o,n]=B(null),[s,r]=B("300"),[i,l]=B(null),[c,u]=B([]),[M,x]=B(""),[D,P]=B(null),[E,F]=B(0),[k,V]=B(!1),j=Oa(()=>new Set),z=ze(!0);Pe(()=>{let O=!0;return Cn().then(se=>{O&&n(se)}),()=>{O=!1,z.current=!1}},[]);const Q=Qe(()=>e.fotos.filter(O=>!O.captura),[e]),T=Qe(()=>o?Q.filter(O=>o[O.id]):[],[Q,o]),L=Qe(()=>{const O=new Map;for(const se of T)
for(const[re,Ve]of o[se.id])Ve<xn||!Ua[re]||(O.has(re)?O.get(re).push(se):O.set(re,[se]));return[...O].map(([se,re])=>({c:se,fotos:re})).sort((se,re)=>re.fotos.length-se.fotos.length)},[T]),W=Fa(M.trim()).split(/\s+/).filter(O=>O.length>0),te=O=>O.length>3?O.replace(/(es|s)$/,""):O,ne=L.filter(O=>W.every(se=>(" "+Ua[O.c].busca).includes(" "+te(se)))),U=D===null?null:L.find(O=>O.c===D)??null,C=U?U.
fotos:[],G=Math.max(1,Math.ceil(C.length/Be)),J=Math.min(E,G-1);function $(O){P(O),F(0),j.poner([])}async function _(O){z.current=!0;const se=s==="todas"?Q:Q.slice(0,Number(s)),re={...o??{}},{sinVer:Ve,error:Xe}=await Yt({fotos:O?c:se.filter(oa=>!re[oa.id]),lado:416,bajar:O,texto:O?"Bajando y mirando tus fotos":"Mirando qué hay en tus fotos",abrir:An,setPaso:l,sigue:()=>z.current,anotar:(oa,na)=>{
re[oa.id]=na},guardar:()=>Co(re)});Xe&&await le("Al reconocer animales y cosas",Xe),await Co(re),n(re),u(Ve),l(null)}async function Y(){const O=j.elegidas(C),se=O.length>0?O:C,re=await Dialog.prompt({title:"Nombre del álbum",message:"Van "+ee(se.length,"foto","fotos")+". Siguen también en tu galería.",defaultValue:U?Ua[U.c].nombre:"",cancelLabel:"Cancelar",confirmLabel:"Armar"});if(!(!re||!re.trim())){
V(!0);try{await Qa([{titulo:re.trim(),fotos:se}],()=>{})}catch(Ve){await le("Al armar el álbum",Ve)}V(!1)}}async function ae(){V(!0);try{const O=await Na(j.elegidas(C),"");O.length>0&&(t(O),j.sacar(O))}catch(O){await le("Al borrar",O)}V(!1)}if(i||!o)return<_e navigationTitle="Animales y cosas"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Re volver={a}/>}}>
    <K padding={16}>
      {i?<Tt texto={i.texto}hecho={i.hecho}total={i.total}frenar={()=>{z.current=!1}}/>:<Da/>}
    </K>
  </_e>;if(U)return<_e navigationTitle={Ua[U.c].nombre}navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Re volver={()=>$(null)}/>}}safeAreaInset={{bottom:{content:<Ra marcas={j}fotos={C}unidad="fotos"ocupada={k}borrarAhora={ae}/>}}}>
    <K spacing={14}padding={16}>
      <S font="subheadline"foregroundStyle="secondaryLabel">
        {ee(C.length,"foto","fotos")+" de las "+Z(T.length)+" que miré ("+X(C.length,T.length)+"). El reconocedor se puede equivocar: mirá antes de borrar."}
      </S>
      <$t marcas={j}fotos={C}ocupada={k}armar={()=>{Y()}}/>
      <Va key={"tanda"+J}fotos={C.slice(J*Be,(J+1)*Be)}marcas={j}recorrido={()=>_a(C)}/>
      {G>1?<De>
          <R title="Anterior"disabled={J===0}action={()=>F(J-1)}/>
          <Me/>
          <S font="footnote">{"Tanda "+(J+1)+" de "+G}</S>
          <Me/>
          <R title="Siguiente"disabled={J>=G-1}action={()=>F(J+1)}/>
        </De>:null}
    </K>
  </_e>;const Oe=(s==="todas"?Q:Q.slice(0,Number(s))).filter(O=>!o[O.id]).length;return<Ca navigationTitle="Animales y cosas"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Re volver={a}/>}}>
    <Se header={<S>Mirar mis fotos</S>}footer={<S>{"Se mira todo en tu iPhone. La primera vez baja el reconocedor, unos 6 MB. Empieza por las más nuevas y no mira dos veces la misma. No incluye capturas de pantalla."}</S>}>
      <Ma title="Cuántas mirar"value={s}onChanged={r}pickerStyle="segmented">
        <S tag="300">300</S>
        <S tag="1000">1.000</S>
        <S tag="5000">5.000</S>
        <S tag="todas">Todas</S>
      </Ma>
      <S foregroundStyle="secondaryLabel">
        {"Ya miré "+Z(T.length)+" de "+Z(Q.length)+" fotos ("+X(T.length,Q.length)+")."}
      </S>
      <R title={Oe>0?"Mirar "+ee(Oe,"foto","fotos"):"Esas ya están todas miradas"}systemImage="eye"disabled={Oe===0}action={()=>{Ke(()=>_(!1))}}/>
      {c.length>0?<R title={"Bajar de iCloud y mirar las que faltan ("+Z(c.length)+")"}systemImage="icloud.and.arrow.down"action={()=>{Ke(()=>_(!0))}}/>:null}
    </Se>
    {T.length>0?<Se header={<S>Qué encontré</S>}>
        <Ft title="Buscar"prompt="Por ejemplo: perro, torta, celular"value={M}onChanged={x}/>
        {ne.map(O=><Ee key={"cosa"+O.c}icono={O.c===0?"person.2":"photo"}color={O.c===0?"systemBlue":"systemGreen"}titulo={Ua[O.c].nombre}detalle={ee(O.fotos.length,"foto","fotos")+" ("+X(O.fotos.length,T.length)+")"}abrir={()=>$(O.c)}/>)}
        {ne.length===0?<S foregroundStyle="secondaryLabel">{W.length>0?"No encontré eso. Conoce unas 80 cosas, como perro, auto, torta o celular. Para buscar a alguien por su cara, entrá a Personas.":"No encontré personas ni cosas conocidas en las que miré."}</S>:null}
      </Se>:null}
  </Ca>}function Tr(e,a){const t=new Map;for(const o of e)for(const n of a.fotos[o.id]??[]){if(!n[6])continue;const s=a.nombres[n[6]]??null,r=s?"n:"+Fa(s):"g:"+n[6],i=t.get(r);if(!i){t.set(r,{clave:r,nombre:s,grupos:[n[6]],fotos:[o],tapa:{foto:o,cara:n}});continue}i.grupos.includes(n[6])||i.grupos.push(n[6]),i.fotos[i.fotos.length-1]!==o&&i.fotos.push(o),n[2]*n[3]*n[4]>i.tapa.cara[2]*i.tapa.cara[3]*
i.tapa.cara[4]&&(i.tapa={foto:o,cara:n})}return[...t.values()].sort((o,n)=>+!!n.nombre-+!!o.nombre||n.fotos.length-o.fotos.length)}function Mt({foto:e,cara:a,lado:t,grande:o}){const[n,s]=B(null);return Pe(()=>{let r=!0;return s(null),zt(async()=>{if(!r)return;const i={red:!0,segundos:20},l=o?Math.round(Math.min(1600,Math.max(800,3e5/Math.max(1,a[2])))):800,c=await Ne(e,l,{...i,modo:"highQualityFor\
mat"})??await Ne(e,800,{modo:"fastFormat",red:!1,segundos:5});if(!r||!c)return;const u=c.width,M=c.height,x=Math.max(a[2]*u,a[3]*M)/1e3*.7,D=(a[0]+a[2]/2)*u/1e3,P=(a[1]+a[3]/2)*M/1e3;let E=null;try{E=c.croppedTo({x:D-x,y:P-x,width:x*2,height:x*2})}catch{}s(E??c)}),()=>{r=!1}},[e.id,a[0],a[1]]),<Sa frame={{width:t,height:t}}background="secondarySystemGroupedBackground"clipShape={o?"rect":"circle"}>
    {n?<Fe image={n}resizable={!0}scaleToFill={!0}frame={{width:t,height:t}}clipped={!0}/>:<Fe systemName="person"foregroundStyle="tertiaryLabel"/>}
  </Sa>}function Mr({marcas:e,fotos:a,nombre:t,ocupada:o,sacar:n}){const s=ta(e,()=>a.some(r=>e.ids.has(r.id)));return<R title={t?"No es "+t:"No es la misma persona"}systemImage="person.crop.circle.badge.xmark"disabled={!s||o}action={n}/>}function Pr({biblio:e,volver:a,quitar:t}){const[o,n]=B(null),[s,r]=B("300"),[i,l]=B(null),[c,u]=B([]),[M,x]=B(""),[D,P]=B(null),[E,F]=B(!1),[k,V]=B(0),[j,z]=B(!1),
Q=Oa(()=>new Set),T=ze(!0);Pe(()=>{let I=!0;return jn().then(ce=>{I&&n(ce)}),()=>{I=!1,T.current=!1}},[]);const L=Qe(()=>e.fotos.filter(I=>!I.captura),[e]),W=Qe(()=>o?L.filter(I=>o.fotos[I.id]):[],[L,o]),te=Qe(()=>o?Tr(W,o):[],[W,o]),ne=Qe(()=>W.some(I=>o.fotos[I.id].some(ce=>!ce[6])),[W]),U=Fa(M.trim()),C=te.filter(I=>!I.nombre&&I.fotos.length===1),G=te.filter(I=>U?!!I.nombre&&Fa(I.nombre).includes(
U):E||I.nombre||I.fotos.length>1),J=Math.max(1,Math.ceil(G.length/Be)),$=D===null?null:te.find(I=>I.grupos.includes(D))??null,_=$?$.fotos:[],Y=$?Math.max(1,Math.ceil(_.length/Be)):J,ae=Math.min(k,Y-1);function Le(I){P(I),V(0),Q.poner([])}const Oe=()=>({fotos:Object.fromEntries(Object.entries(o.fotos).map(([I,ce])=>[I,ce.map(ue=>[...ue])])),nombres:{...o.nombres}});async function O(I){try{await jo(
I)}catch(ce){await le("Al guardar los nombres y las caras",ce)}n(I)}async function se(I){T.current=!0;const ce=s==="todas"?L:L.slice(0,Number(s)),ue=Oe(),{sinVer:Ae,error:ke}=await Yt({fotos:I?c:ce.filter(Te=>!ue.fotos[Te.id]),lado:800,bajar:I,texto:I?"Bajando y buscando caras":"Buscando caras en tus fotos",abrir:Fn,setPaso:l,sigue:()=>T.current,anotar:(Te,A)=>{ue.fotos[Te.id]=A},guardar:()=>jo(ue),
alFinal:async Te=>{const A=Object.values(ue.fotos).flat();A.some(N=>!N[6])&&(l({texto:"Juntando las caras que se parecen",hecho:A.length,total:A.length}),await Pa(),await Te.agrupar(A))}});ke&&await le("Al buscar caras",ke),await O(ue),u(Ae),l(null)}async function re(I){const ue=(await Dialog.prompt({title:I.nombre?"Cambiar el nombre":"¿Quién es?",message:"El nombre queda guardado solo en tu iPh\
one.",defaultValue:I.nombre??"",cancelLabel:"Cancelar",confirmLabel:"Guardar"})??"").trim().replace(/\s+/g," ");if(!ue)return;const Ae=te.find(Te=>Te!==I&&Te.nombre&&Fa(Te.nombre)===Fa(ue));if(Ae&&!await Dialog.confirm({title:"Ya tenés a "+Ae.nombre,message:"¿Es la misma persona? Si es así, junto las fotos de las dos.",cancelLabel:"No, es otra",confirmLabel:"Sí, juntarlas"}))return;const ke=Oe();
for(const Te of I.grupos)ke.nombres[Te]=Ae?Ae.nombre:ue;V(0),await O(ke)}async function Ve(I){const ce=Oe(),ue=Q.elegidas(_);let Ae=Object.values(ce.fotos).flat().reduce((ke,Te)=>Math.max(ke,Te[6]),0);for(const ke of Object.keys(ce.nombres))Ae=Math.max(Ae,Number(ke));for(const ke of ue)for(const Te of ce.fotos[ke.id])I.grupos.includes(Te[6])&&(Te[6]=++Ae);Q.poner([]),ue.length===_.length&&Le(null),
await O(ce)}async function Xe(I){const ce=Q.elegidas(_),ue=ce.length>0?ce:_,Ae=await Dialog.prompt({title:"Nombre del álbum",message:"Van "+ee(ue.length,"foto","fotos")+". Siguen también en tu galería.",defaultValue:I.nombre??"",cancelLabel:"Cancelar",confirmLabel:"Armar"});if(!(!Ae||!Ae.trim())){z(!0);try{await Qa([{titulo:Ae.trim(),fotos:ue}],()=>{})}catch(ke){await le("Al armar el álbum",ke)}
z(!1)}}async function oa(){z(!0);try{const I=await Na(Q.elegidas(_),"");I.length>0&&(t(I),Q.sacar(I))}catch(I){await le("Al borrar",I)}z(!1)}async function na(){await Dialog.confirm({title:"¿Olvidar todas las caras?",message:"Borra los nombres y las medidas de las caras que guardó la app. Tus fotos no se tocan.",cancelLabel:"Cancelar",confirmLabel:"Olvidar"})&&(u([]),await O({fotos:{},nombres:{}}))}
const Ta=Y>1?<De>
      <R title="Anterior"buttonStyle="borderless"disabled={ae===0}action={()=>V(ae-1)}/>
      <Me/>
      <S font="footnote">{"Tanda "+(ae+1)+" de "+Y}</S>
      <Me/>
      <R title="Siguiente"buttonStyle="borderless"disabled={ae>=Y-1}action={()=>V(ae+1)}/>
    </De>:null;if(i||!o)return<_e navigationTitle="Personas"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Re volver={a}/>}}>
    <K padding={16}>
      {i?<Tt texto={i.texto}hecho={i.hecho}total={i.total}frenar={()=>{T.current=!1}}/>:<Da/>}
    </K>
  </_e>;if($)return<_e navigationTitle={$.nombre??"¿Quién es?"}navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Re volver={()=>Le(null)}/>}}safeAreaInset={{bottom:{content:<Ra marcas={Q}fotos={_}unidad="fotos"ocupada={j}borrarAhora={oa}/>}}}>
    <K spacing={14}padding={16}>
      <Mt foto={$.tapa.foto}cara={$.tapa.cara}lado={96}/>
      <R title={$.nombre?"Cambiar el nombre":"Ponerle nombre"}systemImage="pencil"buttonStyle="borderedProminent"disabled={j}action={()=>{re($)}}/>
      <S font="subheadline"foregroundStyle="secondaryLabel">
        {ee(_.length,"foto","fotos")+" de las "+Z(W.length)+" que miré ("+X(_.length,W.length)+"). Puede confundir caras: si una no es, elegila y sacala de acá."}
      </S>
      <Mr marcas={Q}fotos={_}nombre={$.nombre}ocupada={j}sacar={()=>{Ve($)}}/>
      <$t marcas={Q}fotos={_}ocupada={j}armar={()=>{Xe($)}}/>
      <Va key={"tanda"+ae}fotos={_.slice(ae*Be,(ae+1)*Be)}marcas={Q}recorrido={()=>_a(_)}/>
      {Ta}
    </K>
  </_e>;const aa=(s==="todas"?L:L.slice(0,Number(s))).filter(I=>!o.fotos[I.id]).length,ka=Kt();return<_e navigationTitle="Personas"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Re volver={a}/>}}>
    <K spacing={14}padding={16}>
      {te.length>0?<Ft title="Buscar"prompt="Buscar por nombre"value={M}onChanged={I=>{x(I),V(0)}}textFieldStyle="roundedBorder"/>:null}
      {G.length>0?<At columns={Array.from({length:Ka},()=>({size:ka,spacing:4}))}spacing={14}>
          {G.slice(ae*Be,(ae+1)*Be).map(I=><R key={I.clave}buttonStyle="plain"action={()=>Le(I.grupos[0])}>
            <K spacing={4}contentShape="rect">
              <Mt foto={I.tapa.foto}cara={I.tapa.cara}lado={ka-16}/>
              <S font="subheadline"lineLimit={1}>{I.nombre??"¿Quién es?"}</S>
              <S font="caption"foregroundStyle="secondaryLabel">{ee(I.fotos.length,"foto","fotos")+" ("+X(I.fotos.length,W.length)+")"}</S>
            </K>
          </R>)}
        </At>:te.length>0?<S foregroundStyle="secondaryLabel">{U?"No hay nadie con ese nombre. Tocá una cara y ponéselo.":"Nadie sale en más de una foto de las que miré."}</S>:W.length>0&&!ne?<S foregroundStyle="secondaryLabel">No encontré caras en las que miré.</S>:null}
      {Ta}
      {!U&&C.length>0?<R title={E?"Ocultar a quienes salen una sola vez":"Ver también a quienes salen una sola vez ("+Z(C.length)+")"}action={()=>{F(!E),V(0)}}/>:null}
      <S font="headline">Buscar caras en mis fotos</S>
      <Ma title="Cuántas mirar"value={s}onChanged={r}pickerStyle="segmented">
        <S tag="300">300</S>
        <S tag="1000">1.000</S>
        <S tag="5000">5.000</S>
        <S tag="todas">Todas</S>
      </Ma>
      <S font="subheadline"foregroundStyle="secondaryLabel">
        {"Ya miré "+Z(W.length)+" de "+Z(L.length)+" fotos ("+X(W.length,L.length)+")."}
      </S>
      <R title={aa>0?"Buscar en "+ee(aa,"foto","fotos"):ne?"Terminar de juntar las caras":"Esas ya están todas miradas"}systemImage="person.crop.circle.badge.questionmark"buttonStyle="borderedProminent"disabled={aa===0&&!ne}action={()=>{Ke(()=>se(!1))}}/>
      {c.length>0?<R title={"Bajar de iCloud y mirar las que faltan ("+Z(c.length)+")"}systemImage="icloud.and.arrow.down"action={()=>{Ke(()=>se(!0))}}/>:null}
      <S font="footnote"foregroundStyle="secondaryLabel">El iPhone no comparte con otras apps los nombres que ya les pusiste a las personas en Fotos, así que acá se ponen de nuevo. Se mira todo en tu iPhone. La primera vez baja el reconocedor de caras, unos 14 MB. Si una persona aparece dos veces, poneles el mismo nombre y se juntan.</S>
      {te.length>0?<R title="Olvidar todas las caras"role="destructive"action={()=>{na()}}/>:null}
    </K>
  </_e>}const Ar=40;function Fr({volver:e}){const[a,t]=B($e),[o,n]=B(!1);async function s(P,E){n(!0);try{await E()}catch(F){await le(P,F)}n(!1)}async function r(){const P=await Ut(),E=await yn(P);return E!==P&&await ot(E),t(E),E}Pe(()=>{s("Al leer la lista de lo que borraste",async()=>{await r()})},[]);const i=()=>s("Al guardar la lista",async()=>{const P=await r();if(P.fotos.length===0)return;const E=Date.
now(),F=nt(E),k="Borradas del iPhone "+F.dia+" "+F.hora.slice(0,5).replace(":",".")+".csv";if((await DocumentPicker.exportFiles({files:[{data:Data.fromRawString(xo(P.fotos)),name:k}]})).length===0)return;const j={guardada:E,fotos:P.fotos};await ot(j),t(j)}),l=()=>s("Al copiar la lista",async()=>{const P=await r();P.fotos.length!==0&&(await Pasteboard.setString(xo(P.fotos)),await Dialog.alert({title:"\
Lista copiada",message:"Ya la podés pegar en un chat o en una nota.",buttonLabel:"Entendido"}))}),c=()=>s("Al vaciar la lista",async()=>{if(!await Dialog.confirm({title:"¿Vaciar la lista?",message:"Se borra la lista, no las fotos. Si no la guardaste, no se puede recuperar.",cancelLabel:"Cancelar",confirmLabel:"Vaciar"}))return;const E={guardada:0,fotos:[]};await ot(E),t(E)}),u=a?a.fotos:[],M=a?u.
filter(P=>P.borrada>a.guardada).length:0,x=u.slice(-Ar).reverse(),D={foto:"Foto",live:"Live Photo",captura:"Captura",video:"Video"};return<Ca navigationTitle="Lo que borraste"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Re volver={e}/>}}>
    <Se footer={<S>Si tus fotos también están en Google Fotos, lo que borrás del iPhone queda ahí. Con esta lista se pueden buscar. Tiene fecha, hora, tamaño y peso, no las fotos.</S>}>
      <K alignment="leading"spacing={4}>
        <S font="title2">{a?ee(u.length,"anotada","anotadas"):"Leyendo…"}</S>
        <S font="subheadline"foregroundStyle="secondaryLabel">
          {u.length===0?"Se anotan solas cuando borrás desde esta app.":Z(M)+" sin guardar todavía ("+X(M,u.length)+")"}
        </S>
      </K>
    </Se>
    {u.length>0?<Se footer={<S>Se abre la pantalla de Archivos: elegí Google Drive y tocá Guardar. Si no ves Drive, abrí una vez la app de Drive y volvé. Va siempre la lista completa, sin las que recuperaste.</S>}>
        <R title="Guardar la lista en Drive"systemImage="square.and.arrow.up"disabled={o}action={()=>{i()}}/>
        <R title="Copiar la lista"systemImage="doc.on.doc"disabled={o}action={()=>{l()}}/>
      </Se>:null}
    {u.length>0?<Se header={<S>{u.length>x.length?"Las últimas "+x.length+" de "+Z(u.length)+" ("+X(x.length,u.length)+")":"Todas"}</S>}>
        {x.map(P=>{const E=nt(P.fecha);return<K key={P.id}alignment="leading"spacing={2}>
            <S>{P.fecha?Ba(P.fecha)+" a las "+E.hora:"Sin fecha"}</S>
            <S font="footnote"foregroundStyle="secondaryLabel">
              {D[P.tipo]+(P.nombre?" "+P.nombre:"")+", "+P.ancho+"×"+P.alto+", "+(P.exacto?"":"≈")+Lt(P.megas)}
            </S>
          </K>})}
      </Se>:null}
    {u.length>0?<Se><R title="Vaciar la lista"role="destructive"disabled={o}action={()=>{c()}}/></Se>:null}
  </Ca>}function Lr({volver:e}){return<Ca navigationTitle="Tus fotos y los permisos"navigationBarTitleDisplayMode="inline"toolbar={{topBarLeading:<Re volver={e}/>}}>
    <Se header={<S>Qué permiso pide</S>}>
      <S>Acceso a todas tus fotos. Lo necesita para mostrarlas, compararlas, armar álbumes y borrar las que elijas.</S>
      <S>El permiso queda a nombre de Scripting, la app donde corre esta. Lo cambiás en Configuración, Privacidad y seguridad, Fotos, Scripting.</S>
    </Se>
    <Se header={<S>Qué hace con ellas</S>}>
      <S>Las mira en el teléfono. Este código no manda fotos a ningún lado ni guarda copias.</S>
      <S>Si una foto está solo en iCloud, el iPhone la baja para mostrártela.</S>
      <S>"Personas" y "Animales y cosas" usan reconocedores de otros autores que se bajan de GitHub. Corren en el teléfono, en una página sin acceso a internet. Guardan en el teléfono una lista de qué vieron en cada foto.</S>
      <S>Para elegir la mejor toma, "Parecidas" y "Paisajes" usan los mismos reconocedores y guardan en el teléfono qué encontraron en cada foto.</S>
      <S>"Personas" también guarda en el teléfono las medidas de cada cara y los nombres que escribas. No salen de ahí, y los borrás desde esa misma pantalla.</S>
      <S>Solo si tocás "Buscar los nombres" en Álbumes por lugar, se le pregunta a Apple cómo se llama cada zona.</S>
    </Se>
    <Se header={<S>Versiones nuevas</S>}>
      <S>Al abrir, la app pregunta en GitHub si hay una versión nueva. No manda nada tuyo. Solo la instala si leés los cambios y aceptás.</S>
    </Se>
    <Se header={<S>Cómo borra</S>}>
      <S>Elegís, confirmás en la app y después te pregunta el iPhone. Lo borrado queda unos 30 días en Fotos, en "Eliminado".</S>
      <S>La app anota en el teléfono qué borraste: fecha, hora, tamaño, peso y, si se puede, el nombre del archivo. Esa lista sale de ahí solo si la guardás o la copiás, y la vaciás desde "Lo que borraste".</S>
    </Se>
  </Ca>}function Ee({icono:e,color:a,titulo:t,detalle:o,abrir:n}){return<R action={n}buttonStyle="plain">
    <De spacing={14}contentShape="rect"padding={{vertical:4}}>
      <Fe systemName={e}font="title2"foregroundStyle={a}frame={{width:34}}/>
      <K alignment="leading"spacing={2}>
        <S font="headline">{t}</S>
        <S font="footnote"foregroundStyle="secondaryLabel">{o}</S>
      </K>
      <Me/>
      <Fe systemName="chevron.right"foregroundStyle="tertiaryLabel"/>
    </De>
  </R>}function Cr({sistema:e}){const a=Za.useDismiss(),[t,o]=B("inicio"),[n,s]=B(null),[r,i]=B(null),[l,c]=B("bienvenida"),[u,M]=B(!1);async function x(){c("leyendo");try{if(typeof Photos.fetchAssets!="function"){await Dialog.alert({title:"Falta actualizar",message:"Actualizá la app Scripting desde el App Store y volvé a abrir esto.",buttonLabel:"Entendido"}),c("bienvenida");return}const z=await tn();
await sn();try{await Ut()}catch(T){console.error("borradas",T)}const Q=Photos.authorizationStatus("readWrite");if(Q==="denied"||Q==="restricted"){c("sinPermiso");return}M(Q==="limited"),s(z),c("listo"),Storage.set("yaEmpezo",!0)}catch(z){const Q=Photos.authorizationStatus("readWrite");if(Q==="denied"||Q==="restricted"){c("sinPermiso");return}c("bienvenida"),on(z)?c("sinPermiso"):await le("Al leer \
la galería",z)}}Pe(()=>{e.listo(),Storage.get("yaEmpezo")&&x()},[]);function D(z){const Q=new Set(z),T=L=>!Q.has(L.id);s(L=>L&&{fotos:L.fotos.filter(T),videos:L.videos.filter(T)}),i(L=>{if(!L)return L;const W=te=>te.map(ne=>({...ne,fotos:ne.fotos.filter(T)})).filter(ne=>ne.fotos.length>1);return{...L,repetidas:W(L.repetidas),parecidas:W(L.parecidas),mismas:W(L.mismas),lista:L.lista.filter(T)}})}const P=()=>o(
"inicio"),E=<R title="Cerrar"action={()=>a()}/>;if(t==="privacidad")return<Ge><Lr volver={P}/></Ge>;if(t==="borradas")return<Ge><Fr volver={P}/></Ge>;if(!n||l!=="listo")return<Ge>
      <K spacing={18}padding={24}navigationTitle="Ordenar mi galería"navigationBarTitleDisplayMode="inline"toolbar={{cancellationAction:E}}frame={{maxWidth:"infinity",maxHeight:"infinity"}}>
        <Fe systemName="photo.on.rectangle.angled"font="largeTitle"foregroundStyle="systemBlue"/>
        {l==="leyendo"?<K spacing={12}>
            <Da/>
            <S>Leyendo tu galería…</S>
          </K>:l==="sinPermiso"?<K spacing={12}>
              <S font="headline">Falta el permiso para ver tus fotos</S>
              <S multilineTextAlignment="center">{"Dáselo en "+Bt+". Después volvé y tocá Reintentar."}</S>
              <R title="Reintentar"buttonStyle="borderedProminent"action={()=>{x()}}/>
            </K>:<K spacing={12}>
              <S font="title2">Ordená tus fotos sin subirlas a ningún lado</S>
              <S multilineTextAlignment="center">El iPhone te va a pedir permiso para ver tus fotos. Elegí el acceso completo: la app las mira en tu teléfono y no borra nada sin que lo confirmes.</S>
              <R title="Empezar"buttonStyle="borderedProminent"action={()=>{x()}}/>
              <R title="Qué hace con mis fotos"action={()=>o("privacidad")}/>
            </K>}
      </K>
    </Ge>;const F={biblio:n,volver:P,quitar:D};if(t==="capturas")return<Ge><Hn{...F}/></Ge>;if(t==="videos")return<Ge><Jn{...F}/></Ge>;if(t==="fechas")return<Ge><Kn{...F}/></Ge>;if(t==="lugares")return<Ge><$n{...F}/></Ge>;if(t==="personas")return<Ge><Pr{...F}/></Ge>;if(t==="cosas")return<Ge><Sr{...F}/></Ge>;if(t==="papeles")return<Ge><Xn{...F}/></Ge>;if(t==="repetidas"||t==="parecidas"||t==="paisa\
jes")return<Ge>
      <Yn key={t}{...F}limitado={u}tipo={t==="repetidas"?"repetidas":"parecidas"}soloPaisajes={t==="paisajes"}analisis={r}setAnalisis={i}/>
    </Ge>;const k=n.fotos.length+n.videos.length,V=n.fotos.filter(z=>z.captura).length,j=z=>z.reduce((Q,T)=>Q+T.fotos.length,0);return<Ge>
    <Ca navigationTitle="Ordenar mi galería"toolbar={{cancellationAction:E,topBarTrailing:<R title="Actualizar"systemImage="arrow.clockwise"action={()=>{i(null),x()}}/>}}>
      <Se footer={u?<S>{"La app ve solo las fotos que elegiste al dar el permiso, y compara solo esas. Para que vea todas: "+Bt+". Después cerrá y volvé a abrir esta app."}</S>:void 0}>
        <K alignment="leading"spacing={4}>
          <S font="title2">{Z(k)+" en tu galería"}</S>
          <S font="subheadline"foregroundStyle="secondaryLabel">
            {ee(n.fotos.length,"foto","fotos")+" ("+X(n.fotos.length,k)+") y "+ee(n.videos.length,"video","videos")+" ("+X(n.videos.length,k)+")"}
          </S>
        </K>
      </Se>
      <Se header={<S>Hacer lugar</S>}>
        <Ee icono="camera.viewfinder"color="systemOrange"titulo="Capturas viejas"detalle={ee(V,"captura","capturas")+" en total ("+X(V,n.fotos.length)+" de tus fotos)"}abrir={()=>o("capturas")}/>
        <Ee icono="square.on.square"color="systemRed"titulo="Repetidas"detalle={r?ee(j(r.repetidas),"foto","fotos")+" en grupos ("+X(j(r.repetidas),r.miradas)+" de las que miré)":"El mismo archivo, guardado más de una vez"}abrir={()=>o("repetidas")}/>
        <Ee icono="square.stack.3d.down.right"color="systemPurple"titulo="Parecidas"detalle={r?ee(j(r.parecidas),"foto","fotos")+" en grupos ("+X(j(r.parecidas),r.miradas)+" de las que miré)":"Elegí la mejor de varias tomas"}abrir={()=>o("parecidas")}/>
        <Ee icono="mountain.2"color="systemGreen"titulo="Paisajes"detalle="Tomas casi iguales y sin gente: dejá una"abrir={()=>o("paisajes")}/>
        <Ee icono="video"color="systemBlue"titulo="Videos pesados"detalle={ee(n.videos.length,"video","videos")+", primero los que más ocupan"}abrir={()=>o("videos")}/>
      </Se>
      <Se>
        <Ee icono="list.bullet.rectangle"color="secondaryLabel"titulo="Lo que borraste"detalle={$e&&$e.fotos.length>0?ee($e.fotos.length,"anotada","anotadas")+", para buscarlas en Google Fotos":"Una lista para buscarlas después en Google Fotos"}abrir={()=>o("borradas")}/>
      </Se>
      <Se header={<S>Armar álbumes</S>}>
        <Ee icono="calendar"color="systemGreen"titulo="Por fecha"detalle="Un álbum por mes o por año"abrir={()=>o("fechas")}/>
        <Ee icono="mappin.and.ellipse"color="systemRed"titulo="Por lugar"detalle="Viajes y lugares donde sacaste fotos"abrir={()=>o("lugares")}/>
        <Ee icono="person.2"color="systemBlue"titulo="Personas"detalle="Tocá una cara, ponele nombre y mirá sus fotos"abrir={()=>o("personas")}/>
        <Ee icono="pawprint"color="systemOrange"titulo="Animales y cosas"detalle="Fotos con perros, autos, comida y más"abrir={()=>o("cosas")}/>
        <Ee icono="doc.text"color="systemIndigo"titulo="Papeles y comprobantes"detalle="Fotos con texto, buscables por palabra"abrir={()=>o("papeles")}/>
      </Se>
      <Se>
        <Ee icono="lock"color="secondaryLabel"titulo="Tus fotos y los permisos"detalle="Qué ve la app y cómo borra"abrir={()=>o("privacidad")}/>
        <Ee icono="arrow.down.circle"color="secondaryLabel"titulo="Buscar versión nueva"detalle={"Tenés la "+Vo+". Te muestra los cambios antes de instalar"}abrir={()=>{e.buscar()}}/>
        {e.anterior?<Ee icono="arrow.uturn.backward"color="secondaryLabel"titulo={"Volver a la "+e.anterior}detalle="Si la nueva te da problemas"abrir={()=>{e.volver()}}/>:null}
      </Se>
    </Ca>
  </Ge>}const Pt={archivo:"https://raw.githubusercontent.com/danieliud/ordenar-galeria/main/arranque/2.tsx",sha256:"6658df4c3fe9a36e658a51497399c2cb9ec30403da6a8e26de12835c3357fad9"};async function jr(){try{const e=r=>Crypto.sha256(Data.fromRawString(r)).toHexString().toLowerCase(),a=Ya.directory+"/index.tsx",t=await FileManager.readAsString(a);if(e(t)===Pt.sha256||!t.includes("ORDENAR MI GALERÍA \
· arranque"))return;const o="prueba_arranque";await FileManager.writeAsString(Ya.directory+"/"+o+".tsx",`export const anda = true
`);try{await import("./"+o)}catch(r){console.error("arranque",r)}await FileManager.remove(Ya.directory+"/"+o+".tsx");const n=await fetch(Pt.archivo,{timeout:30});if(!n.ok)return;const s=await n.text();if(e(s)!==Pt.sha256)return;try{if(await FileManager.writeAsString(a,s),e(await FileManager.readAsString(a))!==Pt.sha256)throw new Error("no se guardó bien")}catch(r){throw await FileManager.writeAsString(
a,t),r}}catch(e){console.error("arranque",e)}}async function Br(e){try{Xt.scenePhase.addListener(co)}catch{}jr();try{await Za.present({element:<Cr sistema={e}/>,modalPresentationStyle:"fullScreen"})}finally{try{Xt.scenePhase.removeListener(co)}catch{}try{Device.setWakeLockEnabled(!1)}catch{}}}
export { Vo as VERSION, Br as abrir }
