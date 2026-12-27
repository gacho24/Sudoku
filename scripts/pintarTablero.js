// Crea las 81 casillas y devuelve la función que las pone al día.
function pintarTablero(tablero) {
  const casillas = [];
  for (let fila = 0; fila < 9; fila++) {
    const grupo = document.createElement("div");
    grupo.className = "fila";
    grupo.setAttribute("role", "row");
    for (let columna = 0; columna < 9; columna++) {
      const casilla = document.createElement("button");
      casilla.type = "button";
      casilla.setAttribute("role", "gridcell");
      casilla.dataset.i = fila * 9 + columna;
      casilla.style.setProperty("--orden", fila + columna);
      grupo.append(casilla);
      casillas.push(casilla);
    }
    tablero.append(grupo);
  }

  const nombres = { fija: "de la partida", tuya: "tuya", ayuda: "de una pista", resuelta: "resuelta" };

  return function actualizar({ valores, tipos, notas, elegida, cifra, vecinas, malas, implicadas, objetivo }) {
    casillas.forEach((casilla, i) => {
      const valor = valores[i];
      const marcas = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => notas[i] & (1 << n));
      const clases = [tipos[i] || "vacia"];
      if (i === elegida) clases.push("elegida");
      else if (vecinas.has(i)) clases.push("vecina");
      if (valor && valor === cifra && i !== elegida) clases.push("igual");
      if (malas.has(i)) clases.push("mal");
      if (implicadas.has(i)) clases.push("implicada");
      if (i === objetivo) clases.push("objetivo");
      casilla.className = clases.join(" ");
      casilla.tabIndex = i === elegida ? 0 : -1;
      casilla.setAttribute("aria-selected", i === elegida);
      casilla.setAttribute("aria-label", `Fila ${Math.floor(i / 9) + 1}, columna ${(i % 9) + 1}: ` +
        (valor ? `${valor}, ${malas.has(i) ? "no puede ir aquí" : nombres[tipos[i]]}` : marcas.length ? `notas ${marcas.join(", ")}` : "vacía"));
      if (valor || !marcas.length) {
        casilla.textContent = valor || "";
      } else {
        const rejilla = document.createElement("span");
        rejilla.className = "notas";
        for (let n = 1; n <= 9; n++) {
          const marca = document.createElement("i");
          marca.textContent = marcas.includes(n) ? n : "";
          rejilla.append(marca);
        }
        casilla.replaceChildren(rejilla);
      }
    });
    return casillas;
  };
}
