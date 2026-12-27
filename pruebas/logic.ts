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
type Grupo = { clave: string; fotos: Foto[] }
type Analisis = { repetidas: Grupo[]; parecidas: Grupo[]; miradas: number; sinMirar: number }
type Lugar = { clave: string; lat: number; lon: number; fotos: Foto[] }
type Pantalla = "inicio" | "capturas" | "repetidas" | "parecidas" | "videos" | "fechas" | "lugares" | "papeles" | "privacidad"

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
  if (megas >= 1000) return (megas / 1000).toFixed(1).replace(".", ",") + " GB"
  return Math.max(1, Math.round(megas)) + " MB"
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

// Primer filtro de repetidas: rápido, solo propone. Después se comprueba de cerca.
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
  return armarGrupos(con, u.raiz)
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
    .map(g => ({ clave: g[0].id, fotos: g }))
    .sort((a, b) => b.fotos.length - a.fotos.length)
}

// Cuál conviene dejar: favorita, después Live, más grande, con ubicación guardada y más vieja.
function mejorPrimero(fotos: Foto[]): Foto[] {
  return [...fotos].sort((a, b) =>
    Number(b.favorita) - Number(a.favorita)
    || Number(b.live) - Number(a.live)
    || b.ancho * b.alto - a.ancho * a.alto
    || Number(b.asset.location != null) - Number(a.asset.location != null)
    || a.fecha - b.fecha)
}

type Detalle = Float32Array
const LADO_DETALLE = 48

function sonIguales(a: Detalle, b: Detalle): boolean {
  let suma = 0, max = 0
  const n = LADO_DETALLE * LADO_DETALLE
  for (let i = 0; i < n; i++) {
    const d = Math.abs(gris(a, i) - gris(b, i))
    suma += d
    if (d > max) max = d
  }
  return suma / n <= 3 && max <= 26
}

// Segundo filtro: compara de cerca cada candidata con la que se queda.
function comprobarRepetidas(candidatas: Foto[], detalles: Map<string, Detalle>): Grupo[] {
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


export{hacerHuella,candidatasRepetidas,agruparParecidas,agruparLugares,porciento,miles,duracion,peso}