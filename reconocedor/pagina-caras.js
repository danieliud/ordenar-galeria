// Corre en una página oculta, sin acceso a internet. Busca caras en una foto y dice cuáles se parecen entre sí.
(() => {
  const bytes = b64 => { const t = atob(b64), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u }
  const partes = {}
  let redes = null

  // Los archivos y las fotos llegan en base64, de a pedazos, porque la página no puede bajar nada.
  globalThis.recibir = (nombre, b64) => { (partes[nombre] ??= []).push(bytes(b64)); return true }
  const juntar = nombre => {
    const p = partes[nombre], u = new Uint8Array(p.reduce((n, x) => n + x.length, 0))
    let i = 0
    for (const x of p) { u.set(x, i); i += x.length }
    delete partes[nombre]
    return u
  }

  globalThis.preparar = async () => {
    if (redes) return "wasm"
    const motor = URL.createObjectURL(new Blob([juntar("motor.wasm")], { type: "application/wasm" }))
    tf.setWasmPaths({ "tfjs-backend-wasm.wasm": motor, "tfjs-backend-wasm-simd.wasm": motor, "tfjs-backend-wasm-threaded-simd.wasm": motor })
    tf.env().set("WASM_HAS_MULTITHREAD_SUPPORT", false)
    if (!await tf.setBackend("wasm")) throw new Error("no arrancó el motor")
    await tf.ready()
    // Solo recibe números, nunca imágenes ni lienzos de la página.
    faceapi.env.setEnv({ Canvas: class { }, Image: class { }, Video: class { }, ImageData: class { }, CanvasRenderingContext2D: class { } })
    // Este TensorFlow viene sin los atajos que usa face-api.
    const atajo = (nombre, f) => { if (!tf.Tensor.prototype[nombre]) tf.Tensor.prototype[nombre] = f }
    for (const n of [1, 2, 3, 4]) atajo("as" + n + "D", function (...forma) { return tf.reshape(this, n === 1 ? [this.size] : forma) })
    atajo("toInt", function () { return tf.cast(this, "int32") })
    atajo("toFloat", function () { return tf.cast(this, "float32") })
    for (const n of ["add", "sub", "mul", "div", "mean", "max", "min", "reshape", "transpose", "expandDims", "squeeze"]) atajo(n, function (...x) { return tf[n](this, ...x) })
    const r = { buscar: new faceapi.SsdMobilenetv1(), puntos: new faceapi.FaceLandmark68Net(), quien: new faceapi.FaceRecognitionNet() }
    for (const n in r) {
      const pesos = JSON.parse(new TextDecoder().decode(juntar("caras-" + n + ".json")))
      r[n].loadFromWeightMap(tf.io.decodeWeights(juntar("caras-" + n + ".bin").buffer, pesos))
    }
    redes = r
    return tf.getBackend()
  }

  const CHICA = 36       // lado mínimo de una cara, en puntos de la foto recibida
  const ESCALA = 200     // las 128 medidas de una cara se guardan como enteros de -127 a 127
  const aTexto = v => { let t = ""; for (const x of v) t += String.fromCharCode(Math.max(-127, Math.min(127, Math.round(x * ESCALA))) & 255); return btoa(t) }
  const deTexto = t => new Int8Array(bytes(t).buffer)

  // La foto llega antes con recibir("foto"). Devuelve [[x, y, ancho, alto, seguridad, medidas], ...], con lugares de 0 a 1000.
  globalThis.caras = async (ancho, alto) => {
    const px = juntar("foto")
    if (px.length < ancho * alto * 4) throw new Error("foto incompleta")
    const rgb = new Int32Array(ancho * alto * 3)
    for (let i = 0, k = 0; k < rgb.length; i += 4) { rgb[k++] = px[i]; rgb[k++] = px[i + 1]; rgb[k++] = px[i + 2] }
    const foto = tf.tensor3d(rgb, [alto, ancho, 3], "int32")
    try {
      const vistas = await redes.buscar.locateFaces(foto, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5, maxResults: 40 }))
      const salen = []
      for (const v of vistas) {
        const c = v.box.clipAtImageBorders(ancho, alto)
        if (Math.min(c.width, c.height) < CHICA) continue
        const [recorte] = await faceapi.extractFaceTensors(foto, [c])
        if (!recorte) continue
        const puntos = await redes.puntos.detectLandmarks(recorte)
        recorte.dispose()
        // Con los ojos y la boca se endereza el recorte antes de medir la cara.
        const lugar = puntos.shiftBy(c.x, c.y).align(null, { useDlibAlignment: false })
        const [derecha] = await faceapi.extractFaceTensors(foto, [lugar])
        if (!derecha) continue
        const medidas = await redes.quien.computeFaceDescriptor(derecha)
        derecha.dispose()
        const mil = (n, t) => Math.round(n / t * 1000)
        salen.push([mil(c.x, ancho), mil(c.y, alto), mil(c.width, ancho), mil(c.height, alto), Math.round(v.score * 100), aTexto(medidas)])
      }
      return JSON.stringify(salen)
    } finally { foto.dispose() }
  }

  // Junta las caras que se parecen. Recibe con recibir("lista") un JSON [[medidas, grupo], ...]:
  // grupo es 0 si la cara es nueva.
  // Las que ya tenían grupo no se mueven. Devuelve el grupo de cada una.
  // Se mide la distancia media con todas las caras del grupo, no con su promedio: un grupo mezclado no atrae más caras.
  const CERCA = 0.54
  globalThis.agrupar = () => {
    const lista = JSON.parse(new TextDecoder().decode(juntar("lista")))
    const caras = lista.map(([m, g]) => {
      const v = Float32Array.from(deTexto(m), x => x / ESCALA)
      return { v, largo: v.reduce((n, x) => n + x * x, 0), g, fija: g > 0 }
    })
    const grupos = new Map()
    let ultimo = 0
    const sumar = (c, signo) => {
      let g = grupos.get(c.g)
      if (!g) grupos.set(c.g, g = { suma: new Float32Array(128), centro: new Float32Array(128), varia: 0, cuadrados: 0, n: 0, viejo: false })
      for (let i = 0; i < 128; i++) g.suma[i] += signo * c.v[i]
      g.cuadrados += signo * c.largo
      g.n += signo
      if (g.n === 0) { grupos.delete(c.g); return }
      // Cuánto varían entre sí las caras del grupo.
      let largo = 0
      for (let i = 0; i < 128; i++) { g.centro[i] = g.suma[i] / g.n; largo += g.centro[i] ** 2 }
      g.varia = Math.max(0, g.cuadrados / g.n - largo)
    }
    for (const c of caras) if (c.fija) { sumar(c, 1); grupos.get(c.g).viejo = true; ultimo = Math.max(ultimo, c.g) }
    const distancia = (v, g, tope, extra) => {
      let d = g.varia + (extra || 0)
      if (d > tope) return Infinity
      for (let i = 0; i < 128; i++) { const x = v[i] - g.centro[i]; d += x * x; if (d > tope) return Infinity }
      return d
    }
    const nuevas = caras.filter(c => !c.fija)
    for (let vuelta = 0; vuelta < 4; vuelta++) {
      let cambios = 0
      for (const c of nuevas) {
        const antes = c.g
        if (c.g) sumar(c, -1)
        let mejor = 0, d = CERCA * CERCA
        for (const [id, g] of grupos) {
          const x = distancia(c.v, g, d)
          if (x < d) { d = x; mejor = id }
        }
        c.g = mejor || (grupos.has(antes) || !antes ? ++ultimo : antes)
        sumar(c, 1)
        if (c.g !== antes) cambios++
      }
      if (!cambios) break
    }
    // Une grupos que quedaron separados. Nunca une dos que ya existían: eso lo decide la persona con el nombre.
    const tope = CERCA * CERCA
    for (const [id, g] of [...grupos].filter(x => !x[1].viejo).sort((a, b) => a[1].n - b[1].n)) {
      const suyas = nuevas.filter(c => c.g === id)
      const centro = g.centro.slice()
      let mejor = 0, d = tope
      for (const [otro, h] of grupos) {
        if (otro === id) continue
        const x = distancia(centro, h, d, g.varia)
        if (x < d) { d = x; mejor = otro }
      }
      if (mejor) for (const c of suyas) { sumar(c, -1); c.g = mejor; sumar(c, 1) }
    }
    return JSON.stringify(caras.map(c => c.g))
  }
})()
