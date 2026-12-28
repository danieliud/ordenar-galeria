// Corre en una página oculta, sin acceso a internet. Mira varias tomas de lo mismo y mide lo que hace mejor a una:
// si salió nítida y con buena luz y, en cada cara, si sonríe, si tiene los ojos abiertos y si está en foco.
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
  const json = nombre => JSON.parse(new TextDecoder().decode(juntar(nombre)))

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
    const r = { buscar: new faceapi.SsdMobilenetv1(), puntos: new faceapi.FaceLandmark68Net(), quien: new faceapi.FaceRecognitionNet(), gesto: new faceapi.FaceExpressionNet() }
    for (const n in r) r[n].loadFromWeightMap(tf.io.decodeWeights(juntar("caras-" + n + ".bin").buffer, json("caras-" + n + ".json")))
    const j = json("caras-ojos.json")
    r.ojos = await tf.loadGraphModel(tf.io.fromMemory({ modelTopology: j.modelTopology, weightSpecs: j.weightsManifest[0].weights, weightData: juntar("caras-ojos.bin").buffer }))
    redes = r
    return tf.getBackend()
  }

  // Nitidez: cuánto detalle fino se perdería si se la volviera a desenfocar. En una foto ya borrosa no se pierde casi nada.
  // Se mide por recuadros y en 4 direcciones, porque una foto movida es nítida en una sola. Vale el segundo recuadro
  // más nítido: así un retrato con el fondo desenfocado no cuenta como borroso.
  const MARGEN = 5, abs = Math.abs
  function nitidez(g, ancho, alto, [cx, cy, cw, ch], lado) {
    const ax = Math.max(MARGEN, Math.round(cx)), ay = Math.max(MARGEN, Math.round(cy))
    const bx = Math.min(ancho - MARGEN, Math.round(cx + cw)), by = Math.min(alto - MARGEN, Math.round(cy + ch))
    if (bx - ax < lado * 6 || by - ay < lado * 6) return 0
    const direcciones = [[1, 4], [ancho, 4], [ancho + 1, 3], [ancho - 1, 3]], cuadros = []
    for (let v = 0; v < lado; v++) for (let h = 0; h < lado; h++) {
      const x0 = ax + Math.floor(h * (bx - ax) / lado), x1 = ax + Math.floor((h + 1) * (bx - ax) / lado)
      const y0 = ay + Math.floor(v * (by - ay) / lado), y1 = ay + Math.floor((v + 1) * (by - ay) / lado)
      let detalle = 0, menor = 1
      for (const [paso, k] of direcciones) {
        let antes = 0, perdido = 0
        for (let y = y0; y < y1; y++) for (let i = y * ancho + x0, fin = y * ancho + x1; i < fin; i++) {
          const d = abs(g[i] - g[i - paso]), e = abs(g[i + k * paso] - g[i - (k + 1) * paso]) / (2 * k + 1)
          antes += d
          if (d > e) perdido += d - e
        }
        detalle += antes / ((y1 - y0) * (x1 - x0)) / 4
        menor = Math.min(menor, antes > 0 ? perdido / antes : 0)
      }
      cuadros.push([detalle, menor])
    }
    const utiles = cuadros.filter(c => c[0] > 1.5)
    return Math.round((utiles.length >= Math.min(4, lado) ? utiles : cuadros).map(c => c[1]).sort((a, b) => b - a)[1] * 100)
  }

  // Achica promediando, para medir todas las fotos con el mismo tamaño.
  function achicar(g, ancho, alto, lado) {
    const f = Math.max(ancho, alto) / lado
    if (f <= 1.02) return [g, ancho, alto]
    const w = Math.floor(ancho / f), h = Math.floor(alto / f), medio = new Float32Array(w * alto), s = new Float32Array(w * h)
    for (let y = 0; y < alto; y++) for (let x = 0; x < w; x++) {
      const a = x * f, b = a + f, i0 = Math.floor(a), i1 = Math.min(ancho, Math.ceil(b))
      let t = 0
      for (let i = i0; i < i1; i++) t += g[y * ancho + i] * (Math.min(b, i + 1) - Math.max(a, i))
      medio[y * w + x] = t / f
    }
    for (let y = 0; y < h; y++) {
      const a = y * f, b = a + f, j0 = Math.floor(a), j1 = Math.min(alto, Math.ceil(b))
      for (let j = j0; j < j1; j++) { const p = (Math.min(b, j + 1) - Math.max(a, j)) / f; for (let x = 0; x < w; x++) s[y * w + x] += medio[j * w + x] * p }
    }
    return [s, w, h]
  }

  // [nitidez 0 a 100, claro, quemado %, variación]. "claro" es el brillo (0 a 255) que supera solo el 5% de la foto.
  function tecnica(g, ancho, alto) {
    const n = g.length, cuenta = new Uint32Array(256)
    let suma = 0, cuadrados = 0
    for (const v of g) { cuenta[v | 0]++; suma += v; cuadrados += v * v }
    let claro = 255, arriba = 0, quemado = 0
    while (claro > 0 && (arriba += cuenta[claro]) < n * 0.05) claro--
    for (let v = 250; v < 256; v++) quemado += cuenta[v]
    const [s, w, h] = achicar(g, ancho, alto, 800)
    return [nitidez(s, w, h, [0, 0, w, h], 8), claro, Math.round(quemado / n * 100), Math.round(Math.sqrt(Math.max(0, cuadrados / n - (suma / n) ** 2)))]
  }

  const CHICA = 30       // lado mínimo de una cara, en puntos de la foto recibida
  const OJO_CHICO = 9    // ojos más angostos que esto no se miden
  const ESCALA = 200     // las 128 medidas de una cara se guardan como enteros de -127 a 127
  const aTexto = v => { let t = ""; for (const x of v) t += String.fromCharCode(Math.max(-127, Math.min(127, Math.round(x * ESCALA))) & 255); return btoa(t) }
  const deTexto = t => new Int8Array(bytes(t).buffer)

  // Cuánto está abierto cada ojo: alto sobre ancho, de 0 a 100. -1 si no se pudo medir.
  async function ojos(px, ancho, alto, p) {
    const centro = (a, b) => { let x = 0, y = 0; for (let i = a; i < b; i++) { x += p[i].x; y += p[i].y } return [x / (b - a), y / (b - a)] }
    const uno = centro(36, 42), otro = centro(42, 48), giro = Math.atan2(otro[1] - uno[1], otro[0] - uno[0]), co = Math.cos(giro), se = Math.sin(giro)
    const N = 64, buf = new Float32Array(2 * N * N * 3), medibles = []
    ;[[uno, 36], [otro, 42]].forEach(([[cx, cy], a], n) => {
      const largo = Math.hypot(p[a + 3].x - p[a].x, p[a + 3].y - p[a].y), lado = largo * 2
      if (largo >= OJO_CHICO) medibles.push(n)
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        // El segundo ojo va espejado: la red conoce uno solo.
        const u = ((n ? N - 1 - x : x) + 0.5) / N * lado - lado / 2, v = (y + 0.5) / N * lado - lado / 2
        const X = cx + u * co - v * se, Y = cy + u * se + v * co, x0 = Math.floor(X), y0 = Math.floor(Y), fx = X - x0, fy = Y - y0
        if (x0 < 0 || y0 < 0 || x0 + 1 >= ancho || y0 + 1 >= alto) continue
        const i = (y0 * ancho + x0) * 4, j = i + ancho * 4, k = ((n * N + y) * N + x) * 3
        for (let c = 0; c < 3; c++) buf[k + c] = ((px[i + c] * (1 - fx) + px[i + 4 + c] * fx) * (1 - fy) + (px[j + c] * (1 - fx) + px[j + 4 + c] * fx) * fy) / 255
      }
    })
    if (!medibles.length) return -1
    const entra = tf.tensor4d(buf, [2, N, N, 3]), sale = await redes.ojos.executeAsync(entra)
    const lista = Array.isArray(sale) ? sale : [sale], v = await lista.find(t => t.size === 2 * 228).data()
    tf.dispose([entra, ...lista])
    const abierto = n => { const d = (a, b) => Math.hypot(v[n * 228 + a * 3] - v[n * 228 + b * 3], v[n * 228 + a * 3 + 1] - v[n * 228 + b * 3 + 1]); return (d(3, 11) + d(4, 12) + d(5, 13)) / 3 / Math.max(d(0, 8), 1e-6) }
    return Math.round(Math.min(1, medibles.reduce((t, n) => t + abierto(n), 0) / medibles.length) * 100)
  }

  // La foto llega antes con recibir("foto"). Devuelve { t: [nitidez, claro, quemado, variación],
  // c: [[x, y, ancho, alto, seguridad, medidas, sonrisa, ojos, nitidez], ...] }, con lugares de 0 a 1000 y lo demás de 0 a 100.
  globalThis.toma = async (ancho, alto) => {
    const px = juntar("foto"), n = ancho * alto
    if (px.length < n * 4) throw new Error("foto incompleta")
    const rgb = new Int32Array(n * 3), g = new Float32Array(n)
    for (let i = 0, k = 0, j = 0; j < n; i += 4, j++) {
      g[j] = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]
      rgb[k++] = px[i]; rgb[k++] = px[i + 1]; rgb[k++] = px[i + 2]
    }
    const foto = tf.tensor3d(rgb, [alto, ancho, 3], "int32")
    try {
      const vistas = await redes.buscar.locateFaces(foto, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5, maxResults: 40 }))
      const c = []
      for (const v of vistas) {
        const b = v.box.clipAtImageBorders(ancho, alto)
        if (Math.min(b.width, b.height) < CHICA) continue
        const [recorte] = await faceapi.extractFaceTensors(foto, [b])
        if (!recorte) continue
        const puntos = await redes.puntos.detectLandmarks(recorte), gestos = await redes.gesto.predictExpressions(recorte)
        recorte.dispose()
        const suyos = puntos.shiftBy(b.x, b.y)
        // Con los ojos y la boca se endereza el recorte antes de medir la cara.
        const [derecha] = await faceapi.extractFaceTensors(foto, [suyos.align(null, { useDlibAlignment: false })])
        if (!derecha) continue
        const medidas = await redes.quien.computeFaceDescriptor(derecha)
        derecha.dispose()
        const mil = (n, t) => Math.round(n / t * 1000)
        c.push([mil(b.x, ancho), mil(b.y, alto), mil(b.width, ancho), mil(b.height, alto), Math.round(v.score * 100), aTexto(medidas),
          Math.round(gestos.happy * 100), await ojos(px, ancho, alto, suyos.positions),
          nitidez(g, ancho, alto, [b.x + b.width * 0.15, b.y + b.height * 0.2, b.width * 0.7, b.height * 0.7], 3)])
      }
      return JSON.stringify({ t: tecnica(g, ancho, alto), c })
    } finally { foto.dispose() }
  }

  // Dice qué caras son de la misma persona dentro de un grupo de tomas. Recibe con recibir("lista") un JSON
  // [[foto, medidas], ...] y devuelve un número de persona por cara. Dos caras de una misma foto nunca son la misma persona.
  const CERCA = 0.6
  globalThis.personas = () => {
    const caras = json("lista").map(([f, m]) => ({ f, v: Float32Array.from(deTexto(m), x => x / ESCALA) }))
    const grupo = caras.map((_, i) => i), fotos = caras.map(c => new Set([c.f])), pares = []
    for (let i = 0; i < caras.length; i++) for (let j = i + 1; j < caras.length; j++) {
      if (caras[i].f === caras[j].f) continue
      const a = caras[i].v, b = caras[j].v
      let d = 0
      for (let k = 0; k < 128 && d <= CERCA * CERCA; k++) { const x = a[k] - b[k]; d += x * x }
      if (d <= CERCA * CERCA) pares.push([d, i, j])
    }
    for (const [, i, j] of pares.sort((a, b) => a[0] - b[0])) {
      const a = grupo[i], b = grupo[j]
      if (a === b || [...fotos[b]].some(f => fotos[a].has(f))) continue
      for (const f of fotos[b]) fotos[a].add(f)
      for (let k = 0; k < grupo.length; k++) if (grupo[k] === b) grupo[k] = a
    }
    return JSON.stringify(grupo)
  }
})()
