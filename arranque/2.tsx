// ORDENAR MI GALERÍA · arranque
// Este archivo abre la app y busca versiones nuevas. Casi nunca cambia.
// - Nunca instala nada sin mostrarte los cambios y que lo aceptes.
// - Siempre guarda la versión anterior, para poder volver.
// - Sin internet, abre la versión que ya tenés.
// - Comprueba que el código que corre sea el de la versión que dice tener.
// arranque 2
import { Script } from "scripting"

const ORIGEN = "https://raw.githubusercontent.com/danieliud/ordenar-galeria/main/"
const VERSION_INCLUIDA = "1.2.0"
const DIA = 86400000

type Casillero = "a" | "b"
type Ficha = { version: string; sha256: string }
type Novedad = { version: string; fecha: string; archivo: string; sha256: string; bytes: number; cambios: string[] }

const otro = (c: Casillero): Casillero => (c === "a" ? "b" : "a")
const ruta = (c: Casillero) => Script.directory + "/app_" + c + ".tsx"
const huella = (t: string) => Crypto.sha256(Data.fromRawString(t)!).toHexString().toLowerCase()

function mayor(a: string, b: string): boolean {
  const x = a.split(".").map(Number), y = b.split(".").map(Number)
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]
  return false
}

const ficha = (c: Casillero) => Storage.get<Ficha>("ficha_" + c)

// Un casillero sirve solo si el archivo es exactamente el que se guardó.
async function sirve(c: Casillero): Promise<boolean> {
  try {
    const f = ficha(c)
    return !!f && await FileManager.exists(ruta(c)) && huella(await FileManager.readAsString(ruta(c))) === f.sha256
  } catch { return false }
}

// Una versión que no abre no se vuelve a ofrecer ni queda como respaldo.
function descartar(c: Casillero) {
  Storage.set("salteada", ficha(c)!.version)
  Storage.remove("ficha_" + c)
}

function revisar(x: any): Novedad | null {
  const ok = x && x.formato === 1
    && typeof x.version === "string" && /^\d+\.\d+\.\d+$/.test(x.version)
    && x.archivo === "app/" + x.version + ".tsx"
    && typeof x.sha256 === "string" && /^[0-9a-f]{64}$/.test(x.sha256)
    && typeof x.bytes === "number" && x.bytes > 1000 && x.bytes < 600000
    && Array.isArray(x.cambios) && x.cambios.every((c: any) => typeof c === "string")
  return ok ? x as Novedad : null
}

async function buscarNovedad(actual: string, segundos: number): Promise<Novedad | null> {
  const r = await fetch(ORIGEN + "version.json", { timeout: segundos })
  if (!r.ok) throw new Error("El sitio contestó " + r.status)
  const n = revisar(await r.json())
  if (!n) throw new Error("La ficha de la versión nueva no es válida.")
  return mayor(n.version, actual) ? n : null
}

async function preguntar(n: Novedad, actual: string): Promise<boolean> {
  return Dialog.confirm({
    title: "Hay una versión nueva: " + n.version,
    message: "Tenés la " + actual + ". Qué cambia:\n\n" + n.cambios.map(c => "• " + c).join("\n")
      + "\n\nSe guarda la versión que tenés, por si querés volver.",
    cancelLabel: "Ahora no",
    confirmLabel: "Actualizar",
  })
}

// Baja la versión nueva al casillero que no se está usando. La actual no se toca.
async function instalar(n: Novedad, destino: Casillero): Promise<void> {
  const r = await fetch(ORIGEN + n.archivo, { timeout: 30 })
  if (!r.ok) throw new Error("El sitio contestó " + r.status)
  const texto = await r.text()
  if (huella(texto) !== n.sha256) throw new Error("La descarga llegó incompleta o cambiada, así que no se instaló.")
  await FileManager.writeAsString(ruta(destino), texto)
  Storage.set("ficha_" + destino, { version: n.version, sha256: n.sha256 })
  if (!await sirve(destino)) throw new Error("No se pudo guardar la versión nueva.")
  Storage.set("activo", destino)
}

// Scripting puede seguir usando el código anterior de un archivo que se reescribió. Por eso cada versión
// se abre desde un archivo con nombre propio, que sale de su contenido. Si ese camino no anda, usa el casillero.
const COPIA = /^app_[0-9a-f]{16}\.tsx$/
async function cargar(c: Casillero): Promise<any> {
  const f = ficha(c)!
  const nombre = "app_" + f.sha256.slice(0, 16)
  const camino = Script.directory + "/" + nombre + ".tsx"
  try {
    const texto = await FileManager.readAsString(ruta(c))
    if (!await FileManager.exists(camino) || await FileManager.readAsString(camino) !== texto) await FileManager.writeAsString(camino, texto)
    const m: any = await import("./" + nombre)
    if (typeof m?.abrir === "function" && esLaQueDice(m, f.version)) { await limpiar(); return m }
  } catch (e) { console.error("copia", e) }
  return c === "a" ? await import("./app_a") : await import("./app_b")
}

// Las versiones anteriores a la 1.3.1 no dicen cuál son, así que ahí no se puede comprobar.
const esLaQueDice = (m: any, version: string) => m.VERSION === version || (m.VERSION === undefined && mayor("1.3.1", version))

