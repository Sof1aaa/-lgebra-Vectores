let operacionActual = "";
let numMatrices = 0;
let matrices = [];

function seleccionarOperacion(op) {
  operacionActual = op;
  document.getElementById("resultado").innerHTML = "";
  document.getElementById("matrices").innerHTML = "";

  const form = document.getElementById("formulario");
  form.innerHTML = "";

  if (["transpuesta", "determinante", "inversa", "gaussJordan", "metodoInversa"].includes(op)) {
    numMatrices = 1;
    pedirDimension();
  } else {
    form.innerHTML = `
      <h3>Paso 1: Ingrese el número de matrices</h3>
      <input type="number" id="numMatrices" min="2" max="5" value="2" />
      <button onclick="establecerNumMatrices()">Continuar</button>
    `;
  }
}

function establecerNumMatrices() {
  numMatrices = parseInt(document.getElementById("numMatrices").value);
  pedirDimension();
}

function pedirDimension() {
  const form = document.getElementById("formulario");
  form.innerHTML = "<h3>Paso 2: Ingrese la dimensión de cada matriz</h3>";

  let html = "";
  for (let i = 0; i < numMatrices; i++) {
    const letra = String.fromCharCode(65 + i);
    html += `
      <div>
        <p>Dimensión de la matriz ${letra}:</p>
        Filas: <input type="number" id="filas${i}" min="1" value="2" />
        Columnas: <input type="number" id="cols${i}" min="1" value="2" />
      </div>
    `;
  }

  html += `<button onclick="crearMatrices()">Continuar</button>`;
  form.innerHTML += html;
}

function crearMatrices() {
  const div = document.getElementById("matrices");
  div.innerHTML = "<h3>Paso 3: Ingrese los valores de cada matriz</h3>";

  matrices = [];

  for (let i = 0; i < numMatrices; i++) {
    const filas = parseInt(document.getElementById(`filas${i}`).value);
    const cols = parseInt(document.getElementById(`cols${i}`).value);
    const letra = String.fromCharCode(65 + i);

    let html = `<div class="matriz"><h4>Matriz ${letra} (${filas}x${cols})</h4>`;

    for (let f = 0; f < filas; f++) {
      for (let c = 0; c < cols; c++) {
        html += `<input type="number" id="matriz${i}_${f}_${c}" placeholder="-" />`;
      }
      html += "<br/>";
    }

    html += "</div>";
    div.innerHTML += html;
    matrices.push({ letra, filas, cols, valores: [] });
  }

  div.innerHTML += `
    <button onclick="calcular()">Calcular</button>
    <button class="secundario" onclick="rellenarCeros()">Agregar ceros en espacios vacíos</button>
    <button class="secundario" onclick="reiniciar()">Volver</button>
    <div id="mensaje-error" style="margin-top:10px; color:#ff7070;"></div>
  `;
}

function calcular() {
  const errorDiv = document.getElementById("mensaje-error");
  errorDiv.innerHTML = "";

  let hayVacios = false;

  matrices.forEach((mat, i) => {
    mat.valores = [];
    for (let f = 0; f < mat.filas; f++) {
      let fila = [];
      for (let c = 0; c < mat.cols; c++) {
        const input = document.getElementById(`matriz${i}_${f}_${c}`);
        const val = input.value.trim();
        if (val === "") hayVacios = true;
        fila.push(parseFloat(val) || 0);
      }
      mat.valores.push(fila);
    }
  });

  if (hayVacios) {
    errorDiv.innerHTML = "Hay campos vacíos. Complete todos o use 'Agregar ceros en espacios vacíos'.";
    return;
  }

  mostrarResultado();
}

function rellenarCeros() {
  const inputs = document.querySelectorAll("input[id^='matriz']");
  inputs.forEach(input => {
    if (input.value.trim() === "") input.value = 0;
  });

  const msg = document.getElementById("mensaje-error");
  msg.style.color = "#80ff80";
  msg.innerHTML = "Los espacios vacíos se rellenaron con ceros.";
}

function mostrarResultado() {
  const div = document.getElementById("resultado");
  div.innerHTML = "<h3>Resultado</h3>";

  if (operacionActual === "transpuesta") {
    const m = matrices[0].valores;
    const trans = m[0].map((_, i) => m.map(row => row[i]));
    div.innerHTML += generarHTMLMatriz(trans, "Transpuesta");
  } else if (operacionActual === "determinante") {
    const det = determinante(matrices[0].valores);
    div.innerHTML += `<p>Determinante: <strong>${formatear(det)}</strong></p>`;
  } else if (operacionActual === "sumaResta") {
    const A = matrices[0].valores, B = matrices[1].valores;
    const suma = A.map((fila, i) => fila.map((v, j) => v + B[i][j]));
    div.innerHTML += generarHTMLMatriz(suma, "A + B");
  } else if (operacionActual === "multiplicacion") {
    const A = matrices[0].valores, B = matrices[1].valores;
    if (A[0].length !== B.length) {
      div.innerHTML += "<p>Error: Columnas de A deben ser iguales a filas de B</p>";
      return;
    }
    const res = A.map((fila, i) =>
      B[0].map((_, j) => fila.reduce((sum, _, k) => sum + A[i][k] * B[k][j], 0))
    );
    div.innerHTML += generarHTMLMatriz(res, "A × B");
  } else {
    div.innerHTML += "<p>Esta operación aún no está completamente implementada.</p>";
  }
}

function generarHTMLMatriz(matriz, titulo) {
  let html = `<div class="resultado-matriz"><h4>${titulo}</h4>`;
  matriz.forEach(fila => {
    html += fila.map(v => `<input value="${formatear(v)}" readonly />`).join("");
    html += "<br/>";
  });
  html += "</div>";
  return html;
}

function formatear(num) {
  return Number.isInteger(num) ? num : parseFloat(num.toFixed(2));
}

function reiniciar() {
  document.getElementById("formulario").innerHTML = "";
  document.getElementById("matrices").innerHTML = "";
  document.getElementById("resultado").innerHTML = "";
}

function determinante(m) {
  if (m.length === 1) return m[0][0];
  if (m.length === 2) return m[0][0] * m[1][1] - m[0][1] * m[1][0];

  let det = 0;
  for (let i = 0; i < m.length; i++) {
    const sub = m.slice(1).map(fila => fila.filter((_, j) => j !== i));
    det += m[0][i] * determinante(sub) * (i % 2 === 0 ? 1 : -1);
  }
  return det;
}
