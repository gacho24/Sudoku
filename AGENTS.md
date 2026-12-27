# Resolutor de sudokus

Web que resuelve sudokus en el navegador. JavaScript sin dependencias ni compilación.

## Reglas

- Se publica con GitHub Pages desde la raíz de `main`: lo que se sube ahí se ve en la web.
- La lógica de `resolutor.js` no toca la pantalla, para poder probarla con Node.

## Comandos

| Para | Orden |
|---|---|
| Arrancar | Abrir `index.html` |
| Probar | `node test.js` |

## Partes

| Archivo | Qué hay |
|---|---|
| `scripts/resolutor.js` | Algoritmo |
| `scripts/pintarTablero.js`, `scripts/app.js` | Tablero y eventos |
| `styles/` | Estilos |
| `test.js` | Pruebas |
