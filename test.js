const assert = require("node:assert/strict");
const { validarSudoku, resolverSudoku } = require("./scripts/resolutor.js");

const entrada = Object.freeze([
  "530070000", "600195000", "098000060",
  "800060003", "400803001", "700020006",
  "060000280", "000419005", "000080079"
].join("").split("").map(Number));

const solucion = [
  "534678912", "672195348", "198342567",
  "859761423", "426853791", "713924856",
  "961537284", "287419635", "345286179"
].join("").split("").map(Number);

assert.deepEqual(resolverSudoku(entrada), solucion);
assert.deepEqual(resolverSudoku([...entrada].reverse()), [...solucion].reverse());
assert.equal(validarSudoku(solucion), true);
assert.deepEqual(resolverSudoku(solucion), solucion);

function comprobarInvalido(tablero) {
  assert.equal(validarSudoku(tablero), false);
  assert.equal(resolverSudoku(tablero), null);
}

comprobarInvalido(entrada.slice(1));
for (const valor of [-1, 10, 1.5, NaN, "3"]) {
  comprobarInvalido([valor, ...entrada.slice(1)]);
}
// Repeticion solo en fila, solo en columna o solo en caja.
for (const posicion of [4, 36, 10]) {
  const tablero = Array(81).fill(0);
  tablero[0] = 7;
  tablero[posicion] = 7;
  comprobarInvalido(tablero);
}

const imposible = [...entrada];
imposible[2] = 1;
assert.equal(validarSudoku(imposible), true);
assert.equal(resolverSudoku(imposible), null);

// Cumple las reglas pero no tiene salida: antes dejaba la página colgada medio minuto.
const callejon = Array.from(
  ".....5.8....6.1.43..........1.5........1.6...3.......553.....61........4.........",
  (cifra) => Number(cifra) || 0
);
const inicio = performance.now();
assert.equal(validarSudoku(callejon), true);
assert.equal(resolverSudoku(callejon), null);
assert.ok(performance.now() - inicio < 1500);

require("./test-pistas.js");
require("./test-partida.js");
console.log("Todas las pruebas han pasado.");
