# Resolutor de Sudoku

Aplicación en JavaScript para resolver sudokus de 9 × 9 en el navegador. Funciona sin conexión y sin instalar dependencias.

## Uso

1. Abre `index.html` en el navegador.
2. Introduce una cifra del 1 al 9 por casilla y deja en blanco las que quieras resolver.
3. Pulsa **Resolver** para completar el tablero. Puedes editarlo y volver a resolverlo o pulsar **Limpiar** para empezar de cero.

La aplicación avisa si hay valores inválidos o cifras repetidas en una fila, columna o caja de 3 × 3. Si las pistas cumplen esas reglas pero impiden completar el tablero, muestra «Este sudoku no tiene solución».

## Algoritmo

En cada intento, la aplicación lee las 81 casillas y representa los huecos con ceros. Tras validar las pistas, el algoritmo de retroceso (*backtracking*) trabaja sobre una copia del tablero.

En cada paso elige la casilla vacía más restringida, la que tiene menos cifras posibles. Prueba cada candidata y continúa de forma recursiva. Si alguna casilla se queda sin opciones, retrocede y prueba otra cifra. Devuelve la primera solución que encuentra o indica que ha agotado las posibilidades.

## Pruebas

Con Node.js instalado, ejecuta desde la raíz del repositorio

```sh
node test.js
```

Las pruebas comprueban dos resoluciones consecutivas, entradas inválidas, un sudoku sin solución y la solución esperada de un sudoku conocido, incluido el caso de recibirlo ya resuelto.

## GitHub Pages

Para publicar la aplicación, abre **Settings → Pages** en GitHub. En **Build and deployment**, elige **Deploy from a branch**, selecciona la rama `main` y la carpeta `/ (root)`, y pulsa **Save**. El archivo `index.html` está en la raíz y usa rutas relativas para los estilos y los scripts.
