// ─────────────────────────────────────────────────────────────
//  ORDENAR MI GALERÍA · versión 1.9.0
//  App para iPhone que corre dentro de "Scripting" (App Store).
//  La abre index.tsx, que también busca versiones nuevas.
//
//  - Mira las fotos en el teléfono: no las sube a ningún lado.
//  - Nunca borra sola: elegís, confirmás acá y confirmás en iOS.
//  - Lo borrado queda en "Eliminado" de Fotos, para recuperarlo.
// ─────────────────────────────────────────────────────────────

import {
  AppEvents, Button, HStack, Image, LazyVGrid, List, MagnifyGesture, Navigation, NavigationStack, Picker,
  ProgressView, Script, ScrollView, Section, Spacer, Text, TextField, VStack, ZStack,
  useEffect, useMemo, useRef, useState,
} from "scripting"

// Tiene que ser la misma de arriba: el arranque la usa para saber qué código está corriendo de verdad.
export const VERSION = "1.9.0"

// ═════════════ AJUSTES QUE PODÉS CAMBIAR ═════════════
const FOTOS_POR_TANDA = 60          // cuántas miniaturas se ven por página
const COLUMNAS = 3                  // columnas de la grilla
const MINUTOS_PARECIDAS = 2         // "parecidas" = sacadas con hasta esta diferencia
const KM_MISMO_LUGAR = 25           // fotos a menos de estos km van al mismo lugar
const MINIMO_POR_LUGAR = 5          // lugares con menos fotos no se muestran
const LETRAS_PARA_PAPEL = 80        // desde cuántas letras una foto cuenta como papel

// ═════════════ TIPOS ═════════════
type Foto = {
  id: string
  asset: PHAsset
  fecha: number
  ancho: number
  alto: number
  favorita: boolean
  captura: boolean
  live: boolean
  video: boolean
  camaraLenta: boolean
  segundos: number
}
type Biblioteca = { fotos: Foto[]; videos: Foto[] }
type Huella = { bits: number[]; color: Uint8Array; lisa: boolean }
// En "parecidas" hay dos clases: "misma" es la misma fotografía en archivos distintos; "tomas" son fotos distintas.
type Grupo = { clave: string; fotos: Foto[]; clase?: "misma" | "tomas" }
type Analisis = {
  repetidas: Grupo[]                      // solo el mismo archivo, comprobado por checksum
  parecidas: Grupo[]
  mismas: Grupo[]                         // las que muestran la misma imagen, sin separar por archivo
  lista: Foto[]; huellas: Map<string, Huella>
  miradas: number; sinMirar: number
  checksums: Record<string, string>       // huella del archivo completo, por foto
  albumes: Record<string, string> | null  // en qué álbumes está cada foto; null si no se pudo mirar
}
type Lugar = { clave: string; lat: number; lon: number; fotos: Foto[] }
type Sistema = {
  version: string
  anterior: string | null
  listo: () => void
  buscar: () => Promise<void>
  volver: () => Promise<void>
}
type Pantalla = "inicio" | "capturas" | "repetidas" | "parecidas" | "paisajes" | "videos" | "fechas" | "lugares" | "papeles" | "personas" | "cosas" | "borradas" | "privacidad"

// ═════════════ CUENTAS (sin pantalla) ═════════════
const DIA = 86400000
const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"]

function miles(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")
}

function porciento(parte: number, total: number): string {
  if (total <= 0 || parte <= 0) return "0%"
  const p = (parte / total) * 100
  if (p < 1) return "menos del 1%"
  if (p > 99 && parte < total) return "99%"
  return Math.round(p) + "%"
}

function cuantas(n: number, una: string, varias: string): string {
  return miles(n) + " " + (n === 1 ? una : varias)
}

function fechaCorta(ms: number): string {
  if (!ms) return "sin fecha"
  const d = new Date(ms)
  return d.getDate() + "/" + (d.getMonth() + 1) + "/" + d.getFullYear()
}

function duracion(seg: number): string {
  const s = Math.round(seg)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const r = s % 60
  const dos = (n: number) => (n < 10 ? "0" + n : String(n))
  return h > 0 ? h + ":" + dos(m) + ":" + dos(r) : m + ":" + dos(r)
}

// iOS no le dice a la app cuánto pesa cada video: se estima con duración y resolución.
function megasEstimados(f: Foto): number {
  const lado = Math.min(f.ancho, f.alto)
  let porMinuto = 20
  if (lado >= 2000) porMinuto = 170
  else if (lado >= 1000) porMinuto = 60
  else if (lado >= 700) porMinuto = 40
  if (f.camaraLenta) porMinuto = porMinuto * 2.5
  return (f.segundos / 60) * porMinuto
}

function peso(megas: number): string {
  const conComa = (n: number) => n.toFixed(1).replace(".", ",").replace(",0", "")
  if (megas >= 999.5) return conComa(megas / 1000) + " GB"
  if (megas >= 9.95) return Math.round(megas) + " MB"
  if (megas >= 0.95) return conComa(megas) + " MB"
  return Math.max(1, Math.round(megas * 1000)) + " KB"
}

// Achica una imagen a una cuadrícula, promediando los colores de cada cuadro.
function achicar(px: Uint8Array, ancho: number, alto: number, cols: number, filas: number): Float32Array {
  const out = new Float32Array(cols * filas * 3)
  for (let fy = 0; fy < filas; fy++) {
    const y0 = Math.floor((fy * alto) / filas)
    const y1 = Math.max(y0 + 1, Math.floor(((fy + 1) * alto) / filas))
    for (let cx = 0; cx < cols; cx++) {
      const x0 = Math.floor((cx * ancho) / cols)
      const x1 = Math.max(x0 + 1, Math.floor(((cx + 1) * ancho) / cols))
      let r = 0, g = 0, b = 0, n = 0
      for (let y = y0; y < y1 && y < alto; y++) {
        for (let x = x0; x < x1 && x < ancho; x++) {
          const i = (y * ancho + x) * 4
          r += px[i]; g += px[i + 1]; b += px[i + 2]; n++
        }
      }
      const o = (fy * cols + cx) * 3
      if (n > 0) { out[o] = r / n; out[o + 1] = g / n; out[o + 2] = b / n }
    }
  }
  return out
}

function gris(c: Float32Array, i: number): number {
  return 0.299 * c[i * 3] + 0.587 * c[i * 3 + 1] + 0.114 * c[i * 3 + 2]
}

// Huella: 64 marcas de "más claro / más oscuro" y un resumen de colores.
function hacerHuella(px: Uint8Array, ancho: number, alto: number): Huella {
  const g = achicar(px, ancho, alto, 9, 8)
  const bits = [0, 0, 0, 0]
  let min = 255, max = 0
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const a = gris(g, y * 9 + x)
      const b = gris(g, y * 9 + x + 1)
      min = Math.min(min, a, b); max = Math.max(max, a, b)
      const n = y * 8 + x
      if (a > b + 1) bits[n >> 4] |= 1 << (n & 15)
    }
  }
  const c = achicar(px, ancho, alto, 6, 6)
  const color = new Uint8Array(c.length)
  for (let i = 0; i < c.length; i++) color[i] = Math.round(c[i])
  return { bits, color, lisa: max - min < 14 }
}

function unos(n: number): number {
  let c = 0
  while (n) { n &= n - 1; c++ }
  return c
}

function distinta(a: Huella, b: Huella): number {
  return unos(a.bits[0] ^ b.bits[0]) + unos(a.bits[1] ^ b.bits[1]) + unos(a.bits[2] ^ b.bits[2]) + unos(a.bits[3] ^ b.bits[3])
}

function difColor(a: Huella, b: Huella): number {
  let s = 0
  for (let i = 0; i < a.color.length; i++) s += Math.abs(a.color[i] - b.color[i])
  return s / a.color.length
}

function mismaForma(a: Foto, b: Foto): boolean {
  if (!a.alto || !b.alto) return false
  const ra = a.ancho / a.alto, rb = b.ancho / b.alto
  return Math.abs(ra - rb) / Math.max(ra, rb) < 0.02
}

function juntar(n: number) {
  const padre: number[] = []
  for (let i = 0; i < n; i++) padre.push(i)
  function raiz(i: number): number {
    while (padre[i] !== i) { padre[i] = padre[padre[i]]; i = padre[i] }
    return i
  }
  return {
    raiz,
    unir(a: number, b: number) {
      const ra = raiz(a), rb = raiz(b)
      if (ra !== rb) padre[Math.max(ra, rb)] = Math.min(ra, rb)
    },
  }
}

function armarGrupos(fotos: Foto[], raiz: (i: number) => number): Foto[][] {
  const mapa = new Map<number, Foto[]>()
  fotos.forEach((f, i) => {
    const r = raiz(i)
    const g = mapa.get(r)
    if (g) g.push(f)
    else mapa.set(r, [f])
  })
  return [...mapa.values()].filter(g => g.length > 1)
}

// Primer filtro: rápido, solo propone cuáles pueden ser la misma imagen. Después se comprueba de cerca.
function candidatasRepetidas(fotos: Foto[], huellas: Map<string, Huella>): Foto[][] {
  const con = fotos.filter(f => huellas.has(f.id))
  const u = juntar(con.length)
  for (let banda = 0; banda < 4; banda++) {
    const cajas = new Map<number, number[]>()
    con.forEach((f, i) => {
      const k = huellas.get(f.id)!.bits[banda]
      const c = cajas.get(k)
      if (c) c.push(i)
      else cajas.set(k, [i])
    })
    for (const caja of cajas.values()) {
      for (let i = 0; i < caja.length; i++) {
        // Tope para que las fotos casi lisas no hagan eterna la búsqueda.
        for (let j = i + 1; j < caja.length && j <= i + 150; j++) {
          const a = con[caja[i]], b = con[caja[j]]
          if (u.raiz(caja[i]) === u.raiz(caja[j])) continue
          const ha = huellas.get(a.id)!, hb = huellas.get(b.id)!
          if (distinta(ha, hb) <= 3 && difColor(ha, hb) <= 6 && mismaForma(a, b)) u.unir(caja[i], caja[j])
        }
      }
    }
  }
  // Los grupos enormes se parten, para que comprobarlos no tarde una eternidad.
  const partes: Foto[][] = []
  for (const g of armarGrupos(con, u.raiz)) {
    for (let i = 0; i < g.length; i += 80) partes.push(g.slice(i, i + 80))
  }
  return partes.filter(g => g.length > 1)
}

// Parecidas: sacadas casi al mismo tiempo y con imagen parecida.
function agruparParecidas(fotos: Foto[], huellas: Map<string, Huella>, fuera: Set<string>): Grupo[] {
  const orden = fotos
    .filter(f => huellas.has(f.id) && !f.captura && !fuera.has(f.id) && f.fecha > 0)
    .sort((a, b) => a.fecha - b.fecha)
  const u = juntar(orden.length)
  for (let i = 1; i < orden.length; i++) {
    for (let j = i - 1; j >= 0 && j >= i - 12; j--) {
      if (orden[i].fecha - orden[j].fecha > MINUTOS_PARECIDAS * 60000) break
      const a = huellas.get(orden[i].id)!, b = huellas.get(orden[j].id)!
      if (distinta(a, b) <= 14 && difColor(a, b) <= 22) u.unir(i, j)
    }
  }
  return armarGrupos(orden, u.raiz)
    .map((g): Grupo => ({ clave: "tomas:" + g[0].id, fotos: g, clase: "tomas" }))
    .sort((a, b) => b.fotos.length - a.fotos.length)
}

const puntos = (f: Foto) => f.ancho * f.alto

// Cuál conviene dejar: la de mejor resolución. Si empatan, la que más pesa, la favorita, la Live,
// la que tiene ubicación y la más vieja.
function mejorPrimero(fotos: Foto[]): Foto[] {
  const conPeso = fotos.every(f => pesos.has(f.id))
  return [...fotos].sort((a, b) =>
    puntos(b) - puntos(a)
    || (conPeso ? pesos.get(b.id)! - pesos.get(a.id)! : 0)
    || Number(b.favorita) - Number(a.favorita)
    || Number(b.live) - Number(a.live)
    || Number(b.asset.location != null) - Number(a.asset.location != null)
    || a.fecha - b.fecha)
}

type Detalle = Float32Array
const LADO_DETALLE = 64

// Deja pasar lo que cambia al achicar o comprimir una foto, pero no lo que cambia entre una toma y otra.
function sonIguales(a: Detalle, b: Detalle): boolean {
  let suma = 0, max = 0
  const n = LADO_DETALLE * LADO_DETALLE
  for (let i = 0; i < n; i++) {
    const d = Math.abs(gris(a, i) - gris(b, i))
    suma += d
    if (d > max) max = d
  }
  return suma / n <= 2 && max <= 28
}

// Segundo filtro: compara de cerca cada candidata con la que se queda.
function comprobarMismas(candidatas: Foto[], detalles: Map<string, Detalle>): Grupo[] {
  let quedan = mejorPrimero(candidatas.filter(f => detalles.has(f.id)))
  const grupos: Grupo[] = []
  while (quedan.length > 1) {
    const base = quedan[0]
    const iguales = [base], resto: Foto[] = []
    for (const f of quedan.slice(1)) {
      if (sonIguales(detalles.get(base.id)!, detalles.get(f.id)!)) iguales.push(f)
      else resto.push(f)
    }
    if (iguales.length > 1) grupos.push({ clave: base.id, fotos: iguales })
    quedan = resto
  }
  return grupos
}

// Mismo tamaño y sacadas con segundos de diferencia: son dos tomas, aunque se vean casi iguales.
function sonDosTomas(a: Foto, b: Foto): boolean {
  const dif = Math.abs(a.fecha - b.fecha)
  return a.ancho === b.ancho && a.alto === b.alto && dif > 0 && dif <= MINUTOS_PARECIDAS * 60000
}

// Reparte lo encontrado. Repetidas: solo el mismo archivo. Parecidas: la misma fotografía en archivos
// distintos (por ejemplo, con otra resolución) y las varias tomas de lo mismo.
function repartir(mismas: Grupo[], lista: Foto[], huellas: Map<string, Huella>, checksums: Record<string, string>): { repetidas: Grupo[]; parecidas: Grupo[] } {
  const repetidas: Grupo[] = [], otroArchivo: Grupo[] = []
  const fuera = new Set<string>()
  for (const g of mismas) {
    const porArchivo = new Map<string, Foto[]>()
    for (const f of g.fotos) {
      const k = checksums[f.id] ?? "sin comprobar " + f.id
      const c = porArchivo.get(k)
      if (c) c.push(f)
      else porArchivo.set(k, [f])
    }
    const una: Foto[] = []
    for (const fs of porArchivo.values()) {
      const orden = mejorPrimero(fs)
      una.push(orden[0])
      if (orden.length > 1) repetidas.push({ clave: "repetida:" + orden[0].id, fotos: orden })
      for (const f of orden.slice(1)) fuera.add(f.id)
    }
    const orden = mejorPrimero(una)
    const misma = orden.filter((f, i) => i === 0 || !sonDosTomas(orden[0], f))
    if (misma.length < 2) continue
    otroArchivo.push({ clave: "misma:" + misma[0].id, fotos: misma, clase: "misma" })
    for (const f of misma.slice(1)) fuera.add(f.id)
  }
  return { repetidas, parecidas: [...otroArchivo, ...agruparParecidas(lista, huellas, fuera)] }
}

function kilometros(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const rad = Math.PI / 180
  const dLat = (bLat - aLat) * rad, dLon = (bLon - aLon) * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin(dLon / 2) ** 2
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)))
}

function agruparLugares(puntos: { foto: Foto; lat: number; lon: number }[]): Lugar[] {
  const lugares: Lugar[] = []
  for (const p of puntos) {
    let cerca: Lugar | null = null
    let mejor = KM_MISMO_LUGAR
    for (const l of lugares) {
      const km = kilometros(l.lat, l.lon, p.lat, p.lon)
      if (km <= mejor) { mejor = km; cerca = l }
    }
    if (cerca) cerca.fotos.push(p.foto)
    else lugares.push({ clave: p.lat.toFixed(3) + "," + p.lon.toFixed(3), lat: p.lat, lon: p.lon, fotos: [p.foto] })
  }
  return lugares.filter(l => l.fotos.length >= MINIMO_POR_LUGAR).sort((a, b) => b.fotos.length - a.fotos.length)
}

function agruparFechas(fotos: Foto[], modo: string): { titulo: string; orden: string; fotos: Foto[] }[] {
  const mapa = new Map<string, { titulo: string; orden: string; fotos: Foto[] }>()
  for (const f of fotos) {
    if (!f.fecha) continue
    const d = new Date(f.fecha)
    const mes = d.getMonth() + 1
    const orden = modo === "anio" ? String(d.getFullYear()) : d.getFullYear() + "-" + (mes < 10 ? "0" + mes : mes)
    const titulo = modo === "anio" ? "Fotos " + d.getFullYear() : MESES[mes - 1] + " " + d.getFullYear()
    const g = mapa.get(orden)
    if (g) g.fotos.push(f)
    else mapa.set(orden, { titulo, orden, fotos: [f] })
  }
  return [...mapa.values()].sort((a, b) => (a.orden < b.orden ? 1 : -1))
}

// Solo pueden ser el mismo archivo las que miden lo mismo: las otras ni hace falta leerlas.
function conGemela(g: Grupo): Foto[] {
  return g.fotos.filter(f => g.fotos.some(o => o.id !== f.id && o.ancho === f.ancho && o.alto === f.alto))
}

function datosDistintos(a: Foto, b: Foto, albumes: Record<string, string> | null): string[] {
  const x = a.asset.location, y = b.asset.location
  const mismoLugar = (!x && !y) || (!!x && !!y && x.latitude === y.latitude && x.longitude === y.longitude)
  const d: string[] = []
  if (a.fecha !== b.fecha) d.push("la fecha")
  if (!mismoLugar) d.push("el lugar")
  if (a.favorita !== b.favorita) d.push("si es favorita")
  if ((albumes?.[a.id] ?? "") !== (albumes?.[b.id] ?? "")) d.push("en qué álbumes está")
  return d
}

type Cotejo = { bien: boolean; titulo: string; detalle: string }

// Qué se dice de cada grupo.
function cotejar(g: Grupo, a: Analisis): Cotejo {
  const base = g.fotos[0], otras = g.fotos.slice(1)
  if (g.clase === "tomas") return { bien: false, titulo: "Tomas parecidas", detalle: "Son fotos distintas. Fijate con cuál te quedás." }
  if (g.clase === "misma") {
    const chicas = otras.filter(f => puntos(f) < puntos(base)).length
    const sinComprobar = conGemela(g).filter(f => !a.checksums[f.id]).length
    const falta = sinComprobar > 0 ? " Hay " + cuantas(sinComprobar, "archivo", "archivos") + " solo en iCloud: para saber si son repetidas, bajalas desde Repetidas." : ""
    if (chicas === 0) return { bien: false, titulo: "La misma foto, en otro archivo", detalle: "Tienen la misma resolución, pero cambia la calidad o los datos. Conviene dejar la primera." + falta }
    return { bien: true, titulo: "La misma foto, en distinta resolución", detalle: "Conviene dejar la primera, la de mejor resolución: " + base.ancho + "×" + base.alto + "." + falta }
  }
  const que = [...new Set(otras.flatMap(f => datosDistintos(base, f, a.albumes)))]
  if (que.length > 0) return { bien: false, titulo: "El mismo archivo, con otros datos", detalle: "La foto es idéntica, pero cambia " + que.join(" y ") + ". Fijate cuál querés dejar." }
  return { bien: true, titulo: "Exactamente iguales", detalle: "Mismo archivo y mismos datos. Da lo mismo cuál borres."
    + (base.live ? " No pude comparar el movimiento de la Live Photo." : "")
    + (a.albumes ? "" : " No pude mirar en qué álbumes están.") }
}

// ═════════════ HABLAR CON FOTOS DE iOS ═════════════
function respirar(): Promise<void> {
  return new Promise(ok => setTimeout(() => ok(), 0))
}

// ═════════════ SEGUIR TRABAJANDO ═════════════
let oculta = false                       // la app no está a la vista
let sigueEnFondo = false                 // iOS dejó que siga con la pantalla apagada
const alVolver: (() => void)[] = []

function cambioDeFase(fase: string) {
  oculta = fase === "background"
  if (fase === "active") for (const seguir of alVolver.splice(0)) seguir()
}

// Algunas lecturas pueden fallar con la app oculta: espera a que vuelvas para reintentar.
function hastaVolver(): Promise<void> {
  return oculta ? new Promise(ok => { alVolver.push(() => ok()) }) : Promise.resolve()
}

// Seguir en segundo plano es una función paga de Scripting: sin PRO ni se intenta, para que no salga el cartel de compra.
function tienePro(): boolean {
  try { return Script.hasFullAccess() === true } catch { return false }
}

// Mientras dura el trabajo, la pantalla no se apaga sola.
async function sinDormir(tarea: () => Promise<void>): Promise<void> {
  try { Device.setWakeLockEnabled(true) } catch { }
  const pro = tienePro()
  if (pro) try {
    const pedido = BackgroundKeeper.keepAlive().catch(() => false)
    sigueEnFondo = await Promise.race([pedido, new Promise<boolean>(ok => setTimeout(() => ok(false), 3000))])
  } catch { sigueEnFondo = false }
  try { await tarea() }
  finally {
    sigueEnFondo = false
    try { Device.setWakeLockEnabled(false) } catch { }
    if (pro) try { await BackgroundKeeper.stopKeepAlive() } catch { }
  }
}

async function avisarError(donde: string, e: unknown) {
  const texto = e instanceof Error ? e.message : String(e)
  console.error(donde, e)
  await Dialog.alert({
    title: "Algo falló",
    message: donde + "\n\n" + texto + "\n\nSacale una captura a este cartel y mandásela a quien te pasó la app.",
    buttonLabel: "Entendido",
  })
}

function aFoto(a: PHAsset): Foto {
  const sub: string[] = a.mediaSubtypes ?? []
  return {
    id: a.localIdentifier,
    asset: a,
    fecha: a.creationDate ?? 0,
    ancho: a.pixelWidth,
    alto: a.pixelHeight,
    favorita: a.isFavorite,
    captura: sub.includes("photoScreenshot"),
    live: sub.includes("photoLive"),
    video: a.mediaType === "video",
    camaraLenta: sub.includes("videoHighFrameRate"),
    segundos: a.duration ?? 0,
  }
}

function sinPermiso(): boolean {
  const p = Photos.authorizationStatus("readWrite")
  return p === "denied" || p === "restricted"
}

// Justo después de dar el permiso, la primera lectura puede fallar: se reintenta.
async function leerConPaciencia(): Promise<Biblioteca> {
  for (let intento = 0; ; intento++) {
    try {
      return await leerBiblioteca()
    } catch (e) {
      if (intento >= 3 || sinPermiso()) throw e
      await new Promise<void>(ok => setTimeout(() => ok(), 700))
    }
  }
}

function esDePermiso(e: unknown): boolean {
  const t = (e instanceof Error ? e.message : String(e)).toLowerCase()
  return t.includes("permission") || t.includes("authoriz")
}

const RUTA_PERMISO = "Configuración > Privacidad y seguridad > Fotos > Scripting > Acceso completo"

async function leerBiblioteca(): Promise<Biblioteca> {
  const mias = (a: PHAsset) => a.sourceType !== "cloudShared" && a.sourceType !== "itunesSynced"
  const fotos = await Photos.fetchAssets({ mediaType: "image", sortBy: "creationDate", ascending: false })
  const videos = await Photos.fetchAssets({ mediaType: "video", sortBy: "creationDate", ascending: false })
  return { fotos: fotos.filter(mias).map(aFoto), videos: videos.filter(mias).map(aFoto) }
}

