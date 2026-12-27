# Resolutor de Sudoku

Resuelve sudokus de 9 × 9, explica el siguiente paso y crea otros nuevos. Funciona en el navegador, en ordenador y en móvil, sin instalar nada.

### [▶ Abrir la aplicación](https://gacho24.github.io/Sudoku/)

![Una pista explicada: en esta caja, el 5 solo cabe aquí](imagenes/pista.png)

## Qué hace

- **Resolver** rellena los huecos y **Quitar** los vuelve a vaciar.
- **Pista** ilumina la zona y explica por qué va ahí esa cifra.
- **Nuevo** crea un sudoku fácil, medio o difícil.
- **Pegar** lee 81 casillas seguidas, con 0 o punto en los huecos. **Copiar** hace lo contrario.
- **Jugar** fija las cifras y pone en marcha el reloj. **Editar** las suelta.
- **Revisar** marca en rojo las cifras que están mal.
- **Notas** apunta cifras pequeñas y **Posibles** enseña las que caben en cada casilla.

La barra de arriba avisa si hay cifras repetidas y dice si el sudoku tiene una solución, varias o ninguna. La partida se guarda solo en tu navegador: no se envía nada a ningún sitio.

| Cifras posibles | En el móvil |
|:---:|:---:|
| <img src="imagenes/posibles.png" alt="Tablero con las cifras posibles de cada casilla" width="560"> | <img src="imagenes/movil.png" alt="La aplicación en un móvil" width="190"> |

## Usarlo sin conexión

Descarga el repositorio y abre `index.html`. Es HTML, CSS y JavaScript, sin dependencias.

## Cómo resuelve

Usa retroceso (*backtracking*) sobre una copia del tablero. En cada paso busca dónde hay menos opciones: una casilla con pocas cifras posibles, o una cifra con pocos sitios en su fila, columna o caja. Prueba cada opción y, si se queda sin salida, retrocede. Mirar las dos cosas descarta enseguida los sudokus sin solución.

El nivel depende de los pasos que hacen falta para completarlo sin probar.

## Pruebas

Con Node.js instalado:

```sh
node test.js
```

Comprueban las soluciones, las entradas inválidas, los sudokus sin salida, las pistas, los sudokus nuevos y el estado del tablero.
