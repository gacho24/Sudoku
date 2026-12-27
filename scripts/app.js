(() => {
  const $ = (selector) => document.querySelector(selector);
  const CLAVE = "sudoku.partida";
  const TIEMPO = "sudoku.tiempo";
  const MINIMO = 17; // Con menos pistas nunca hay solución única.
  const niveles = { facil: ["Fácil", 1], medio: ["Medio", 2], dificil: ["Difícil", 3] };

  const partida = crearPartida(recordar());
  const actualizar = pintarTablero($("#sudoku"));
  let elegida = 40;
  let cifraFoco = 0; // Cifra que se resalta sin escribirla.
  let notas = false;
  let posibles = false;
  let pista = null;
  let equivocadas = new Set();
  let analisis = { clave: "" };
  let segundos = Number(leer(TIEMPO)) || 0;
  const jugando = () => partida.solucion !== null;

  function leer(clave) {
    try {
      return localStorage.getItem(clave);
    } catch {
      return null;
    }
  }

  function recordar() {
    try {
      return JSON.parse(leer(CLAVE));
    } catch {
      return null;
    }
  }

  function guardar() {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(partida.datos()));
      localStorage.setItem(TIEMPO, segundos);
    } catch {
      // Sin almacenamiento se puede usar igual; solo no se recuerda.
    }
  }

  const icono = (nodo, nombre) => nodo.querySelector("use").setAttribute("href", `#i-${nombre}`);
  const lugar = (i) => `fila ${Math.floor(i / 9) + 1}, columna ${(i % 9) + 1}`;

  let reloj;
  function avisar(texto) {
    const nodo = $("#aviso");
    nodo.textContent = texto;
    nodo.hidden = false;
    clearTimeout(reloj);
    reloj = setTimeout(() => (nodo.hidden = true), 3500);
  }

  // Solo se vuelve a calcular cuando cambian las cifras.
  function analizar() {
    const base = partida.valores.map((valor, i) => (partida.tipos[i] === "resuelta" ? 0 : valor));
    const clave = base.join("") + jugando();
    if (clave !== analisis.clave) {
      const malas = conflictos(base);
      const puestas = base.filter(Boolean).length;
      const soluciones = jugando() || malas.length || puestas < MINIMO ? null : contarSoluciones(base);
      const inicio = jugando() ? base.map((valor, i) => (partida.tipos[i] === "fija" ? valor : 0)) : base;
      analisis = { clave, malas, puestas, soluciones, nivel: jugando() || soluciones === 1 ? nivel(inicio) : null };
    }
    return analisis;
  }

  function estadoActual({ malas, puestas, soluciones }) {
    if (malas.length) return ["mal", "mal", "Hay cifras repetidas"];
    if (partida.resuelta) return ["bien", "bien", "Resuelto"];
    if (!puestas) return ["", "tablero", "Escribe tu sudoku"];
    if (puestas === 81) return ["bien", "bien", "¡Completado!"];
    if (jugando()) return ["", "tablero", puestas === 80 ? "Falta 1" : `Faltan ${81 - puestas}`];
    if (soluciones === null) return ["", "tablero", `${puestas} de ${MINIMO} pistas mínimas`];
    if (soluciones === 0) return ["mal", "mal", "Sin solución"];
    return soluciones === 1 ? ["bien", "bien", "Solución única"] : ["duda", "aviso", "Varias soluciones"];
  }

  function pintar() {
    const datos = analizar();
    const malas = new Set([...datos.malas, ...equivocadas]);
    const marcas = posibles
      ? partida.valores.map((_, i) => candidatas(partida.valores, i).reduce((total, n) => total | (1 << n), 0))
      : partida.notas;

    actualizar({
      valores: partida.valores,
      tipos: partida.tipos,
      notas: marcas,
      elegida,
      cifra: cifraFoco || partida.valores[elegida],
      vecinas: new Set(pista ? [] : vecinasSudoku(elegida)),
      malas,
      implicadas: new Set(pista?.implicadas),
      objetivo: pista?.indice,
    });

    const [tono, dibujo, texto] = estadoActual(datos);
    const estado = $("#estado");
    estado.className = tono;
    icono(estado, dibujo);
    if (estado.lastElementChild.textContent !== texto) estado.lastElementChild.textContent = texto;

    const ficha = $("#nivel");
    ficha.hidden = !datos.nivel || datos.malas.length > 0;
    if (datos.nivel) {
      ficha.title = `Nivel ${niveles[datos.nivel][0].toLowerCase()}`;
      ficha.firstElementChild.dataset.n = niveles[datos.nivel][1];
      ficha.lastElementChild.textContent = niveles[datos.nivel][0];
    }
    const llenas = partida.valores.filter(Boolean).length;
    $("#avance i").style.width = `${(llenas / 81) * 100}%`;
    $("#avance .barra").setAttribute("aria-valuenow", llenas);
    pintarTiempo();

    const candado = $("#btn_jugar");
    candado.hidden = !jugando() && (datos.soluciones !== 1 || partida.resuelta || llenas === 81);
    icono(candado, jugando() ? "abierto" : "candado");
    candado.lastElementChild.textContent = jugando() ? "Editar" : "Jugar";
    candado.title = jugando() ? "Cambiar las cifras de partida" : "Fijar estas cifras y empezar a jugar";

    document.querySelectorAll("#teclado button").forEach((tecla, i) => {
      const quedan = 9 - partida.valores.filter((valor) => valor === i + 1).length;
      tecla.lastElementChild.textContent = Math.max(0, quedan);
      tecla.classList.toggle("completa", quedan <= 0);
      tecla.classList.toggle("actual", (cifraFoco || partida.valores[elegida]) === i + 1);
      tecla.setAttribute("aria-label", `${i + 1}, quedan ${Math.max(0, quedan)}`);
    });
    $("#teclado").classList.toggle("en_notas", notas);

    $("#btn_deshacer").disabled = !partida.puedeDeshacer;
    $("#btn_rehacer").disabled = !partida.puedeRehacer;
    $("#btn_borrar").disabled = partida.tipos[elegida] === "fija" || (!partida.valores[elegida] && !partida.notas[elegida]);
    $("#btn_clear").disabled = $("#btn_copiar").disabled = !llenas;
    $("#btn_revisar").disabled = !jugando() || partida.resuelta || !partida.tipos.some((tipo) => tipo === "tuya");
    $("#btn_notas").setAttribute("aria-pressed", notas);
    $("#btn_candidatas").setAttribute("aria-pressed", posibles);
    $("#btn_pista").disabled = llenas === 81 || !llenas;
    const resolver = $("#btn_solve");
    resolver.disabled = !partida.resuelta && (llenas === 81 || !llenas);
    icono(resolver, partida.resuelta ? "deshacer" : "resolver");
    resolver.lastElementChild.textContent = partida.resuelta ? "Quitar" : "Resolver";

    const tarjeta = $("#tarjeta");
    tarjeta.hidden = !pista;
    if (pista) {
      const parrafo = tarjeta.querySelector("p");
      const cifra = document.createElement("b");
      cifra.textContent = pista.valor;
      const donde = document.createElement("span");
      donde.className = "oculto";
      donde.textContent = ` en la ${lugar(pista.indice)}. `;
      const motivo = document.createElement("span");
      motivo.textContent = explicar(pista);
      parrafo.replaceChildren(cifra, donde, motivo);
    }
  }

  function explicar({ valor, tecnica, unidad }) {
    if (tecnica === "oculta") {
      const donde = { caja: "esta caja", fila: "esta fila", columna: "esta columna" }[unidad];
      return `En ${donde}, el ${valor} solo cabe aquí.`;
    }
    return tecnica === "unica"
      ? "Es la única cifra que puede ir aquí."
      : "No hay un paso sencillo: sale de probar.";
  }

  function trasCambio(cambiado) {
    if (cambiado) {
      pista = null;
      equivocadas = new Set();
      cifraFoco = 0;
      $("#aviso").hidden = true;
      guardar();
    }
    pintar();
    return cambiado;
  }

  const tiempoTexto = () => `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, "0")}`;
  function pintarTiempo() {
    $("#tiempo").hidden = !jugando();
    $("#tiempo time").textContent = tiempoTexto();
  }

  function empezar(cambiado) {
    segundos = 0;
    return trasCambio(cambiado);
  }

  // Solo al llenar la última casilla jugando, no al pulsar Resolver.
  function celebrar() {
    if (!jugando() || partida.resuelta || partida.valores.some((valor, i) => valor !== partida.solucion[i])) return;
    $("#final_nivel").textContent = niveles[analizar().nivel][0];
    $("#final_tiempo").textContent = tiempoTexto();
    $("#final_pistas").textContent = partida.tipos.filter((tipo) => tipo === "ayuda").length;
    $("#dialogo_final").showModal();
  }

  function elegir(i, enfocar = true) {
    elegida = i;
    cifraFoco = 0;
    pintar();
    if (enfocar) document.querySelector(`#sudoku [data-i="${i}"]`).focus({ preventScroll: true });
  }

  function escribir(valor) {
    // Las de partida no se cambian: la tecla sirve para buscar esa cifra en el tablero.
    if (partida.tipos[elegida] === "fija") {
      cifraFoco = valor;
      return pintar();
    }
    if (notas && partida.valores[elegida]) return avisar("Borra la cifra para poner notas");
    if (trasCambio(notas ? partida.anotar(elegida, valor) : partida.poner(elegida, valor))) celebrar();
  }

  // Marca en rojo lo que no coincide con la solución de la partida. Devuelve cuántas hay.
  function revisar() {
    equivocadas = new Set(
      jugando() ? partida.valores.flatMap((valor, i) => (valor && valor !== partida.solucion[i] ? [i] : [])) : []
    );
    pintar();
    const mal = equivocadas.size;
    if (mal) avisar(mal === 1 ? "Hay una cifra mal: está en rojo" : `Hay ${mal} cifras mal: están en rojo`);
    return mal;
  }

  function sinSalida() {
    if (revisar()) return;
    const { malas, soluciones } = analizar();
    if (malas.length) avisar("Hay cifras repetidas: están en rojo");
    else avisar(soluciones === 0 || resolverSudoku(partida.valores) === null
      ? "Este sudoku no tiene solución"
      : "Faltan cifras: hay varias soluciones");
  }

  function pedirPista() {
    if ($("#btn_pista").disabled) return;
    pista = siguientePista(partida.valores);
    const fallos = jugando() && partida.valores.some((valor, i) => valor && valor !== partida.solucion[i]);
    if (!pista || fallos) {
      pista = null;
      return sinSalida();
    }
    elegir(pista.indice, false);
  }

  function cerrarPista() {
    pista = null;
    elegir(elegida);
  }

  function resolver() {
    if (partida.resuelta) return trasCambio(partida.quitarSolucion());
    const solucion = resolverSudoku(partida.valores);
    if (!solucion) return sinSalida();
    $("#sudoku").classList.add("resolviendo");
    setTimeout(() => $("#sudoku").classList.remove("resolviendo"), 900);
    trasCambio(partida.completar(solucion));
  }

  function cargarTexto(texto) {
    const valores = leerSudoku(texto);
    if (!valores) return false;
    const unica = contarSoluciones(valores) === 1;
    empezar(partida.cargar(valores, unica ? "fija" : "tuya", unica ? resolverSudoku(valores) : null));
    elegir(Math.max(0, valores.indexOf(0)));
    return true;
  }

  for (let n = 1; n <= 9; n++) {
    const tecla = document.createElement("button");
    tecla.type = "button";
    tecla.append(n, document.createElement("small"));
    tecla.addEventListener("click", () => escribir(n));
    $("#teclado").append(tecla);
  }

  $("#sudoku").addEventListener("click", ({ target }) => {
    const casilla = target.closest("[data-i]");
    if (!casilla) return;
    pista = null;
    elegir(Number(casilla.dataset.i));
  });

  const alternar = {
    notas: () => { notas = !notas; if (notas) posibles = false; pintar(); },
    posibles: () => { posibles = !posibles; if (posibles) notas = false; pintar(); },
  };
  const deshacer = () => trasCambio(partida.deshacer());
  const rehacer = () => trasCambio(partida.rehacer());
  const borrar = () => trasCambio(partida.borrar(elegida));

  document.addEventListener("keydown", (e) => {
    if (document.querySelector("dialog[open]") || e.altKey) return;
    const tecla = e.key.toLowerCase();
    if (e.ctrlKey || e.metaKey) {
      if (tecla === "z" || tecla === "y") {
        e.preventDefault();
        if (tecla === "y" || e.shiftKey) rehacer();
        else deshacer();
      }
      return;
    }
    const paso = { arrowup: [-1, 0], arrowdown: [1, 0], arrowleft: [0, -1], arrowright: [0, 1] }[tecla];
    if (paso) {
      if (e.target.closest(".menu")) return;
      e.preventDefault();
      pista = null;
      elegir(((Math.floor(elegida / 9) + paso[0] + 9) % 9) * 9 + ((elegida % 9) + paso[1] + 9) % 9);
    } else if (/^[1-9]$/.test(tecla)) escribir(Number(tecla));
    else if (["backspace", "delete", "0"].includes(tecla)) borrar();
    else if (tecla === "n") alternar.notas();
    else if (tecla === "c") alternar.posibles();
    else if (tecla === "p") pedirPista();
    else if (tecla === "escape") {
      if (menu.open) {
        menu.open = false;
        menu.querySelector("summary").focus();
      } else if (pista) cerrarPista();
    }
  });

  document.addEventListener("paste", (e) => {
    if (document.querySelector("dialog[open]")) return;
    if (!cargarTexto(e.clipboardData.getData("text"))) avisar("Lo copiado no es un sudoku de 81 casillas");
  });

  $("#btn_deshacer").addEventListener("click", deshacer);
  $("#btn_rehacer").addEventListener("click", rehacer);
  $("#btn_borrar").addEventListener("click", borrar);
  $("#btn_notas").addEventListener("click", alternar.notas);
  $("#btn_candidatas").addEventListener("click", alternar.posibles);
  $("#btn_pista").addEventListener("click", pedirPista);
  $("#btn_solve").addEventListener("click", resolver);
  $("#btn_poner").addEventListener("click", () => {
    if (!pista) return;
    trasCambio(partida.poner(pista.indice, pista.valor, "ayuda"));
    elegir(elegida);
    celebrar();
  });
  $("#btn_cerrar").addEventListener("click", cerrarPista);
  $("#btn_revisar").addEventListener("click", () => {
    if (!revisar()) avisar("Todo bien por ahora");
  });
  $("#btn_jugar").addEventListener("click", () => {
    if (!jugando()) return empezar(partida.jugar(resolverSudoku(partida.valores)));
    trasCambio(partida.editar());
    avisar("Quedan solo las cifras de partida. Puedes deshacer.");
  });
  setInterval(() => {
    if (!jugando() || document.hidden || partida.resuelta || !partida.valores.includes(0)) return;
    segundos++;
    pintarTiempo();
    if (segundos % 5 === 0) guardar();
  }, 1000);
  $("#btn_clear").addEventListener("click", () => {
    if (trasCambio(partida.limpiar())) avisar("Tablero vacío. Puedes deshacer.");
  });
  $("#btn_copiar").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(escribirSudoku(partida.valores));
      avisar("Tablero copiado");
    } catch {
      avisar("El navegador no deja copiar");
    }
  });

  const menu = $("#menu_nuevo");
  menu.addEventListener("click", ({ target }) => {
    const pedido = target.closest("[data-nuevo]")?.dataset.nuevo;
    if (!pedido) return;
    menu.open = false;
    document.body.classList.add("creando");
    // Deja pintar la espera antes de calcular.
    setTimeout(() => {
      const nuevo = generarSudoku(pedido);
      empezar(partida.cargar(nuevo.pistas, "fija", nuevo.solucion));
      elegir(nuevo.pistas.indexOf(0));
      document.body.classList.remove("creando");
    }, 30);
  });
  document.addEventListener("click", ({ target }) => {
    if (!menu.contains(target)) menu.open = false;
  });

  const cuenta = $("#cuenta_pegar");
  const ayudaCuenta = cuenta.textContent;
  $("#btn_pegar").addEventListener("click", () => {
    $("#texto_pegar").value = "";
    $("#texto_pegar").dispatchEvent(new Event("input"));
    $("#dialogo_pegar").showModal();
  });
  $("#texto_pegar").addEventListener("input", ({ target }) => {
    const limpio = target.value.replace(/[\s|+,;-]/g, "");
    cuenta.textContent = /[^0-9._*]/.test(limpio)
      ? "Hay letras o signos que no valen"
      : limpio ? `${limpio.length} de 81 casillas` : ayudaCuenta;
    $("#btn_cargar").disabled = !leerSudoku(target.value);
  });
  $("#dialogo_pegar form").addEventListener("submit", () => cargarTexto($("#texto_pegar").value));
  $("#btn_ayuda").addEventListener("click", () => $("#dialogo_ayuda").showModal());
  document.querySelectorAll("dialog").forEach((dialogo) => {
    dialogo.addEventListener("click", ({ target }) => {
      if (target === dialogo || target.closest("[data-cierra]")) dialogo.close();
    });
  });

  pintar();
})();
