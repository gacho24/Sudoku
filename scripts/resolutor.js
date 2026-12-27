// El cero representa una casilla vacía en el tablero numérico.
function validarSudoku(tablero) {
  if (!Array.isArray(tablero) || tablero.length !== 81) return false;
  for (let i = 0; i < 81; i++) {
    const valor = tablero[i];
    if (!Number.isInteger(valor) || valor < 0 || valor > 9) return false;
    if (valor !== 0 && !esAceptable(tablero, i, valor)) return false;
  }
  return true;
}

function esAceptable(tablero, indice, valor) {
  const fila = Math.floor(indice / 9);
  const columna = indice % 9;
  const inicioCaja = (fila - fila % 3) * 9 + columna - columna % 3;

  for (let i = 0; i < 9; i++) {
    const enFila = fila * 9 + i;
    const enColumna = i * 9 + columna;
    const enCaja = inicioCaja + Math.floor(i / 3) * 9 + i % 3;
    if (enFila !== indice && tablero[enFila] === valor) return false;
    if (enColumna !== indice && tablero[enColumna] === valor) return false;
    if (enCaja !== indice && tablero[enCaja] === valor) return false;
  }
  return true;
}

// Las 27 filas, columnas y cajas, con los índices de sus casillas.
const UNIDADES_SUDOKU = Array.from({ length: 27 }, (_, u) =>
  Array.from({ length: 9 }, (_, i) => {
    const n = u % 9;
    if (u < 9) return n * 9 + i;
    if (u < 18) return i * 9 + n;
    return Math.floor(n / 3) * 27 + (n % 3) * 3 + Math.floor(i / 3) * 9 + i % 3;
  })
);

// Retroceso: en cada paso prueba donde hay menos opciones, sea una casilla o el sitio de una cifra en su unidad.
// Mirar las dos cosas descarta enseguida los tableros imposibles. Para al llegar al tope de soluciones.
function buscarSoluciones(entrada, tope) {
  const tablero = entrada.slice();
  const usadas = Array(27).fill(0); // Un bit por cifra ya puesta en cada unidad.
  const deCasilla = Array.from({ length: 81 }, (_, i) => {
    const fila = Math.floor(i / 9);
    const columna = i % 9;
    return [fila, 9 + columna, 18 + Math.floor(fila / 3) * 3 + Math.floor(columna / 3)];
  });
  const soluciones = [];
  const marcar = (i, valor) => {
    for (const u of deCasilla[i]) usadas[u] ^= 1 << valor;
  };
  tablero.forEach((valor, i) => valor && marcar(i, valor));
  const libres = (i) => {
    const [fila, columna, caja] = deCasilla[i];
    return tablero[i] ? 0 : 0b1111111110 & ~(usadas[fila] | usadas[columna] | usadas[caja]);
  };

  function elegirPaso() {
    let mejor = null;
    const posibles = Array(81);
    for (let i = 0; i < 81; i++) {
      posibles[i] = libres(i);
      if (tablero[i]) continue;
      const pasos = [];
      for (let valor = 1; valor <= 9; valor++) if (posibles[i] & (1 << valor)) pasos.push([i, valor]);
      if (pasos.length < 2) return pasos;
      if (!mejor || pasos.length < mejor.length) mejor = pasos;
    }
    for (let u = 0; mejor && u < 27; u++) {
      for (let valor = 1; valor <= 9; valor++) {
        if (usadas[u] & (1 << valor)) continue;
        const pasos = [];
        for (const i of UNIDADES_SUDOKU[u]) if (posibles[i] & (1 << valor)) pasos.push([i, valor]);
        if (pasos.length < 2) return pasos;
        if (pasos.length < mejor.length) mejor = pasos;
      }
    }
    return mejor;
  }

  (function probar() {
    const pasos = elegirPaso();
    if (!pasos) {
      soluciones.push(tablero.slice());
      return;
    }
    for (const [i, valor] of pasos) {
      tablero[i] = valor;
      marcar(i, valor);
      probar();
      marcar(i, valor);
      tablero[i] = 0;
      if (soluciones.length >= tope) return;
    }
  })();
  return soluciones;
}

function resolverSudoku(entrada) {
  return validarSudoku(entrada) ? buscarSoluciones(entrada, 1)[0] ?? null : null;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { validarSudoku, esAceptable, buscarSoluciones, resolverSudoku };
}
