// Corre en una página oculta, sin acceso a internet. Recibe una foto chica y contesta qué ve.
(() => {
  const bytes = b64 => { const t = atob(b64), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u }
  const partes = {}
  let modelo = null

  // Los archivos llegan en base64, de a pedazos, porque la página no puede bajar nada.
  globalThis.recibir = (nombre, b64) => { (partes[nombre] ??= []).push(bytes(b64)); return true }
  const juntar = nombre => {
    const p = partes[nombre], u = new Uint8Array(p.reduce((n, x) => n + x.length, 0))
    let i = 0
    for (const x of p) { u.set(x, i); i += x.length }
    delete partes[nombre]
    return u
  }

  globalThis.preparar = async () => {
    if (modelo) return "wasm"
    const motor = URL.createObjectURL(new Blob([juntar("motor.wasm")], { type: "application/wasm" }))
    tf.setWasmPaths({ "tfjs-backend-wasm.wasm": motor, "tfjs-backend-wasm-simd.wasm": motor, "tfjs-backend-wasm-threaded-simd.wasm": motor })
    tf.env().set("WASM_HAS_MULTITHREAD_SUPPORT", false)
    if (!await tf.setBackend("wasm")) throw new Error("no arrancó el motor")
    await tf.ready()
    const j = JSON.parse(new TextDecoder().decode(juntar("modelo.json")))
    modelo = await tf.loadGraphModel(tf.io.fromMemory({
      modelTopology: j.modelTopology, weightSpecs: j.weightsManifest[0].weights, weightData: juntar("modelo.bin").buffer,
      format: j.format, generatedBy: j.generatedBy, convertedBy: j.convertedBy, signature: j.signature,
    }))
    return tf.getBackend()
  }

  // Devuelve [[cosa, seguridad 0 a 100, cuántas], ...], una vez por cosa.
  globalThis.mirar = async (b64, ancho, alto) => {
    const px = bytes(b64)
    if (px.length < ancho * alto * 4) throw new Error("foto incompleta")
    const rgb = new Float32Array(ancho * alto * 3)
    for (let i = 0, k = 0; k < rgb.length; i += 4) { rgb[k++] = px[i]; rgb[k++] = px[i + 1]; rgb[k++] = px[i + 2] }
    const salida = tf.tidy(() => {
      const foto = tf.tensor4d(rgb, [1, alto, ancho, 3])
      return modelo.execute(tf.image.resizeBilinear(foto, [512, 512]), ["tower_0/detections"])
    })
    const filas = await salida.array()
    salida.dispose()
    const mejor = new Map()
    for (const f of filas[0]) {
      const cosa = Math.round(f[5])
      if (!(f[4] >= 0.3) || cosa < 0 || cosa > 79) continue
      const m = mejor.get(cosa)
      if (m) { m[1] = Math.max(m[1], Math.round(f[4] * 100)); m[2]++ }
      else mejor.set(cosa, [cosa, Math.round(f[4] * 100), 1])
    }
    return JSON.stringify([...mejor.values()])
  }
})()
