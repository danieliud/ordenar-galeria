# Ordenar mi galería

App para iPhone que encuentra capturas viejas, fotos repetidas o parecidas y videos pesados, propone la mejor de varias tomas, arma álbumes por fecha, por lugar o de papeles con texto, y busca fotos por persona, animal o cosa. Corre dentro de Scripting, una app gratuita del App Store con compras adentro, en iOS 17 o más nuevo.

- Mira las fotos en el teléfono: no las sube a ningún lado.
- Nunca borra sola: hay que confirmar en la app y otra vez en iOS.
- Anota en el teléfono qué borraste, para poder buscarlo después en Google Fotos. Esa lista sale de ahí solo si la persona la guarda o la copia.
- Cada versión nueva muestra qué cambia y se instala solo si la persona la acepta. La anterior queda guardada para poder volver.

**Estado:** la app se está probando en un iPhone. La actualización desde la app pasó las pruebas simuladas.

## Qué hay

| Archivo | Para qué |
| --- | --- |
| `index.tsx` | Arranque: abre la app y busca versiones nuevas. Casi nunca cambia. |
| `app_a.tsx`, `app_b.tsx` | Los dos lugares donde vive la app: la versión en uso y la anterior. |
| `fuente/` | Desde la 1.7.1, el código para leer. `app/` lleva el mismo código compacto, que arma `pruebas/compactar.mjs`. |
| `arranque/` | El arranque nuevo. La app lo pone en lugar de `index.tsx` al abrir la 1.3.1 o una más nueva. |
| `script.json` | Nombre, ícono y permisos para Scripting. |
| `version.json` | Cuál es la última versión, qué cambia y la huella de su archivo. |
| `app/` | El código de cada versión publicada. |
| `version-1.1/` | La versión de un solo archivo, sin actualizaciones. |
| `reconocedor/` | Los archivos que reconocen caras, animales y cosas, con su origen y sus licencias. |
| `pruebas/` | La simulación. |

El arranque lee `version.json` y `app/` desde la rama `main`, sin cuenta ni clave. Por eso las actualizaciones funcionan solo si el repositorio es público.

## Sacar una versión nueva

1. Crear `app/X.Y.Z.tsx`. Las primeras líneas tienen que decir "versión X.Y.Z", y `VERSION` tiene que ser la misma.
2. Actualizar `version.json`: versión, fecha, archivo, `sha256`, `bytes` y cambios.
3. Correr las pruebas.
4. Recién después, subir a `main`: desde ese momento se le ofrece a todos los que tienen la app.

`app_a.tsx` tiene que ser igual al archivo de la versión que figura en `VERSION_INCLUIDA`, dentro de `index.tsx`.

## Pruebas

Con Node 22: `cd pruebas && npm install && npm test`. `scripting.d.ts` está escrito a mano desde la documentación de Scripting; no es oficial.

`pruebas/webkit` prueba los reconocedores en el motor de Safari, corriendo en Linux. No reemplaza probarlo en un iPhone.
