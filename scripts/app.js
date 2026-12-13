pintarTablero();
const casillas = document.querySelectorAll("#sudoku input");

document.querySelector("#btn_solve").addEventListener("click", () => {
  const tablero = Array.from(casillas, ({ value }) =>
    value === "" ? 0 : /^[1-9]$/.test(value) ? Number(value) : NaN
  );
  if (!validarSudoku(tablero)) {
    alert("Sudoku inválido. Usa solo cifras del 1 al 9 o casillas vacías, sin repetir cifras en filas, columnas ni cajas de 3×3.");
    return;
  }
  const solucion = resolverSudoku(tablero);
  if (!solucion) {
    alert("Este sudoku no tiene solución");
    return;
  }
  casillas.forEach((input, i) => {
    input.value = solucion[i];
  });
});

document.querySelector("#btn_clear").addEventListener("click", () => {
  casillas.forEach(input => {
    input.value = "";
  });
});
