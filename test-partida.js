const assert = require("node:assert/strict");
const { crearPartida, vecinasSudoku, leerSudoku, escribirSudoku } = require("./scripts/partida.js");

const texto = "53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79";
const valores = leerSudoku(texto);
assert.equal(valores.length, 81);
assert.equal(escribirSudoku(valores), texto);
assert.deepEqual(leerSudoku(texto.replace(/(.{3})(.{3})(.{3})/g, "|$1|$2|$3|\n---+---+---\n")), valores);
assert.equal(leerSudoku(texto.slice(1)), null);
assert.equal(leerSudoku("hola"), null);

const p = crearPartida();
assert.equal(p.poner(0, 5), true);
assert.equal(p.poner(0, 5), false);
assert.equal(p.deshacer(), true);
assert.equal(p.valores[0], 0);
assert.equal(p.rehacer(), true);
assert.equal(p.valores[0], 5);

// Las notas de las vecinas se limpian solas.
p.anotar(1, 7);
p.anotar(80, 7);
p.poner(2, 7);
assert.equal(p.notas[1], 0);
assert.notEqual(p.notas[80], 0);

// Las cifras de la partida no se tocan y completar solo rellena huecos.
p.cargar(valores, "fija");
assert.equal(p.poner(0, 1), false);
assert.equal(p.borrar(0), false);
p.poner(2, 4);
p.completar(Array(81).fill(9));
assert.deepEqual([p.valores[0], p.valores[2], p.valores[3]], [5, 4, 9]);
assert.equal(p.resuelta, true);

// Cambiar algo con la solución puesta la quita, menos lo que se acaba de escribir.
p.poner(3, 6);
assert.equal(p.resuelta, false);
assert.deepEqual([p.valores[2], p.valores[3], p.valores[5]], [4, 6, 0]);

// Jugar fija lo escrito; editar deja solo eso y lo vuelve a soltar.
const j = crearPartida();
j.cargar(valores);
j.jugar(Array(81).fill(9));
assert.equal(j.borrar(0), false);
j.poner(2, 4);
j.editar();
assert.deepEqual([j.valores, j.solucion, j.tipos[0]], [valores, null, "tuya"]);
assert.equal(j.borrar(0), true);

// Lo guardado se recupera; lo roto se descarta.
assert.deepEqual(crearPartida(JSON.parse(JSON.stringify(p.datos()))).valores, p.valores);
for (const roto of [null, {}, { ...p.datos(), valores: [1] }, { ...p.datos(), tipos: Array(81).fill("x") }]) {
  assert.deepEqual(crearPartida(roto).valores, Array(81).fill(0));
}
assert.equal(p.limpiar(), true);
assert.equal(p.limpiar(), false);
assert.equal(vecinasSudoku(40).length, 20);
console.log("Partida: todo bien.");
