# Resolutor de sudokus

Web que resuelve sudokus en el navegador. JavaScript sin dependencias ni compilación.

## Reglas

- Repositorio público. GitHub Pages publica la raíz de `main` en https://gacho24.github.io/Sudoku/: lo que se sube ahí se ve en la web.
- `resolutor.js`, `pistas.js` y `partida.js` no tocan la pantalla, para poder probarlos con Node.
- Se abre con `file://`: scripts clásicos, sin módulos. Cuidado con repetir nombres globales.
- Aspecto de Football Manager: cabecera clara, fondo azul oscuro, morado y rosa, iconos propios en `index.html` y poco texto fijo.

## Comandos

| Para | Orden |
|---|---|
| Arrancar | Abrir `index.html` |
| Probar | `node test.js` |

## Partes

| Archivo | Qué hay |
|---|---|
| `scripts/resolutor.js` | Reglas y búsqueda de soluciones |
| `scripts/pistas.js` | Pistas explicadas, nivel y sudokus nuevos |
| `scripts/partida.js` | Estado del tablero: deshacer, notas, fijar, leer lo pegado |
| `scripts/pintarTablero.js`, `scripts/app.js` | Tablero y eventos |
| `styles/` | Estilos |
| `imagenes/` | Fotos del README; rehacerlas si cambia el aspecto |
| `test.js` | Pruebas; llama a `test-pistas.js` y `test-partida.js` |
