# Reconocedor de personas y cosas

Lo usa la pantalla "Personas y cosas". La app baja estos archivos una sola vez, comprueba su huella y los corre en una página oculta sin acceso a internet: las fotos no salen del teléfono.

| Archivo | De dónde sale | Licencia |
| --- | --- | --- |
| `tf.js` | TensorFlow.js 4.22.0, como lo empaqueta [Human](https://github.com/vladmandic/human) 3.3.6. Solo se cambió la última línea, para usarlo sin módulos. | Apache 2.0 y MIT |
| `motor.wasm` | `tfjs-backend-wasm-simd.wasm` de `@tensorflow/tfjs-backend-wasm` 4.22.0 | Apache 2.0 |
| `modelo.json`, `modelo.bin` | `centernet` de Human 3.3.6, convertido de [mobilenetv3_centernet](https://github.com/610265158/mobilenetv3_centernet). Reconoce las 80 clases de COCO. | Human lo distribuye con licencia MIT |
| `pagina.js` | De este repositorio | |

Si cambia un archivo, hay que actualizar su huella en `ARCHIVOS_RECONOCEDOR`, dentro de la app.
