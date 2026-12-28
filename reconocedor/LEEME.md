# Reconocedores

Los usan las pantallas "Personas", "Animales y cosas", "Parecidas" y "Paisajes". La app baja estos archivos una sola vez, comprueba su huella y los corre en una página oculta sin acceso a internet: las fotos no salen del teléfono.

| Archivo | De dónde sale | Licencia |
| --- | --- | --- |
| `tf.js` | TensorFlow.js 4.22.0, como lo empaqueta [Human](https://github.com/vladmandic/human) 3.3.6. Solo se cambió la última línea, para usarlo sin módulos. | Apache 2.0 y MIT |
| `motor.wasm` | `tfjs-backend-wasm-simd.wasm` de `@tensorflow/tfjs-backend-wasm` 4.22.0 | Apache 2.0 |
| `modelo.json`, `modelo.bin` | `centernet` de Human 3.3.6, convertido de [mobilenetv3_centernet](https://github.com/610265158/mobilenetv3_centernet). Reconoce las 80 clases de COCO. | Human lo distribuye con licencia MIT |
| `caras.js` | `face-api.esm-nobundle.js` de [face-api](https://github.com/vladmandic/face-api) 1.7.15. Solo se cambió de dónde toma TensorFlow.js y cómo se expone. | MIT |
| `caras-buscar.*` | `ssd_mobilenetv1_model` de face-api: encuentra las caras. | face-api lo distribuye con licencia MIT |
| `caras-puntos.*` | `face_landmark_68_model` de face-api: ubica ojos, nariz y boca, para enderezar la cara. | face-api lo distribuye con licencia MIT |
| `caras-quien.*` | `face_recognition_model` de face-api, convertido del de [dlib](https://github.com/davisking/dlib-models): da 128 medidas de una cara. | face-api lo distribuye con licencia MIT |
| `caras-gesto.*` | `face_expression_model` de face-api: dice si una cara sonríe. | face-api lo distribuye con licencia MIT |
| `caras-ojos.*` | `iris` de Human 3.3.6, convertido de MediaPipe Iris: con el contorno del ojo se sabe si está abierto. | Human lo distribuye con licencia MIT; MediaPipe es Apache 2.0 |
| `pagina.js`, `pagina-caras.js`, `pagina-tomas.js` | De este repositorio | |

Si cambia un archivo, hay que actualizar su huella en `MOTOR`, `ARCHIVOS_COSAS`, `ARCHIVOS_CARAS` o `ARCHIVOS_TOMAS`, dentro de la app.
