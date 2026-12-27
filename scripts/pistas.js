(function () {
  const enNode = typeof module !== "undefined" && module.exports;
  const resolutor = enNode ? require("./resolutor.js") : globalThis;
  const { validarSudoku, esAceptable, buscarSoluciones, resolverSudoku } = resolutor;
  const cifras = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const indices = Array.from({ length: 81 }, (_, i) => i);
  const fila = i => Math.floor(i / 9);
  const columna = i => i % 9;
  const caja = i => Math.floor(i / 27) * 3 + Math.floor(columna(i) / 3);
  const grupos = unidad => cifras.map((_, n) => indices.filter(i => unidad(i) === n));
  const unidades = { caja: grupos(caja), fila: grupos(fila), columna: grupos(columna) };
  const vecinas = indices.map(i => indices.filter(j =>
    i !== j && (fila(i) === fila(j) || columna(i) === columna(j) || caja(i) === caja(j))
  ));

  function candidatas(tablero, i) {
    if (tablero[i] !== 0) return [];
    return cifras.filter(valor => esAceptable(tablero, i, valor));
  }

  function conflictos(tablero) {
    return indices.filter(i => tablero[i] !== 0 && !esAceptable(tablero, i, tablero[i]));
  }

  // El bit de cada cifra indica si aún se puede colocar.
  function opciones(tablero, i) {
    if (tablero[i]) return 0;
    let posibles = 0b1111111110;
    for (const j of vecinas[i]) posibles &= ~(1 << tablero[j]);
    return posibles;
  }

  function contarSoluciones(tablero, tope = 2) {
    return validarSudoku(tablero) && tope > 0 ? buscarSoluciones(tablero, tope).length : 0;
  }

  const soloCajas = ["caja"];
  const todas = ["caja", "fila", "columna"];

  function pasoSimple(tablero, tipos) {
    const posibles = indices.map(i => opciones(tablero, i));
    for (const unidad of tipos) {
      for (const grupo of unidades[unidad]) {
        let vistas = 0;
        let repetidas = 0;
        for (const i of grupo) {
          repetidas |= vistas & posibles[i];
          vistas |= posibles[i];
        }
        const ocultas = vistas & ~repetidas;
        if (!ocultas) continue;
        const valor = cifras.find(v => ocultas & (1 << v));
        const indice = grupo.find(i => posibles[i] & (1 << valor));
        return { indice, valor, tecnica: "oculta", unidad, implicadas: grupo.slice() };
      }
    }

    const indice = posibles.findIndex(bits => bits && (bits & (bits - 1)) === 0);
    if (indice === -1) return null;
    const valor = Math.log2(posibles[indice]);
    const implicadas = vecinas[indice].filter(i => tablero[i] !== 0);
    return { indice, valor, tecnica: "unica", unidad: null, implicadas };
  }

  function siguientePista(tablero) {
    const solucion = resolverSudoku(tablero);
    if (!solucion) return null;
    const indice = tablero.indexOf(0);
    if (indice === -1) return null;
    const paso = pasoSimple(tablero, todas);
    // Con varias soluciones, «probar» daría una cifra inventada.
    if (paso || contarSoluciones(tablero) !== 1) return paso;
    return {
      indice, valor: solucion[indice], tecnica: "avanzada", unidad: null, implicadas: []
    };
  }

  function nivelUnico(tablero) {
    const copia = tablero.slice();
    let tipos = soloCajas;
    while (copia.includes(0)) {
      const paso = pasoSimple(copia, tipos);
      if (paso) copia[paso.indice] = paso.valor;
      else if (tipos === soloCajas) tipos = todas;
      else return "dificil";
    }
    return tipos === soloCajas ? "facil" : "medio";
  }

  function nivel(tablero) {
    return contarSoluciones(tablero) === 1 ? nivelUnico(tablero) : null;
  }

  function mezclar(lista, azar) {
    for (let i = lista.length - 1; i > 0; i--) {
      const j = Math.floor(azar() * (i + 1));
      [lista[i], lista[j]] = [lista[j], lista[i]];
    }
    return lista;
  }

  function solucionAleatoria(azar) {
    const tablero = Array(81).fill(0);
    for (const n of [0, 4, 8]) {
      const valores = mezclar(cifras.slice(), azar);
      unidades.caja[n].forEach((i, j) => { tablero[i] = valores[j]; });
    }
    return resolverSudoku(tablero);
  }

  function generarSudoku(nivelPedido, azar = Math.random) {
    const niveles = ["facil", "medio", "dificil"];
    const objetivo = niveles.indexOf(nivelPedido);
    const pares = indices.slice(0, 41);
    let mejor;
    let menorDistancia = Infinity;
    for (let intento = 0; intento < 30; intento++) {
      const solucion = solucionAleatoria(azar);
      if (!solucion) continue;
      const pistas = solucion.slice();
      const retiradas = [];
      for (const i of mezclar(pares, azar)) {
        pistas[i] = pistas[80 - i] = 0;
        if (contarSoluciones(pistas) === 1) {
          retiradas.push(i);
        } else {
          pistas[i] = solucion[i];
          pistas[80 - i] = solucion[80 - i];
        }
      }

      let real = nivelUnico(pistas);
      while (niveles.indexOf(real) > objetivo && retiradas.length) {
        const i = retiradas.pop();
        pistas[i] = solucion[i];
        pistas[80 - i] = solucion[80 - i];
        real = nivelUnico(pistas);
      }
      const distancia = Math.abs(niveles.indexOf(real) - objetivo);
      if (distancia < menorDistancia) {
        mejor = { pistas, solucion, nivel: real };
        menorDistancia = distancia;
      }
      if (distancia === 0) break;
    }
    return mejor;
  }

  const funciones = { candidatas, conflictos, contarSoluciones, siguientePista, nivel, generarSudoku };
  if (enNode) module.exports = funciones;
  else Object.assign(globalThis, funciones);
})();