// Pide una imagen y no espera para siempre: si tarda más que el límite, o falla, devuelve null.
// Con red en false usa solo lo que ya está en el teléfono, sin gastar internet.
async function pedirImagen(f: Foto, lado: number, o: {
  modo: "fastFormat" | "highQualityFormat"; red: boolean; segundos: number; relleno?: boolean
}, repetido = false): Promise<UIImage | null> {
  return new Promise(ok => {
    const inicio = Date.now()
    const reloj = setTimeout(() => {
      // Si pasó mucho más que el límite, el iPhone había pausado la app: se pide otra vez.
      const pausada = Date.now() - inicio > o.segundos * 1000 + 3000
      if (pausada && !repetido) pedirImagen(f, lado, o, true).then(ok, () => ok(null))
      else ok(null)
    }, o.segundos * 1000)
    const listo = (img: UIImage | null) => { clearTimeout(reloj); ok(img) }
    try {
      f.asset.requestImage({
        targetWidth: Math.round(lado), targetHeight: Math.round(lado),
        contentMode: o.relleno ? "aspectFill" : "aspectFit",
        deliveryMode: o.modo, allowNetworkAccess: o.red,
      }).then(listo, () => listo(null))
    } catch { listo(null) }
  })
}

// Checksum del archivo de la foto. Con red en false, null quiere decir que no está en el teléfono.
// El archivo tal como está guardado. De paso anota cuánto pesa.
async function leerArchivo(f: Foto, red: boolean): Promise<Data | null> {
  let reloj = 0
  const limite = new Promise<null>(ok => { reloj = setTimeout(() => ok(null), (red ? 90 : 15) * 1000) })
  try {
    const r = await Promise.race([f.asset.requestImageData({ version: "current", allowNetworkAccess: red }), limite])
    if (r && r.data.size > 0) anotarPeso(f, r.data.size / 1e6)
    return r ? r.data : null
  } catch { return null }
  finally { clearTimeout(reloj) }
}

async function checksum(f: Foto, red: boolean): Promise<string | null> {
  const d = await leerArchivo(f, red)
  return d ? Crypto.sha256(d).toHexString().toLowerCase() : null
}

// ═════════════ CUÁNTO PESA CADA UNA ═════════════
// iOS no dice el peso de una foto sin leer su archivo, así que se leen de a una: primero las que están
// en pantalla y las elegidas. Lo que está solo en iCloud y los videos quedan con un peso aproximado.
const pesos = new Map<string, number>()        // en MB
const sinArchivo = new Set<string>()           // no se pudieron leer: casi siempre están solo en iCloud
const oyentesPeso = new Set<() => void>()
const MEDIR_ELEGIDAS = 300                     // para no leer miles de archivos de una vez
const porMedir: Foto[] = []
const porMedirDespues: Foto[] = []
const medidas = { captura: { megas: 0, puntos: 0, cuantas: 0 }, foto: { megas: 0, puntos: 0, cuantas: 0 } }
let midiendo = false
let avisoPeso = 0
let guardadoPeso = 0
const RUTA_PESOS = () => CARPETA_PROPIA() + "/pesos-1.json"

async function leerPesos(): Promise<void> {
  try {
    if (!await FileManager.exists(RUTA_PESOS())) return
    const m = JSON.parse(await FileManager.readAsString(RUTA_PESOS()))
    for (const id in m) if (typeof m[id] === "number" && !pesos.has(id)) pesos.set(id, m[id])
  } catch (e) { console.error("pesos", e) }
}
async function guardarPesos(): Promise<void> {
  try {
    if (!await FileManager.exists(CARPETA_PROPIA())) await FileManager.createDirectory(CARPETA_PROPIA(), true)
    await FileManager.writeAsString(RUTA_PESOS(), JSON.stringify(Object.fromEntries(pesos)))
  } catch (e) { console.error("pesos", e) }
}

// Junta los avisos para no redibujar la pantalla con cada foto.
function avisarPesos() {
  if (!avisoPeso) avisoPeso = setTimeout(() => { avisoPeso = 0; for (const f of [...oyentesPeso]) f() }, 250)
}
function anotarPeso(f: Foto, megas: number) {
  if (pesos.get(f.id) === megas) return
  pesos.set(f.id, megas)
  sinArchivo.delete(f.id)
  const m = medidas[f.captura ? "captura" : "foto"]
  m.megas += megas; m.puntos += f.ancho * f.alto / 1e6; m.cuantas++
  avisarPesos()
  clearTimeout(guardadoPeso)
  guardadoPeso = setTimeout(() => { guardarPesos() }, 3000)
}

// Las que se ven van antes que las elegidas en otras tandas.
function medir(fotos: Foto[], seVen: boolean) {
  const donde = seVen ? porMedir : porMedirDespues
  const ya = new Set(donde)
  for (const f of fotos) if (!f.video && !pesos.has(f.id) && !sinArchivo.has(f.id) && !ya.has(f)) donde.push(f)
  if (!midiendo && donde.length > 0) medirTodas()
}
async function medirTodas(): Promise<void> {
  midiendo = true
  while (true) {
    await hastaVolver()
    const f = porMedir.shift() ?? porMedirDespues.shift()
    if (!f) break
    if (pesos.has(f.id) || sinArchivo.has(f.id)) continue
    if (!await leerArchivo(f, false)) { sinArchivo.add(f.id); avisarPesos() }
    await respirar()
  }
  midiendo = false
}

// Peso aproximado: por su tamaño y lo que pesan en promedio las ya medidas de su tipo.
function pesoAproximado(f: Foto): number {
  if (f.video) return megasEstimados(f)
  const m = medidas[f.captura ? "captura" : "foto"]
  return f.ancho * f.alto / 1e6 * (m.cuantas >= 5 ? m.megas / m.puntos : f.captura ? 0.5 : 0.25)
}

// Una Live Photo guarda además un video corto, que no viene con el archivo de la foto: se suma aproximado.
const VIDEO_DE_LIVE = 2.5
function pesoDe(f: Foto): { megas: number; exacto: boolean } {
  const p = pesos.get(f.id)
  return { megas: (p ?? pesoAproximado(f)) + (f.live ? VIDEO_DE_LIVE : 0), exacto: p !== undefined && !f.live }
}

type PesoTotal = { megas: number; aproximado: boolean; nube: number }
function sumarPesos(fotos: Foto[]): PesoTotal {
  const t: PesoTotal = { megas: 0, aproximado: false, nube: 0 }
  for (const f of fotos) {
    const p = pesoDe(f)
    t.megas += p.megas
    if (!p.exacto) t.aproximado = true
    if (sinArchivo.has(f.id)) t.nube++
  }
  return t
}
const textoPeso = (t: PesoTotal) => (t.aproximado ? "unos " : "") + peso(t.megas)

// Vuelve a dibujar la pantalla cuando se conocen más pesos.
function usarPesos() {
  const [, setVuelta] = useState(0)
  useEffect(() => {
    const f = () => setVuelta(n => n + 1)
    oyentesPeso.add(f)
    return () => { oyentesPeso.delete(f) }
  }, [])
}


// En qué álbumes está cada una de esas fotos.
async function leerAlbumes(ids: Set<string>): Promise<Record<string, string> | null> {
  try {
    const donde: Record<string, string> = {}
    for (const album of await Photos.fetchAlbums({ type: "album" })) {
      for (const f of await album.fetchAssets()) if (ids.has(f.localIdentifier)) donde[f.localIdentifier] = (donde[f.localIdentifier] ?? "") + album.localIdentifier + ";"
    }
    return donde
  } catch { return null }
}

function aPixeles(img: UIImage | null) {
  const d = img ? img.getPixelData() : null
  if (!d) return null
  const bytes = d.data.toUint8Array()
  if (!bytes || bytes.length < d.width * d.height * 4) return null
  return { bytes, ancho: d.width, alto: d.height }
}

// Las miniaturas se piden de a pocas, en orden, para no trabar el teléfono.
const PEDIDOS_A_LA_VEZ = 6
const cola: (() => Promise<void>)[] = []
let enCurso = 0
function encolar(tarea: () => Promise<void>) {
  cola.push(tarea)
  despachar()
}
function despachar() {
  while (enCurso < PEDIDOS_A_LA_VEZ && cola.length > 0) {
    const tarea = cola.shift()!
    enCurso++
    tarea().catch(() => { }).then(() => { enCurso--; despachar() })
  }
}

// ═════════════ LO QUE BORRASTE ═════════════
// Una lista de lo borrado, para poder buscar después esas mismas fotos en Google Fotos.
// Vive en el teléfono y guarda datos, no fotos. Sale solo si la guardás o la copiás desde su pantalla.
type Borrada = {
  id: string
  nombre: string      // como la llama Fotos, o vacío: iOS lo dice solo de las Live Photos
  tipo: "foto" | "live" | "captura" | "video"
  fecha: number       // cuándo se sacó; 0 si no tiene
  ancho: number
  alto: number
  segundos: number
  megas: number
  exacto: boolean
  borrada: number     // cuándo se borró
}
type ListaBorradas = { guardada: number; fotos: Borrada[] }
const RUTA_BORRADAS = () => CARPETA_PROPIA() + "/borradas-1.json"
let listaBorradas: ListaBorradas | null = null

async function leerBorradas(): Promise<ListaBorradas> {
  if (listaBorradas) return listaBorradas
  if (!await FileManager.exists(RUTA_BORRADAS())) return listaBorradas = { guardada: 0, fotos: [] }
  const texto = await FileManager.readAsString(RUTA_BORRADAS())
  try {
    const l = JSON.parse(texto)
    if (!Array.isArray(l.fotos)) throw new Error("lista dañada")
    return listaBorradas = { guardada: Number(l.guardada) || 0, fotos: l.fotos }
  } catch (e) {
    // Si el archivo quedó dañado, se aparta en vez de pisarlo y se empieza otro.
    console.error("borradas", e)
    await FileManager.writeAsString(CARPETA_PROPIA() + "/borradas-danada-" + Date.now() + ".json", texto)
    return listaBorradas = { guardada: 0, fotos: [] }
  }
}
async function guardarBorradas(l: ListaBorradas): Promise<void> {
  if (!await FileManager.exists(CARPETA_PROPIA())) await FileManager.createDirectory(CARPETA_PROPIA(), true)
  await FileManager.writeAsString(RUTA_BORRADAS(), JSON.stringify(l))
  listaBorradas = l
}

// iOS da el nombre del archivo solo para las Live Photos, y antes de borrarlas. Se lee lo que se pueda
// en unos segundos y sin gastar internet: la fecha con la hora exacta alcanza para buscar las demás.
const SEGUNDOS_PARA_NOMBRES = 8
async function leerNombres(fotos: Foto[]): Promise<Map<string, string>> {
  const nombres = new Map<string, string>()
  const faltan = fotos.filter(f => f.live)
  let sigue = true
  const leer = async () => {
    while (sigue) {
      const f = faltan.shift()
      if (!f) return
      try {
        const live = await f.asset.requestLivePhoto({ targetWidth: 64, targetHeight: 64, allowNetworkAccess: false })
        if (!live || !sigue) continue
        const archivos = (await live.getAssetResources()).map(r => r.originalFilename)
        const nombre = archivos.find(n => /\.(heic|heif|jpe?g|png|dng)$/i.test(n) && !/^FullSizeRender/i.test(n))
        if (nombre && sigue) nombres.set(f.id, nombre)
      } catch (e) { console.error("nombre", e) }
    }
  }
  let reloj = 0
  await Promise.race([
    Promise.all([leer(), leer(), leer()]),
    new Promise<void>(ok => { reloj = setTimeout(() => ok(), SEGUNDOS_PARA_NOMBRES * 1000) }),
  ])
  sigue = false
  clearTimeout(reloj)
  return nombres
}

async function anotarBorradas(fotos: Foto[], nombres: Map<string, string>): Promise<boolean> {
  try {
    const l = await leerBorradas()
    const ahora = Date.now()
    const ids = new Set(fotos.map(f => f.id))
    const nuevas = fotos.map((f): Borrada => {
      const p = pesoDe(f)
      return {
        id: f.id, nombre: nombres.get(f.id) ?? "",
        tipo: f.video ? "video" : f.captura ? "captura" : f.live ? "live" : "foto",
        fecha: f.fecha, ancho: f.ancho, alto: f.alto, segundos: Math.round(f.segundos),
        megas: Math.round(p.megas * 1000) / 1000, exacto: p.exacto, borrada: ahora,
      }
    })
    await guardarBorradas({ guardada: l.guardada, fotos: [...l.fotos.filter(b => !ids.has(b.id)), ...nuevas] })
    return true
  } catch (e) { console.error("borradas", e); return false }
}

// Las que volvieron a la galería, porque las recuperaste desde "Eliminado", no van en la lista.
async function sinRecuperadas(l: ListaBorradas): Promise<ListaBorradas> {
  const volvieron = new Set<string>()
  for (let i = 0; i < l.fotos.length; i += 500) {
    const hay = await Photos.fetchAssets(l.fotos.slice(i, i + 500).map(b => b.id))
    for (const a of hay) volvieron.add(a.localIdentifier)
  }
  return volvieron.size === 0 ? l : { guardada: l.guardada, fotos: l.fotos.filter(b => !volvieron.has(b.id)) }
}

