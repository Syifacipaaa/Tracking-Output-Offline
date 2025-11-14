const lines = [1, 2, 3];
const table = document.getElementById("outputTable");
const tableHeader = document.getElementById("tableHeader");
const modelSelect = document.getElementById("modelSelect");
const shiftSelect = document.getElementById("shiftSelect");
const overtimeSelect = document.getElementById("overtimeSelect");
const grandTotalCell = document.getElementById("grandTotal");

function getHours(shift, overtime) {
  let hours = [];

  if (shift === "1") {
    hours = [
      "07.00 - 08.00",
      "08.00 - 09.00",
      "09.00 - 10.00",
      "10.00 - 11.00",
      "11.00 - 12.00",
      "13.00 - 14.00",
      "14.00 - 15.00",
      "15.00 - 16.00"
    ];
    // Tambah lembur
    let start = 16;
    for (let i = 0; i < overtime; i++) {
      const next = start + i;
      const nextEnd = next + 1;
      hours.push(`${String(next).padStart(2, '0')}.00 - ${String(nextEnd).padStart(2, '0')}.00`);
    }
  } else if (shift === "2") {
    hours = [
      "20.00 - 21.00",
      "21.00 - 22.00",
      "22.00 - 23.00",
      "23.00 - 00.00",
      "00.00 - 01.00",
      "01.00 - 02.00",
      "02.00 - 03.00",
      "03.00 - 04.00",
      "04.00 - 05.00"
    ];
    // Tambah lembur (jam malam ke pagi)
    let start = 5;
    for (let i = 0; i < overtime; i++) {
      const next = (start + i) % 24;
      const nextEnd = (next + 1) % 24;
      hours.push(
        `${String(next).padStart(2, '0')}.00 - ${String(nextEnd).padStart(2, '0')}.00`
      );
    }
  }

  return hours;
}

function generateHeader(hours) {
  tableHeader.innerHTML = `
    <tr>
      <th class="border p-2">Line</th>
      <th class="border p-2">Model Sepatu</th>
      ${hours.map(h => `<th class="border p-2">${h}</th>`).join("")}
      <th class="border p-2 bg-blue-100">Total</th>
    </tr>
  `;
}

function generateTable() {
  const hours = getHours(shiftSelect.value, Number(overtimeSelect.value));
  generateHeader(hours);

  table.innerHTML = "";
  lines.forEach(line => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td class="border p-2 font-semibold">Line ${line}</td>
      <td class="border p-2">${modelSelect.value}</td>
      ${hours.map(() =>
        `<td class="border p-2">
          <input type="number" min="0" class="output-input" onchange="updateTotals()">
        </td>`
      ).join("")}
      <td class="border p-2 font-bold bg-blue-50 total">0</td>
    `;
    table.appendChild(row);
  });

  updateTotals();
}

function updateTotals() {
  let grandTotal = 0;
  const rows = table.querySelectorAll("tr");

  rows.forEach(row => {
    const inputs = row.querySelectorAll("input");
    let total = 0;
    inputs.forEach(i => total += Number(i.value) || 0);
    row.querySelector(".total").textContent = total;
    grandTotal += total;
  });

  grandTotalCell.textContent = grandTotal;
}

// Event listeners
modelSelect.addEventListener("change", generateTable);
shiftSelect.addEventListener("change", generateTable);
overtimeSelect.addEventListener("change", generateTable);

// Inisialisasi awal
generateTable();


document.addEventListener("DOMContentLoaded", () => {
  const headerRow = document.getElementById("headerRow");
  const outputTable = document.getElementById("outputTable");
  const shiftSelect = document.getElementById("shiftSelect");
  const lemburSelect = document.getElementById("lemburSelect");
  const modelSelect = document.getElementById("modelSelect");
  const grandTotal = document.getElementById("grandTotal");
  const addRowBtn = document.getElementById("addRowBtn");

  if (!headerRow) return;

  function generateHours(shift, lembur) {
    const hours = [];
    let start = shift === "1" ? 7 : 20;
    let end = shift === "1" ? 16 : 5;

    for (let i = 0; i < 9 + parseInt(lembur || 0); i++) {
      let hour1 = (start + i) % 24;
      let hour2 = (start + i + 1) % 24;
      hours.push(
        `${hour1.toString().padStart(2, "0")}.00 - ${hour2
          .toString()
          .padStart(2, "0")}.00`
      );
    }
    return hours;
  }

  function renderTable() {
    const shift = shiftSelect?.value || "1";
    const lembur = lemburSelect?.value || "0";
    const hours = generateHours(shift, lembur);

    let headerHTML = `<tr>
      <th class="border p-2">No</th>
      <th class="border p-2">${
        document.title.includes("HPC") ? "Nama Operator" : "Line"
      }</th>
      <th class="border p-2">Model</th>`;

    hours.forEach((h) => (headerHTML += `<th class="border p-2">${h}</th>`));
    headerHTML += `<th class="border p-2 bg-blue-100">Total</th></tr>`;
    headerRow.innerHTML = headerHTML;

    outputTable.innerHTML = "";
    addRow();
  }

  function addRow() {
    const shift = shiftSelect?.value || "1";
    const lembur = lemburSelect?.value || "0";
    const hours = generateHours(shift, lembur);
    const rows = outputTable.querySelectorAll("tr").length + 1;

    let rowHTML = `<tr>`;
    rowHTML += `<td class="border p-2">${rows}</td>`;
    rowHTML += `<td class="border p-2">
        ${
          document.title.includes("HPC")
            ? `<input type="text" class="border p-1 w-full text-center" placeholder="Nama Operator">`
            : `Line ${rows}`
        }
      </td>`;
    rowHTML += `<td class="border p-2">${modelSelect.value}</td>`;

    hours.forEach(() => {
      rowHTML += `<td class="border p-1"><input type="number" min="0" class="w-16 text-center border rounded-md p-1 output-input" value="0"></td>`;
    });

    rowHTML += `<td class="border p-2 font-semibold total-cell">0</td>`;
    rowHTML += `</tr>`;

    outputTable.insertAdjacentHTML("beforeend", rowHTML);
    updateListeners();
  }

  function updateListeners() {
    document.querySelectorAll(".output-input").forEach((input) => {
      input.addEventListener("input", updateTotals);
    });
  }

  function updateTotals() {
    let grand = 0;
    outputTable.querySelectorAll("tr").forEach((row) => {
      const inputs = row.querySelectorAll(".output-input");
      let total = 0;
      inputs.forEach((inp) => (total += parseInt(inp.value || 0)));
      row.querySelector(".total-cell").textContent = total;
      grand += total;
    });
    grandTotal.textContent = grand.toLocaleString();
  }

  if (shiftSelect && lemburSelect) {
    shiftSelect.addEventListener("change", renderTable);
    lemburSelect.addEventListener("change", renderTable);
  }
  if (addRowBtn) addRowBtn.addEventListener("click", addRow);

  renderTable();
});

