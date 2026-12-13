function pintarTablero() {
  const tablero = document.querySelector("#sudoku");
  for (let i = 0; i < 81; i++) {
    const input = document.createElement("input");
    input.inputMode = "numeric";
    const caja = Math.floor(i / 27) * 3 + Math.floor((i % 9) / 3);
    if (caja % 2 === 0) input.classList.add("seccion_impar");
    tablero.appendChild(input);
  }
}
