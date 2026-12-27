// Estado del tablero, sin pantalla. Tipos: "" vacía, "fija" de la partida, "tuya", "ayuda" de una pista, "resuelta".
function crearPartida(guardada) {
  const vacia = () => ({
    valores: Array(81).fill(0),
    tipos: Array(81).fill(""),
    notas: Array(81).fill(0),
    solucion: null,
  });
  const copia = (e) => ({ ...e, valores: [...e.valores], tipos: [...e.tipos], notas: [...e.notas] });
  let estado = esEstadoSudoku(guardada) ? copia(guardada) : vacia();
  let atras = [];
  let adelante = [];

  function cambiar(hacer) {
    const nuevo = copia(estado);
    if (hacer(nuevo) === false) return false;
    atras = [...atras.slice(-199), estado];
    adelante = [];
    estado = nuevo;
    return true;
  }

  // Tocar una casilla deshace la solución: ya no sería la de ese tablero.
  function quitarResueltas(e) {
    e.tipos.forEach((tipo, i) => {
      if (tipo !== "resuelta") return;
      e.valores[i] = 0;
      e.tipos[i] = "";
    });
  }

  function poner(i, valor, tipo = "tuya") {
    return cambiar((e) => {
      if (e.tipos[i] === "fija" || (e.valores[i] === valor && e.tipos[i] !== "resuelta")) return false;
      quitarResueltas(e);
      e.valores[i] = valor;
      e.tipos[i] = valor ? tipo : "";
      e.notas[i] = 0;
      if (valor) {
        vecinasSudoku(i).forEach((v) => {
          e.notas[v] &= ~(1 << valor);
        });
      }
    });
  }

  return {
    get valores() { return estado.valores; },
    get tipos() { return estado.tipos; },
    get notas() { return estado.notas; },
    get solucion() { return estado.solucion; },
    get puedeDeshacer() { return atras.length > 0; },
    get puedeRehacer() { return adelante.length > 0; },
    get resuelta() { return estado.tipos.includes("resuelta"); },
    datos: () => copia(estado),
    poner,
    borrar(i) {
      return cambiar((e) => {
        if (e.tipos[i] === "fija" || (!e.valores[i] && !e.notas[i])) return false;
        quitarResueltas(e);
        e.valores[i] = 0;
        e.tipos[i] = "";
        e.notas[i] = 0;
      });
    },
    anotar(i, valor) {
      return cambiar((e) => {
        if (e.valores[i]) return false;
        e.notas[i] ^= 1 << valor;
      });
    },
    completar(solucion) {
      return cambiar((e) => {
        if (!e.valores.includes(0)) return false;
        e.valores.forEach((valor, i) => {
          if (valor) return;
          e.valores[i] = solucion[i];
          e.tipos[i] = "resuelta";
        });
      });
    },
    quitarSolucion: () => cambiar(quitarResueltas),
    cargar(valores, tipo = "tuya", solucion = null) {
      return cambiar((e) => {
        Object.assign(e, vacia(), {
          valores: [...valores],
          tipos: valores.map((valor) => (valor ? tipo : "")),
          solucion,
        });
      });
    },
    // Las cifras escritas pasan a ser las de la partida: ya no se borran sin querer.
    jugar(solucion) {
      return cambiar((e) => {
        quitarResueltas(e);
        e.tipos = e.valores.map((valor) => (valor ? "fija" : ""));
        e.solucion = solucion;
      });
    },
    editar() {
      return cambiar((e) => {
        const fijas = e.valores.map((valor, i) => (e.tipos[i] === "fija" ? valor : 0));
        Object.assign(e, vacia(), { valores: fijas, tipos: fijas.map((valor) => (valor ? "tuya" : "")) });
      });
    },
    limpiar() {
      return cambiar((e) => {
        if (!e.valores.some(Boolean) && !e.notas.some(Boolean)) return false;
        Object.assign(e, vacia());
      });
    },
    deshacer() {
      if (!atras.length) return false;
      adelante.push(estado);
      estado = atras.pop();
      return true;
    },
    rehacer() {
      if (!adelante.length) return false;
      atras.push(estado);
      estado = adelante.pop();
      return true;
    },
  };
}

function vecinasSudoku(i) {
  const fila = Math.floor(i / 9);
  const columna = i % 9;
  return Array.from({ length: 81 }, (_, j) => j).filter((j) => {
    const f = Math.floor(j / 9);
    const c = j % 9;
    const mismaCaja = Math.floor(f / 3) === Math.floor(fila / 3) && Math.floor(c / 3) === Math.floor(columna / 3);
    return j !== i && (f === fila || c === columna || mismaCaja);
  });
}

function esEstadoSudoku(e) {
  const lista = (l, vale) => Array.isArray(l) && l.length === 81 && l.every(vale);
  const cifra = (v) => Number.isInteger(v) && v >= 0 && v <= 9;
  return !!e && lista(e.valores, cifra) &&
    lista(e.tipos, (t, i) => (e.valores[i] ? ["fija", "tuya", "ayuda", "resuelta"].includes(t) : t === "")) &&
    lista(e.notas, (n) => Number.isInteger(n) && n >= 0 && n < 1024) &&
    (e.solucion === null || lista(e.solucion, (v) => cifra(v) && v > 0));
}

// Admite 81 casillas seguidas o por filas, con 0, punto, guion bajo o asterisco en los huecos. Ignora bordes y espacios.
function leerSudoku(texto) {
  const casillas = String(texto).replace(/[\s|+,;-]/g, "");
  if (!/^[0-9._*]{81}$/.test(casillas)) return null;
  return Array.from(casillas, (c) => (/[1-9]/.test(c) ? Number(c) : 0));
}

const escribirSudoku = (valores) => valores.map((valor) => valor || ".").join("");

if (typeof module !== "undefined" && module.exports) {
  module.exports = { crearPartida, vecinasSudoku, leerSudoku, escribirSudoku };
}
