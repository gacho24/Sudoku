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

function completar(tablero) {
  let indice = -1;
  let opciones;
  for (let i = 0; i < 81; i++) {
    if (tablero[i] !== 0) continue;
    const candidatas = [];
    for (let valor = 1; valor <= 9; valor++) {
      if (esAceptable(tablero, i, valor)) candidatas.push(valor);
    }
    if (candidatas.length === 0) return false;
    if (indice === -1 || candidatas.length < opciones.length) {
      indice = i;
      opciones = candidatas;
    }
  }

  if (indice === -1) return true;
  for (const valor of opciones) {
    tablero[indice] = valor;
    if (completar(tablero)) return true;
  }
  tablero[indice] = 0;
  return false;
}

function resolverSudoku(entrada) {
  if (!validarSudoku(entrada)) return null;
  const tablero = entrada.slice();
  return completar(tablero) ? tablero : null;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { validarSudoku, resolverSudoku };
}
