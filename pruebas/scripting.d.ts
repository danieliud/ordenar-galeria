// Tipos escritos a mano a partir de la documentación oficial (diciembre 2026)
declare type PHAssetMediaSubtype = "photoPanorama"|"photoHDR"|"photoScreenshot"|"photoLive"|"photoDepthEffect"|"videoStreamed"|"videoHighFrameRate"|"videoTimelapse"
declare class Data { size:number; toUint8Array(): Uint8Array | null; toHexString():string; toBase64String():string; toRawString(e?:string):string|null; static fromRawString(s:string,e?:string):Data|null }
declare namespace Crypto { function sha256(d:Data):Data }
declare namespace FileManager { const documentsDirectory:string; function createDirectory(p:string,r?:boolean):Promise<void>; function readAsData(p:string):Promise<Data>; function writeAsData(p:string,d:Data):Promise<void>; function remove(p:string):Promise<void>; function readDirectory(p:string,r?:boolean):Promise<string[]>; function exists(p:string):Promise<boolean>; function readAsString(p:string,e?:string):Promise<string>; function writeAsString(p:string,c:string,e?:string):Promise<void> }
declare function fetch(u:string,o?:{timeout?:number}):Promise<{ok:boolean;status:number;json():Promise<any>;data():Promise<Data>;text():Promise<string>}>
declare class UIImage { width:number; height:number; getPixelData(): {data:Data;width:number;height:number}|null; croppedTo(r:{x:number;y:number;width:number;height:number}):UIImage|null }
declare interface LivePhoto { getAssetResources():Promise<{data:Data;assetLocalIdentifier:string;originalFilename:string;pixelHeight:number;pixelWidth:number}[]> }
declare namespace DocumentPicker { function exportFiles(o:{initialDirectory?:string;files:{data:Data;name:string}[]}):Promise<string[]> }
declare namespace Pasteboard { function setString(s:string|null):Promise<void> }
declare interface PHAsset { localIdentifier:string; mediaType:"image"|"video"|"audio"|"unknown"; mediaSubtypes:PHAssetMediaSubtype[]; pixelWidth:number; pixelHeight:number; creationDate:number|null; modificationDate:number|null; duration:number; isFavorite:boolean; isHidden:boolean; location:{latitude:number;longitude:number}|null; sourceType:"userLibrary"|"cloudShared"|"itunesSynced"|"unknown";
 requestImage(o?:{targetWidth?:number;targetHeight?:number;contentMode?:"aspectFit"|"aspectFill";deliveryMode?:"opportunistic"|"highQualityFormat"|"fastFormat";version?:"current"|"original"|"unadjusted";allowNetworkAccess?:boolean}):Promise<UIImage|null>; requestImageData(o?:{version?:"current"|"original"|"unadjusted";allowNetworkAccess?:boolean}):Promise<{data:Data;orientation:number}|null>; requestLivePhoto(o?:{targetWidth?:number;targetHeight?:number;allowNetworkAccess?:boolean}):Promise<LivePhoto|null>; requestVideoURL(o?:{version?:"current"|"original"|"unadjusted";allowNetworkAccess?:boolean}):Promise<string|null> }
declare namespace QuickLook { function previewImage(i:UIImage,fullscreen?:boolean):Promise<void>; function previewURLs(u:string[],fullscreen?:boolean):Promise<void> }
declare type PHFetchOptions = {mediaType?:"image"|"video"|"audio";mediaSubtypes?:PHAssetMediaSubtype[];favoritesOnly?:boolean;includeHidden?:boolean;includeAllBurstAssets?:boolean;sortBy?:"creationDate"|"modificationDate";ascending?:boolean;limit?:number;createdAfter?:number;createdBefore?:number}
declare interface PHAssetCollection { localIdentifier:string; title:string|null; fetchAssets(o?:PHFetchOptions):Promise<PHAsset[]>; addAssets(a:PHAsset[]):Promise<boolean> }
declare namespace Photos {
 function authorizationStatus(l?:"addOnly"|"readWrite"):"notDetermined"|"restricted"|"denied"|"authorized"|"limited"
 function fetchAssets(o?:PHFetchOptions):Promise<PHAsset[]>; function fetchAssets(ids:string[]):Promise<PHAsset[]>
 function fetchAlbums(o?:{type?:"album"|"smartAlbum"}):Promise<PHAssetCollection[]>
 function createAlbum(t:string):Promise<PHAssetCollection|null>
 function deleteAssets(a:PHAsset[]):Promise<boolean> }
