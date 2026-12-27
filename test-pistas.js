const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");
const { validarSudoku, resolverSudoku } = require("./scripts/resolutor.js");
const {
  candidatas, conflictos, contarSoluciones, siguientePista, nivel, generarSudoku
} = require("./scripts/pistas.js");

function tablero(...filas) {
  return Object.freeze(Array.from(filas.join(""), Number));
}

const entrada = tablero(
  "530070000", "600195000", "098000060",
  "800060003", "400803001", "700020006",
  "060000280", "000419005", "000080079"
);
const solucion = tablero(
  "534678912", "672195348", "198342567",
  "859761423", "426853791", "713924856",
  "961537284", "287419635", "345286179"
);
const vacio = Object.freeze(Array(81).fill(0));
const repetidas = Object.freeze(vacio.map((_, i) => [0, 4, 10, 36].includes(i) ? 7 : 0));
const imposible = Object.freeze(entrada.map((v, i) => i === 2 ? 1 : v));

assert.deepEqual(candidatas(entrada, 0), []);
assert.deepEqual(candidatas(entrada, 2), [1, 2, 4]);
assert.deepEqual(candidatas(vacio, 80), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
assert.deepEqual(conflictos(entrada), []);
assert.deepEqual(conflictos(repetidas), [0, 4, 10, 36]);
assert.equal(validarSudoku(imposible), true);
for (const invalido of [repetidas, imposible, entrada.slice(1), [10, ...entrada.slice(1)]]) {
  assert.equal(contarSoluciones(invalido), 0);
  assert.equal(siguientePista(invalido), null);
  assert.equal(nivel(invalido), null);
}
assert.equal(contarSoluciones(solucion), 1);
assert.equal(contarSoluciones(entrada), 1);
assert.equal(contarSoluciones(vacio), 2);
for (const tope of [0, 1, 3]) assert.equal(contarSoluciones(vacio, tope), tope);
assert.equal(nivel(vacio), null);
assert.equal(siguientePista(solucion), null);
assert.equal(nivel(entrada), "facil");

let actual = entrada;
for (const _ of entrada.filter(v => v === 0)) {
  const paso = siguientePista(actual);
  assert.ok(paso);
  assert.equal(actual[paso.indice], 0);
  assert.equal(paso.valor, solucion[paso.indice]);
  assert.notEqual(paso.tecnica, "avanzada");
  actual = Object.freeze(actual.map((v, i) => i === paso.indice ? paso.valor : v));
}
assert.deepEqual(actual, solucion);

function conservar(indices) {
  return Object.freeze(solucion.map((v, i) => indices.includes(i) ? v : 0));
}

// La casilla 0 admite varias explicaciones, incluso con soluciones múltiples.
const fila = [1, 2, 3, 4, 5, 6, 7, 8];
const columna = [9, 18, 27, 36, 45, 54, 63, 72];
const caja = [1, 2, 9, 10, 11, 18, 19, 20];
for (const [unidad, grupo, otras] of [
  ["caja", caja, [...fila, ...columna]],
  ["fila", fila, columna],
  ["columna", columna, []]
]) {
  const parcial = conservar([...grupo, ...otras]);
  assert.equal(contarSoluciones(parcial), 2);
  assert.deepEqual(siguientePista(parcial), {
    indice: 0, valor: 5, tecnica: "oculta", unidad, implicadas: [0, ...grupo]
  });
}
const implicadas = [1, 2, 3, 7, 8, 27, 45, 54];
assert.deepEqual(siguientePista(conservar(implicadas)), {
  indice: 0, valor: 5, tecnica: "unica", unidad: null, implicadas
});

const medio = tablero(
  "035408000", "020050900", "000000315",
  "001640500", "200000003", "009072400",
  "010000000", "007030050", "000106830"
);
const dificil = tablero(
  "143005078", "587301040", "006847315",
  "430186507", "675239184", "801754063",
  "750018430", "064570801", "018400750"
);
assert.equal(nivel(medio), "medio");
assert.equal(nivel(dificil), "dificil");
assert.equal(siguientePista(vacio), null);
for (const caso of [dificil]) {
  const paso = siguientePista(caso);
  assert.equal(caso[paso.indice], 0);
  assert.deepEqual(paso, {
    indice: paso.indice, valor: resolverSudoku(caso)[paso.indice],
    tecnica: "avanzada", unidad: null, implicadas: []
  });
}

function comprobarGenerado(generado) {
  const { pistas, solucion } = generado;
  assert.equal(contarSoluciones(pistas), 1);
  assert.deepEqual(resolverSudoku(pistas), solucion);
  assert.equal(nivel(pistas), generado.nivel);
  pistas.forEach((v, i) => assert.equal(v === 0, pistas[80 - i] === 0));
}

let semilla = 12345;
function azar() {
  semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0;
  return semilla / 4294967296;
}

for (const pedido of ["facil", "medio", "dificil"]) {
  for (let i = 0; i < 5; i++) {
    const generado = generarSudoku(pedido, azar);
    comprobarGenerado(generado);
    assert.equal(generado.nivel, pedido);
  }
}

let llamadas = 0;
const alternativa = generarSudoku("dificil", () => {
  assert.ok(++llamadas < 10000);
  return 0.99999;
});
comprobarGenerado(alternativa);

const navegador = vm.createContext({});
for (const archivo of ["resolutor.js", "pistas.js"]) {
  const codigo = readFileSync(join(__dirname, "scripts", archivo), "utf8");
  vm.runInContext(codigo, navegador, { filename: archivo });
}
entrada.forEach((_, i) => {
  assert.deepEqual(Array.from(navegador.candidatas(entrada, i)), candidatas(entrada, i));
});
assert.deepEqual(Array.from(navegador.conflictos(repetidas)), conflictos(repetidas));
assert.equal(navegador.contarSoluciones(vacio), 2);
assert.equal(navegador.siguientePista(entrada).unidad, "caja");
assert.equal(navegador.nivel(medio), "medio");
assert.equal(typeof navegador.generarSudoku, "function");

console.log("Pruebas de pistas superadas.");