// Borra solo las copias propias que ya no corresponden a ningún casillero.
async function limpiar() {
  try {
    const quedan = [ficha("a"), ficha("b")].map(f => f ? "app_" + f.sha256.slice(0, 16) + ".tsx" : "")
    for (const x of await FileManager.readDirectory(Script.directory)) {
      const n = x.split("/").pop()!
      if (COPIA.test(n) && !quedan.includes(n)) await FileManager.remove(Script.directory + "/" + n)
    }
  } catch { }
}

const mensaje = (e: unknown) => (e instanceof Error ? e.message : String(e))

async function abrirCasillero(c: Casillero): Promise<void> {
  Storage.set("abriendo", c)
  const modulo = await cargar(c)
  const actual = ficha(c)!.version
  const alDia = esLaQueDice(modulo, actual)
  if (!alDia) await Dialog.alert({
    title: "Falta un paso para usar la " + actual,
    message: "Ya está guardada, pero Scripting todavía muestra la anterior. Cerrá Scripting del todo, deslizándola hacia arriba, y volvé a abrirla.",
    buttonLabel: "Entendido",
  })
  const hayAnterior = await sirve(otro(c))
  await modulo.abrir({
    version: alDia ? actual : modulo.VERSION ?? "anterior",
    anterior: hayAnterior ? ficha(otro(c))!.version : null,
    listo: () => { Storage.remove("abriendo") },
    buscar: async () => {
      try {
        const n = await buscarNovedad(actual, 10)
        if (!n) { await Dialog.alert({ message: "Ya tenés la última versión (" + actual + ").", buttonLabel: "Entendido" }); return }
        if (!await preguntar(n, actual)) return
        await instalar(n, otro(c))
        await Dialog.alert({ title: "Lista la " + n.version, message: "Cerrá y volvé a abrir la app para usarla.", buttonLabel: "Entendido" })
      } catch (e) {
        await Dialog.alert({ title: "No se pudo actualizar", message: mensaje(e) + "\n\nSeguís con la " + actual + ".", buttonLabel: "Entendido" })
      }
    },
    volver: async () => {
      const f = ficha(otro(c))
      if (!f || !await sirve(otro(c))) return
      const si = await Dialog.confirm({ title: "¿Volver a la " + f.version + "?", message: "Va a abrir con esa versión la próxima vez. No cambia nada en tus fotos.", cancelLabel: "Cancelar", confirmLabel: "Volver" })
      if (!si) return
      Storage.set("activo", otro(c))
      Storage.set("salteada", actual)
      await Dialog.alert({ message: "Cerrá y volvé a abrir la app.", buttonLabel: "Entendido" })
    },
  })
}

async function arrancar(): Promise<void> {
  // Primera vez, o reinstalación: registra la versión que vino incluida.
  let activo = Storage.get<Casillero>("activo") ?? "a"
  if (!await sirve(activo)) {
    if (await sirve(otro(activo))) activo = otro(activo)
    else {
      const texto = await FileManager.exists(ruta("a")) ? await FileManager.readAsString(ruta("a")) : ""
      // Tiene que ser la versión incluida, no un archivo dañado ni otra versión.
      if (!texto.slice(0, 200).includes("versión " + VERSION_INCLUIDA)) throw new Error("Los archivos de la app están dañados. Instalala de nuevo. Tus fotos no se tocaron.")
      Storage.set("ficha_a", { version: VERSION_INCLUIDA, sha256: huella(texto) })
      activo = "a"
    }
    Storage.set("activo", activo)
    Storage.remove("abriendo")
  }

  // Si la última vez no llegó a abrir, ofrece la anterior.
  if (Storage.get<string>("abriendo") === activo && await sirve(otro(activo))) {
    const vieja = ficha(otro(activo))!.version, mala = ficha(activo)!.version
    if (await Dialog.confirm({ title: "La última vez no terminó de abrir", message: "¿Volvemos de la " + mala + " a la " + vieja + "?", cancelLabel: "Probar de nuevo", confirmLabel: "Volver a la " + vieja })) {
      descartar(activo)
      activo = otro(activo)
      Storage.set("activo", activo)
    }
  }

  // Busca novedades sin demorar: si no contesta en 3 segundos, abre igual.
  const actual = ficha(activo)!.version
  try {
    const n = await buscarNovedad(actual, 3)
    const pausa = Storage.get<number>("pausa") ?? 0
    if (n && n.version !== Storage.get<string>("salteada") && Date.now() > pausa) {
      if (await preguntar(n, actual)) {
        try { await instalar(n, otro(activo)); activo = otro(activo) }
        catch (e) { await Dialog.alert({ title: "No se pudo actualizar", message: mensaje(e) + "\n\nSe abre la " + actual + ".", buttonLabel: "Entendido" }) }
      } else Storage.set("pausa", Date.now() + DIA)
    }
  } catch { /* sin internet o sin respuesta: sigue con la que hay */ }

  try {
    await abrirCasillero(activo)
  } catch (e) {
    const plan = otro(activo)
    if (!await sirve(plan)) throw e
    await Dialog.alert({ title: "La versión " + ficha(activo)!.version + " no abrió", message: mensaje(e) + "\n\nSe abre la " + ficha(plan)!.version + ".", buttonLabel: "Entendido" })
    descartar(activo)
    Storage.set("activo", plan)
    await abrirCasillero(plan)
  }
}

async function principal() {
  try { await arrancar() }
  catch (e) { await Dialog.alert({ title: "No se pudo abrir", message: mensaje(e), buttonLabel: "Entendido" }) }
  Script.exit()
}

principal()