declare namespace Dialog {
 function alert(o:{message:string;title?:string;buttonLabel?:string}):Promise<void>
 function confirm(o:{message:string;title?:string;cancelLabel?:string;confirmLabel?:string}):Promise<boolean>
 function prompt(o:{title:string;message?:string;defaultValue?:string;placeholder?:string;cancelLabel?:string;confirmLabel?:string}):Promise<string|null> }
declare namespace Storage { function set<T>(k:string,v:T):boolean; function get<T>(k:string):T|null; function remove(k:string):void }
declare namespace BackgroundKeeper { function keepAlive():Promise<boolean>; function stopKeepAlive():Promise<void> }
declare namespace Device { function setWakeLockEnabled(e:boolean):void; const screen:{width:number;height:number;scale:number} }
declare namespace Location { function reverseGeocode(o:{latitude:number;longitude:number;locale?:string}):Promise<{name?:string;locality?:string;administrativeArea?:string}[]|null> }
declare namespace Vision { function recognizeText(i:UIImage,o?:{recognitionLevel?:"accurate"|"fast";recognitionLanguages?:string[];usesLanguageCorrection?:boolean}):Promise<{text:string;candidates:any[]}> }
declare const console:{log(...a:any[]):void;error(...a:any[]):void}
declare function setTimeout(f:()=>void,ms:number):number
declare function clearTimeout(id: number): void
declare class WebViewController { constructor(o?:{ephemeral?:boolean}); setSettings(s:{inactiveSchedulingPolicy?:"suspend"|"throttle"|"none"}):Promise<void>; loadHTML(h:string,b?:string):Promise<boolean>; evaluateJavaScript<T=any>(s:string):Promise<T>; dispose():void }
declare namespace JSX { interface Element { __node:true } interface ElementChildrenAttribute { children:{} } interface IntrinsicAttributes { key?:string|number } interface IntrinsicElements {} }
declare module "scripting" {
 const AppEvents:{scenePhase:{addListener(f:(p:"active"|"inactive"|"background")=>void):void;removeListener(f:(p:"active"|"inactive"|"background")=>void):void}}
 type N = JSX.Element|null|undefined; type C = N|(N|N[])[]
 type Al="top"|"center"|"bottom"|"leading"|"trailing"|"topLeading"|"topTrailing"|"bottomLeading"|"bottomTrailing"
 type Color="systemOrange"|"systemRed"|"systemPurple"|"systemBlue"|"systemGreen"|"systemIndigo"|"secondaryLabel"|"tertiaryLabel"|"label"|"white"|"systemBackground"|"secondarySystemGroupedBackground"
 type Medida={width:number;height:number}; type Arrastre={time:number;translation:Medida;velocity:Medida;predictedEndTranslation:Medida}
 interface Gesto<T>{onChanged(f:(v:T)=>void):Gesto<T>;onEnded(f:(v:T)=>void):Gesto<T>} const MagnifyGesture:(min?:number|null)=>Gesto<{magnification:number;velocity:number}>
 interface V { frame?:{width?:number;height?:number;alignment?:Al}|{alignment?:Al;minWidth?:number;minHeight?:number;maxWidth?:number|"infinity";maxHeight?:number|"infinity"}
  padding?:true|number|{horizontal?:number|true;vertical?:number|true;top?:number|true;bottom?:number|true;leading?:number|true;trailing?:number|true}
  background?:Color|`rgba(${string})`; clipShape?:"circle"|"rect"|"capsule"; tint?:Color; foregroundStyle?:Color; opacity?:number; clipped?:boolean; contentShape?:"rect"|"circle"|"capsule"; onTapGesture?:(()=>void)|{count:number;perform:()=>void}; onDragGesture?:{minDistance?:number;coordinateSpace?:"local"|"global";onChanged?:(d:Arrastre)=>void;onEnded?:(d:Arrastre)=>void}; simultaneousGesture?:Gesto<any>; offset?:{x:number;y:number}; scaleEffect?:number|{x:number;y:number}; allowsHitTesting?:boolean
  onAppear?:()=>void; onDisappear?:()=>void; disabled?:boolean; tag?:string|number
  font?:"largeTitle"|"title"|"title2"|"title3"|"headline"|"subheadline"|"body"|"callout"|"footnote"|"caption"|"caption2"|number
  multilineTextAlignment?:"center"|"leading"|"trailing"; lineLimit?:number
  buttonStyle?:"automatic"|"bordered"|"borderedProminent"|"borderless"|"plain"; pickerStyle?:"segmented"|"menu"|"inline"; textFieldStyle?:"roundedBorder"|"plain"|"automatic"; progressViewStyle?:"linear"|"circular"|"automatic"
  scaleToFit?:boolean; scaleToFill?:boolean
  navigationTitle?:string; navigationBarTitleDisplayMode?:"inline"|"large"|"automatic"
  toolbar?:{cancellationAction?:N|N[];confirmationAction?:N|N[];topBarLeading?:N|N[];topBarTrailing?:N|N[];bottomBar?:N|N[]}
  sheet?:{isPresented:boolean;onChanged:(v:boolean)=>void;content:JSX.Element}; safeAreaInset?:{bottom?:{alignment?:"leading"|"center"|"trailing";spacing?:number;content:JSX.Element};top?:{content:JSX.Element}} }
 type F<P>=(p:P&V&{key?:string|number})=>JSX.Element
 const VStack:F<{spacing?:number;alignment?:"leading"|"center"|"trailing";children?:C}>; const HStack:F<{spacing?:number;alignment?:"top"|"center"|"bottom";children?:C}>
 const ZStack:F<{alignment?:Al;children?:C}>; const Spacer:F<{}>; const List:F<{children?:C}>; const ScrollView:F<{axes?:"vertical"|"horizontal";children?:C}>
 const Section:F<{header?:N;footer?:N;children?:C}>; const Text:F<{children?:string|string[]}>; const NavigationStack:F<{children?:C}>
 const LazyVGrid:F<{columns:{size:number|{type:"flexible"|"adaptive";min?:number;max?:number|"infinity"};spacing?:number;alignment?:Al}[];spacing?:number;children?:C}>
 const Button:F<({title:string;systemImage?:string}|{children:C})&{role?:"destructive"|"cancel"|"close"|"confirm";action:()=>void}>
 const Image:F<({systemName:string}|{image:UIImage})&{resizable?:boolean}>
 const Picker:<T extends string|number>(p:{title?:string;value:T;onChanged:(v:T)=>void;children:JSX.Element[]}&V)=>JSX.Element
 const ProgressView:F<{value?:number;total?:number;title?:string}>
 const TextField:F<{title:string;value:string;onChanged:(v:string)=>void;prompt?:string}>
 const Navigation:{present(o:{element:JSX.Element;modalPresentationStyle?:"fullScreen"|"pageSheet"}):Promise<any>;useDismiss():(r?:any)=>void}
 const Script:{exit(v?:any):void;hasFullAccess():boolean;directory:string}
 function useState<T>(i:T|(()=>T)):[T,(v:T|((p:T)=>T))=>void]; function useEffect(f:()=>void|(()=>void),d?:any[]):void; function useMemo<T>(f:()=>T,d:any[]):T; function useRef<T>(v:T):{current:T}
}