const dosCifras = (n: number) => (n < 10 ? "0" + n : String(n))
function diaYHora(ms: number): { dia: string; hora: string } {
  if (!ms) return { dia: "", hora: "" }
  const d = new Date(ms)
  return {
    dia: d.getFullYear() + "-" + dosCifras(d.getMonth() + 1) + "-" + dosCifras(d.getDate()),
    hora: dosCifras(d.getHours()) + ":" + dosCifras(d.getMinutes()) + ":" + dosCifras(d.getSeconds()),
  }
}
// La hora va como la muestra el iPhone y también en UTC, por si la foto se sacó en otro país.
function comoTabla(fotos: Borrada[]): string {
  const celda = (v: string | number) => /[",\n]/.test(String(v)) ? "\"" + String(v).replace(/"/g, "\"\"") + "\"" : String(v)
  const filas = [...fotos].sort((a, b) => a.fecha - b.fecha).map(b => {
    const sacada = diaYHora(b.fecha), borrada = diaYHora(b.borrada)
    return [
      b.tipo, b.nombre, sacada.dia, sacada.hora, b.fecha ? new Date(b.fecha).toISOString() : "",
      b.ancho, b.alto, b.segundos || "", b.megas, b.exacto ? "exacto" : "aproximado", (borrada.dia + " " + borrada.hora).trim(),
    ].map(celda).join(",")
  })
  return ["tipo,archivo,fecha,hora,fecha_utc,ancho,alto,segundos,mb,peso,borrada_el", ...filas].join("\n") + "\n"
}

// La única función de la app que borra. Devuelve los ids borrados.
async function borrar(elegidas: Foto[], avisoExtra: string): Promise<string[]> {
  if (elegidas.length === 0) return []
  const una = elegidas.length === 1
  const videos = elegidas.filter(f => f.video).length
  const que = videos === elegidas.length
    ? cuantas(videos, "video", "videos")
    : cuantas(elegidas.length, "foto", "fotos")
  const favoritas = elegidas.filter(f => f.favorita).length
  const seguro = await Dialog.confirm({
    title: "¿Borrar " + que + "?",
    message: (una ? "Pesa " : "Pesan ") + textoPeso(sumarPesos(elegidas)) + ".\n\n"
      + (avisoExtra ? avisoExtra + "\n\n" : "")
      + (favoritas > 0 ? "Ojo: " + (favoritas === 1 ? "1 es favorita" : miles(favoritas) + " son favoritas") + ".\n\n" : "")
      + "Van a \"Eliminado\" en Fotos, donde quedan unos 30 días por si te arrepentís. "
      + "Si usás Fotos en iCloud, también se van de tus otros dispositivos.\n\nDespués te va a preguntar el iPhone.",
    cancelLabel: "Cancelar",
    confirmLabel: "Seguir",
  })
  if (!seguro) return []
  const pedidos = new Set(elegidas.map(f => f.id))
  const encontradas = await Photos.fetchAssets([...pedidos])
  // Control de seguridad: solo pasa lo que se eligió en pantalla.
  const assets = encontradas.filter(a => pedidos.has(a.localIdentifier))
  if (assets.length === 0) {
    await Dialog.alert({ message: "Esas fotos ya no están en la galería.", buttonLabel: "Entendido" })
    return [...pedidos]
  }
  const estan = new Set(assets.map(a => a.localIdentifier))
  const nombres = await leerNombres(elegidas.filter(f => estan.has(f.id)))
  const ok = await Photos.deleteAssets(assets)
  if (!ok) {
    await Dialog.alert({ message: "No se borró nada.", buttonLabel: "Entendido" })
    return []
  }
  const borradas = elegidas.filter(f => estan.has(f.id))
  const total = sumarPesos(borradas)
  const anotadas = await anotarBorradas(borradas, nombres)
  await Dialog.alert({
    title: "Borraste " + que + ": " + textoPeso(total),
    message: "El iPhone " + (una ? "la" : "las") + " guarda unos 30 días más. Para recuperar ese lugar ahora, "
      + (una ? "borrala" : "borralas") + " también en Fotos > Eliminado."
      + (total.nube > 0 ? "\n\n" + (total.nube === 1 ? "1 está" : miles(total.nube) + " están") + " en iCloud: el lugar se libera ahí, y en el iPhone puede ser menos." : "")
      + "\n\n" + (anotadas
        ? "Si también " + (una ? "está" : "están") + " en Google Fotos, ahí no se " + (una ? "borra" : "borran") + ": " + (una ? "quedó anotada" : "quedaron anotadas") + " en \"Lo que borraste\"."
        : "No pude " + (una ? "anotarla" : "anotarlas") + " en \"Lo que borraste\"."),
    buttonLabel: "Entendido",
  })
  return [...pedidos]
}

// Agrega fotos a un álbum. Si ya existe uno con ese nombre, usa ese. No mueve ni borra nada.
async function guardarEnAlbum(titulo: string, fotos: Foto[]): Promise<number> {
  const albumes = await Photos.fetchAlbums({ type: "album" })
  const album = albumes.find(a => a.title === titulo) ?? await Photos.createAlbum(titulo)
  if (!album) throw new Error("No se pudo crear el álbum \"" + titulo + "\".")
  const ya = new Set((await album.fetchAssets()).map(a => a.localIdentifier))
  const nuevas = fotos.filter(f => !ya.has(f.id)).map(f => f.asset)
  for (let i = 0; i < nuevas.length; i += 400) {
    const ok = await album.addAssets(nuevas.slice(i, i + 400))
    if (!ok) throw new Error("No se pudieron agregar fotos a \"" + titulo + "\".")
  }
  return nuevas.length
}

// ═════════════ RECONOCER PERSONAS Y COSAS ═════════════
// Archivos de terceros y una página propia. Se bajan una vez y solo se usan si su huella es la esperada.
const SITIO_RECONOCEDOR = "https://raw.githubusercontent.com/danieliud/ordenar-galeria/main/reconocedor/"
type Archivo = { nombre: string; sha256: string; bytes: number }
// tf.js y motor.wasm los usan los dos reconocedores: se bajan una sola vez.
const MOTOR: Archivo[] = [
  { nombre: "tf.js", sha256: "f00ab06c88a3e5ad7a784352fc0430b38b4e8db8b4715b076d59fc174616eea9", bytes: 1266448 },
  { nombre: "motor.wasm", sha256: "77ebb28a6d34f371dbbf2086b7f2de8994acd8ea5a3cf1fa24d2c26c840cac7b", bytes: 424594 },
]
const ARCHIVOS_COSAS: Archivo[] = [
  ...MOTOR,
  { nombre: "pagina.js", sha256: "c76050bba04de5ea199b08d1c17e68f7bada1e357d3294d44f3b7bc054bb14bc", bytes: 2600 },
  { nombre: "modelo.json", sha256: "758e913cfcaecfe7b9b88719be4a54b7cf5250d60456cc6f48fcd06bad528901", bytes: 195512 },
  { nombre: "modelo.bin", sha256: "1b635a15009071f506f9f2b3519b31c072c534888989f30d269ffd44734ef7ef", bytes: 4030290 },
]
const ARCHIVOS_CARAS: Archivo[] = [
  ...MOTOR,
  { nombre: "caras.js", sha256: "68c0da0b19c32308fc43b878a072b385296a6590e4dbd278f5acf919bf01104c", bytes: 82663 },
  { nombre: "pagina-caras.js", sha256: "3fa9464fc2e43fa0abe02b65ebaa6d87ffd5ef3d28499336947ce08bd642aa83", bytes: 7382 },
  { nombre: "caras-buscar.json", sha256: "095a9d4e43984a4e57b15a216f4bd7e04a41dab74d9c6f2d388de9c5f8d0dabc", bytes: 26454 },
  { nombre: "caras-buscar.bin", sha256: "2835640602d53718aa6ae9a42896327eaa21beefed056c218d32ca7d79e1e2f8", bytes: 5616957 },
  { nombre: "caras-puntos.json", sha256: "191ddea445ca422b2333c822c8b66105095b38ae383863fb2cb4a224e541c23e", bytes: 7833 },
  { nombre: "caras-puntos.bin", sha256: "4611ef65c87d836d03d684b30eec4d195d8b219fa1dd58fc58945831c6b9299b", bytes: 356840 },
  { nombre: "caras-quien.json", sha256: "f5fe0859499b17d016e7e0ae2a4bd60345889e836fd02631eb6b95d066f2e7f9", bytes: 18255 },
  { nombre: "caras-quien.bin", sha256: "b413e420d6840b2775fba32008db6f3cddb07d485967fb42cfcf379c16a8c589", bytes: 6444032 },
]
const ARCHIVOS_TOMAS: Archivo[] = [
  ...ARCHIVOS_CARAS.filter(a => a.nombre !== "pagina-caras.js"),
  { nombre: "pagina-tomas.js", sha256: "8779d05485f1504400bd2e28f41f46cf3ebe043920f6576a7ab4473c810818d4", bytes: 12032 },
  { nombre: "caras-gesto.json", sha256: "303a300b5f67787286279ad52bc83a10c42b709a479e7dcddfa1a155e879ba23", bytes: 6329 },
  { nombre: "caras-gesto.bin", sha256: "9a9840f2cf1f4c7eab95f197512569345c00d2426754d4608b92af30e0300f3d", bytes: 329468 },
  { nombre: "caras-ojos.json", sha256: "49038ac9dcc09aa05474d91d98e9db5b47af4830929bcf102ed5a56bfbabb465", bytes: 122025 },
  { nombre: "caras-ojos.bin", sha256: "d7f296d184274213d4642681ae186112cbbec77fd2ab066257d3c56a1940bc71", bytes: 2599092 },
]
const SEGURIDAD_MINIMA = 38  // de 0 a 100: más alto se equivoca menos, pero encuentra menos

// Las 80 cosas que conoce, en su orden. Después de la barra, otras palabras con las que se la puede buscar.
const COSAS = [
  "Personas|gente persona hombre mujer chico chica nene nena bebé amigos familia", "Bicicletas|bici", "Autos|auto coche carro", "Motos|motocicleta", "Aviones|avión vuelo",
  "Colectivos|ómnibus micro bus bondi", "Trenes|subte", "Camiones|camioneta", "Barcos|lancha velero", "Semáforos", "Hidrantes", "Carteles de pare|stop señal", "Parquímetros", "Bancos|plaza",
  "Pájaros|ave aves", "Gatos|mascota animal", "Perros|mascota animal", "Caballos|animal", "Ovejas|animal", "Vacas|animal", "Elefantes|animal", "Osos|animal", "Cebras|animal", "Jirafas|animal",
  "Mochilas", "Paraguas|sombrilla", "Carteras|bolso", "Corbatas", "Valijas|maleta viaje", "Frisbees|disco", "Esquíes|nieve", "Snowboards|nieve", "Pelotas|fútbol básquet deporte", "Barriletes|cometa",
  "Bates|béisbol", "Guantes de béisbol", "Skates|patineta", "Tablas de surf|mar", "Raquetas|tenis pádel", "Botellas|bebida", "Copas|vino brindis", "Tazas y vasos|café mate té", "Tenedores|cubiertos",
  "Cuchillos|cubiertos", "Cucharas|cubiertos", "Bowls y platos hondos|ensalada comida", "Bananas|fruta comida", "Manzanas|fruta comida", "Sándwiches|comida", "Naranjas|fruta comida", "Brócoli|verdura comida",
  "Zanahorias|verdura comida", "Panchos|comida", "Pizzas|comida", "Donas|comida dulce", "Tortas|comida cumpleaños dulce pastel", "Sillas|mueble", "Sillones|sofá mueble", "Plantas|maceta flor", "Camas|mueble",
  "Mesas|comida mueble", "Inodoros|baño", "Televisores|tele pantalla", "Notebooks|compu computadora", "Mouses|compu", "Controles remotos|control", "Teclados|compu", "Celulares|teléfono", "Microondas|cocina",
  "Hornos|cocina", "Tostadoras|cocina", "Piletas de cocina|bacha baño", "Heladeras|cocina", "Libros", "Relojes|hora", "Floreros|flor", "Tijeras", "Ositos de peluche|juguete", "Secadores de pelo", "Cepillos de dientes|baño",
].map(x => { const [nombre, otras] = x.split("|"); return { nombre, busca: sinAcentos(nombre + " " + (otras ?? "")) } })

function sinAcentos(t: string): string {
  return t.toLowerCase().replace(/á/g, "a").replace(/é/g, "e").replace(/í/g, "i").replace(/ó/g, "o").replace(/[úü]/g, "u")
}

const CARPETA_PROPIA = () => FileManager.documentsDirectory + "/ordenar-galeria"

// Baja lo que falte. Un archivo con otra huella no se guarda ni se usa.
async function bajarReconocedor(archivos: Archivo[], avisar: (hecho: number, total: number) => void): Promise<Record<string, Data>> {
  const carpeta = CARPETA_PROPIA()
  if (!await FileManager.exists(carpeta)) await FileManager.createDirectory(carpeta, true)
  const total = archivos.reduce((n, a) => n + a.bytes, 0)
  const listos: Record<string, Data> = {}
  let hecho = 0
  for (const a of archivos) {
    avisar(hecho, total)
    const ruta = carpeta + "/" + a.nombre
    const bien = (d: Data | null) => !!d && Crypto.sha256(d).toHexString().toLowerCase() === a.sha256
    let d: Data | null = await FileManager.exists(ruta) ? await FileManager.readAsData(ruta) : null
    if (!bien(d)) {
      const r = await fetch(SITIO_RECONOCEDOR + a.nombre, { timeout: 180 })
      if (!r.ok) throw new Error("No se pudo bajar el reconocedor. El sitio contestó " + r.status + ".")
      d = await r.data()
      if (!bien(d)) throw new Error("El reconocedor llegó incompleto o cambiado, así que no se usó. Probá de nuevo en unos minutos.")
      await FileManager.writeAsData(ruta, d)
    }
    listos[a.nombre] = d!
    hecho += a.bytes
  }
  avisar(total, total)
  return listos
}

type Visto = [number, number, number][]  // [cosa, seguridad, cuántas]
type Reconocedor<T> = { mirar: (img: UIImage) => Promise<T | null>; cerrar: () => void }

function conTope<T>(p: Promise<T>, segundos: number, que: string): Promise<T> {
  return new Promise((ok, mal) => {
    const reloj = setTimeout(() => mal(new Error(que + " tardó demasiado.")), segundos * 1000)
    p.then(x => { clearTimeout(reloj); ok(x) }, e => { clearTimeout(reloj); mal(e) })
  })
}

// evaluateJavaScript corre dentro de una función común: ahí "await" es un error y no se esperan promesas.
// Por eso el trabajo se larga, la página anota el resultado y se lo va a buscar.
let pedidos = 0
async function pedirleA(pagina: WebViewController, trabajo: string, segundos: number, que: string): Promise<string> {
  const n = "p" + ++pedidos
  const vence = Date.now() + segundos * 1000
  const queda = () => Math.max(1, (vence - Date.now()) / 1000)
  await conTope(pagina.evaluateJavaScript("const r = globalThis.respuestas = globalThis.respuestas || {}; Promise.resolve().then(function () { return " + trabajo + " })"
    + ".then(function (x) { r." + n + " = { bien: String(x) } }, function (e) { r." + n + " = { mal: String(e && e.message || e) } }); return true"), queda(), que)
  while (true) {
    const t = await conTope(pagina.evaluateJavaScript<string>("const r = globalThis.respuestas, x = r." + n + "; delete r." + n + "; return JSON.stringify(x || null)"), queda(), que)
    const x = JSON.parse(t) as { bien?: string; mal?: string } | null
    if (x?.mal !== undefined) throw new Error(que + ": " + x.mal)
    if (x) return x.bien ?? ""
    if (Date.now() > vence) throw new Error(que + " tardó demasiado.")
    await new Promise<void>(ok => setTimeout(ok, 25))
  }
}

// Le pasa datos largos a la página, en pedazos.
async function pasarA(pagina: WebViewController, nombre: string, b64: string): Promise<void> {
  const PEDAZO = 1600000  // múltiplo de 4, para que cada pedazo se lea solo
  for (let i = 0; i < b64.length; i += PEDAZO)
    await conTope(pagina.evaluateJavaScript("return recibir(" + JSON.stringify(nombre) + ", \"" + b64.slice(i, i + PEDAZO) + "\")"), 60, "Pasar datos al reconocedor")
}

// Abre una página oculta con el reconocedor. La página no puede conectarse a ningún lado.
async function abrirPagina(lista: Archivo[], avisar: (hecho: number, total: number) => void): Promise<WebViewController> {
  const archivos = await bajarReconocedor(lista, avisar)
  const pagina = new WebViewController({ ephemeral: true })
  try {
    try { await pagina.setSettings({ inactiveSchedulingPolicy: "none" }) } catch { }
    const reglas = "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob:; connect-src blob:"
    const codigo = lista.filter(a => a.nombre.endsWith(".js")).map(a => "<script>" + (archivos[a.nombre].toRawString("utf-8") ?? "") + "</" + "script>").join("")
    const html = "<!doctype html><html><head><meta charset=\"utf-8\"><meta http-equiv=\"Content-Security-Policy\" content=\"" + reglas + "\"></head><body>" + codigo + "</body></html>"
    if (!await conTope(pagina.loadHTML(html), 60, "Abrir el reconocedor")) throw new Error("No se pudo abrir el reconocedor.")
    for (const a of lista) if (!a.nombre.endsWith(".js")) await pasarA(pagina, a.nombre, archivos[a.nombre].toBase64String())
    await pedirleA(pagina, "preparar()", 90, "Preparar el reconocedor")
    return pagina
  } catch (e) { pagina.dispose(); throw e }
}

async function abrirCosas(avisar: (hecho: number, total: number) => void): Promise<Reconocedor<Visto>> {
  const pagina = await abrirPagina(ARCHIVOS_COSAS, avisar)
  return {
    cerrar: () => { pagina.dispose() },
    mirar: async img => {
      const p = img.getPixelData()
      if (!p) return null
      return JSON.parse(await pedirleA(pagina, "mirar(\"" + p.data.toBase64String() + "\", " + p.width + ", " + p.height + ")", 40, "Mirar una foto")) as Visto
    },
  }
}

// Una cara: lugar en la foto (x, y, ancho y alto, de 0 a 1000), seguridad, 128 medidas en base64 y grupo. Grupo 0 = todavía sin agrupar.
type Cara = [number, number, number, number, number, string, number]
type MemoriaCaras = { fotos: Record<string, Cara[]>; nombres: Record<string, string> }

async function abrirCaras(avisar: (hecho: number, total: number) => void): Promise<Reconocedor<Cara[]> & { agrupar: (caras: Cara[]) => Promise<void> }> {
  const pagina = await abrirPagina(ARCHIVOS_CARAS, avisar)
  return {
    cerrar: () => { pagina.dispose() },
    mirar: async img => {
      const p = img.getPixelData()
      if (!p) return null
      await pasarA(pagina, "foto", p.data.toBase64String())
      const r = JSON.parse(await pedirleA(pagina, "caras(" + p.width + ", " + p.height + ")", 60, "Buscar caras")) as [number, number, number, number, number, string][]
      return r.map(c => [...c, 0] as Cara)
    },
    // Las más grandes primero: arman mejores grupos.
    agrupar: async caras => {
      const orden = [...caras].sort((a, b) => b[2] * b[3] - a[2] * a[3])
      await pasarA(pagina, "lista", Data.fromRawString(JSON.stringify(orden.map(c => [c[5], c[6]])))!.toBase64String())
      const grupos = JSON.parse(await pedirleA(pagina, "agrupar()", 180, "Juntar las caras")) as number[]
      if (grupos.length !== orden.length) throw new Error("No se pudieron juntar las caras.")
      orden.forEach((c, i) => { c[6] = grupos[i] })
    },
  }
}

// Una cara en una toma: lugar (como en Cara), seguridad, medidas, sonrisa, ojos y nitidez (de 0 a 100; ojos -1 si no se
// pudo medir) y qué persona es dentro de su grupo.
type CaraToma = [number, number, number, number, number, string, number, number, number, number]
// t: nitidez, brillo de lo más claro, quemado % y variación. v: en qué vuelta se juntaron las personas de su grupo; 0 = falta.
type Toma = { t: [number, number, number, number]; c: CaraToma[]; v: number }
type MemoriaTomas = Record<string, Toma>

async function abrirTomas(avisar: (hecho: number, total: number) => void): Promise<Reconocedor<Toma> & { personas: (caras: [number, string][]) => Promise<number[]> }> {
  const pagina = await abrirPagina(ARCHIVOS_TOMAS, avisar)
  return {
    cerrar: () => { pagina.dispose() },
    mirar: async img => {
      const p = img.getPixelData()
      if (!p) return null
      await pasarA(pagina, "foto", p.data.toBase64String())
      const r = JSON.parse(await pedirleA(pagina, "toma(" + p.width + ", " + p.height + ")", 60, "Mirar una toma")) as { t: Toma["t"]; c: number[][] }
      return { t: r.t, c: r.c.map(c => [...c, 0] as unknown as CaraToma), v: 0 }
    },
    personas: async caras => {
      await pasarA(pagina, "lista", Data.fromRawString(JSON.stringify(caras))!.toBase64String())
      return JSON.parse(await pedirleA(pagina, "personas()", 120, "Juntar las caras")) as number[]
    },
  }
}

const RUTA_TOMAS = () => CARPETA_PROPIA() + "/tomas-1.json"
async function leerTomas(): Promise<MemoriaTomas> {
  try {
    if (!await FileManager.exists(RUTA_TOMAS())) return {}
    const m = JSON.parse(await FileManager.readAsString(RUTA_TOMAS()))
    return m && typeof m === "object" ? m : {}
  } catch { return {} }
}
async function guardarTomas(m: MemoriaTomas): Promise<void> {
  try { await FileManager.writeAsString(RUTA_TOMAS(), JSON.stringify(m)) } catch (e) { console.error("tomas", e) }
}

// ═════════════ LA MEJOR DE CADA GRUPO ═════════════
type Nota = { mala: boolean; texto: string }
type Juicio = {
  orden: Foto[]                              // la mejor primero; las que no se pudieron mirar, al final
  mejor: Foto
  notas: Map<string, Nota>
  personas: Map<string, CaraToma>[]          // por persona, su cara en cada foto
  conGente: boolean
}
const CARA_SEGURA = 60, OJOS_CERRADOS = 24, SONRIE = 60

// Compara las tomas de un grupo entre sí. No sabe de gustos: mira nitidez, luz y, de cada persona, si se le ve la cara,
// si tiene los ojos abiertos y si sonríe.
function juzgar(fotos: Foto[], m: MemoriaTomas): Juicio | null {
  const vistas = fotos.filter(f => m[f.id])
  const vuelta = vistas.length > 1 ? m[vistas[0].id].v : 0
  if (!vuelta || vistas.some(f => m[f.id].v !== vuelta)) return null
  const todas = new Map<number, Map<string, CaraToma>>()
  for (const f of vistas) for (const c of m[f.id].c) {
    if (!todas.has(c[9])) todas.set(c[9], new Map())
    todas.get(c[9])!.set(f.id, c)
  }
  const maximo = (p: Map<string, CaraToma>, i: 2 | 4 | 6 | 7 | 8) => Math.max(...[...p.values()].map(c => c[i]))
  const seguras = [...todas.values()].filter(p => maximo(p, 4) >= CARA_SEGURA)
  // Quien pasa por atrás en una sola toma, o sale muy chico, no cuenta.
  const mayor = Math.max(0, ...seguras.map(p => maximo(p, 2)))
  const personas = seguras
    .filter(p => p.size >= Math.ceil(vistas.length * 0.4) && maximo(p, 2) >= mayor * 0.35)
    .sort((a, b) => maximo(b, 2) - maximo(a, 2))
  const medio = (i: 1 | 2) => vistas.map(f => m[f.id].t[i]).sort((a, b) => a - b)[Math.floor(vistas.length / 2)]
  const nitidez = Math.max(...vistas.map(f => m[f.id].t[0])), claro = medio(1), quemado = medio(2)
  const enBorde = (c: CaraToma) => c[0] <= 4 || c[1] <= 4 || c[0] + c[2] >= 996 || c[1] + c[3] >= 996
  const sola = personas.length === 1
  const notas = new Map<string, Nota>(), puntaje = new Map<string, number>(), fallas = new Map<string, string[]>()
  for (const f of vistas) {
    const [n, luz, quema] = m[f.id].t, dice: string[] = []
    if (n < 30 || n < nitidez * 0.75) dice.push("borrosa")
    if (luz < 45 || luz < claro * 0.5) dice.push("muy oscura")
    if (quema > Math.max(14, quemado * 2 + 4)) dice.push("quemada")
    fallas.set(f.id, dice)
  }
  // Cómo sale cada persona cuando sale bien: se mide en las tomas sin fallas, si hay alguna.
  const normal = (p: Map<string, CaraToma>, i: 6 | 7 | 8) => {
    const buenas = [...p].filter(([id]) => fallas.get(id)!.length === 0).map(([, c]) => c[i])
    return buenas.length > 0 ? Math.max(...buenas) : maximo(p, i)
  }
  for (const f of vistas) {
    const dice = [...fallas.get(f.id)!]
    let p = -4 * Math.max(0, 0.9 - m[f.id].t[0] / Math.max(1, nitidez)) - 3 * dice.length
    let falta = 0, cerrados = 0, cortadas = 0, movidas = 0, sonrien = 0, serias = 0
    for (const persona of personas) {
      const c = persona.get(f.id)
      if (!c) { falta++; p -= 3; continue }
      const ojos = normal(persona, 7), foco = normal(persona, 8), risa = normal(persona, 6)
      if (c[7] >= 0 && c[7] < OJOS_CERRADOS && c[7] < ojos * 0.7) { cerrados++; p -= 3 }
      if (enBorde(c) && [...persona.values()].some(x => !enBorde(x))) { cortadas++; p -= 2 }
      if (foco >= 35 && c[8] < foco * 0.6) { movidas++; p -= 2 }
      if (c[6] >= SONRIE) sonrien++; else serias++
      if (risa >= SONRIE) p += 1.2 * c[6] / 100
    }
    const con = (cuantas: number, una: string, varias: string) => { if (cuantas > 0) dice.push(sola ? una : miles(cuantas) + " " + varias) }
    con(cerrados, "ojos cerrados", "con ojos cerrados")
    con(falta, "no se le ve la cara", falta === 1 ? "no se ve bien" : "no se ven bien")
    con(cortadas, "cara cortada", cortadas === 1 ? "cortado" : "cortados")
    con(movidas, "cara borrosa", "con la cara borrosa")
    if (dice.length === 0 && personas.length > 0 && sonrien > 0) dice.push(sola ? "sonríe" : "sonríen " + sonrien + " de " + (sonrien + serias) + " (" + porciento(sonrien, sonrien + serias) + ")")
    puntaje.set(f.id, Math.round(p * 4))
    notas.set(f.id, { mala: false, texto: dice.join(", ") })
  }
  const lugar = new Map(mejorPrimero(vistas).map((f, i) => [f.id, i]))
  // Si ya hay una favorita, esa va primera: la eligió la persona.
  const orden = [...vistas].sort((a, b) => Number(b.favorita) - Number(a.favorita) || puntaje.get(b.id)! - puntaje.get(a.id)! || lugar.get(a.id)! - lugar.get(b.id)!)
  // "Mala" es la que tiene una falla técnica o sale claramente peor que la mejor del grupo.
  const tope = Math.max(...puntaje.values())
  for (const f of orden.slice(1)) if (!f.favorita && (fallas.get(f.id)!.length > 0 || puntaje.get(f.id)! <= tope - 7)) notas.get(f.id)!.mala = true
  for (const f of fotos) if (!m[f.id]) notas.set(f.id, { mala: false, texto: "sin mirar, está en iCloud" })
  return {
    orden: [...orden, ...fotos.filter(f => !m[f.id])], mejor: orden[0], notas, personas,
    conGente: vistas.some(f => m[f.id].c.some(c => c[4] >= CARA_SEGURA)),
  }
}

// Lo que ya miró queda anotado en el teléfono, para no mirar dos veces la misma foto.
type Memoria = Record<string, Visto>
const RUTA_MEMORIA = () => CARPETA_PROPIA() + "/vistas-1.json"
async function leerMemoria(): Promise<Memoria> {
  try {
    if (!await FileManager.exists(RUTA_MEMORIA())) return {}
    const m = JSON.parse(await FileManager.readAsString(RUTA_MEMORIA()))
    return m && typeof m === "object" ? m : {}
  } catch { return {} }
}
async function guardarMemoria(m: Memoria): Promise<void> {
  try { await FileManager.writeAsString(RUTA_MEMORIA(), JSON.stringify(m)) } catch (e) { console.error("memoria", e) }
}

const RUTA_CARAS = () => CARPETA_PROPIA() + "/caras-1.json"
async function leerCaras(): Promise<MemoriaCaras> {
  try {
    if (await FileManager.exists(RUTA_CARAS())) {
      const m = JSON.parse(await FileManager.readAsString(RUTA_CARAS()))
      if (m && typeof m.fotos === "object" && typeof m.nombres === "object") return m
    }
  } catch (e) { console.error("caras", e) }
  return { fotos: {}, nombres: {} }
}
// Los nombres los escribe la persona: si no se guardan, tiene que saberlo.
async function guardarCaras(m: MemoriaCaras): Promise<void> {
  await FileManager.writeAsString(RUTA_CARAS(), JSON.stringify(m))
}

// Pasa las fotos una por una por el reconocedor. Si la página se corta con la app oculta, abre otra al volver.
// Devuelve las que no se pudieron ver, que casi siempre están solo en iCloud.
async function recorrerFotos<T, R extends Reconocedor<T>>(o: {
  fotos: Foto[]; lado: number; minimo?: number; bajar: boolean; texto: string
  abrir: (avisar: (hecho: number, total: number) => void) => Promise<R>
  setPaso: (p: { texto: string; hecho: number; total: number }) => void
  sigue: () => boolean
  anotar: (f: Foto, v: T) => void
  guardar: () => Promise<void>
  alFinal?: (r: R) => Promise<void>
}): Promise<{ sinVer: Foto[]; error: unknown }> {
  const sinVer: Foto[] = []
  let hechas = 0, reconocedor: R | null = null, error: unknown = null
  const listo = (hecho: number, total: number) => o.setPaso({ texto: "Preparando el reconocedor", hecho: Math.round(hecho / 1000), total: Math.round(total / 1000) })
  try {
    reconocedor = await o.abrir(listo)
    let fallasSeguidas = 0
    for (const f of o.fotos) {
      if (!o.sigue()) break
      if (hechas % 3 === 0) { o.setPaso({ texto: o.texto, hecho: hechas, total: o.fotos.length }); await respirar() }
      let img = await pedirImagen(f, o.lado, { modo: "highQualityFormat", red: o.bajar, segundos: o.bajar ? 30 : 8 })
      if (!img && !o.bajar) {
        img = await pedirImagen(f, o.lado, { modo: "fastFormat", red: false, segundos: 5 })
        if (img && Math.max(img.width, img.height) < (o.minimo ?? o.lado / 2)) img = null
      }
      if (!img) sinVer.push(f)
      else try {
        const v = await reconocedor.mirar(img)
        if (v) o.anotar(f, v)
        else sinVer.push(f)
        fallasSeguidas = 0
      } catch (e) {
        sinVer.push(f)
        if (++fallasSeguidas > 3) throw e
        await hastaVolver()
        reconocedor.cerrar()
        reconocedor = await o.abrir(() => { })
      }
      hechas++
      if (hechas % 200 === 0) await o.guardar()
    }
    if (o.alFinal) await o.alFinal(reconocedor)
  } catch (e) { error = e }
  reconocedor?.cerrar()
  if (o.bajar) sinVer.push(...o.fotos.slice(hechas))
  return { sinVer, error }
}

// ═════════════ PIEZAS DE PANTALLA ═════════════
function Miniatura({ foto, lado }: { foto: Foto; lado: number }) {
  const [imagen, setImagen] = useState<UIImage | null>(null)
  const [fallo, setFallo] = useState(false)

  // Primero muestra lo que ya está en el teléfono. Si no hay nada o es muy chico, la baja de iCloud.
  useEffect(() => {
    let viva = true
    const medida = lado * 2
    setImagen(null)
    setFallo(false)
    encolar(async () => {
      if (!viva) return
      const rapida = await pedirImagen(foto, medida, { modo: "fastFormat", red: false, segundos: 5, relleno: true })
      if (!viva) return
      if (rapida) setImagen(rapida)
      if (rapida && Math.min(rapida.width, rapida.height) >= lado * 1.2) return
      encolar(async () => {
        if (!viva) return
        const buena = await pedirImagen(foto, medida, { modo: "highQualityFormat", red: true, segundos: 20, relleno: true })
        if (!viva) return
        if (buena) setImagen(buena)
        else if (!rapida) setFallo(true)
      })
    })
    return () => { viva = false }
  }, [foto.id])

  return <ZStack
    frame={{ width: lado, height: lado }}
    background="secondarySystemGroupedBackground"
    clipped={true}
  >
    {imagen
      ? <Image image={imagen} resizable={true} scaleToFill={true} frame={{ width: lado, height: lado }} clipped={true} />
      : <Image systemName={fallo ? "icloud.slash" : "photo"} foregroundStyle="tertiaryLabel" />}
  </ZStack>
}

// Abre el video en el visor del iPhone. Se abre de a uno. "sigue" dice si la pantalla desde donde se pidió todavía está.
let abriendoUna = false
async function abrirVideo(foto: Foto, sigue: () => boolean): Promise<void> {
  if (abriendoUna) return
  abriendoUna = true
  try { await verVideo(foto, sigue) }
  catch (e) { await avisarError("Al abrir el video", e) }
  finally { abriendoUna = false }
}

// Scripting prepara una copia temporal del video para mostrarlo. Se borra al cerrar: el original no se toca.
async function verVideo(foto: Foto, sigue: () => boolean): Promise<void> {
  const copia = await foto.asset.requestVideoURL({ allowNetworkAccess: true })
  if (!copia) {
    if (sigue()) await Dialog.alert({ title: "No se pudo abrir el video", message: "Puede estar solo en iCloud. Fijate si tenés internet y probá de nuevo.", buttonLabel: "Entendido" })
    return
  }
  try { if (sigue()) await QuickLook.previewURLs([copia], true) }
  finally { try { await FileManager.remove(copia) } catch { } }
}

function ladoCelda(): number {
  return Math.floor((Device.screen.width - 32 - (COLUMNAS - 1) * 4) / COLUMNAS)
}

const DOBLE_TOQUE = 400  // milisegundos entre un toque y otro

function Celda({ foto, marcas, pie, nota, abrir }: { foto: Foto; marcas: Marcas; pie?: string; nota?: NotaCelda; abrir: () => Promise<void> }) {
  const marcada = siguiendo(marcas, () => marcas.ids.has(foto.id), foto.id)
  const lado = ladoCelda()
  const [abriendo, setAbriendo] = useState(false)
  const ultimo = useRef(0)
  const viva = useRef(true)
  const [megas, setMegas] = useState<number | undefined>(pesos.get(foto.id))
  const [nube, setNube] = useState(sinArchivo.has(foto.id))
  useEffect(() => { viva.current = true; return () => { viva.current = false } }, [])
  useEffect(() => {
    const mirar = () => { setMegas(pesos.get(foto.id)); setNube(sinArchivo.has(foto.id)) }
    oyentesPeso.add(mirar)
    mirar()
    medir([foto], true)
    return () => { oyentesPeso.delete(mirar) }
  }, [foto.id])
  const suyo = pesoDe(foto)
  const cuantoPesa = megas === undefined && !foto.video && !nube ? "…" : (suyo.exacto ? "" : "≈") + peso(suyo.megas)
  const medida = foto.ancho + "×" + foto.alto

  async function abrirla() {
    if (abriendoUna) return
    setAbriendo(true)
    if (foto.video) await abrirVideo(foto, () => viva.current)
    else await abrir()
    if (viva.current) setAbriendo(false)
  }

  // Cada toque elige o suelta. Con dos toques rápidos la elección queda como estaba y se abre.
  function tocar() {
    const ahora = Date.now()
    const doble = ahora - ultimo.current < DOBLE_TOQUE
    ultimo.current = doble ? 0 : ahora
    marcas.alternar(foto)
    if (doble) abrirla()
  }

  return <VStack spacing={4}>
    <ZStack alignment="topLeading">
      <ZStack alignment="bottomTrailing">
        <VStack contentShape="rect" onTapGesture={tocar} opacity={marcada ? 0.55 : 1}>
          <Miniatura foto={foto} lado={lado} />
        </VStack>
        <Image
          systemName={marcada ? "checkmark.circle.fill" : "circle"}
          font="title2"
          foregroundStyle={marcada ? "systemRed" : "white"}
          padding={6}
          allowsHitTesting={false}
        />
      </ZStack>
      <Button action={() => { abrirla() }} buttonStyle="plain">
        <ZStack frame={{ width: 48, height: 48 }} contentShape="rect">
          <ZStack frame={{ width: 36, height: 36 }} background="rgba(0, 0, 0, 0.55)" clipShape="circle">
            {abriendo
              ? <ProgressView progressViewStyle="circular" tint="white" />
              : <Image systemName={foto.video ? "play.fill" : "plus.magnifyingglass"} font={18} foregroundStyle="white" />}
          </ZStack>
        </ZStack>
      </Button>
    </ZStack>
    {nota
      ? <Text font="caption" foregroundStyle={marcada ? "systemRed" : "systemGreen"} lineLimit={1} frame={{ width: lado, alignment: "leading" }}>{marcada ? "Se borra" : nota.mejor ? "La mejor" : "Queda"}</Text>
      : null}
    {nota?.texto
      ? <Text font="caption2" foregroundStyle={nota.mala ? "systemOrange" : "label"} lineLimit={2} frame={{ width: lado, alignment: "leading" }}>{nota.texto}</Text>
      : null}
    <Text font="caption2" foregroundStyle="secondaryLabel" lineLimit={1} frame={{ width: lado, alignment: "leading" }}>{pie ?? fechaCorta(foto.fecha)}</Text>
    <Text font="caption2" foregroundStyle="secondaryLabel" lineLimit={1} frame={{ width: lado, alignment: "leading" }}>{cuantoPesa + (pie?.includes(medida) ? "" : " · " + medida)}</Text>
  </VStack>
}

function Grilla({ fotos, marcas, pie, nota, recorrido, grupo = 0 }: {
  fotos: Foto[]; marcas: Marcas; pie?: (f: Foto) => string; nota?: (f: Foto) => NotaCelda
  recorrido: () => Recorrido; grupo?: number   // por dónde se sigue deslizando, y en qué grupo está esta grilla
}) {
  async function abrir(f: Foto) {
    const r = recorrido()
    await verEnGrande(r, Math.max(0, r.findIndex(p => p.grupo === grupo && p.foto.id === f.id)), marcas)
  }
  const columnas = useMemo(() => {
    const c: { size: number; spacing: number }[] = []
    for (let i = 0; i < COLUMNAS; i++) c.push({ size: ladoCelda(), spacing: 4 })
    return c
  }, [])
  return <LazyVGrid columns={columnas} spacing={10}>
    {fotos.map(f => <Celda key={f.id} foto={f} marcas={marcas} pie={pie ? pie(f) : undefined} nota={nota ? nota(f) : undefined} abrir={() => abrir(f)} />)}
  </LazyVGrid>
}

// ═════════════ VER EN GRANDE ═════════════
// Se pasa de foto en foto deslizando, y ahí mismo se decide si queda o se borra.
type Paso = { foto: Foto; nota?: NotaCelda; grupo: number; grupos: number; lugar: number; suyas: Foto[] }
type Recorrido = Paso[]
const deCorrido = (fotos: Foto[]): Recorrido => fotos.map((foto, lugar) => ({ foto, grupo: 0, grupos: 1, lugar, suyas: fotos }))

// Se abre por encima: al volver, la lista sigue donde estaba.
async function verEnGrande(pasos: Recorrido, desde: number, marcas: Marcas): Promise<void> {
  if (abriendoUna || pasos.length === 0) return
  abriendoUna = true
  try { await Navigation.present({ element: <Visor pasos={pasos} desde={desde} marcas={marcas} />, modalPresentationStyle: "fullScreen" }) }
  catch (e) { await avisarError("Al ver la foto en grande", e) }
  finally { abriendoUna = false }
}

// Muestra enseguida la copia del teléfono y después la nítida.
function FotoGrande({ foto, ancho, alto }: { foto: Foto; ancho: number; alto: number }) {
  const [imagen, setImagen] = useState<UIImage | null>(null)
  const [fallo, setFallo] = useState(false)
  useEffect(() => {
    let viva = true
    async function traer() {
      const rapida = await pedirImagen(foto, 1000, { modo: "fastFormat", red: false, segundos: 5 })
      if (!viva) return
      if (rapida) setImagen(rapida)
      const buena = await pedirImagen(foto, 2400, { modo: "highQualityFormat", red: true, segundos: 60 })
      if (!viva) return
      if (buena) setImagen(buena)
      else if (!rapida) setFallo(true)
    }
    traer().catch(() => { if (viva) setFallo(true) })
    return () => { viva = false }
  }, [foto.id])
  return <ZStack frame={{ width: ancho, height: alto }}>
    {imagen
      ? <Image image={imagen} resizable={true} scaleToFit={true} frame={{ width: ancho, height: alto }} />
      : fallo
        ? <VStack spacing={8}>
          <Image systemName="icloud.slash" font="largeTitle" foregroundStyle="secondaryLabel" />
          <Text font="footnote" foregroundStyle="secondaryLabel">No se pudo traer. Puede estar solo en iCloud.</Text>
        </VStack>
        : <ProgressView />}
  </ZStack>
}

// Si esta foto queda o se borra, y los botones para cambiarlo.
function DecidirFoto({ paso, marcas }: { paso: Paso; marcas: Marcas }) {
  const id = paso.foto.id
  const borra = siguiendo(marcas, () => marcas.ids.has(id), id)
  const n = siguiendo(marcas, () => marcas.elegidas(paso.suyas).length, id)
  const total = paso.suyas.length
  return <VStack spacing={8}>
    <Text font="title3" foregroundStyle={borra ? "systemRed" : "systemGreen"}>{borra ? "Esta se borra" : "Esta queda"}</Text>
    <HStack spacing={12}>
      <Button action={() => marcas.sacar([id])} buttonStyle={borra ? "bordered" : "borderedProminent"} tint="systemGreen">
        <Text frame={{ width: 100 }}>Queda</Text>
      </Button>
      <Button action={() => marcas.sumar([paso.foto])} buttonStyle={borra ? "borderedProminent" : "bordered"} tint="systemRed">
        <Text frame={{ width: 100 }}>Se borra</Text>
      </Button>
    </HStack>
    <Text font="footnote" foregroundStyle={n === total && paso.grupos > 1 ? "systemOrange" : "secondaryLabel"}>
      {(paso.grupos > 1 ? "De este grupo" : "De esta lista") + (n === 1 ? " se borra 1" : " se borran " + miles(n)) + " de " + miles(total) + " (" + porciento(n, total) + ")"}
    </Text>
  </VStack>
}

const ZOOM_MAXIMO = 6
function Visor({ pasos, desde, marcas }: { pasos: Recorrido; desde: number; marcas: Marcas }) {
  const cerrar = Navigation.useDismiss()
  const [i, setI] = useState(desde)
  const [corrida, setCorrida] = useState(0)                      // cuánto se movió la tira con el dedo
  const [lupa, setLupa] = useState({ escala: 1, x: 0, y: 0 })
  const base = useRef({ escala: 1, x: 0, y: 0 })                 // la lupa al empezar el gesto
  const pellizco = useRef(0), pasando = useRef(false), viva = useRef(true)
  useEffect(() => { viva.current = true; return () => { viva.current = false } }, [])
  const paso = pasos[i]
  const ancho = Device.screen.width, alto = Math.max(240, Device.screen.height - 340), hueco = 16
  const anterior = i > 0 ? pasos[i - 1] : null, siguiente = i < pasos.length - 1 ? pasos[i + 1] : null

  // Nunca deja la foto fuera de la pantalla.
  function ampliar(escala: number, x: number, y: number) {
    const e = Math.min(ZOOM_MAXIMO, Math.max(1, escala)), mx = ancho * (e - 1) / 2, my = alto * (e - 1) / 2
    const l = { escala: e, x: Math.min(mx, Math.max(-mx, x)), y: Math.min(my, Math.max(-my, y)) }
    setLupa(l)
    return l
  }
  // Con dos dedos también llega el aviso de que uno se arrastra: ese no cuenta, tampoco justo después.
  const pellizcando = () => Date.now() - pellizco.current < 250

  // Termina el movimiento en unos pocos pasos y recién ahí cambia de foto.
  function pasar(a: number, desdeDonde: number) {
    if (pasando.current) return
    const hay = a >= 0 && a < pasos.length && a !== i, hasta = hay ? (i - a) * (ancho + hueco) : 0
    const CUADROS = 7
    pasando.current = true
    const cuadro = (n: number) => {
      if (!viva.current) return
      if (n < CUADROS) {
        const t = 1 - (1 - n / CUADROS) ** 3
        setCorrida(desdeDonde + (hasta - desdeDonde) * t)
        setTimeout(() => cuadro(n + 1), 16)
        return
      }
      if (hay) { base.current = { escala: 1, x: 0, y: 0 }; setLupa(base.current); setI(a) }
      setCorrida(0)
      pasando.current = false
    }
    cuadro(1)
  }

  type Arrastre = { translation: { width: number; height: number }; predictedEndTranslation?: { width: number; height: number } }
  function arrastra(d: Arrastre) {
    if (pasando.current || pellizcando()) return
    const { width: dx, height: dy } = d.translation
    if (base.current.escala > 1) ampliar(base.current.escala, base.current.x + dx, base.current.y + dy)
    else if (Math.abs(dx) >= Math.abs(dy)) setCorrida(dx > 0 && !anterior || dx < 0 && !siguiente ? dx / 3 : dx)
  }
  function suelta(d: Arrastre) {
    if (pasando.current || pellizcando()) return
    const { width: dx, height: dy } = d.translation
    if (base.current.escala > 1) { base.current = ampliar(base.current.escala, base.current.x + dx, base.current.y + dy); return }
    const lejos = d.predictedEndTranslation?.width ?? dx
    // Hacia abajo cierra, como en Fotos.
    if (dy > 120 && dy > Math.abs(dx) * 1.5) { cerrar(); return }
    const cruza = Math.abs(dx) >= Math.abs(dy) && (Math.abs(dx) > ancho * 0.25 || Math.abs(lejos) > ancho * 0.6 && Math.sign(lejos) === Math.sign(dx))
    pasar(cruza ? i + (dx < 0 ? 1 : -1) : i, dx > 0 && !anterior || dx < 0 && !siguiente ? dx / 3 : dx)
  }
  const conDosDedos = typeof MagnifyGesture !== "function" ? undefined : MagnifyGesture(0.01)
    .onChanged(v => {
      if (pasando.current) return
      pellizco.current = Date.now()
      setCorrida(0)
      ampliar(base.current.escala * v.magnification, base.current.x * v.magnification, base.current.y * v.magnification)
    })
    .onEnded(v => {
      if (pasando.current) return
      pellizco.current = Date.now()
      base.current = ampliar(base.current.escala * v.magnification, base.current.x * v.magnification, base.current.y * v.magnification)
    })
  function dobleToque() {
    base.current = base.current.escala > 1 ? { escala: 1, x: 0, y: 0 } : { escala: 2.5, x: 0, y: 0 }
    setLupa(base.current)
  }

  const tira = [i - 1, i, i + 1].filter(k => k >= 0 && k < pasos.length)
  return <VStack spacing={10} frame={{ maxWidth: "infinity", maxHeight: "infinity" }} background="systemBackground">
    <HStack padding={{ horizontal: 16, top: 8 }}>
      <Button title="Listo" action={() => cerrar()} />
      <Spacer />
      <Text font="headline">{(paso.grupos > 1 ? "Grupo " + miles(paso.grupo + 1) + " de " + miles(paso.grupos) + " · " : "") + "Foto " + miles(paso.lugar + 1) + " de " + miles(paso.suyas.length)}</Text>
    </HStack>
    <ZStack
      frame={{ width: ancho, height: alto }} clipped={true} contentShape="rect"
      onTapGesture={{ count: 2, perform: dobleToque }}
      onDragGesture={{ minDistance: 8, coordinateSpace: "global", onChanged: arrastra, onEnded: suelta }}
      simultaneousGesture={conDosDedos}
    >
      {tira.map(k => <VStack key={"foto" + k} offset={{ x: (k - i) * (ancho + hueco) + corrida + (k === i ? lupa.x : 0), y: k === i ? lupa.y : 0 }}>
        <VStack scaleEffect={k === i ? lupa.escala : 1}>
          <FotoGrande foto={pasos[k].foto} ancho={ancho} alto={alto} />
        </VStack>
      </VStack>)}
    </ZStack>
    <Text font="subheadline" foregroundStyle={paso.nota?.mala ? "systemOrange" : "secondaryLabel"} lineLimit={1}>
      {[paso.nota?.mejor ? "La mejor" : "", paso.nota?.texto ?? "", paso.foto.favorita ? "♥" : "", fechaCorta(paso.foto.fecha), paso.foto.ancho + "×" + paso.foto.alto].filter(x => x).join(" · ")}
    </Text>
    <HStack padding={{ horizontal: 16, bottom: 12 }}>
      <Button action={() => pasar(i - 1, 0)} disabled={!anterior}><Image systemName="chevron.left" font="title2" frame={{ width: 44, height: 60 }} /></Button>
      <Spacer />
      <DecidirFoto paso={paso} marcas={marcas} />
      <Spacer />
      <Button action={() => pasar(i + 1, 0)} disabled={!siguiente}><Image systemName="chevron.right" font="title2" frame={{ width: 44, height: 60 }} /></Button>
    </HStack>
  </VStack>
}

function Vacio({ icono, titulo, texto }: { icono: string; titulo: string; texto: string }) {
  return <VStack spacing={10} padding={32} frame={{ maxWidth: "infinity" }}>
    <Image systemName={icono} font="largeTitle" foregroundStyle="systemGreen" />
    <Text font="headline">{titulo}</Text>
    <Text font="subheadline" foregroundStyle="secondaryLabel" multilineTextAlignment="center">{texto}</Text>
  </VStack>
}

function Avance({ texto, hecho, total, frenar }: { texto: string; hecho: number; total: number; frenar?: () => void }) {
  return <VStack spacing={12} padding={24} frame={{ maxWidth: "infinity" }}>
    <Text font="headline">{texto}</Text>
    <ProgressView value={total > 0 ? hecho / total : 0} total={1} progressViewStyle="linear" />
    <Text font="subheadline" foregroundStyle="secondaryLabel">
      {miles(hecho) + " de " + miles(total) + " (" + porciento(hecho, total) + ")"}
    </Text>
    <Text font="footnote" foregroundStyle="secondaryLabel">{sigueEnFondo
      ? "Podés usar otra app o apagar la pantalla. Si el iPhone la pausa, sigue cuando volvés. No cierres Scripting."
      : "La pantalla no se apaga sola. Si cambiás de app, se pausa y sigue cuando volvés. No cierres Scripting."}</Text>
    {frenar ? <Button title="Frenar" action={frenar} buttonStyle="bordered" /> : null}
  </VStack>
}

// Siempre mide lo mismo de alto, para que la lista no se mueva al elegir la primera.
function BarraBorrar({ marcas, fotos, unidad, ocupada, borrarAhora }: {
  marcas: Marcas; fotos: Foto[]; unidad: string; ocupada: boolean; borrarAhora: () => void
}) {
  usarPesos()
  siguiendo(marcas, () => marcas.version)
  const elegidas = marcas.elegidas(fotos), total = fotos.length
  const cantidad = elegidas.length
  useEffect(() => { medir(elegidas.slice(0, MEDIR_ELEGIDAS), false) }, [cantidad, elegidas[0]?.id, elegidas[cantidad - 1]?.id])
  return <VStack spacing={6} padding={12} frame={{ maxWidth: "infinity" }} background="systemBackground">
    <Text font="subheadline" foregroundStyle="secondaryLabel">
      {cantidad === 0
        ? "Un toque elige para borrar. Dos toques seguidos abren."
        : "Elegiste " + miles(cantidad) + " de " + miles(total) + " " + unidad + " (" + porciento(cantidad, total) + ")"}
    </Text>
    <Text font="headline">{cantidad === 0 ? "Nada elegido" : (cantidad === 1 ? "Pesa " : "Pesan ") + textoPeso(sumarPesos(elegidas))}</Text>
    <Button
      title={ocupada ? "Un momento…" : "Borrar lo elegido"}
      systemImage="trash"
      role="destructive"
      buttonStyle="borderedProminent"
      disabled={cantidad === 0 || ocupada}
      action={borrarAhora}
    />
  </VStack>
}

// Lo elegido vive fuera del dibujo de la pantalla: al tocar una foto se redibujan esa foto y la barra, no la lista entera.
// Si se redibujara todo, con grupos grandes la pantalla volvería arriba.
type Marcas = {
  ids: Set<string>; version: number; oyentes: Set<() => void>
  poner: (ids: Iterable<string>) => void
  alternar: (f: Foto) => void
  sumar: (fotos: Foto[]) => void
  sacar: (ids: Iterable<string>) => void
  elegidas: (fotos: Foto[]) => Foto[]
}
type NotaCelda = { mejor?: boolean; texto?: string; mala?: boolean }

function crearMarcas(inicial: Set<string>): Marcas {
  const m: Marcas = {
    ids: inicial, version: 0, oyentes: new Set(),
    poner: ids => { m.ids = new Set(ids); m.version++; for (const f of [...m.oyentes]) f() },
    alternar: f => { const s = new Set(m.ids); if (!s.delete(f.id)) s.add(f.id); m.poner(s) },
    sumar: fotos => { m.poner([...m.ids, ...fotos.map(f => f.id)]) },
    sacar: ids => { const s = new Set(m.ids); for (const id of ids) s.delete(id); m.poner(s) },
    elegidas: fotos => fotos.filter(f => m.ids.has(f.id)),
  }
  return m
}
function usarMarcas(inicial: () => Set<string>): Marcas {
  const m = useRef<Marcas | null>(null)
  if (!m.current) m.current = crearMarcas(inicial())
  return m.current
}
// Lee algo de lo elegido y redibuja solo a quien lo pide, y solo si cambió.
function siguiendo<T extends string | number | boolean>(marcas: Marcas, leer: () => T, de?: string): T {
  const [, setVisto] = useState<T>(leer)
  const como = useRef(leer)
  como.current = leer
  useEffect(() => {
    const mirar = () => setVisto(como.current())
    marcas.oyentes.add(mirar)
    mirar()
    return () => { marcas.oyentes.delete(mirar) }
  }, [marcas, de])
  return leer()
}
const sinRepetir = (fotos: Foto[]) => [...new Map(fotos.map(f => [f.id, f])).values()]

function BotonAlbum({ marcas, fotos, ocupada, armar }: { marcas: Marcas; fotos: Foto[]; ocupada: boolean; armar: () => void }) {
  const alguna = siguiendo(marcas, () => fotos.some(f => marcas.ids.has(f.id)))
  return <Button title={alguna ? "Álbum con las elegidas" : "Álbum con todas"} systemImage="rectangle.stack.badge.plus" disabled={fotos.length === 0 || ocupada} action={armar} />
}

// ═════════════ PANTALLAS ═════════════
type PropsPantalla = {
  biblio: Biblioteca
  volver: () => void
  quitar: (ids: string[]) => void
}

function Encabezado({ volver }: { volver: () => void }) {
  return <Button title="Volver" systemImage="chevron.left" action={volver} />
}

function PantallaCapturas({ biblio, volver, quitar }: PropsPantalla) {
  const [dias, setDias] = useState("180")
  const [tanda, setTanda] = useState(0)
  const [ocupada, setOcupada] = useState(false)
  const marcas = usarMarcas(() => new Set())
  const todas = biblio.fotos.filter(f => f.captura)
  const limite = Date.now() - Number(dias) * DIA
  const viejas = todas.filter(f => f.fecha > 0 && f.fecha < limite).sort((a, b) => a.fecha - b.fecha)
  const paginas = Math.max(1, Math.ceil(viejas.length / FOTOS_POR_TANDA))
  const pagina = Math.min(tanda, paginas - 1)
  const ahora = viejas.slice(pagina * FOTOS_POR_TANDA, (pagina + 1) * FOTOS_POR_TANDA)

  async function borrarAhora() {
    setOcupada(true)
    try {
      const ids = await borrar(marcas.elegidas(viejas), "")
      if (ids.length > 0) { quitar(ids); marcas.sacar(ids) }
    } catch (e) { await avisarError("Al borrar capturas", e) }
    setOcupada(false)
  }

  return <ScrollView
    navigationTitle="Capturas viejas"
    navigationBarTitleDisplayMode="inline"
    toolbar={{ topBarLeading: <Encabezado volver={volver} /> }}
    safeAreaInset={{
      bottom: { content: <BarraBorrar marcas={marcas} fotos={viejas} unidad="capturas" ocupada={ocupada} borrarAhora={borrarAhora} /> },
    }}
  >
    <VStack spacing={12} padding={16}>
      <Picker title="De hace más de" value={dias} onChanged={(v: string) => { setDias(v); setTanda(0); marcas.poner([]) }} pickerStyle="segmented">
        <Text tag="30">1 mes</Text>
        <Text tag="90">3 meses</Text>
        <Text tag="180">6 meses</Text>
        <Text tag="365">1 año</Text>
      </Picker>
      <Text font="subheadline" foregroundStyle="secondaryLabel">
        {miles(viejas.length) + " de tus " + miles(todas.length) + " capturas son más viejas que eso (" + porciento(viejas.length, todas.length) + ")."}
      </Text>
      {viejas.length === 0
        ? <Vacio icono="checkmark.circle" titulo="No hay capturas viejas" texto="Probá con un plazo más corto." />
        : <VStack spacing={12}>
          <HStack>
            <Button title="Elegir las de esta tanda" action={() => marcas.sumar(ahora)} />
            <Spacer />
            <Button title="Ninguna" action={() => marcas.poner([])} />
          </HStack>
          <Grilla key={"tanda" + pagina} fotos={ahora} marcas={marcas} recorrido={() => deCorrido(viejas)} />
          {paginas > 1
            ? <HStack>
              <Button title="Anterior" disabled={pagina === 0} action={() => setTanda(pagina - 1)} />
              <Spacer />
              <Text font="footnote">{"Tanda " + (pagina + 1) + " de " + paginas}</Text>
              <Spacer />
              <Button title="Siguiente" disabled={pagina >= paginas - 1} action={() => setTanda(pagina + 1)} />
            </HStack>
            : null}
        </VStack>}
    </VStack>
  </ScrollView>
}

function ParteDeVideos({ marcas, videos }: { marcas: Marcas; videos: Foto[] }) {
  const parte = siguiendo(marcas, () => {
    const suma = (fs: Foto[]) => fs.reduce((s, f) => s + megasEstimados(f), 0)
    return porciento(suma(marcas.elegidas(videos)), suma(videos))
  })
  return <Text font="subheadline" foregroundStyle="secondaryLabel">{"Lo elegido es el " + parte + " de lo que ocupan tus videos."}</Text>
}

function PantallaVideos({ biblio, volver, quitar }: PropsPantalla) {
  const [tanda, setTanda] = useState(0)
  const [ocupada, setOcupada] = useState(false)
  const marcas = usarMarcas(() => new Set())
  const orden = [...biblio.videos].sort((a, b) => megasEstimados(b) - megasEstimados(a))
  const paginas = Math.max(1, Math.ceil(orden.length / FOTOS_POR_TANDA))
  const pagina = Math.min(tanda, paginas - 1)

  async function borrarAhora() {
    setOcupada(true)
    try {
      const ids = await borrar(marcas.elegidas(orden), "")
      if (ids.length > 0) { quitar(ids); marcas.sacar(ids) }
    } catch (e) { await avisarError("Al borrar videos", e) }
    setOcupada(false)
  }

  return <ScrollView
    navigationTitle="Videos pesados"
    navigationBarTitleDisplayMode="inline"
    toolbar={{ topBarLeading: <Encabezado volver={volver} /> }}
    safeAreaInset={{
      bottom: { content: <BarraBorrar marcas={marcas} fotos={orden} unidad="videos" ocupada={ocupada} borrarAhora={borrarAhora} /> },
    }}
  >
    <VStack spacing={12} padding={16}>
      <Text font="subheadline" foregroundStyle="secondaryLabel">Primero los que más ocupan. El peso es estimado, por duración y calidad.</Text>
      <ParteDeVideos marcas={marcas} videos={orden} />
      {orden.length === 0
        ? <Vacio icono="video.slash" titulo="No hay videos" texto="No encontré videos en tu galería." />
        : <Grilla key={"tanda" + pagina} fotos={orden.slice(pagina * FOTOS_POR_TANDA, (pagina + 1) * FOTOS_POR_TANDA)} marcas={marcas} recorrido={() => deCorrido(orden)}
          pie={f => duracion(f.segundos)} />}
      {paginas > 1
        ? <HStack>
          <Button title="Anterior" disabled={pagina === 0} action={() => setTanda(pagina - 1)} />
          <Spacer />
          <Text font="footnote">{"Tanda " + (pagina + 1) + " de " + paginas}</Text>
          <Spacer />
          <Button title="Siguiente" disabled={pagina >= paginas - 1} action={() => setTanda(pagina + 1)} />
        </HStack>
        : null}
    </VStack>
  </ScrollView>
}

// Arriba de cada grupo: cuántas se borran y cuántas quedan, y los botones para ese grupo.
function CabezaGrupo({ grupo, juicio, marcas, comparar }: { grupo: Grupo; juicio: Juicio | null; marcas: Marcas; comparar: (() => void) | null }) {
  const n = siguiendo(marcas, () => marcas.elegidas(grupo.fotos).length, grupo.clave)
  const total = grupo.fotos.length, quedan = total - n
  function dejarUna() {
    const queda = (juicio ? juicio.mejor : mejorPrimero(grupo.fotos)[0]).id
    marcas.poner([...[...marcas.ids].filter(id => id !== queda), ...grupo.fotos.map(f => f.id).filter(id => id !== queda)])
  }
  return <VStack alignment="leading" spacing={6} frame={{ maxWidth: "infinity", alignment: "leading" }}>
    <Text font="headline">{fechaCorta(grupo.fotos[0].fecha) + " · " + total + " fotos"}</Text>
    <Text font="subheadline" foregroundStyle={n === 0 ? "secondaryLabel" : quedan === 0 ? "systemOrange" : "systemRed"}>
      {n === 0 ? "Quedan todas" : quedan === 0 ? "Se borran todas: no queda ninguna" : (n === 1 ? "Se borra 1" : "Se borran " + miles(n)) + " de " + miles(total) + " (" + porciento(n, total) + ")" + (quedan === 1 ? " y queda 1" : " y quedan " + miles(quedan))}
    </Text>
    <HStack>
      <Button title="Dejar solo una" buttonStyle="bordered" action={dejarUna} />
      <Spacer />
      <Button title="Dejar todas" disabled={n === 0} action={() => marcas.sacar(grupo.fotos.map(f => f.id))} />
    </HStack>
    {comparar ? <Button title="Comparar las caras" systemImage="person.crop.rectangle.stack" action={comparar} /> : null}
  </VStack>
}

function CaraEnToma({ foto, cara, lado, marcas, nota, elegir }: { foto: Foto; cara: CaraToma; lado: number; marcas: Marcas; nota: string; elegir: () => void }) {
  const marcada = siguiendo(marcas, () => marcas.ids.has(foto.id), foto.id)
  return <VStack spacing={4} contentShape="rect" onTapGesture={elegir} opacity={marcada ? 0.55 : 1}>
    <CaraRecortada foto={foto} cara={cara} lado={lado} grande={true} />
    <Text font="subheadline" foregroundStyle={marcada ? "systemRed" : "systemGreen"}>{marcada ? "Se borra" : "Queda"}</Text>
    <Text font="caption" foregroundStyle="secondaryLabel" lineLimit={1}>{nota}</Text>
  </VStack>
}

// La cara de una persona en todas las tomas, para que elija ella. Se abre por encima, así la lista queda donde estaba.
function HojaCaras({ grupo, juicio, marcas, cerrar }: { grupo: Grupo; juicio: Juicio; marcas: Marcas; cerrar: () => void }) {
  const [quien, setQuien] = useState(0)
  const persona = juicio.personas[Math.min(quien, juicio.personas.length - 1)]
  const conCara = juicio.orden.filter(f => persona.has(f.id))
  const lado = Math.floor((Device.screen.width - 44) / 2)
  const ojos = Math.max(...[...persona.values()].map(c => c[7]))
  return <NavigationStack>
    <ScrollView navigationTitle="Comparar las caras" navigationBarTitleDisplayMode="inline" toolbar={{ confirmationAction: <Button title="Listo" action={cerrar} /> }}>
      <VStack spacing={14} padding={16}>
        <Text font="subheadline" foregroundStyle="secondaryLabel">Tocá la que más te guste. Queda esa foto y las demás de este grupo se eligen para borrar. No se borra nada hasta que lo confirmes.</Text>
        {juicio.personas.length > 1
          ? <ScrollView axes="horizontal">
            <HStack spacing={10}>
              {juicio.personas.map((p, i) => {
                const f = juicio.orden.find(x => p.has(x.id))!
                return <Button key={"persona" + i} buttonStyle="plain" action={() => setQuien(i)}>
                  <VStack spacing={2} opacity={persona === p ? 1 : 0.45}>
                    <CaraRecortada foto={f} cara={p.get(f.id)!} lado={60} />
                  </VStack>
                </Button>
              })}
            </HStack>
          </ScrollView>
          : null}
        <LazyVGrid key={"quien" + quien} columns={[{ size: lado, spacing: 12 }, { size: lado, spacing: 12 }]} spacing={14}>
          {conCara.map(f => {
            const c = persona.get(f.id)!
            return <CaraEnToma key={f.id} foto={f} cara={c} lado={lado} marcas={marcas}
              nota={c[7] >= 0 && c[7] < OJOS_CERRADOS && c[7] < ojos * 0.7 ? "Ojos cerrados" : c[6] >= SONRIE ? "Sonríe" : " "}
              elegir={() => marcas.poner([...[...marcas.ids].filter(id => id !== f.id), ...grupo.fotos.map(x => x.id).filter(id => id !== f.id)])} />
          })}
        </LazyVGrid>
        {conCara.length < juicio.orden.length
          ? <Text font="footnote" foregroundStyle="secondaryLabel">{"En " + cuantas(juicio.orden.length - conCara.length, "foto", "fotos") + " de " + miles(juicio.orden.length) + " no le encontré la cara (" + porciento(juicio.orden.length - conCara.length, juicio.orden.length) + ")."}</Text>
          : null}
      </VStack>
    </ScrollView>
  </NavigationStack>
}

function LineaCotejo({ cotejo }: { cotejo: Cotejo }) {
  return <VStack spacing={2} alignment="leading" frame={{ maxWidth: "infinity", alignment: "leading" }}>
    <Text font="subheadline" foregroundStyle={cotejo.bien ? "systemGreen" : "label"}>{(cotejo.bien ? "✓ " : "") + cotejo.titulo}</Text>
    <Text font="footnote" foregroundStyle="secondaryLabel">{cotejo.detalle}</Text>
  </VStack>
}

type Vista = "todas" | "gente" | "paisajes" | "misma"

function PantallaGrupos({ biblio, volver, quitar, limitado, tipo, soloPaisajes, analisis, setAnalisis }: PropsPantalla & {
  limitado: boolean; tipo: "repetidas" | "parecidas"; soloPaisajes: boolean; analisis: Analisis | null; setAnalisis: (a: Analisis | null | ((antes: Analisis | null) => Analisis | null)) => void
}) {
  const esRepetidas = tipo === "repetidas"
  const encontrados = analisis ? analisis[tipo] : []
  // Vienen marcadas las copias: en repetidas, todas menos una; en parecidas, solo las de menor resolución
  // de una misma foto. Nunca las favoritas, y en parecidas tampoco las capturas.
  function sugeridas(gs: Grupo[]): Set<string> {
    const s = new Set<string>()
    for (const g of gs) if (g.clase !== "tomas") for (const f of g.fotos.slice(1)) {
      if (!f.favorita && (!g.clase || (!f.captura && puntos(f) < puntos(g.fotos[0])))) s.add(f.id)
    }
    return s
  }
  const marcas = usarMarcas(() => soloPaisajes ? new Set() : sugeridas(encontrados))
  const [memoria, setMemoria] = useState<MemoriaTomas | null>(null)
  const [vista, setVista] = useState<Vista>(soloPaisajes ? "paisajes" : "todas")
  const [faltanVer, setFaltanVer] = useState<Foto[]>([])
  const [comparando, setComparando] = useState<string | null>(null)
  useEffect(() => {
    let viva = true
    if (!esRepetidas) leerTomas().then(m => { if (viva) setMemoria(m) })
    return () => { viva = false }
  }, [])
  const [alcance, setAlcance] = useState("1000")
  const [paso, setPaso] = useState<{ texto: string; hecho: number; total: number } | null>(null)
  const [ocupada, setOcupada] = useState(false)
  const [tanda, setTanda] = useState(0)
  const seguir = useRef(true)
  useEffect(() => () => { seguir.current = false }, [])
  // Al entrar vuelve a mirar los álbumes, por si armaste alguno después de comparar.
  useEffect(() => {
    if (!esRepetidas || !analisis || encontrados.length === 0) return
    leerAlbumes(new Set(encontrados.flatMap(g => g.fotos.map(f => f.id)))).then(albumes => { setAnalisis(a => a ? { ...a, albumes } : a) })
  }, [])

  // Qué toma conviene de cada grupo. Está solo en los que ya se miraron.
  const juicios = useMemo(() => {
    const js = new Map<string, Juicio>()
    if (!esRepetidas && memoria) for (const g of encontrados) {
      const j = g.clase === "tomas" ? juzgar(g.fotos, memoria) : null
      if (j) js.set(g.clave, j)
    }
    return js
  }, [encontrados, memoria])
  const juicioDe = (g: Grupo) => juicios.get(g.clave) ?? null
  const tomas = encontrados.filter(g => g.clase === "tomas")
  const sinJuicio = esRepetidas ? [] : tomas.filter(g => !juicios.has(g.clave))
  const grupos = esRepetidas || vista === "todas" ? encontrados
    : vista === "misma" ? encontrados.filter(g => g.clase === "misma")
    : tomas.filter(g => juicios.get(g.clave)?.conGente === (vista === "gente"))
  const enOrden = (g: Grupo) => juicioDe(g)?.orden ?? g.fotos
  const notaDe = (g: Grupo, f: Foto): NotaCelda => {
    const j = juicioDe(g), n = j?.notas.get(f.id)
    return { mejor: j?.mejor.id === f.id, texto: n?.texto, mala: n?.mala }
  }
  // Para ver en grande: un grupo atrás de otro, también los de las otras tandas.
  const porGrupos = (): Recorrido => grupos.flatMap((g, i) => {
    const fotos = enOrden(g)
    return fotos.map((foto, lugar) => ({ foto, nota: notaDe(g, foto), grupo: i, grupos: grupos.length, lugar, suyas: fotos }))
  })
  const conJuicio = grupos.filter(g => juicios.has(g.clave))
  const malas = conJuicio.flatMap(g => g.fotos.filter(f => juicioDe(g)!.notas.get(f.id)?.mala))

  const mismas = grupos.filter(g => g.clase === "misma").length
  // Se ven iguales y miden lo mismo, pero falta leer el archivo para saber si son repetidas.
  const porBajar = esRepetidas && analisis ? analisis.mismas.flatMap(conGemela).filter(f => !analisis.checksums[f.id]) : []

  // Una foto puede estar en dos grupos: con su copia chica y entre otras tomas. Se cuenta una vez.
  const enPantalla = sinRepetir(grupos.flatMap(g => g.fotos))
  const visibles = enPantalla.length
  const porTanda = 15
  const paginas = Math.max(1, Math.ceil(grupos.length / porTanda))
  const pagina = Math.min(tanda, paginas - 1)
  const abierto = comparando === null ? null : grupos.find(g => g.clave === comparando) ?? null

  // Mira las tomas de cada grupo para saber cuál conviene. Las que ya miró no las mira de nuevo.
  async function buscarMejores(deGrupos: Grupo[], bajar: boolean) {
    seguir.current = true
    const m: MemoriaTomas = { ...(memoria ?? await leerTomas()) }
    const suyas = sinRepetir(deGrupos.flatMap(g => g.fotos))
    const { sinVer, error } = await recorrerFotos<Toma, Awaited<ReturnType<typeof abrirTomas>>>({
      fotos: bajar ? faltanVer.filter(f => suyas.some(x => x.id === f.id)) : suyas.filter(f => !m[f.id]), lado: 1200, minimo: 1000, bajar,
      texto: bajar ? "Bajando y mirando las tomas" : "Mirando cuál salió mejor",
      abrir: abrirTomas, setPaso, sigue: () => seguir.current,
      anotar: (f, v) => { m[f.id] = v }, guardar: () => guardarTomas(m),
      alFinal: async r => {
        let vuelta = Object.values(m).reduce((n, t) => Math.max(n, t.v), 0)
        for (const g of deGrupos) {
          const vistas = g.fotos.filter(f => m[f.id])
          if (vistas.length < 2 || (m[vistas[0].id].v > 0 && vistas.every(f => m[f.id].v === m[vistas[0].id].v))) continue
          const caras = vistas.flatMap((f, i) => m[f.id].c.map((c): [number, string] => [i, c[5]]))
          const quien = caras.length > 0 ? await r.personas(caras) : []
          let k = 0
          vuelta++
          for (const f of vistas) m[f.id] = { ...m[f.id], v: vuelta, c: m[f.id].c.map(c => [...c.slice(0, 9), quien[k++]] as unknown as CaraToma) }
        }
      },
    })
    if (error) await avisarError("Al buscar la mejor toma", error)
    await guardarTomas(m)
    setMemoria(m)
    setFaltanVer(sinVer)
    setPaso(null)
  }

  // En cada grupo que ya miró, elige para borrar todas menos la mejor. Las favoritas no las toca.
  function dejarLasMejores() {
    const quedan = new Set(conJuicio.map(g => juicioDe(g)!.mejor.id))
    marcas.poner([...[...marcas.ids].filter(id => !quedan.has(id)),
      ...conJuicio.flatMap(g => g.fotos).filter(f => !quedan.has(f.id) && !f.favorita && memoria![f.id]).map(f => f.id)])
  }

  async function analizar() {
    seguir.current = true
    const lista = alcance === "todas" ? biblio.fotos : biblio.fotos.slice(0, Number(alcance))
    const huellas = new Map<string, Huella>()
    let sinMirar = 0, miradas = 0, nuevas: Grupo[] = []
    try {
      setPaso({ texto: "Mirando tus fotos", hecho: 0, total: lista.length })
      for (let i = 0; i < lista.length && seguir.current; i += 6) {
        const lote = lista.slice(i, i + 6)
        await Promise.all(lote.map(async f => {
          let p = null
          try { p = aPixeles(await pedirImagen(f, 72, { modo: "fastFormat", red: false, segundos: 8 })) } catch { p = null }
          if (p) huellas.set(f.id, hacerHuella(p.bytes, p.ancho, p.alto))
          else sinMirar++
        }))
        miradas += lote.length
        if (i % 30 === 0) { setPaso({ texto: "Mirando tus fotos", hecho: miradas, total: lista.length }); await respirar() }
      }
      const miradasDeVerdad = lista.slice(0, miradas)
      const candidatas = candidatasRepetidas(miradasDeVerdad, huellas)
      const mismas: Grupo[] = []
      seguir.current = true
      for (let i = 0; i < candidatas.length && seguir.current; i++) {
        setPaso({ texto: "Comprobando cuáles son la misma foto", hecho: i, total: candidatas.length })
        const detalles = new Map<string, Detalle>()
        for (const f of candidatas[i]) {
          let p = null
          try {
            const local = await pedirImagen(f, 384, { modo: "highQualityFormat", red: false, segundos: 8 })
            p = aPixeles(local ?? await pedirImagen(f, 384, { modo: "highQualityFormat", red: true, segundos: 20 }))
          } catch { p = null }
          if (p) detalles.set(f.id, achicar(p.bytes, p.ancho, p.alto, LADO_DETALLE, LADO_DETALLE))
          else sinMirar++
        }
        mismas.push(...comprobarMismas(candidatas[i], detalles))
      }
      const checksums: Record<string, string> = {}
      const aLeer = mismas.flatMap(conGemela)
      for (let i = 0; i < aLeer.length && seguir.current; i++) {
        setPaso({ texto: "Mirando si son el mismo archivo", hecho: i, total: aLeer.length })
        const c = await checksum(aLeer[i], false)
        if (c) checksums[aLeer[i].id] = c
      }
      const albumes = aLeer.length > 0 ? await leerAlbumes(new Set(aLeer.map(f => f.id))) : {}
      const partes = repartir(mismas, miradasDeVerdad, huellas, checksums)
      setAnalisis({ ...partes, mismas, lista: miradasDeVerdad, huellas, miradas, sinMirar, checksums, albumes })
      marcas.poner(soloPaisajes ? [] : sugeridas(partes[tipo]))
      setTanda(0)
      nuevas = partes.parecidas.filter(g => g.clase === "tomas")
    } catch (e) { await avisarError("Al comparar fotos", e) }
    // Para saber cuáles son paisajes hay que buscar caras.
    if (soloPaisajes && nuevas.length > 0 && seguir.current) await buscarMejores(nuevas, false)
    setPaso(null)
  }

  async function bajarYComprobar() {
    seguir.current = true
    const nuevos: Record<string, string> = {}
    try {
      for (let i = 0; i < porBajar.length && seguir.current; i++) {
        setPaso({ texto: "Bajando para comprobar", hecho: i, total: porBajar.length })
        const c = await checksum(porBajar[i], true)
        if (c) nuevos[porBajar[i].id] = c
      }
      if (analisis) {
        const checksums = { ...analisis.checksums, ...nuevos }
        const partes = repartir(analisis.mismas, analisis.lista, analisis.huellas, checksums)
        const antes = new Set(grupos.flatMap(g => g.fotos.map(f => f.id)))
        setAnalisis({ ...analisis, ...partes, checksums })
        marcas.poner([...marcas.ids, ...[...sugeridas(partes.repetidas)].filter(id => !antes.has(id))])
      }
    } catch (e) { await avisarError("Al comprobar si son iguales", e) }
    setPaso(null)
  }

  // Todo lo elegido tiene una copia exacta que no se borra.
  function quedaCopiaExacta(): boolean {
    const marcadas = marcas.ids
    if (!analisis || marcas.elegidas(enPantalla).length === 0) return false
    return grupos.every(g => g.fotos.filter(f => marcadas.has(f.id)).every(f =>
      g.fotos.some(o => !marcadas.has(o.id) && !!analisis.checksums[f.id] && analisis.checksums[f.id] === analisis.checksums[o.id]
        && datosDistintos(f, o, analisis.albumes).length === 0)))
  }

  async function borrarAhora() {
    setOcupada(true)
    try {
      const elegidas = marcas.elegidas(enPantalla), completos = grupos.filter(g => g.fotos.every(f => marcas.ids.has(f.id))).length
      const aviso = esRepetidas && quedaCopiaExacta()
        ? "Queda una copia exactamente igual de todo lo que elegiste."
        : completos > 0
        ? "Ojo: en " + cuantas(completos, "grupo", "grupos") + " elegiste todas y no queda ninguna copia."
        : ""
      const ids = await borrar(elegidas, aviso)
      if (ids.length > 0) { quitar(ids); marcas.sacar(ids) }
    } catch (e) { await avisarError("Al borrar " + tipo, e) }
    setOcupada(false)
  }

  const cuerpo = paso
    ? <Avance texto={paso.texto} hecho={paso.hecho} total={paso.total} frenar={() => { seguir.current = false }} />
    : !analisis
      ? <VStack spacing={14}>
        <Text>
          {soloPaisajes
            ? "Busca tomas casi iguales donde no aparece ninguna cara: paisajes, lugares, comida o cosas. De cada grupo te propone la mejor, para que dejes una."
            : esRepetidas
            ? "Junta solo las que son exactamente el mismo archivo, guardado más de una vez."
            : "Junta la misma foto guardada con distinta resolución, para que dejes la mejor, y las varias tomas de lo mismo."}
        </Text>
        <Picker title="Cuántas mirar" value={alcance} onChanged={setAlcance} pickerStyle="segmented">
          <Text tag="300">300</Text>
          <Text tag="1000">1.000</Text>
          <Text tag="5000">5.000</Text>
          <Text tag="todas">Todas</Text>
        </Picker>
        <Text font="footnote" foregroundStyle="secondaryLabel">
          {"Empieza por las más nuevas. Tenés " + miles(biblio.fotos.length) + " fotos. La primera vez conviene probar con 300. Si dos fotos parecen iguales y alguna está solo en iCloud, la baja para comprobarlo."}
        </Text>
        <Button title="Empezar a comparar" systemImage="magnifyingglass" buttonStyle="borderedProminent" action={() => { sinDormir(analizar) }} />
      </VStack>
      : <VStack spacing={14}>
        <Text font="subheadline" foregroundStyle="secondaryLabel">
          {cuantas(grupos.length, "grupo", "grupos") + ": " + miles(visibles) + " de las " + miles(analisis.miradas) + " fotos que miré (" + porciento(visibles, analisis.miradas) + ")."
            + (analisis.sinMirar > 0 ? " No pude mirar " + miles(analisis.sinMirar) + " (" + porciento(analisis.sinMirar, analisis.miradas) + "), quizás porque están solo en iCloud." : "")
            + (esRepetidas && grupos.length > 0 ? " En cada grupo todas son el mismo archivo. Dejé una sin marcar." : "")
            + (!esRepetidas && mismas > 0 ? " " + (mismas === 1 ? "1 grupo es" : miles(mismas) + " grupos son") + " de la misma foto en archivos distintos (" + porciento(mismas, grupos.length) + "). Marqué las de menor resolución; si preferís dejar otra, cambialo tocándolas." : "")}
        </Text>
        {porBajar.length > 0
          ? <VStack spacing={6}>
            <Button title={"Bajar y comprobar las que faltan (" + miles(porBajar.length) + ")"} systemImage="icloud.and.arrow.down" buttonStyle="bordered" disabled={ocupada} action={() => { sinDormir(bajarYComprobar) }} />
            <Text font="footnote" foregroundStyle="secondaryLabel">Se ven iguales, pero están solo en iCloud. Hay que bajarlas para saber si son el mismo archivo. Conviene con Wi-Fi.</Text>
          </VStack>
          : null}
        {!esRepetidas && sinJuicio.length > 0
          ? <VStack spacing={6}>
            <Button title="Buscar la mejor de cada grupo" systemImage="wand.and.stars" buttonStyle="borderedProminent" disabled={ocupada} action={() => { sinDormir(() => buscarMejores(tomas, false)) }} />
            <Text font="footnote" foregroundStyle="secondaryLabel">{"Falta mirar " + cuantas(sinJuicio.length, "grupo", "grupos") + " de " + miles(tomas.length) + " (" + porciento(sinJuicio.length, tomas.length) + "). Se fija si salió borrosa, oscura o quemada, y en cada cara si sonríe, si cerró los ojos o si quedó cortada. Todo en tu iPhone. Puede tardar. La primera vez baja unos 17 MB."}</Text>
          </VStack>
          : null}
        {faltanVer.length > 0
          ? <Button title={"Bajar de iCloud y mirar las que faltan (" + miles(faltanVer.length) + ")"} systemImage="icloud.and.arrow.down" disabled={ocupada} action={() => { sinDormir(() => buscarMejores(tomas, true)) }} />
          : null}
        {!esRepetidas && !soloPaisajes && encontrados.length > 0
          ? <Picker title="Qué ver" value={vista} onChanged={(v: string) => { setVista(v as Vista); setTanda(0) }} pickerStyle="segmented">
            <Text tag="todas">Todas</Text>
            <Text tag="gente">Gente</Text>
            <Text tag="paisajes">Paisajes</Text>
            <Text tag="misma">Misma foto</Text>
          </Picker>
          : null}
        {conJuicio.length > 0
          ? <VStack spacing={8}>
            <Button title={malas.length > 0 ? "Elegir las que salieron mal (" + miles(malas.length) + ")" : "No encontré ninguna que haya salido mal"} systemImage="hand.thumbsdown" buttonStyle="bordered" disabled={malas.length === 0 || ocupada} action={() => marcas.sumar(malas)} />
            <Button title="Dejar solo la mejor de cada grupo" systemImage="hand.thumbsup" buttonStyle="bordered" disabled={ocupada} action={dejarLasMejores} />
          </VStack>
          : null}
        <Button title="Comparar de nuevo" action={() => setAnalisis(null)} />
        {grupos.length === 0
          ? <Vacio icono="checkmark.circle" titulo={"No encontré " + (vista === "paisajes" ? "paisajes repetidos" : vista === "gente" ? "tomas con gente" : tipo)} texto={sinJuicio.length > 0 && (vista === "paisajes" || vista === "gente") ? "Para separar gente y paisajes, primero tocá Buscar la mejor de cada grupo." : limitado ? "Miré solo las fotos que me permitiste ver. Para comparar todas: " + RUTA_PERMISO + "." : "Podés comparar de nuevo con más fotos."} />
          : null}
        {grupos.slice(pagina * porTanda, (pagina + 1) * porTanda).map((g, i) =>
          <VStack key={g.clave} spacing={6}>
            <CabezaGrupo grupo={g} juicio={juicioDe(g)} marcas={marcas} comparar={juicioDe(g) && juicioDe(g)!.personas.length > 0 ? () => setComparando(g.clave) : null} />
            <LineaCotejo cotejo={cotejar(g, analisis)} />
            <Grilla fotos={enOrden(g)} marcas={marcas} grupo={pagina * porTanda + i} recorrido={porGrupos} nota={f => notaDe(g, f)}
              pie={f => (g.clase === "misma" && puntos(f) === puntos(g.fotos[0]) && puntos(f) > puntos(g.fotos[g.fotos.length - 1]) ? "mejor · " : "") + (f.favorita ? "♥ " : "") + f.ancho + "×" + f.alto} />
          </VStack>)}
        {paginas > 1
          ? <HStack>
            <Button title="Anterior" disabled={pagina === 0} action={() => setTanda(pagina - 1)} />
            <Spacer />
            <Text font="footnote">{"Tanda " + (pagina + 1) + " de " + paginas}</Text>
            <Spacer />
            <Button title="Siguiente" disabled={pagina >= paginas - 1} action={() => setTanda(pagina + 1)} />
          </HStack>
          : null}
      </VStack>

  return <ScrollView
    navigationTitle={esRepetidas ? "Fotos repetidas" : soloPaisajes ? "Paisajes" : "Fotos parecidas"}
    navigationBarTitleDisplayMode="inline"
    toolbar={{ topBarLeading: <Encabezado volver={volver} /> }}
    safeAreaInset={analisis && !paso && grupos.length > 0 ? {
      bottom: { content: <BarraBorrar marcas={marcas} fotos={enPantalla} unidad="fotos" ocupada={ocupada} borrarAhora={borrarAhora} /> },
    } : undefined}
    sheet={{
      isPresented: abierto !== null,
      onChanged: (si: boolean) => { if (!si) setComparando(null) },
      content: abierto && juicioDe(abierto)
        ? <HojaCaras grupo={abierto} juicio={juicioDe(abierto)!} marcas={marcas} cerrar={() => setComparando(null)} />
        : <VStack />,
    }}
  >
    <VStack padding={16}>{cuerpo}</VStack>
  </ScrollView>
}

function FilaElegir({ titulo, detalle, marcada, alTocar, foto, renombrar }: {
  titulo: string; detalle: string; marcada: boolean; alTocar: () => void; foto?: Foto; renombrar?: () => void
}) {
  return <HStack spacing={12}>
    <HStack spacing={12} contentShape="rect" onTapGesture={alTocar} frame={{ maxWidth: "infinity", alignment: "leading" }}>
      <Image systemName={marcada ? "checkmark.circle.fill" : "circle"} foregroundStyle={marcada ? "systemBlue" : "tertiaryLabel"} />
      {foto ? <Miniatura foto={foto} lado={48} /> : null}
      <VStack alignment="leading" spacing={2}>
        <Text>{titulo}</Text>
        <Text font="footnote" foregroundStyle="secondaryLabel">{detalle}</Text>
      </VStack>
      <Spacer />
    </HStack>
    {renombrar
      ? <Button action={renombrar} buttonStyle="borderless"><Image systemName="pencil" foregroundStyle="systemBlue" /></Button>
      : null}
  </HStack>
}

async function crearVarios(lista: { titulo: string; fotos: Foto[] }[], avisar: (hecho: number) => void): Promise<void> {
  let nuevas = 0
  for (let i = 0; i < lista.length; i++) {
    nuevas += await guardarEnAlbum(lista[i].titulo, lista[i].fotos)
    avisar(i + 1)
  }
  await Dialog.alert({
    title: "Listo",
    message: cuantas(lista.length, "álbum armado", "álbumes armados") + ", con " + cuantas(nuevas, "foto agregada", "fotos agregadas") + ". Los ves en Fotos > Álbumes. Las fotos siguen también en tu galería.",
    buttonLabel: "Entendido",
  })
}

function PantallaFechas({ biblio, volver }: PropsPantalla) {
  const [modo, setModo] = useState("mes")
  const [elegidos, setElegidos] = useState<string[]>([])
  const [hecho, setHecho] = useState<number | null>(null)
  const sinCapturas = useMemo(() => biblio.fotos.filter(f => !f.captura), [biblio])
  const grupos = useMemo(() => agruparFechas(sinCapturas, modo), [sinCapturas, modo])

  async function crear() {
    const lista = grupos.filter(g => elegidos.includes(g.orden))
    const ok = await Dialog.confirm({
      title: "¿Armar " + cuantas(lista.length, "álbum", "álbumes") + "?",
      message: "Se crean en la app Fotos. No se mueve ni se borra ninguna foto.",
      cancelLabel: "Cancelar", confirmLabel: "Armar",
    })
    if (!ok) return
    setHecho(0)
    try { await crearVarios(lista, setHecho); setElegidos([]) }
    catch (e) { await avisarError("Al armar álbumes por fecha", e) }
    setHecho(null)
  }

  return <List
    navigationTitle="Álbumes por fecha"
    navigationBarTitleDisplayMode="inline"
    toolbar={{ topBarLeading: <Encabezado volver={volver} /> }}
  >
    <Section footer={<Text>Las capturas de pantalla no se incluyen.</Text>}>
      <Picker title="Un álbum por" value={modo} onChanged={(v: string) => { setModo(v); setElegidos([]) }} pickerStyle="segmented">
        <Text tag="mes">Mes</Text>
        <Text tag="anio">Año</Text>
      </Picker>
      {hecho !== null
        ? <Text>{"Armando: " + hecho + " de " + elegidos.length + " (" + porciento(hecho, elegidos.length) + ")"}</Text>
        : <Button title={elegidos.length === 0 ? "Elegí abajo qué álbumes querés" : "Armar " + cuantas(elegidos.length, "álbum", "álbumes")}
          disabled={elegidos.length === 0} action={() => { crear() }} />}
    </Section>
    <Section>
      {grupos.map(g => <FilaElegir
        key={g.orden}
        titulo={g.titulo}
        detalle={cuantas(g.fotos.length, "foto", "fotos") + " (" + porciento(g.fotos.length, sinCapturas.length) + ")"}
        marcada={elegidos.includes(g.orden)}
        alTocar={() => setElegidos(e => e.includes(g.orden) ? e.filter(x => x !== g.orden) : [...e, g.orden])}
      />)}
    </Section>
  </List>
}

function PantallaLugares({ biblio, volver }: PropsPantalla) {
  const [lugares, setLugares] = useState<Lugar[] | null>(null)
  const [conLugar, setConLugar] = useState(0)
  const [nombres, setNombres] = useState<Record<string, string>>({})
  const [elegidos, setElegidos] = useState<string[]>([])
  const [estado, setEstado] = useState("")
  const sigue = useRef(true)

  useEffect(() => {
    sigue.current = true
    async function buscar() {
      try {
        await respirar()
        const puntos: { foto: Foto; lat: number; lon: number }[] = []
        for (let i = 0; i < biblio.fotos.length && sigue.current; i++) {
          const f = biblio.fotos[i]
          const l = f.asset.location
          if (l && !f.captura) puntos.push({ foto: f, lat: l.latitude, lon: l.longitude })
          if (i % 500 === 499) await respirar()
        }
        if (!sigue.current) return
        setConLugar(puntos.length)
        setLugares(agruparLugares(puntos))
      } catch (e) { await avisarError("Al buscar lugares", e); setLugares([]) }
    }
    buscar()
    return () => { sigue.current = false }
  }, [])

  async function ponerNombre(l: Lugar): Promise<void> {
    const n = await Dialog.prompt({
      title: "¿Qué lugar es?", message: "Ese va a ser el nombre del álbum.",
      defaultValue: nombres[l.clave] ?? "", placeholder: "Por ejemplo: Bariloche",
      cancelLabel: "Cancelar", confirmLabel: "Guardar",
    })
    if (n && n.trim()) setNombres(x => ({ ...x, [l.clave]: n.trim() }))
  }

  async function buscarNombres() {
    if (!lugares) return
    const ok = await Dialog.confirm({
      title: "¿Buscar los nombres?",
      message: "Para saber cómo se llama cada zona, el iPhone le pregunta al servicio de mapas de Apple. Se manda la ubicación aproximada de cada zona, nunca las fotos. Si preferís no hacerlo, ponele nombre vos con el lápiz.",
      cancelLabel: "No", confirmLabel: "Buscar",
    })
    if (!ok) return
    const lista = lugares.slice(0, 30)
    for (let i = 0; i < lista.length && sigue.current; i++) {
      setEstado("Buscando nombres: " + (i + 1) + " de " + lista.length + " (" + porciento(i + 1, lista.length) + ")")
      const l = lista[i]
      if (nombres[l.clave]) continue
      try {
        const r = await Location.reverseGeocode({ latitude: Number(l.lat.toFixed(2)), longitude: Number(l.lon.toFixed(2)), locale: "es-AR" })
        const p = r && r[0]
        const n = p ? p.locality || p.administrativeArea || p.name : null
        if (n) setNombres(x => ({ ...x, [l.clave]: x[l.clave] ?? n }))
      } catch { /* sin nombre: queda el lápiz */ }
      await new Promise<void>(ok => setTimeout(() => ok(), 1200))
    }
    setEstado("")
  }

  async function crear() {
    if (!lugares) return
    const lista = lugares.filter(l => elegidos.includes(l.clave))
    if (lista.some(l => !nombres[l.clave])) {
      await Dialog.alert({ message: "Ponele nombre a los lugares elegidos con el lápiz, o tocá \"Buscar los nombres\".", buttonLabel: "Entendido" })
      return
    }
    // Dos zonas con el mismo nombre van al mismo álbum.
    const porNombre = new Map<string, Foto[]>()
    for (const l of lista) porNombre.set(nombres[l.clave], [...(porNombre.get(nombres[l.clave]) ?? []), ...l.fotos])
    const ok = await Dialog.confirm({
      title: "¿Armar " + cuantas(porNombre.size, "álbum", "álbumes") + "?",
      message: "Se crean en la app Fotos. No se mueve ni se borra ninguna foto.",
      cancelLabel: "Cancelar", confirmLabel: "Armar",
    })
    if (!ok) return
    try {
      await crearVarios([...porNombre].map(([titulo, fotos]) => ({ titulo, fotos })), n => setEstado("Armando: " + n + " de " + porNombre.size + " (" + porciento(n, porNombre.size) + ")"))
      setElegidos([])
    } catch (e) { await avisarError("Al armar álbumes por lugar", e) }
    setEstado("")
  }

  return <List
    navigationTitle="Álbumes por lugar"
    navigationBarTitleDisplayMode="inline"
    toolbar={{ topBarLeading: <Encabezado volver={volver} /> }}
  >
    <Section footer={<Text>
      {lugares ? miles(conLugar) + " de tus " + miles(biblio.fotos.length) + " fotos guardaron dónde se sacaron (" + porciento(conLugar, biblio.fotos.length) + ")." : ""}
    </Text>}>
      {lugares === null
        ? <Text>Buscando lugares…</Text>
        : estado
          ? <Text>{estado}</Text>
          : <Button title="Buscar los nombres" systemImage="map" disabled={lugares.length === 0} action={() => { buscarNombres() }} />}
      {lugares && !estado
        ? <Button title={elegidos.length === 0 ? "Elegí abajo qué lugares querés" : "Armar álbumes con " + cuantas(elegidos.length, "lugar", "lugares")}
          disabled={elegidos.length === 0} action={() => { crear() }} />
        : null}
    </Section>
    <Section>
      {(lugares ?? []).map((l, i) => <FilaElegir
        key={l.clave}
        foto={l.fotos[0]}
        titulo={nombres[l.clave] ?? "Lugar " + (i + 1)}
        detalle={cuantas(l.fotos.length, "foto", "fotos") + " (" + porciento(l.fotos.length, conLugar) + ") · " + fechaCorta(l.fotos[l.fotos.length - 1].fecha) + " a " + fechaCorta(l.fotos[0].fecha)}
        marcada={elegidos.includes(l.clave)}
        alTocar={() => setElegidos(e => e.includes(l.clave) ? e.filter(x => x !== l.clave) : [...e, l.clave])}
        renombrar={() => { ponerNombre(l) }}
      />)}
      {lugares && lugares.length === 0 ? <Text>No encontré lugares con suficientes fotos.</Text> : null}
    </Section>
  </List>
}

function PantallaPapeles({ biblio, volver, quitar }: PropsPantalla) {
  const [alcance, setAlcance] = useState("200")
  const [paso, setPaso] = useState<{ hecho: number; total: number; bajando: boolean } | null>(null)
  const [halladas, setHalladas] = useState<{ foto: Foto; texto: string }[] | null>(null)
  const [miradas, setMiradas] = useState(0)
  const [faltan, setFaltan] = useState<Foto[]>([])
  const [palabra, setPalabra] = useState("")
  const [ocupada, setOcupada] = useState(false)
  const marcas = usarMarcas(() => new Set())
  const seguir = useRef(true)
  useEffect(() => () => { seguir.current = false }, [])

  const camara = biblio.fotos.filter(f => !f.captura)
  const vivas = new Set(camara.map(f => f.id))
  const busco = palabra.trim().toLowerCase()
  const lista = (halladas ?? []).filter(h => vivas.has(h.foto.id) && (!busco || h.texto.includes(busco))).map(h => h.foto)

  async function imagenParaLeer(f: Foto, bajar: boolean): Promise<UIImage | null> {
    if (bajar) return pedirImagen(f, 1200, { modo: "highQualityFormat", red: true, segundos: 40 })
    const buena = await pedirImagen(f, 1200, { modo: "highQualityFormat", red: false, segundos: 8 })
    if (buena) return buena
    // La copia chica que guarda el teléfono sirve solo si alcanza para leer.
    const chica = await pedirImagen(f, 1200, { modo: "fastFormat", red: false, segundos: 5 })
    return chica && Math.max(chica.width, chica.height) >= 800 ? chica : null
  }

  // Sin bajar nada, mira lo que está en el teléfono. Con bajar, sigue con las que faltaron.
  async function leer(bajar: boolean) {
    seguir.current = true
    const mirar = bajar ? faltan.filter(f => vivas.has(f.id)) : camara.slice(0, Number(alcance))
    const res = bajar && halladas ? [...halladas] : []
    const sinLeer: Foto[] = []
    let hechas = 0
    try {
      for (const f of mirar) {
        if (!seguir.current) break
        if (bajar || hechas % 3 === 0) { setPaso({ hecho: hechas, total: mirar.length, bajando: bajar }); await respirar() }
        try {
          const img = await imagenParaLeer(f, bajar)
          if (!img) sinLeer.push(f)
          else {
            const buscarTexto = () => Vision.recognizeText(img, { recognitionLevel: "fast", recognitionLanguages: ["es-ES", "en-US"] })
            const r = await buscarTexto().catch(async e => {
              if (!oculta) throw e
              await hastaVolver()
              return buscarTexto()
            })
            if (r.text.replace(/\s/g, "").length >= LETRAS_PARA_PAPEL) res.push({ foto: f, texto: r.text.toLowerCase() })
          }
        } catch { sinLeer.push(f) }
        hechas++
      }
      res.sort((a, b) => b.foto.fecha - a.foto.fecha)
      setHalladas(res)
      if (bajar) setFaltan([...sinLeer, ...mirar.slice(hechas)])
      else { setFaltan(sinLeer); setMiradas(hechas) }
    } catch (e) { await avisarError("Al leer papeles", e) }
    setPaso(null)
  }

  async function aAlbum() {
    const elegidas = marcas.elegidas(lista), fotos = elegidas.length > 0 ? elegidas : lista
    const titulo = await Dialog.prompt({
      title: "Nombre del álbum", message: "Van " + cuantas(fotos.length, "foto", "fotos") + ". Siguen también en tu galería.",
      defaultValue: "Papeles y comprobantes", cancelLabel: "Cancelar", confirmLabel: "Armar",
    })
    if (!titulo || !titulo.trim()) return
    setOcupada(true)
    try { await crearVarios([{ titulo: titulo.trim(), fotos }], () => { }) }
    catch (e) { await avisarError("Al armar el álbum de papeles", e) }
    setOcupada(false)
  }

  async function borrarAhora() {
    setOcupada(true)
    try {
      const ids = await borrar(marcas.elegidas(lista), "")
      if (ids.length > 0) { quitar(ids); marcas.sacar(ids) }
    } catch (e) { await avisarError("Al borrar papeles", e) }
    setOcupada(false)
  }

  return <ScrollView
    navigationTitle="Papeles y comprobantes"
    navigationBarTitleDisplayMode="inline"
    toolbar={{ topBarLeading: <Encabezado volver={volver} /> }}
    safeAreaInset={halladas && !paso && lista.length > 0 ? {
      bottom: { content: <BarraBorrar marcas={marcas} fotos={lista} unidad="fotos" ocupada={ocupada} borrarAhora={borrarAhora} /> },
    } : undefined}
  >
    <VStack spacing={14} padding={16}>
      {paso
        ? <Avance texto={paso.bajando ? "Bajando y leyendo tus fotos" : "Leyendo el texto de tus fotos"} hecho={paso.hecho} total={paso.total} frenar={() => { seguir.current = false }} />
        : halladas === null
          ? <VStack spacing={14}>
            <Text>Busca fotos con bastante texto, como recibos, facturas o apuntes, para juntarlas en un álbum o borrarlas. El texto se lee en tu iPhone.</Text>
            <Picker title="Cuántas mirar" value={alcance} onChanged={setAlcance} pickerStyle="segmented">
              <Text tag="200">200</Text>
              <Text tag="500">500</Text>
              <Text tag="2000">2.000</Text>
            </Picker>
            <Text font="footnote" foregroundStyle="secondaryLabel">Empieza por las más nuevas. Es lo más lento de la app.</Text>
            <Button title="Empezar a leer" systemImage="doc.text.magnifyingglass" buttonStyle="borderedProminent" action={() => { sinDormir(() => leer(false)) }} />
          </VStack>
          : <VStack spacing={14}>
            <Text font="subheadline" foregroundStyle="secondaryLabel">
              {cuantas(lista.length, "foto con texto", "fotos con texto") + " de " + miles(miradas) + " que miré (" + porciento(lista.length, miradas) + ")."
                + (faltan.length > 0 ? " Quedaron sin leer " + miles(faltan.length) + " (" + porciento(faltan.length, miradas) + "), quizás porque están solo en iCloud." : "")}
            </Text>
            {faltan.length > 0
              ? <VStack spacing={6}>
                <Button title={"Bajar y leer las que faltan (" + miles(faltan.length) + ")"} systemImage="icloud.and.arrow.down" buttonStyle="bordered" disabled={ocupada} action={() => { sinDormir(() => leer(true)) }} />
                <Text font="footnote" foregroundStyle="secondaryLabel">Usa internet y puede tardar: conviene con Wi-Fi. Podés frenar cuando quieras.</Text>
              </VStack>
              : null}
            <TextField title="Buscar una palabra" prompt="Por ejemplo: factura" value={palabra} onChanged={setPalabra} textFieldStyle="roundedBorder" />
            <HStack>
              <BotonAlbum marcas={marcas} fotos={lista} ocupada={ocupada} armar={() => { aAlbum() }} />
              <Spacer />
              <Button title="Leer de nuevo" action={() => { setHalladas(null); marcas.poner([]) }} />
            </HStack>
            {lista.length === 0
              ? <Vacio icono="doc.text" titulo="No encontré papeles" texto="Probá con otra palabra o con más fotos." />
              : <Grilla fotos={lista} marcas={marcas} recorrido={() => deCorrido(lista)} />}
          </VStack>}
    </VStack>
  </ScrollView>
}

function PantallaCosas({ biblio, volver, quitar }: PropsPantalla) {
  const [memoria, setMemoria] = useState<Memoria | null>(null)
  const [alcance, setAlcance] = useState("300")
  const [paso, setPaso] = useState<{ texto: string; hecho: number; total: number } | null>(null)
  const [faltan, setFaltan] = useState<Foto[]>([])
  const [palabra, setPalabra] = useState("")
  const [cosa, setCosa] = useState<number | null>(null)
  const [tanda, setTanda] = useState(0)
  const [ocupada, setOcupada] = useState(false)
  const marcas = usarMarcas(() => new Set())
  const seguir = useRef(true)
  useEffect(() => {
    let viva = true
    leerMemoria().then(m => { if (viva) setMemoria(m) })
    return () => { viva = false; seguir.current = false }
  }, [])

  const camara = useMemo(() => biblio.fotos.filter(f => !f.captura), [biblio])
  const vistas = useMemo(() => memoria ? camara.filter(f => memoria[f.id]) : [], [camara, memoria])
  // Fotos por cosa, de la más encontrada a la menos.
  const grupos = useMemo(() => {
    const por = new Map<number, Foto[]>()
    for (const f of vistas) for (const [c, seguridad] of memoria![f.id]) {
      if (seguridad < SEGURIDAD_MINIMA || !COSAS[c]) continue
      if (por.has(c)) por.get(c)!.push(f)
      else por.set(c, [f])
    }
    return [...por].map(([c, fotos]) => ({ c, fotos })).sort((a, b) => b.fotos.length - a.fotos.length)
  }, [vistas])
  const busco = sinAcentos(palabra.trim()).split(/\s+/).filter(p => p.length > 0)
  const raiz = (p: string) => p.length > 3 ? p.replace(/(es|s)$/, "") : p
  const visibles = grupos.filter(g => busco.every(p => (" " + COSAS[g.c].busca).includes(" " + raiz(p))))
  const abierta = cosa === null ? null : grupos.find(g => g.c === cosa) ?? null
  const lista = abierta ? abierta.fotos : []
  const paginas = Math.max(1, Math.ceil(lista.length / FOTOS_POR_TANDA))
  const pagina = Math.min(tanda, paginas - 1)

  function abrir(c: number | null) { setCosa(c); setTanda(0); marcas.poner([]) }

  async function mirar(bajar: boolean) {
    seguir.current = true
    const pedidas = alcance === "todas" ? camara : camara.slice(0, Number(alcance))
    const m: Memoria = { ...(memoria ?? {}) }
    const { sinVer, error } = await recorrerFotos<Visto, Reconocedor<Visto>>({
      fotos: bajar ? faltan : pedidas.filter(f => !m[f.id]), lado: 416, bajar,
      texto: bajar ? "Bajando y mirando tus fotos" : "Mirando qué hay en tus fotos",
      abrir: abrirCosas, setPaso, sigue: () => seguir.current,
      anotar: (f, v) => { m[f.id] = v }, guardar: () => guardarMemoria(m),
    })
    if (error) await avisarError("Al reconocer animales y cosas", error)
    await guardarMemoria(m)
    setMemoria(m)
    setFaltan(sinVer)
    setPaso(null)
  }

  async function aAlbum() {
    const elegidas = marcas.elegidas(lista), fotos = elegidas.length > 0 ? elegidas : lista
    const titulo = await Dialog.prompt({
      title: "Nombre del álbum", message: "Van " + cuantas(fotos.length, "foto", "fotos") + ". Siguen también en tu galería.",
      defaultValue: abierta ? COSAS[abierta.c].nombre : "", cancelLabel: "Cancelar", confirmLabel: "Armar",
    })
    if (!titulo || !titulo.trim()) return
    setOcupada(true)
    try { await crearVarios([{ titulo: titulo.trim(), fotos }], () => { }) }
    catch (e) { await avisarError("Al armar el álbum", e) }
    setOcupada(false)
  }

  async function borrarAhora() {
    setOcupada(true)
    try {
      const ids = await borrar(marcas.elegidas(lista), "")
      if (ids.length > 0) { quitar(ids); marcas.sacar(ids) }
    } catch (e) { await avisarError("Al borrar", e) }
    setOcupada(false)
  }

  if (paso || !memoria) return <ScrollView
    navigationTitle="Animales y cosas" navigationBarTitleDisplayMode="inline"
    toolbar={{ topBarLeading: <Encabezado volver={volver} /> }}
  >
    <VStack padding={16}>
      {paso
        ? <Avance texto={paso.texto} hecho={paso.hecho} total={paso.total} frenar={() => { seguir.current = false }} />
        : <ProgressView />}
    </VStack>
  </ScrollView>

  if (abierta) return <ScrollView
    navigationTitle={COSAS[abierta.c].nombre} navigationBarTitleDisplayMode="inline"
    toolbar={{ topBarLeading: <Encabezado volver={() => abrir(null)} /> }}
    safeAreaInset={{
      bottom: { content: <BarraBorrar marcas={marcas} fotos={lista} unidad="fotos" ocupada={ocupada} borrarAhora={borrarAhora} /> },
    }}
  >
    <VStack spacing={14} padding={16}>
      <Text font="subheadline" foregroundStyle="secondaryLabel">
        {cuantas(lista.length, "foto", "fotos") + " de las " + miles(vistas.length) + " que miré (" + porciento(lista.length, vistas.length) + "). El reconocedor se puede equivocar: mirá antes de borrar."}
      </Text>
      <BotonAlbum marcas={marcas} fotos={lista} ocupada={ocupada} armar={() => { aAlbum() }} />
      <Grilla key={"tanda" + pagina} fotos={lista.slice(pagina * FOTOS_POR_TANDA, (pagina + 1) * FOTOS_POR_TANDA)} marcas={marcas} recorrido={() => deCorrido(lista)} />
      {paginas > 1
        ? <HStack>
          <Button title="Anterior" disabled={pagina === 0} action={() => setTanda(pagina - 1)} />
          <Spacer />
          <Text font="footnote">{"Tanda " + (pagina + 1) + " de " + paginas}</Text>
          <Spacer />
          <Button title="Siguiente" disabled={pagina >= paginas - 1} action={() => setTanda(pagina + 1)} />
        </HStack>
        : null}
    </VStack>
  </ScrollView>

  const pedidas = alcance === "todas" ? camara : camara.slice(0, Number(alcance))
  const nuevas = pedidas.filter(f => !memoria[f.id]).length
  return <List
    navigationTitle="Animales y cosas" navigationBarTitleDisplayMode="inline"
    toolbar={{ topBarLeading: <Encabezado volver={volver} /> }}
  >
    <Section
      header={<Text>Mirar mis fotos</Text>}
      footer={<Text>{"Se mira todo en tu iPhone. La primera vez baja el reconocedor, unos 6 MB. Empieza por las más nuevas y no mira dos veces la misma. No incluye capturas de pantalla."}</Text>}
    >
      <Picker title="Cuántas mirar" value={alcance} onChanged={setAlcance} pickerStyle="segmented">
        <Text tag="300">300</Text>
        <Text tag="1000">1.000</Text>
        <Text tag="5000">5.000</Text>
        <Text tag="todas">Todas</Text>
      </Picker>
      <Text foregroundStyle="secondaryLabel">
        {"Ya miré " + miles(vistas.length) + " de " + miles(camara.length) + " fotos (" + porciento(vistas.length, camara.length) + ")."}
      </Text>
      <Button title={nuevas > 0 ? "Mirar " + cuantas(nuevas, "foto", "fotos") : "Esas ya están todas miradas"} systemImage="eye" disabled={nuevas === 0} action={() => { sinDormir(() => mirar(false)) }} />
      {faltan.length > 0
        ? <Button title={"Bajar de iCloud y mirar las que faltan (" + miles(faltan.length) + ")"} systemImage="icloud.and.arrow.down" action={() => { sinDormir(() => mirar(true)) }} />
        : null}
    </Section>
    {vistas.length > 0
      ? <Section header={<Text>Qué encontré</Text>}>
        <TextField title="Buscar" prompt="Por ejemplo: perro, torta, celular" value={palabra} onChanged={setPalabra} />
        {visibles.map(g => <Opcion key={"cosa" + g.c} icono={g.c === 0 ? "person.2" : "photo"} color={g.c === 0 ? "systemBlue" : "systemGreen"}
          titulo={COSAS[g.c].nombre}
          detalle={cuantas(g.fotos.length, "foto", "fotos") + " (" + porciento(g.fotos.length, vistas.length) + ")"}
          abrir={() => abrir(g.c)} />)}
        {visibles.length === 0
          ? <Text foregroundStyle="secondaryLabel">{busco.length > 0 ? "No encontré eso. Conoce unas 80 cosas, como perro, auto, torta o celular. Para buscar a alguien por su cara, entrá a Personas." : "No encontré personas ni cosas conocidas en las que miré."}</Text>
          : null}
      </Section>
      : null}
  </List>
}

// ═════════════ PERSONAS ═════════════
type Persona = { clave: string; nombre: string | null; grupos: number[]; fotos: Foto[]; tapa: { foto: Foto; cara: Cara } }

// Junta las caras por grupo, y los grupos que tienen el mismo nombre. Primero las que tienen nombre, después las que más salen.
function armarPersonas(fotos: Foto[], m: MemoriaCaras): Persona[] {
  const por = new Map<string, Persona>()
  for (const f of fotos) for (const c of m.fotos[f.id] ?? []) {
    if (!c[6]) continue
    const nombre = m.nombres[c[6]] ?? null
    const clave = nombre ? "n:" + sinAcentos(nombre) : "g:" + c[6]
    const p = por.get(clave)
    if (!p) { por.set(clave, { clave, nombre, grupos: [c[6]], fotos: [f], tapa: { foto: f, cara: c } }); continue }
    if (!p.grupos.includes(c[6])) p.grupos.push(c[6])
    if (p.fotos[p.fotos.length - 1] !== f) p.fotos.push(f)
    if (c[2] * c[3] * c[4] > p.tapa.cara[2] * p.tapa.cara[3] * p.tapa.cara[4]) p.tapa = { foto: f, cara: c }
  }
  return [...por.values()].sort((a, b) => Number(!!b.nombre) - Number(!!a.nombre) || b.fotos.length - a.fotos.length)
}

// Muestra solo la cara, recortada de la foto.
function CaraRecortada({ foto, cara, lado, grande }: { foto: Foto; cara: Cara | CaraToma; lado: number; grande?: boolean }) {
  const [imagen, setImagen] = useState<UIImage | null>(null)
  useEffect(() => {
    let viva = true
    setImagen(null)
    encolar(async () => {
      if (!viva) return
      const o = { red: true, segundos: 20 }
      // Para verla grande, la cara tiene que llegar con unos 300 puntos.
      const pido = grande ? Math.round(Math.min(1600, Math.max(800, 300000 / Math.max(1, cara[2])))) : 800
      const entera = await pedirImagen(foto, pido, { ...o, modo: "highQualityFormat" }) ?? await pedirImagen(foto, 800, { modo: "fastFormat", red: false, segundos: 5 })
      if (!viva || !entera) return
      const w = entera.width, h = entera.height
      const mitad = Math.max(cara[2] * w, cara[3] * h) / 1000 * 0.7
      const x = (cara[0] + cara[2] / 2) * w / 1000, y = (cara[1] + cara[3] / 2) * h / 1000
      let recorte: UIImage | null = null
      try { recorte = entera.croppedTo({ x: x - mitad, y: y - mitad, width: mitad * 2, height: mitad * 2 }) } catch { }
      setImagen(recorte ?? entera)
    })
    return () => { viva = false }
  }, [foto.id, cara[0], cara[1]])
  return <ZStack frame={{ width: lado, height: lado }} background="secondarySystemGroupedBackground" clipShape={grande ? "rect" : "circle"}>
    {imagen
      ? <Image image={imagen} resizable={true} scaleToFill={true} frame={{ width: lado, height: lado }} clipped={true} />
      : <Image systemName="person" foregroundStyle="tertiaryLabel" />}
  </ZStack>
}

// Está siempre, apagado si no hay nada elegido: si apareciera al tocar la primera foto, movería la lista.
function BotonNoEs({ marcas, fotos, nombre, ocupada, sacar }: { marcas: Marcas; fotos: Foto[]; nombre: string | null; ocupada: boolean; sacar: () => void }) {
  const alguna = siguiendo(marcas, () => fotos.some(f => marcas.ids.has(f.id)))
  return <Button title={nombre ? "No es " + nombre : "No es la misma persona"} systemImage="person.crop.circle.badge.xmark" disabled={!alguna || ocupada} action={sacar} />
}

function PantallaPersonas({ biblio, volver, quitar }: PropsPantalla) {
  const [memoria, setMemoria] = useState<MemoriaCaras | null>(null)
  const [alcance, setAlcance] = useState("300")
  const [paso, setPaso] = useState<{ texto: string; hecho: number; total: number } | null>(null)
  const [faltan, setFaltan] = useState<Foto[]>([])
  const [palabra, setPalabra] = useState("")
  const [grupo, setGrupo] = useState<number | null>(null)
  const [sueltas, setSueltas] = useState(false)
  const [tanda, setTanda] = useState(0)
  const [ocupada, setOcupada] = useState(false)
  const marcas = usarMarcas(() => new Set())
  const seguir = useRef(true)
  useEffect(() => {
    let viva = true
    leerCaras().then(m => { if (viva) setMemoria(m) })
    return () => { viva = false; seguir.current = false }
  }, [])

  const camara = useMemo(() => biblio.fotos.filter(f => !f.captura), [biblio])
  const vistas = useMemo(() => memoria ? camara.filter(f => memoria.fotos[f.id]) : [], [camara, memoria])
  const personas = useMemo(() => memoria ? armarPersonas(vistas, memoria) : [], [vistas, memoria])
  const sinJuntar = useMemo(() => vistas.some(f => memoria!.fotos[f.id].some(c => !c[6])), [vistas])
  const busco = sinAcentos(palabra.trim())
  const solas = personas.filter(p => !p.nombre && p.fotos.length === 1)
  const visibles = personas.filter(p => busco ? !!p.nombre && sinAcentos(p.nombre).includes(busco) : sueltas || p.nombre || p.fotos.length > 1)
  const paginasCaras = Math.max(1, Math.ceil(visibles.length / FOTOS_POR_TANDA))
  const abierta = grupo === null ? null : personas.find(p => p.grupos.includes(grupo)) ?? null
  const lista = abierta ? abierta.fotos : []
  const paginas = abierta ? Math.max(1, Math.ceil(lista.length / FOTOS_POR_TANDA)) : paginasCaras
  const pagina = Math.min(tanda, paginas - 1)

  function abrir(g: number | null) { setGrupo(g); setTanda(0); marcas.poner([]) }

  // Trabaja sobre una copia: lo que está en pantalla no cambia hasta el final.
  const copia = (): MemoriaCaras => ({
    fotos: Object.fromEntries(Object.entries(memoria!.fotos).map(([id, cs]) => [id, cs.map(c => [...c] as Cara)])),
    nombres: { ...memoria!.nombres },
  })

  async function guardar(m: MemoriaCaras) {
    try { await guardarCaras(m) }
    catch (e) { await avisarError("Al guardar los nombres y las caras", e) }
    setMemoria(m)
  }

  async function mirar(bajar: boolean) {
    seguir.current = true
    const pedidas = alcance === "todas" ? camara : camara.slice(0, Number(alcance))
    const m = copia()
    const { sinVer, error } = await recorrerFotos<Cara[], Awaited<ReturnType<typeof abrirCaras>>>({
      fotos: bajar ? faltan : pedidas.filter(f => !m.fotos[f.id]), lado: 800, bajar,
      texto: bajar ? "Bajando y buscando caras" : "Buscando caras en tus fotos",
      abrir: abrirCaras, setPaso, sigue: () => seguir.current,
      anotar: (f, v) => { m.fotos[f.id] = v }, guardar: () => guardarCaras(m),
      alFinal: async r => {
        const todas = Object.values(m.fotos).flat()
        if (!todas.some(c => !c[6])) return
        setPaso({ texto: "Juntando las caras que se parecen", hecho: todas.length, total: todas.length })
        await respirar()
        await r.agrupar(todas)
      },
    })
    if (error) await avisarError("Al buscar caras", error)
    await guardar(m)
    setFaltan(sinVer)
    setPaso(null)
  }

  async function nombrar(p: Persona) {
    const escrito = await Dialog.prompt({
      title: p.nombre ? "Cambiar el nombre" : "¿Quién es?",
      message: "El nombre queda guardado solo en tu iPhone.",
      defaultValue: p.nombre ?? "", cancelLabel: "Cancelar", confirmLabel: "Guardar",
    })
    const nombre = (escrito ?? "").trim().replace(/\s+/g, " ")
    if (!nombre) return
    const otra = personas.find(x => x !== p && x.nombre && sinAcentos(x.nombre) === sinAcentos(nombre))
    if (otra && !await Dialog.confirm({
      title: "Ya tenés a " + otra.nombre, message: "¿Es la misma persona? Si es así, junto las fotos de las dos.",
      cancelLabel: "No, es otra", confirmLabel: "Sí, juntarlas",
    })) return
    const m = copia()
    for (const g of p.grupos) m.nombres[g] = otra ? otra.nombre! : nombre
    setTanda(0)
    await guardar(m)
  }

  // Saca de esta persona las fotos elegidas. Cada cara sacada queda en un grupo propio, para ponerle otro nombre.
  async function noEs(p: Persona) {
    const m = copia(), elegidas = marcas.elegidas(lista)
    let ultimo = Object.values(m.fotos).flat().reduce((n, c) => Math.max(n, c[6]), 0)
    for (const g of Object.keys(m.nombres)) ultimo = Math.max(ultimo, Number(g))
    for (const f of elegidas) for (const c of m.fotos[f.id]) if (p.grupos.includes(c[6])) c[6] = ++ultimo
    marcas.poner([])
    if (elegidas.length === lista.length) abrir(null)
    await guardar(m)
  }

  async function aAlbum(p: Persona) {
    const elegidas = marcas.elegidas(lista), fotos = elegidas.length > 0 ? elegidas : lista
    const titulo = await Dialog.prompt({
      title: "Nombre del álbum", message: "Van " + cuantas(fotos.length, "foto", "fotos") + ". Siguen también en tu galería.",
      defaultValue: p.nombre ?? "", cancelLabel: "Cancelar", confirmLabel: "Armar",
    })
    if (!titulo || !titulo.trim()) return
    setOcupada(true)
    try { await crearVarios([{ titulo: titulo.trim(), fotos }], () => { }) }
    catch (e) { await avisarError("Al armar el álbum", e) }
    setOcupada(false)
  }

  async function borrarAhora() {
    setOcupada(true)
    try {
      const ids = await borrar(marcas.elegidas(lista), "")
      if (ids.length > 0) { quitar(ids); marcas.sacar(ids) }
    } catch (e) { await avisarError("Al borrar", e) }
    setOcupada(false)
  }

  async function olvidar() {
    if (!await Dialog.confirm({
      title: "¿Olvidar todas las caras?", message: "Borra los nombres y las medidas de las caras que guardó la app. Tus fotos no se tocan.",
      cancelLabel: "Cancelar", confirmLabel: "Olvidar",
    })) return
    setFaltan([])
    await guardar({ fotos: {}, nombres: {} })
  }

  const cambiarTanda = paginas > 1
    ? <HStack>
      <Button title="Anterior" buttonStyle="borderless" disabled={pagina === 0} action={() => setTanda(pagina - 1)} />
      <Spacer />
      <Text font="footnote">{"Tanda " + (pagina + 1) + " de " + paginas}</Text>
      <Spacer />
      <Button title="Siguiente" buttonStyle="borderless" disabled={pagina >= paginas - 1} action={() => setTanda(pagina + 1)} />
    </HStack>
    : null

  if (paso || !memoria) return <ScrollView
    navigationTitle="Personas" navigationBarTitleDisplayMode="inline"
    toolbar={{ topBarLeading: <Encabezado volver={volver} /> }}
  >
    <VStack padding={16}>
      {paso
        ? <Avance texto={paso.texto} hecho={paso.hecho} total={paso.total} frenar={() => { seguir.current = false }} />
        : <ProgressView />}
    </VStack>
  </ScrollView>

  if (abierta) return <ScrollView
    navigationTitle={abierta.nombre ?? "¿Quién es?"} navigationBarTitleDisplayMode="inline"
    toolbar={{ topBarLeading: <Encabezado volver={() => abrir(null)} /> }}
    safeAreaInset={{
      bottom: { content: <BarraBorrar marcas={marcas} fotos={lista} unidad="fotos" ocupada={ocupada} borrarAhora={borrarAhora} /> },
    }}
  >
    <VStack spacing={14} padding={16}>
      <CaraRecortada foto={abierta.tapa.foto} cara={abierta.tapa.cara} lado={96} />
      <Button title={abierta.nombre ? "Cambiar el nombre" : "Ponerle nombre"} systemImage="pencil" buttonStyle="borderedProminent" disabled={ocupada} action={() => { nombrar(abierta) }} />
      <Text font="subheadline" foregroundStyle="secondaryLabel">
        {cuantas(lista.length, "foto", "fotos") + " de las " + miles(vistas.length) + " que miré (" + porciento(lista.length, vistas.length) + "). Puede confundir caras: si una no es, elegila y sacala de acá."}
      </Text>
      <BotonNoEs marcas={marcas} fotos={lista} nombre={abierta.nombre} ocupada={ocupada} sacar={() => { noEs(abierta) }} />
      <BotonAlbum marcas={marcas} fotos={lista} ocupada={ocupada} armar={() => { aAlbum(abierta) }} />
      <Grilla key={"tanda" + pagina} fotos={lista.slice(pagina * FOTOS_POR_TANDA, (pagina + 1) * FOTOS_POR_TANDA)} marcas={marcas} recorrido={() => deCorrido(lista)} />
      {cambiarTanda}
    </VStack>
  </ScrollView>

  const pedidas = alcance === "todas" ? camara : camara.slice(0, Number(alcance))
  const nuevas = pedidas.filter(f => !memoria.fotos[f.id]).length
  const lado = ladoCelda()
  return <ScrollView
    navigationTitle="Personas" navigationBarTitleDisplayMode="inline"
    toolbar={{ topBarLeading: <Encabezado volver={volver} /> }}
  >
    <VStack spacing={14} padding={16}>
      {personas.length > 0
        ? <TextField title="Buscar" prompt="Buscar por nombre" value={palabra} onChanged={x => { setPalabra(x); setTanda(0) }} textFieldStyle="roundedBorder" />
        : null}
      {visibles.length > 0
        ? <LazyVGrid columns={Array.from({ length: COLUMNAS }, () => ({ size: lado, spacing: 4 }))} spacing={14}>
          {visibles.slice(pagina * FOTOS_POR_TANDA, (pagina + 1) * FOTOS_POR_TANDA).map(p => <Button key={p.clave} buttonStyle="plain" action={() => abrir(p.grupos[0])}>
            <VStack spacing={4} contentShape="rect">
              <CaraRecortada foto={p.tapa.foto} cara={p.tapa.cara} lado={lado - 16} />
              <Text font="subheadline" lineLimit={1}>{p.nombre ?? "¿Quién es?"}</Text>
              <Text font="caption" foregroundStyle="secondaryLabel">{cuantas(p.fotos.length, "foto", "fotos") + " (" + porciento(p.fotos.length, vistas.length) + ")"}</Text>
            </VStack>
          </Button>)}
        </LazyVGrid>
        : personas.length > 0 ? <Text foregroundStyle="secondaryLabel">{busco ? "No hay nadie con ese nombre. Tocá una cara y ponéselo." : "Nadie sale en más de una foto de las que miré."}</Text>
          : vistas.length > 0 && !sinJuntar ? <Text foregroundStyle="secondaryLabel">No encontré caras en las que miré.</Text> : null}
      {cambiarTanda}
      {!busco && solas.length > 0
        ? <Button title={sueltas ? "Ocultar a quienes salen una sola vez" : "Ver también a quienes salen una sola vez (" + miles(solas.length) + ")"} action={() => { setSueltas(!sueltas); setTanda(0) }} />
        : null}
      <Text font="headline">Buscar caras en mis fotos</Text>
      <Picker title="Cuántas mirar" value={alcance} onChanged={setAlcance} pickerStyle="segmented">
        <Text tag="300">300</Text>
        <Text tag="1000">1.000</Text>
        <Text tag="5000">5.000</Text>
        <Text tag="todas">Todas</Text>
      </Picker>
      <Text font="subheadline" foregroundStyle="secondaryLabel">
        {"Ya miré " + miles(vistas.length) + " de " + miles(camara.length) + " fotos (" + porciento(vistas.length, camara.length) + ")."}
      </Text>
      <Button title={nuevas > 0 ? "Buscar en " + cuantas(nuevas, "foto", "fotos") : sinJuntar ? "Terminar de juntar las caras" : "Esas ya están todas miradas"} systemImage="person.crop.circle.badge.questionmark" buttonStyle="borderedProminent" disabled={nuevas === 0 && !sinJuntar} action={() => { sinDormir(() => mirar(false)) }} />
      {faltan.length > 0
        ? <Button title={"Bajar de iCloud y mirar las que faltan (" + miles(faltan.length) + ")"} systemImage="icloud.and.arrow.down" action={() => { sinDormir(() => mirar(true)) }} />
        : null}
      <Text font="footnote" foregroundStyle="secondaryLabel">El iPhone no comparte con otras apps los nombres que ya les pusiste a las personas en Fotos, así que acá se ponen de nuevo. Se mira todo en tu iPhone. La primera vez baja el reconocedor de caras, unos 14 MB. Si una persona aparece dos veces, poneles el mismo nombre y se juntan.</Text>
      {personas.length > 0 ? <Button title="Olvidar todas las caras" role="destructive" action={() => { olvidar() }} /> : null}
    </VStack>
  </ScrollView>
}

const BORRADAS_A_LA_VISTA = 40
function PantallaBorradas({ volver }: { volver: () => void }) {
  const [lista, setLista] = useState<ListaBorradas | null>(listaBorradas)
  const [ocupada, setOcupada] = useState(false)

  async function conCuidado(donde: string, tarea: () => Promise<void>) {
    setOcupada(true)
    try { await tarea() } catch (e) { await avisarError(donde, e) }
    setOcupada(false)
  }
  async function alDia(): Promise<ListaBorradas> {
    const antes = await leerBorradas()
    const l = await sinRecuperadas(antes)
    if (l !== antes) await guardarBorradas(l)
    setLista(l)
    return l
  }
  useEffect(() => { conCuidado("Al leer la lista de lo que borraste", async () => { await alDia() }) }, [])

  const guardar = () => conCuidado("Al guardar la lista", async () => {
    const l = await alDia()
    if (l.fotos.length === 0) return
    const ahora = Date.now()
    const d = diaYHora(ahora)
    const nombre = "Borradas del iPhone " + d.dia + " " + d.hora.slice(0, 5).replace(":", ".") + ".csv"
    const rutas = await DocumentPicker.exportFiles({ files: [{ data: Data.fromRawString(comoTabla(l.fotos))!, name: nombre }] })
    if (rutas.length === 0) return
    const nueva = { guardada: ahora, fotos: l.fotos }
    await guardarBorradas(nueva)
    setLista(nueva)
  })
  const copiar = () => conCuidado("Al copiar la lista", async () => {
    const l = await alDia()
    if (l.fotos.length === 0) return
    await Pasteboard.setString(comoTabla(l.fotos))
    await Dialog.alert({ title: "Lista copiada", message: "Ya la podés pegar en un chat o en una nota.", buttonLabel: "Entendido" })
  })
  const vaciar = () => conCuidado("Al vaciar la lista", async () => {
    const seguro = await Dialog.confirm({
      title: "¿Vaciar la lista?", message: "Se borra la lista, no las fotos. Si no la guardaste, no se puede recuperar.",
      cancelLabel: "Cancelar", confirmLabel: "Vaciar",
    })
    if (!seguro) return
    const nueva = { guardada: 0, fotos: [] }
    await guardarBorradas(nueva)
    setLista(nueva)
  })

  const fotos = lista ? lista.fotos : []
  const nuevas = lista ? fotos.filter(b => b.borrada > lista.guardada).length : 0
  const ultimas = fotos.slice(-BORRADAS_A_LA_VISTA).reverse()
  const nombreTipo = { foto: "Foto", live: "Live Photo", captura: "Captura", video: "Video" }
  return <List
    navigationTitle="Lo que borraste"
    navigationBarTitleDisplayMode="inline"
    toolbar={{ topBarLeading: <Encabezado volver={volver} /> }}
  >
    <Section footer={<Text>Si tus fotos también están en Google Fotos, lo que borrás del iPhone queda ahí. Con esta lista se pueden buscar. Tiene fecha, hora, tamaño y peso, no las fotos.</Text>}>
      <VStack alignment="leading" spacing={4}>
        <Text font="title2">{lista ? cuantas(fotos.length, "anotada", "anotadas") : "Leyendo…"}</Text>
        <Text font="subheadline" foregroundStyle="secondaryLabel">
          {fotos.length === 0 ? "Se anotan solas cuando borrás desde esta app."
            : miles(nuevas) + " sin guardar todavía (" + porciento(nuevas, fotos.length) + ")"}
        </Text>
      </VStack>
    </Section>
    {fotos.length > 0
      ? <Section footer={<Text>Se abre la pantalla de Archivos: elegí Google Drive y tocá Guardar. Si no ves Drive, abrí una vez la app de Drive y volvé. Va siempre la lista completa, sin las que recuperaste.</Text>}>
        <Button title="Guardar la lista en Drive" systemImage="square.and.arrow.up" disabled={ocupada} action={() => { guardar() }} />
        <Button title="Copiar la lista" systemImage="doc.on.doc" disabled={ocupada} action={() => { copiar() }} />
      </Section>
      : null}
    {fotos.length > 0
      ? <Section header={<Text>{fotos.length > ultimas.length ? "Las últimas " + ultimas.length + " de " + miles(fotos.length) + " (" + porciento(ultimas.length, fotos.length) + ")" : "Todas"}</Text>}>
        {ultimas.map(b => {
          const s = diaYHora(b.fecha)
          return <VStack key={b.id} alignment="leading" spacing={2}>
            <Text>{b.fecha ? fechaCorta(b.fecha) + " a las " + s.hora : "Sin fecha"}</Text>
            <Text font="footnote" foregroundStyle="secondaryLabel">
              {nombreTipo[b.tipo] + (b.nombre ? " " + b.nombre : "") + ", " + b.ancho + "×" + b.alto + ", " + (b.exacto ? "" : "≈") + peso(b.megas)}
            </Text>
          </VStack>
        })}
      </Section>
      : null}
    {fotos.length > 0
      ? <Section><Button title="Vaciar la lista" role="destructive" disabled={ocupada} action={() => { vaciar() }} /></Section>
      : null}
  </List>
}

function PantallaPrivacidad({ volver }: { volver: () => void }) {
  return <List
    navigationTitle="Tus fotos y los permisos"
    navigationBarTitleDisplayMode="inline"
    toolbar={{ topBarLeading: <Encabezado volver={volver} /> }}
  >
    <Section header={<Text>Qué permiso pide</Text>}>
      <Text>Acceso a todas tus fotos. Lo necesita para mostrarlas, compararlas, armar álbumes y borrar las que elijas.</Text>
      <Text>El permiso queda a nombre de Scripting, la app donde corre esta. Lo cambiás en Configuración, Privacidad y seguridad, Fotos, Scripting.</Text>
    </Section>
    <Section header={<Text>Qué hace con ellas</Text>}>
      <Text>Las mira en el teléfono. Este código no manda fotos a ningún lado ni guarda copias.</Text>
      <Text>Si una foto está solo en iCloud, el iPhone la baja para mostrártela.</Text>
      <Text>"Personas" y "Animales y cosas" usan reconocedores de otros autores que se bajan de GitHub. Corren en el teléfono, en una página sin acceso a internet. Guardan en el teléfono una lista de qué vieron en cada foto.</Text>
      <Text>Para elegir la mejor toma, "Parecidas" y "Paisajes" usan los mismos reconocedores y guardan en el teléfono qué encontraron en cada foto.</Text>
      <Text>"Personas" también guarda en el teléfono las medidas de cada cara y los nombres que escribas. No salen de ahí, y los borrás desde esa misma pantalla.</Text>
      <Text>Solo si tocás "Buscar los nombres" en Álbumes por lugar, se le pregunta a Apple cómo se llama cada zona.</Text>
    </Section>
    <Section header={<Text>Versiones nuevas</Text>}>
      <Text>Al abrir, la app pregunta en GitHub si hay una versión nueva. No manda nada tuyo. Solo la instala si leés los cambios y aceptás.</Text>
    </Section>
    <Section header={<Text>Cómo borra</Text>}>
      <Text>Elegís, confirmás en la app y después te pregunta el iPhone. Lo borrado queda unos 30 días en Fotos, en "Eliminado".</Text>
      <Text>La app anota en el teléfono qué borraste: fecha, hora, tamaño, peso y, si se puede, el nombre del archivo. Esa lista sale de ahí solo si la guardás o la copiás, y la vaciás desde "Lo que borraste".</Text>
    </Section>
  </List>
}

function Opcion({ icono, color, titulo, detalle, abrir }: { icono: string; color: "systemOrange" | "systemRed" | "systemPurple" | "systemBlue" | "systemGreen" | "systemIndigo" | "secondaryLabel"; titulo: string; detalle: string; abrir: () => void }) {
  return <Button action={abrir} buttonStyle="plain">
    <HStack spacing={14} contentShape="rect" padding={{ vertical: 4 }}>
      <Image systemName={icono} font="title2" foregroundStyle={color} frame={{ width: 34 }} />
      <VStack alignment="leading" spacing={2}>
        <Text font="headline">{titulo}</Text>
        <Text font="footnote" foregroundStyle="secondaryLabel">{detalle}</Text>
      </VStack>
      <Spacer />
      <Image systemName="chevron.right" foregroundStyle="tertiaryLabel" />
    </HStack>
  </Button>
}

function App({ sistema }: { sistema: Sistema }) {
  const cerrar = Navigation.useDismiss()
  const [pantalla, setPantalla] = useState<Pantalla>("inicio")
  const [biblio, setBiblio] = useState<Biblioteca | null>(null)
  const [analisis, setAnalisis] = useState<Analisis | null>(null)
  const [estado, setEstado] = useState<"bienvenida" | "leyendo" | "listo" | "sinPermiso">("bienvenida")
  const [limitado, setLimitado] = useState(false)

  async function empezar() {
    setEstado("leyendo")
    try {
      if (typeof Photos.fetchAssets !== "function") {
        await Dialog.alert({ title: "Falta actualizar", message: "Actualizá la app Scripting desde el App Store y volvé a abrir esto.", buttonLabel: "Entendido" })
        setEstado("bienvenida")
        return
      }
      const b = await leerConPaciencia()
      await leerPesos()
      try { await leerBorradas() } catch (e) { console.error("borradas", e) }
      const permiso = Photos.authorizationStatus("readWrite")
      if (permiso === "denied" || permiso === "restricted") { setEstado("sinPermiso"); return }
      setLimitado(permiso === "limited")
      setBiblio(b)
      setEstado("listo")
      Storage.set("yaEmpezo", true)
    } catch (e) {
      const permiso = Photos.authorizationStatus("readWrite")
      if (permiso === "denied" || permiso === "restricted") { setEstado("sinPermiso"); return }
      setEstado("bienvenida")
      if (esDePermiso(e)) setEstado("sinPermiso")
      else await avisarError("Al leer la galería", e)
    }
  }

  useEffect(() => {
    sistema.listo()
    if (Storage.get<boolean>("yaEmpezo")) empezar()
  }, [])

  function quitar(ids: string[]) {
    const s = new Set(ids)
    const queda = (f: Foto) => !s.has(f.id)
    setBiblio(b => b ? { fotos: b.fotos.filter(queda), videos: b.videos.filter(queda) } : b)
    setAnalisis(a => {
      if (!a) return a
      const limpiar = (gs: Grupo[]) => gs.map(g => ({ ...g, fotos: g.fotos.filter(queda) })).filter(g => g.fotos.length > 1)
      return { ...a, repetidas: limpiar(a.repetidas), parecidas: limpiar(a.parecidas), mismas: limpiar(a.mismas), lista: a.lista.filter(queda) }
    })
  }

  const volver = () => setPantalla("inicio")
  const salir = <Button title="Cerrar" action={() => cerrar()} />

  if (pantalla === "privacidad") return <NavigationStack><PantallaPrivacidad volver={volver} /></NavigationStack>

  if (pantalla === "borradas") return <NavigationStack><PantallaBorradas volver={volver} /></NavigationStack>

  if (!biblio || estado !== "listo") {
    return <NavigationStack>
      <VStack
        spacing={18}
        padding={24}
        navigationTitle="Ordenar mi galería"
        navigationBarTitleDisplayMode="inline"
        toolbar={{ cancellationAction: salir }}
        frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
      >
        <Image systemName="photo.on.rectangle.angled" font="largeTitle" foregroundStyle="systemBlue" />
        {estado === "leyendo"
          ? <VStack spacing={12}>
            <ProgressView />
            <Text>Leyendo tu galería…</Text>
          </VStack>
          : estado === "sinPermiso"
            ? <VStack spacing={12}>
              <Text font="headline">Falta el permiso para ver tus fotos</Text>
              <Text multilineTextAlignment="center">{"Dáselo en " + RUTA_PERMISO + ". Después volvé y tocá Reintentar."}</Text>
              <Button title="Reintentar" buttonStyle="borderedProminent" action={() => { empezar() }} />
            </VStack>
            : <VStack spacing={12}>
              <Text font="title2">Ordená tus fotos sin subirlas a ningún lado</Text>
              <Text multilineTextAlignment="center">El iPhone te va a pedir permiso para ver tus fotos. Elegí el acceso completo: la app las mira en tu teléfono y no borra nada sin que lo confirmes.</Text>
              <Button title="Empezar" buttonStyle="borderedProminent" action={() => { empezar() }} />
              <Button title="Qué hace con mis fotos" action={() => setPantalla("privacidad")} />
            </VStack>}
      </VStack>
    </NavigationStack>
  }

  const props: PropsPantalla = { biblio, volver, quitar }
  if (pantalla === "capturas") return <NavigationStack><PantallaCapturas {...props} /></NavigationStack>
  if (pantalla === "videos") return <NavigationStack><PantallaVideos {...props} /></NavigationStack>
  if (pantalla === "fechas") return <NavigationStack><PantallaFechas {...props} /></NavigationStack>
  if (pantalla === "lugares") return <NavigationStack><PantallaLugares {...props} /></NavigationStack>
  if (pantalla === "personas") return <NavigationStack><PantallaPersonas {...props} /></NavigationStack>
  if (pantalla === "cosas") return <NavigationStack><PantallaCosas {...props} /></NavigationStack>
  if (pantalla === "papeles") return <NavigationStack><PantallaPapeles {...props} /></NavigationStack>
  if (pantalla === "repetidas" || pantalla === "parecidas" || pantalla === "paisajes") {
    return <NavigationStack>
      <PantallaGrupos key={pantalla} {...props} limitado={limitado} tipo={pantalla === "repetidas" ? "repetidas" : "parecidas"} soloPaisajes={pantalla === "paisajes"} analisis={analisis} setAnalisis={setAnalisis} />
    </NavigationStack>
  }

  const total = biblio.fotos.length + biblio.videos.length
  const capturas = biblio.fotos.filter(f => f.captura).length
  const enGrupos = (gs: Grupo[]) => gs.reduce((n, g) => n + g.fotos.length, 0)
  return <NavigationStack>
    <List
      navigationTitle="Ordenar mi galería"
      toolbar={{ cancellationAction: salir, topBarTrailing: <Button title="Actualizar" systemImage="arrow.clockwise" action={() => { setAnalisis(null); empezar() }} /> }}
    >
      <Section footer={limitado ? <Text>{"La app ve solo las fotos que elegiste al dar el permiso, y compara solo esas. Para que vea todas: " + RUTA_PERMISO + ". Después cerrá y volvé a abrir esta app."}</Text> : undefined}>
        <VStack alignment="leading" spacing={4}>
          <Text font="title2">{miles(total) + " en tu galería"}</Text>
          <Text font="subheadline" foregroundStyle="secondaryLabel">
            {cuantas(biblio.fotos.length, "foto", "fotos") + " (" + porciento(biblio.fotos.length, total) + ") y " + cuantas(biblio.videos.length, "video", "videos") + " (" + porciento(biblio.videos.length, total) + ")"}
          </Text>
        </VStack>
      </Section>
      <Section header={<Text>Hacer lugar</Text>}>
        <Opcion icono="camera.viewfinder" color="systemOrange" titulo="Capturas viejas"
          detalle={cuantas(capturas, "captura", "capturas") + " en total (" + porciento(capturas, biblio.fotos.length) + " de tus fotos)"} abrir={() => setPantalla("capturas")} />
        <Opcion icono="square.on.square" color="systemRed" titulo="Repetidas"
          detalle={analisis ? cuantas(enGrupos(analisis.repetidas), "foto", "fotos") + " en grupos (" + porciento(enGrupos(analisis.repetidas), analisis.miradas) + " de las que miré)" : "El mismo archivo, guardado más de una vez"} abrir={() => setPantalla("repetidas")} />
        <Opcion icono="square.stack.3d.down.right" color="systemPurple" titulo="Parecidas"
          detalle={analisis ? cuantas(enGrupos(analisis.parecidas), "foto", "fotos") + " en grupos (" + porciento(enGrupos(analisis.parecidas), analisis.miradas) + " de las que miré)" : "Elegí la mejor de varias tomas"} abrir={() => setPantalla("parecidas")} />
        <Opcion icono="mountain.2" color="systemGreen" titulo="Paisajes" detalle="Tomas casi iguales y sin gente: dejá una" abrir={() => setPantalla("paisajes")} />
        <Opcion icono="video" color="systemBlue" titulo="Videos pesados"
          detalle={cuantas(biblio.videos.length, "video", "videos") + ", primero los que más ocupan"} abrir={() => setPantalla("videos")} />
      </Section>
      <Section>
        <Opcion icono="list.bullet.rectangle" color="secondaryLabel" titulo="Lo que borraste"
          detalle={listaBorradas && listaBorradas.fotos.length > 0 ? cuantas(listaBorradas.fotos.length, "anotada", "anotadas") + ", para buscarlas en Google Fotos" : "Una lista para buscarlas después en Google Fotos"} abrir={() => setPantalla("borradas")} />
      </Section>
      <Section header={<Text>Armar álbumes</Text>}>
        <Opcion icono="calendar" color="systemGreen" titulo="Por fecha" detalle="Un álbum por mes o por año" abrir={() => setPantalla("fechas")} />
        <Opcion icono="mappin.and.ellipse" color="systemRed" titulo="Por lugar" detalle="Viajes y lugares donde sacaste fotos" abrir={() => setPantalla("lugares")} />
        <Opcion icono="person.2" color="systemBlue" titulo="Personas" detalle="Tocá una cara, ponele nombre y mirá sus fotos" abrir={() => setPantalla("personas")} />
        <Opcion icono="pawprint" color="systemOrange" titulo="Animales y cosas" detalle="Fotos con perros, autos, comida y más" abrir={() => setPantalla("cosas")} />
        <Opcion icono="doc.text" color="systemIndigo" titulo="Papeles y comprobantes" detalle="Fotos con texto, buscables por palabra" abrir={() => setPantalla("papeles")} />
      </Section>
      <Section>
        <Opcion icono="lock" color="secondaryLabel" titulo="Tus fotos y los permisos" detalle="Qué ve la app y cómo borra" abrir={() => setPantalla("privacidad")} />
        <Opcion icono="arrow.down.circle" color="secondaryLabel" titulo="Buscar versión nueva" detalle={"Tenés la " + VERSION + ". Te muestra los cambios antes de instalar"} abrir={() => { sistema.buscar() }} />
        {sistema.anterior
          ? <Opcion icono="arrow.uturn.backward" color="secondaryLabel" titulo={"Volver a la " + sistema.anterior} detalle="Si la nueva te da problemas" abrir={() => { sistema.volver() }} />
          : null}
      </Section>
    </List>
  </NavigationStack>
}

// El arranque viejo podía mostrar la pantalla de la versión anterior después de actualizar.
// Lo cambia una sola vez por el que lo corrige, si llega entero. Si algo falla, queda el que estaba.
const ARRANQUE = { archivo: "https://raw.githubusercontent.com/danieliud/ordenar-galeria/main/arranque/2.tsx", sha256: "6658df4c3fe9a36e658a51497399c2cb9ec30403da6a8e26de12835c3357fad9" }
async function ponerArranqueAlDia(): Promise<void> {
  try {
    const huella = (t: string) => Crypto.sha256(Data.fromRawString(t)!).toHexString().toLowerCase()
    const ruta = Script.directory + "/index.tsx"
    const viejo = await FileManager.readAsString(ruta)
    if (huella(viejo) === ARRANQUE.sha256 || !viejo.includes("ORDENAR MI GALERÍA · arranque")) return
    // El arranque nuevo importa archivos con el nombre en una variable. Si Scripting no aceptara eso,
    // tampoco abriría este archivo, y seguiría la versión anterior sin tocar el arranque.
    const prueba = "prueba_arranque"
    await FileManager.writeAsString(Script.directory + "/" + prueba + ".tsx", "export const anda = true\n")
    try { await import("./" + prueba) } catch (e) { console.error("arranque", e) }
    await FileManager.remove(Script.directory + "/" + prueba + ".tsx")
    const r = await fetch(ARRANQUE.archivo, { timeout: 30 })
    if (!r.ok) return
    const nuevo = await r.text()
    if (huella(nuevo) !== ARRANQUE.sha256) return
    try {
      await FileManager.writeAsString(ruta, nuevo)
      if (huella(await FileManager.readAsString(ruta)) !== ARRANQUE.sha256) throw new Error("no se guardó bien")
    } catch (e) { await FileManager.writeAsString(ruta, viejo); throw e }
  } catch (e) { console.error("arranque", e) }
}

export async function abrir(sistema: Sistema): Promise<void> {
  try { AppEvents.scenePhase.addListener(cambioDeFase) } catch { }
  ponerArranqueAlDia()
  try {
    await Navigation.present({ element: <App sistema={sistema} />, modalPresentationStyle: "fullScreen" })
  } finally {
    try { AppEvents.scenePhase.removeListener(cambioDeFase) } catch { }
    try { Device.setWakeLockEnabled(false) } catch { }
  }
}
