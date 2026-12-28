import React from "react"
export const {useState,useEffect,useMemo,useRef}=React
const h=n=>{const C=({children,...p})=>React.createElement(n,p,children, ...(p.safeAreaInset?.bottom?[React.createElement("inset",{key:"i"},p.safeAreaInset.bottom.content)]:[]), ...(p.toolbar?Object.entries(p.toolbar).map(([k,v])=>React.createElement("tb",{key:k},v)):[]), p.sheet?.isPresented?React.createElement("sheet",{key:"s"},p.sheet.content):null, p.header??null,p.footer??null);C.displayName=n;return C}
export const Button=h("Button"),HStack=h("HStack"),Image=h("Image"),LazyVGrid=h("LazyVGrid"),List=h("List"),NavigationStack=h("NavigationStack"),Picker=h("Picker"),ProgressView=h("ProgressView"),ScrollView=h("ScrollView"),Section=h("Section"),Spacer=h("Spacer"),Text=h("Text"),TextField=h("TextField"),VStack=h("VStack"),ZStack=h("ZStack")
const cierres=[];globalThis.__close=globalThis.__cerrarUltimo=()=>cierres.pop()?.();export const Navigation={present:o=>{globalThis.__presented.push(o);return new Promise(r=>{cierres.push(()=>{globalThis.__presented.pop();r()})})},useDismiss:()=>()=>{cierres.pop()?.()}}
export const MagnifyGesture=()=>{const g={onChanged(f){g.cambia=f;return g},onEnded(f){g.termina=f;return g}};return g}
export const Script={hasFullAccess:()=>!!globalThis.__pro,exit(){globalThis.__exited=true}}
export const AppEvents={scenePhase:{addListener:f=>globalThis.__fase?.(f),removeListener:()=>globalThis.__fase?.(null)}}
